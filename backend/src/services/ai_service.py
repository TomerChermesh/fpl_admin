import os
import json
import requests
from typing import List, Dict, Any, Optional

OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'


def _clamp(n: float, lo: float = 0.0, hi: float = 10.0) -> float:
    return max(lo, min(hi, n))


def _verdict_from_total(total: int) -> str:
    if total >= 80:
        return 'spicy'
    if total >= 60:
        return 'interesting'
    if total >= 40:
        return 'ok'
    return 'boring'


def _total_interest_score(
    captain_diversity: float,
    differentials_captains: float,
    chips_usability: float,
    gameweek_stakes: float,
) -> int:
    raw = (
        captain_diversity * 4.0
        + differentials_captains * 2.5
        + chips_usability * 1.5
        + gameweek_stakes * 2.0
    )
    return int(round(max(0, min(100, raw))))


def _gameweek_stakes(gw: int, total_gws: int = 38) -> float:
    """Logistical mini-league interest from the calendar — not player picks."""
    if gw <= 1:
        return 9.5
    if gw >= total_gws:
        return 9.5
    if gw >= 30:
        return 7.5
    if gw <= 5:
        return 6.0
    return 3.5


def _humanize_chip(name: str) -> str:
    return {
        'bboost': 'Bench Boost',
        '3xc': 'Triple Captain',
        'freehit': 'Free Hit',
        'wildcard': 'Wildcard',
    }.get(name, name.replace('_', ' ').title())


def _sanitize_summary(text: str) -> str:
    if not text:
        return text
    s = text.replace('\u2014', ', ').replace('\u2013', ', ')
    while ', ,' in s:
        s = s.replace(', ,', ',')
    while '  ' in s:
        s = s.replace('  ', ' ')
    return s.strip().rstrip(',')


def _gw_phase(gw: int) -> str:
    if gw <= 1:
        return 'opener'
    if gw <= 5:
        return 'early'
    if gw <= 19:
        return 'mid'
    if gw <= 28:
        return 'second_half'
    return 'run_in'


def _gw_label(gw: int) -> str:
    return f'GW{gw}'


def _chip_line_for_gw(chip_names: List[str], gw: int, phase: str) -> str:
    joined = chip_names[0] if len(chip_names) == 1 else f"{chip_names[0]} and {chip_names[1]}"
    if phase == 'opener':
        return (
            f"{_gw_label(gw)} already saw {joined} played. Bold opening gambits before the league table exists."
        )
    if phase == 'early':
        return (
            f"Early-season {joined} in {_gw_label(gw)}. Managers shaping squads while the table is still soft."
        )
    if phase == 'run_in':
        return (
            f"{joined} fired in {_gw_label(gw)}. Late-season fixture hunting with ranks on the line."
        )
    return (
        f"{joined} in play this {_gw_label(gw)}. The league is treating the fixture list as a tactical puzzle."
    )


