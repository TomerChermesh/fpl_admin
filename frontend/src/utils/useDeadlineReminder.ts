import * as React from 'react'
import { getPushPublicKey, removePushSubscription, savePushSubscription } from 'api/notifications'
import { isIosDevice } from 'utils/install'
import { pushSupport, urlBase64ToUint8Array, type PushSupport } from 'utils/pushSupport'

const SW_URL = '/sw.js'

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

export type ReminderError = 'server' | 'denied' | 'failed' | null

/**
 * State and actions for the deadline reminder: whether this device is subscribed,
 * and turning it on (asks for permission, subscribes, tells the backend) or off.
 */
export const useDeadlineReminder = () => {
  const [support, setSupport] = React.useState<PushSupport>(currentSupport)
  const [enabled, setEnabled] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<ReminderError>(null)

  React.useEffect(() => {
    if (support !== 'ready' && support !== 'blocked') return
    let cancelled = false
    registration()
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => !cancelled && setEnabled(Boolean(sub)))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [support])

  const turnOn = async () => {
    setBusy(true)
    setError(null)
    try {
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
      const reg = await registration()
      await navigator.serviceWorker.ready
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) }))
      await savePushSubscription(sub)
      setEnabled(true)
    } catch (e) {
      console.error('Turning on the reminder failed:', e)
      setError('failed')
    } finally {
      setBusy(false)
    }
  }

  const turnOff = async () => {
    setBusy(true)
    setError(null)
    try {
      const reg = await registration()
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        await removePushSubscription(sub.endpoint).catch(() => undefined)
        await sub.unsubscribe()
      }
      setEnabled(false)
    } catch (e) {
      console.error('Turning off the reminder failed:', e)
      setError('failed')
    } finally {
      setBusy(false)
    }
  }

  return { support, enabled, busy, error, turnOn, turnOff }
}
