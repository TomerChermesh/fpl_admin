import axios from 'axios'
import { BASE_API_URL } from 'constants/api'

/** The backend's VAPID public key, or null when push isn't set up on the server. */
export const getPushPublicKey = async (): Promise<string | null> => {
  try {
    const { data } = await axios.get<{ key: string }>(`${BASE_API_URL}/notifications/public-key`)
    return data.key || null
  } catch {
    return null
  }
}

export type NotificationTopics = { deadline: boolean; results: boolean }

export const savePushSubscription = async (subscription: PushSubscription, topics: NotificationTopics): Promise<void> => {
  await axios.post(`${BASE_API_URL}/notifications/subscribe`, { ...subscription.toJSON(), topics })
}

export const removePushSubscription = async (endpoint: string): Promise<void> => {
  await axios.post(`${BASE_API_URL}/notifications/unsubscribe`, { endpoint })
}