def _build_fallback_summary(
    real_caps: List[Dict[str, Any]],
    chips: List[Dict[str, Any]],
    total_teams: int,
    gw_number: int,
    captain_diversity: float,
    chips_usability: float,
    differentials_captains: float,
) -> str:
    sentences: List[str] = []
    phase = _gw_phase(gw_number)
    gw_tag = _gw_label(gw_number)

    if real_caps and total_teams > 0:
        top = real_caps[0]
        top_name = (top.get('player') or {}).get('web_name', 'Unknown')
        top_share = (top.get('count', 0) / total_teams) if total_teams else 0
        triple = int(top.get('triple', 0) or 0)

        if phase == 'opener':
            if top_share >= 0.55:
                sentences.append(
                    f"GW1 rolled in with {top_name} as the universal armband, a safe pick before anyone earns the right to gloat."
                )
            elif captain_diversity >= 7 and len(real_caps) > 1:
                alt_names = [
                    (c.get('player') or {}).get('web_name', '')
                    for c in real_caps[1:3]
                    if (c.get('player') or {}).get('web_name')
                ]
                if len(alt_names) >= 2:
                    sentences.append(
                        f"Day one, three different captains ({top_name}, {alt_names[0]}, {alt_names[1]}). The league already cannot agree on a hero."
                    )
                else:
                    sentences.append(
                        f"GW1 captaincy split early, {top_name} leads but this league is not copying from the same script."
                    )
            elif differentials_captains >= 7:
                sentences.append(
                    f"Opening night and the league is already hunting differentials, with {top_name} popular but far from the only armband story."
                )
            else:
                sentences.append(
                    f"GW1 felt cautious, {top_name} carried most armbands while the table is still a blank page."
                )
        elif top_share >= 0.55:
            sentences.append(
                f"{gw_tag} captaincy locked onto {top_name}. A bandwagon armband with little room for contrarian hauls."
            )
        elif captain_diversity >= 7 and len(real_caps) > 1:
            alt_names = [
                (c.get('player') or {}).get('web_name', '')
                for c in real_caps[1:3]
                if (c.get('player') or {}).get('web_name')
            ]
            if len(alt_names) >= 2:
                sentences.append(
                    f"{gw_tag} fractured captaincy between {top_name}, {alt_names[0]} and {alt_names[1]}. "
                    f"Fixture calls diverging across the league."
                )
            elif alt_names:
                sentences.append(
                    f"{gw_tag} captain debate centres on {top_name}, with {alt_names[0]} backing a different fixture swing."
                )
            else:
                sentences.append(f"{gw_tag} spread the armband around. No single fixture narrative won the room.")
        elif differentials_captains >= 7:
            sentences.append(
                f"{gw_tag} mixed template and differential captains. {top_name} tops the picks but the league is hunting upside."
            )
        else:
            sentences.append(
                f"{gw_tag} captaincy leaned {top_name}, with most managers playing the obvious fixture angle."
            )

        if triple > 0 and len(sentences) < 2:
            if phase == 'opener':
                sentences.append(
                    f"Triple Captain on GW1, maximum risk before a single Premier League result is in."
                )
            else:
                sentences.append(
                    f"Triple Captain live in {gw_tag}, doubling down on one fixture for a defining haul."
                )

    active_chips = [ch for ch in chips if int(ch.get('count', 0) or 0) > 0]
    if active_chips and chips_usability >= 6 and len(sentences) < 2:
        chip_names = [_humanize_chip(str(ch.get('chip', ''))) for ch in active_chips[:2]]
        sentences.append(_chip_line_for_gw(chip_names, gw_number, phase))
    elif chips_usability <= 3 and len(sentences) < 2:
        if phase == 'opener':
            sentences.append(
                f"{gw_tag} chips stayed holstered. Sensible restraint on a blank league table."
            )
        elif phase == 'run_in':
            sentences.append(
                f"Quiet chip week in {gw_tag}. Unusual restraint with the run-in underway."
            )
        else:
            sentences.append(
                f"No major chip moves in {gw_tag}. Managers banking firepower for a sharper fixture swing."
            )

    if captain_diversity >= 8.5 and len(sentences) < 2:
        sentences.append(
            f"{gw_tag} captain picks all over the pitch. Fixture faith split wide open."
        )

    if not sentences:
        if phase == 'opener':
            return _sanitize_summary(
                f"{gw_tag} felt routine. Standard opening-weekend captaincy and no early chip chaos."
            )
        return _sanitize_summary(
            f"{gw_tag} passed without a standout tactical story. Template captains, quiet chips."
        )

    return _sanitize_summary(' '.join(sentences[:2]))


