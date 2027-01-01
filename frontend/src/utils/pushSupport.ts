/** Whether this browser can get the deadline reminder, and what's stopping it if not. */
export type PushSupport =
  | 'ready' // can subscribe now
  | 'needs-install' // iPhone/iPad in Safari: web push only works once the site is on the Home Screen
  | 'blocked' // the person blocked notifications for this site
  | 'unsupported' // no service worker or push in this browser

export interface PushEnv {
  hasServiceWorker: boolean
  hasPushManager: boolean
  hasNotification: boolean
  permission: NotificationPermission | 'unknown'
  isIos: boolean
  standalone: boolean
}

export const pushSupport = (env: PushEnv): PushSupport => {
  // iOS Safari hides PushManager until the site runs from the Home Screen
  if (env.isIos && !env.standalone) return 'needs-install'
  if (!env.hasServiceWorker || !env.hasPushManager || !env.hasNotification) return 'unsupported'
  if (env.permission === 'denied') return 'blocked'
  return 'ready'
}

/** The VAPID key as the bytes `PushManager.subscribe` expects. */
export const urlBase64ToUint8Array = (base64: string): Uint8Array<ArrayBuffer> => {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const normal = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(normal)
  const out = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}
