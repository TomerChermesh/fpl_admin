import os
import json
import requests
from typing import List, Dict, Any, Optional

OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'


def _call_openai(messages: list, temperature: float = 0.35, json_mode: bool = True) -> str:
    api_key = os.getenv('OPENAI_API_KEY', '').strip()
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

    ctx = templatiness_ctx or {}
    jac_l = float(ctx.get('xi_jaccard_avg_league') or 0)
    jac_t10 = float(ctx.get('xi_jaccard_avg_top10') or 0)
    tform = ctx.get('template_formation') or '—'
    tnames = ctx.get('template_players') or []
    template_line = f"Formation {tform}: {', '.join(n for n in tnames if n)}" if tnames else 'Template XI unavailable'

    system_prompt = """\
You are a sharp, witty FPL (Fantasy Premier League) tactical analyst. \
Your job is to score how interesting or boring a specific gameweek is for a mini-league, \
based purely on captain diversity, chip activity, and how differential the captain choices are \
relative to global FPL ownership.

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

templatiness (0–10):
  How similar starting XIs are across the league (cookie-cutter / "template" league).
  Use the supplied Jaccard averages: league-wide and top-10-by-standings.
  0–2 → XIs diverge a lot; managers are running different shapes and picks.
  3–4 → Moderate overlap; some hive-mind but plenty of variety.
  5–6 → Noticeable template behaviour; core picks repeat across many teams.
  7–8 → Strong overlap; most teams share a big chunk of the same XI.
  9–10 → Near-clone XIs; the league is basically one mega-template (often top teams too).

total_interest_score (0–100):
  Weighted formula: (captain_diversity × 4.5) + (differentials_captains × 3.0) + (chips_usability × 2.0) + ((10 − templatiness) × 0.5)
  Round to nearest integer. Do NOT just average — use this exact formula.
  Higher templatiness (more similar XIs) lowers the score via (10 − templatiness).

verdict:
  "boring"      → total_interest_score 0–39
  "ok"          → total_interest_score 40–59
  "interesting" → total_interest_score 60–79
  "spicy"       → total_interest_score 80–100

summary:
  1–2 punchy, witty sentences capturing the tactical story of this gameweek.
  Reference specific players or chip patterns where relevant.
  Keep it sharp and opinionated — no corporate waffle.

Return ONLY valid JSON with these exact fields:
captain_diversity, chips_usability, differentials_captains, templatiness, total_interest_score, summary, verdict\
"""

    user_prompt = f"""\
Analyze GW{gw_number} for a mini-league with {total_teams} teams. \
Total chip usage this week: {total_chips_used} teams ({chips_pct}% of league).

Captain choices (ranked by count):
{captain_text}

Chips activated:
{chips_text}

Starting XI similarity (Jaccard index, 0–1 mean over all team pairs; higher = more alike):
- League-wide average: {jac_l}
- Among current top 10 in the standings: {jac_t10}

League "template XI" (most-started valid formation this GW): {template_line}

Score this gameweek. Remember: captain_diversity carries the most weight in total_interest_score; templatiness pulls the score down when everyone runs the same XI.\
"""

    content = _call_openai(
        messages=[
            {'role': 'system', 'content': system_prompt},
            {'role': 'user', 'content': user_prompt},
        ],
        temperature=0.35,
    )
    try:
        out = json.loads(content)
        if isinstance(out, dict) and 'templatiness' not in out:
            out['templatiness'] = 5.0
        return out
    except Exception:
        return {
            'captain_diversity': 5.0,
            'chips_usability': 5.0,
            'differentials_captains': 5.0,
            'templatiness': 5.0,
            'total_interest_score': 50,
            'summary': 'Analysis unavailable.',
            'verdict': 'ok',
        }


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
