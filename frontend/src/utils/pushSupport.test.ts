import { pushSupport, urlBase64ToUint8Array } from 'utils/pushSupport'

const desktop = {
  hasServiceWorker: true,
  hasPushManager: true,
  hasNotification: true,
  permission: 'default' as const,
  isIos: false,
  standalone: false,
}

describe('pushSupport', () => {
  it('is ready in a desktop browser with push', () => expect(pushSupport(desktop)).toBe('ready'))
  it('asks iPhone Safari to add the site to the Home Screen first', () => {
    expect(pushSupport({ ...desktop, isIos: true, hasPushManager: false })).toBe('needs-install')
  })
  it('is ready on iPhone once running from the Home Screen', () => {
    expect(pushSupport({ ...desktop, isIos: true, standalone: true })).toBe('ready')
  })
  it('reports blocked notifications', () => expect(pushSupport({ ...desktop, permission: 'denied' })).toBe('blocked'))
  it('reports browsers without push', () => expect(pushSupport({ ...desktop, hasPushManager: false })).toBe('unsupported'))
})

describe('urlBase64ToUint8Array', () => {
  it('decodes url-safe base64 without padding', () => {
    expect(Array.from(urlBase64ToUint8Array('-_8'))).toEqual([251, 255])
  })
})