def compute_interest_score_fallback(
    captains: List[Dict[str, Any]],
    chips: List[Dict[str, Any]],
    total_teams: int,
    gw_number: int,
    templatiness_ctx: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Local heuristic score when OpenAI is unavailable."""
    real_caps = [c for c in captains if (c.get('player') or {}).get('id', -1) > 0]
    top_pct = 0.0
    if real_caps and total_teams > 0:
        top = real_caps[0]
        top_pct = round((top.get('count', 0) / total_teams) * 100, 1)

    if top_pct > 60:
        captain_diversity = 2.0
    elif top_pct > 45:
        captain_diversity = 4.5
    elif top_pct > 30:
        captain_diversity = 6.5
    elif top_pct > 25:
        captain_diversity = 8.0
    else:
        captain_diversity = 9.5

    total_chips_used = sum(int(ch.get('count', 0) or 0) for ch in chips)
    chips_pct = (total_chips_used / total_teams) * 100 if total_teams else 0.0
    if chips_pct < 3:
        chips_usability = 2.0
    elif chips_pct < 8:
        chips_usability = 4.0
    elif chips_pct < 15:
        chips_usability = 6.0
    elif chips_pct < 25:
        chips_usability = 8.0
    else:
        chips_usability = 9.5

    tsb_vals: List[float] = []
    for c in real_caps[:3]:
        raw = (c.get('player') or {}).get('selected_by_percent', '0')
        try:
            tsb_vals.append(float(raw))
        except (TypeError, ValueError):
            pass
    avg_tsb = sum(tsb_vals) / len(tsb_vals) if tsb_vals else 40.0
    if avg_tsb > 50:
        differentials_captains = 2.5
    elif avg_tsb > 30:
        differentials_captains = 4.5
    elif avg_tsb > 15:
        differentials_captains = 6.5
    elif avg_tsb > 8:
        differentials_captains = 8.0
    else:
        differentials_captains = 9.5

    stakes = _gameweek_stakes(gw_number)
    total = _total_interest_score(captain_diversity, differentials_captains, chips_usability, stakes)
    verdict = _verdict_from_total(total)

    summary = _build_fallback_summary(
        real_caps, chips, total_teams, gw_number,
        captain_diversity, chips_usability, differentials_captains,
    )

    return {
        'captain_diversity': round(captain_diversity, 1),
        'chips_usability': round(chips_usability, 1),
        'differentials_captains': round(differentials_captains, 1),
        'gameweek_stakes': round(stakes, 1),
        'total_interest_score': total,
        'summary': summary,
        'verdict': verdict,
    }


def _call_openai(messages: list, temperature: float = 0.35, json_mode: bool = True) -> str:
    api_key = os.getenv('OPENAI_API_KEY', '').strip()
    if not api_key:
        raise RuntimeError('OPENAI_API_KEY not configured')
    headers = {
        'Authorization': f'Bearer {api_key}',
        'Content-Type': 'application/json',
    }
    body: Dict[str, Any] = {
        'model': 'gpt-4o-mini',
        'messages': messages,
        'temperature': temperature,
    }
    if json_mode:
        body['response_format'] = {'type': 'json_object'}
    resp = requests.post(OPENAI_API_URL, headers=headers, json=body, timeout=25)
    resp.raise_for_status()
    return resp.json()['choices'][0]['message']['content']


def generate_gw_interest_score(
    captains: List[Dict[str, Any]],
    chips: List[Dict[str, Any]],
    total_teams: int,
    gw_number: int,
    templatiness_ctx: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    captain_lines = []
    for c in captains[:12]:
        name = c.get('player', {}).get('web_name', 'Unknown')
        count = c.get('count', 0)
        triple = c.get('triple', 0)
        tsb = c.get('player', {}).get('selected_by_percent', '0')
        pct = round((count / total_teams) * 100, 1) if total_teams else 0
        line = f'- {name}: {count}/{total_teams} teams ({pct}%), global TSB {tsb}%'
        if triple > 0:
            line += f', {triple}x Triple Captain'
        captain_lines.append(line)

    chip_lines = []
    total_chips_used = 0
    for ch in chips:
        chip_name = ch.get('chip', '')
        count = ch.get('count', 0)
        total_chips_used += count
        pct = round((count / total_teams) * 100, 1) if total_teams else 0
        chip_lines.append(f'- {chip_name}: {count} teams ({pct}%)')

    captain_text = '\n'.join(captain_lines) if captain_lines else '- No captain data'
    chips_text = '\n'.join(chip_lines) if chip_lines else '- No chips activated this week'
    chips_pct = round((total_chips_used / total_teams) * 100, 1) if total_teams else 0

    if not os.getenv('OPENAI_API_KEY', '').strip():
        return compute_interest_score_fallback(
            captains, chips, total_teams, gw_number, templatiness_ctx=templatiness_ctx
        )

    system_prompt = """\
You are a sharp, witty FPL (Fantasy Premier League) mini-league columnist. \
Your job is to score how interesting or boring a specific gameweek is for a mini-league, \
based on captain diversity, chip activity, differential captain choices vs global ownership, \
and the gameweek's place on the calendar.

SCORING RULES (be precise):

captain_diversity (0–10):
  Measures how evenly spread the captain choices are across the league.
  1–3 → Top captain chosen by >60% of teams. Pure bandwagon, zero intrigue.
  4–5 → Top captain 45–60%, a couple of alternatives exist but it's mostly settled.
  6–7 → Top captain 30–45%, meaningful split with 2–3 contenders.
  8–9 → Multiple captains 15–35% each, real diversity.
  10  → No captain above 25%, glorious chaos.

chips_usability (0–10):
  Measures how much chip activity is happening — more chips = more interesting.
  1–2 → <3% chip usage (nearly nobody played a chip).
  3–4 → 3–8% chip usage, light activity.
  5–6 → 8–15% chip usage, noticeable but not dramatic.
  7–8 → 15–25% chip usage, suggests a double/blank gameweek or key moment.
  9–10 → >25% chip usage, major event week (DGW, FH week, mass wildcard).
  Triple Captain chips are particularly exciting and should push scores higher.

differentials_captains (0–10):
  Measures how differential captains are vs global FPL ownership (TSB%).
  1–2 → All top captains are heavily globally-owned (TSB >50%), zero differential value.
  3–4 → Top captains are globally popular (TSB 30–50%), small differentials exist.
  5–6 → Mix — some captains at 15–30% TSB, moderate differential potential.
  7–8 → Notable captains chosen with TSB <15%, brave differentials in play.
  9–10 → Captains with TSB <8% being captained by significant portions — bold moves.

gameweek_stakes (0–10):
  Logistical calendar interest — NOT about which players were picked.
  9–10 → GW1 (season opener) or the final gameweek of the season. Fresh slate or last-chance drama.
  6–8 → Early season (GW2–5) or run-in (GW30+). Stakes rising even if picks are template.
  3–5 → Routine mid-season week. Fixture puzzle, but no built-in calendar hype.

total_interest_score (0–100):
  Weighted formula: (captain_diversity × 4.0) + (differentials_captains × 2.5) + (chips_usability × 1.5) + (gameweek_stakes × 2.0)
  Round to nearest integer. Do NOT just average — use this exact formula.
  GW1 and the season finale should score higher on gameweek_stakes even when captain picks are template.

verdict:
  "boring"      → total_interest_score 0–39
  "ok"          → total_interest_score 40–59
  "interesting" → total_interest_score 60–79
  "spicy"       → total_interest_score 80–100

summary:
  ONE sharp mini-league column line (max 2 short sentences, ~35 words total).
  Tone: witty, confident, a little cheeky — like a good FPL podcaster, not a corporate report.
  Stay on topic: this gameweek's captaincy, chips, and league dynamics only.
  Reference the gameweek (e.g. GW1, GW38). Match framing to GW phase:
    GW1: opening weekend, blank table, first armbands — never "chasing the table"
    GW2–5: early season, squads settling
    GW6–19: mid-season fixture puzzle
    GW20–29: second half, rank pressure
    GW30+: run-in, must-win mentality
    Final GW: last roll of the dice, season-defining week
  Use the data for your angle but NEVER quote percentages, counts, or player ownership numbers.
  No em dashes (—). No clichés ("must-watch", "rollercoaster", "all eyes on").
  No rambling, no tangents, no explaining FPL rules.
  GOOD: "GW1 rolled in template-heavy but twelve Bench Boosts already? Someone's treating opening night like a cup final."
  GOOD: "GW38 and the armband is still split three ways — this league would rather go down swinging than copy the obvious pick."
  BAD: "This week had interesting captain choices and some chip usage."
  BAD: "Haaland on 82% of armbands."

Return ONLY valid JSON with these exact fields:
captain_diversity, chips_usability, differentials_captains, gameweek_stakes, total_interest_score, summary, verdict\
"""

    user_prompt = f"""\
Analyze {_gw_label(gw_number)} (gameweek phase: {_gw_phase(gw_number)}) for a mini-league with {total_teams} teams. \
Total chip usage this week: {total_chips_used} teams ({chips_pct}% of league).

Captain choices (ranked by count):
{captain_text}

Chips activated:
{chips_text}

Score this gameweek. captain_diversity carries the most weight in total_interest_score. \
Set gameweek_stakes high for GW1 and the final gameweek of the season. \
The summary must reference {_gw_label(gw_number)}, suit the gameweek phase, and read like a punchy column line.\
"""

    content = _call_openai(
        messages=[
            {'role': 'system', 'content': system_prompt},
            {'role': 'user', 'content': user_prompt},
        ],
        temperature=0.45,
    )
    try:
        out = json.loads(content)
        if isinstance(out, dict):
            cd = float(out.get('captain_diversity', 5))
            diff = float(out.get('differentials_captains', 5))
            chips_u = float(out.get('chips_usability', 5))
            stakes = _gameweek_stakes(gw_number)
            out.pop('templatiness', None)
            out['gameweek_stakes'] = round(stakes, 1)
            out['total_interest_score'] = _total_interest_score(cd, diff, chips_u, stakes)
            out['verdict'] = _verdict_from_total(int(out['total_interest_score']))
            if isinstance(out.get('summary'), str):
                out['summary'] = _sanitize_summary(out['summary'])
        return out
    except Exception:
        return compute_interest_score_fallback(
            captains, chips, total_teams, gw_number, templatiness_ctx=templatiness_ctx
        )


def generate_ai_feedback(data: dict) -> dict:
    prompt = f"""
You are an FPL expert.

Analyze this team data:
{data}

Return ONLY JSON in this format:
{{
  "score": number (0-100),
  "captain_rating": number (0-10),
  "transfer_quality": number (0-10),
  "risk_level": "low" | "medium" | "high",
  "summary": string (max 2 sentences)
}}
"""

    content = _call_openai(
        messages=[{'role': 'user', 'content': prompt}],
        temperature=0.3,
        json_mode=False,
    )
    try:
        return json.loads(content)
    except Exception:
        return {
            'score': 50,
            'captain_rating': 5,
            'transfer_quality': 5,
            'risk_level': 'medium',
            'summary': 'AI parsing failed'
        }
