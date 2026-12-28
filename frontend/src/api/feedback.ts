import axios from 'axios'
import { BASE_API_URL } from 'constants/api'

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
    await axios.post(`${BASE_API_URL}/feedback`, payload)
    return 'sent'
  } catch (e) {
    const status = (e as { response?: { status?: number } }).response?.status
    return status === 429 ? 'too_many' : 'error'
  }
}
