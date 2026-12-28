import axios from 'axios'

export interface FeedbackPayload {
  message: string
  league_id?: number | null
  gw?: number | null
  /** Hidden field; people leave it empty */
  website?: string
}

export type FeedbackResult = 'sent' | 'too_many' | 'error'

export const sendFeedback = async (payload: FeedbackPayload): Promise<FeedbackResult> => {
  try {
    // Same-origin Pages Function: it forwards to the backend and emails the note (frontend/functions/api/feedback.ts)
    await axios.post('/api/feedback', payload)
    return 'sent'
  } catch (e) {
    const status = (e as { response?: { status?: number } }).response?.status
    return status === 429 ? 'too_many' : 'error'
  }
}
