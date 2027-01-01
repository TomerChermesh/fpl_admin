import * as React from 'react'
import { getPushPublicKey, removePushSubscription, savePushSubscription, type NotificationTopics } from 'api/notifications'
import { isIosDevice } from 'utils/install'
import { pushSupport, urlBase64ToUint8Array, type PushSupport } from 'utils/pushSupport'

const SW_URL = '/sw.js'
const TOPICS_KEY = 'fpl-admin-notification-topics'
const OFF: NotificationTopics = { deadline: false, results: false }

const currentSupport = (): PushSupport =>
  pushSupport({
    hasServiceWorker: 'serviceWorker' in navigator,
    hasPushManager: 'PushManager' in window,
    hasNotification: 'Notification' in window,
    permission: 'Notification' in window ? Notification.permission : 'unknown',
    isIos: isIosDevice(navigator.userAgent, navigator.platform, navigator.maxTouchPoints),
    standalone:
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
  })

const registration = () => navigator.serviceWorker.register(SW_URL)

const savedTopics = (): NotificationTopics => {
  try {
    const raw = JSON.parse(localStorage.getItem(TOPICS_KEY) || 'null')
    if (raw && typeof raw === 'object') return { deadline: raw.deadline !== false, results: raw.results !== false }
  } catch {
    /* storage unavailable */
  }
  return { deadline: true, results: true }
}

const storeTopics = (t: NotificationTopics) => {
  try {
    localStorage.setItem(TOPICS_KEY, JSON.stringify(t))
  } catch {
    /* storage unavailable */
  }
}

export type NotificationError = 'server' | 'denied' | 'failed' | null
export type NotificationTopic = keyof NotificationTopics

/**
 * The two gameweek notifications on this device: an hour after the deadline, and when every game is played.
 * Turning the first one on asks for permission and subscribes; turning both off unsubscribes.
 */
export const useGameweekNotifications = () => {
  const [support, setSupport] = React.useState<PushSupport>(currentSupport)
  const [topics, setTopics] = React.useState<NotificationTopics>(OFF)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<NotificationError>(null)

  React.useEffect(() => {
    if (support !== 'ready' && support !== 'blocked') return
    let cancelled = false
    registration()
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => !cancelled && setTopics(sub ? savedTopics() : OFF))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [support])

  const setTopic = async (topic: NotificationTopic, on: boolean) => {
    const next = { ...topics, [topic]: on }
    setBusy(true)
    setError(null)
    try {
      const reg = await registration()
      let sub = await reg.pushManager.getSubscription()
      if (!next.deadline && !next.results) {
        if (sub) {
          await removePushSubscription(sub.endpoint).catch(() => undefined)
          await sub.unsubscribe()
        }
      } else {
        if (!sub) {
          const key = await getPushPublicKey()
          if (!key) {
            setError('server')
            return
          }
          const permission = await Notification.requestPermission()
          if (permission !== 'granted') {
            setSupport(currentSupport())
            setError(permission === 'denied' ? 'denied' : null)
            return
          }
          await navigator.serviceWorker.ready
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) })
        }
        await savePushSubscription(sub, next)
      }
      storeTopics(next.deadline || next.results ? next : { deadline: true, results: true })
      setTopics(next)
    } catch (e) {
      console.error('Changing notifications failed:', e)
      setError('failed')
    } finally {
      setBusy(false)
    }
  }

  return { support, topics, busy, error, setTopic }
}
