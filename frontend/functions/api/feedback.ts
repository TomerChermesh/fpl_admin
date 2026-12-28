/**
 * Cloudflare Pages Function: POST /api/feedback.
 *
 * Forwards the note to the backend's POST /feedback, which validates it, rate-limits it and stores it in Mongo.
 * When the backend stores it, this also emails it through Cloudflare Email Sending, so the email secrets live in
 * Cloudflare next to the other apps' and the Heroku backend needs no new settings.
 */

interface Env {
  /** The backend's base URL, the same variable the React build uses */
  REACT_APP_API_URL?: string
  /** Email for each note (all four needed): a token that can send email, its account and the two addresses */
  EMAIL_API_TOKEN?: string
  CF_ACCOUNT_ID?: string
  FEEDBACK_TO?: string
  FEEDBACK_FROM?: string
}

interface Body {
  message?: unknown
  league_id?: unknown
  gw?: unknown
  website?: unknown
}

const notify = async (env: Env, body: Body): Promise<void> => {
  if (!env.EMAIL_API_TOKEN || !env.CF_ACCOUNT_ID || !env.FEEDBACK_TO || !env.FEEDBACK_FROM) return
  const message = String(body.message ?? '').trim().slice(0, 1000)
  const where = [body.league_id ? `League ${body.league_id}` : null, body.gw ? `GW ${body.gw}` : null].filter(Boolean).join(' · ')
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.EMAIL_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.FEEDBACK_FROM,
      to: env.FEEDBACK_TO,
      subject: `FPL Admin feedback: ${message.slice(0, 60)}`,
      text: [`Where: ${where || 'not in a league view'}`, '', message].join('\n'),
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`)
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (!env.REACT_APP_API_URL) return Response.json({ detail: 'unavailable' }, { status: 503 })

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return Response.json({ detail: 'empty' }, { status: 400 })
  }

  const upstream = await fetch(`${env.REACT_APP_API_URL.replace(/\/$/, '')}/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Lets the backend rate-limit per visitor rather than per Cloudflare edge
      'X-Forwarded-For': request.headers.get('CF-Connecting-IP') ?? '',
    },
    body: JSON.stringify(body),
  })

  // Bots get a quiet 200 from the backend without being stored, so only real notes are emailed
  const isBot = typeof body.website === 'string' && body.website.trim() !== ''
  if (upstream.ok && !isBot) {
    await notify(env, body).catch((error) => console.error('feedback email failed:', error))
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json' },
  })
}
