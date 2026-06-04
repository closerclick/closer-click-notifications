/** Texto bilingüe o plano. */
export type LocalizedText = string | { es?: string; en?: string }

export interface NotificationCategory {
  /** Clave estable de la categoría (se persiste en prefs). */
  key: string
  /** Etiqueta visible (bilingüe o plana). */
  label: LocalizedText
  /** Ayuda opcional bajo la etiqueta. */
  hint?: LocalizedText
  /** Valor por defecto (default: true = notifica). */
  default?: boolean
}

export interface NotifyOptions extends NotificationOptions {
  title?: string
  /** Handler de click (solo vía `new Notification`, no SW). */
  onClick?: (e: Event) => void
}

/** Provider de Web Push que la app inyecta (ver createVaultPushProvider). */
export interface PushProvider {
  supported?: () => boolean
  isEnabled?: () => boolean
  busy?: (() => boolean) | boolean
  error?: (() => string) | string
  enable?: () => Promise<boolean>
  disable?: () => Promise<boolean>
  ensureSubscribed?: () => Promise<void>
}

export interface NotificationsConfig {
  /** Namespace por app (scope de las preferencias). */
  storageKey: string
  categories: NotificationCategory[]
  /** Incluir preferencia/toggle de sonido (default: true). */
  sound?: boolean
  /** Web Push opcional. */
  push?: PushProvider
}

export interface NotificationsController {
  readonly storageKey: string
  readonly categories: NotificationCategory[]
  readonly hasSound: boolean
  readonly prefs: Record<string, boolean>
  readonly supported: boolean
  readonly soundEnabled: boolean
  permission(): NotificationPermission | 'unsupported'
  requestPermission(): Promise<NotificationPermission | 'unsupported'>
  shouldNotify(key?: string): boolean
  notify(key: string, opts?: NotifyOptions): Promise<Notification | null>
  get(key: string): boolean
  set(key: string, val: boolean): void
  subscribe(fn: () => void): () => void
  push: null | {
    readonly supported: boolean
    readonly enabled: boolean
    readonly busy: boolean
    readonly error: string
    enable(): Promise<boolean>
    disable(): Promise<boolean>
    ensureSubscribed(): Promise<void>
  }
}

/** Crea el controlador de notificaciones (data-agnostic, sin framework). */
export function createNotifications(config: NotificationsConfig): NotificationsController

export interface VaultPushProviderConfig {
  /** Cliente proxy del ecosistema (o getter) con enablePush/disablePush. */
  proxyClient: any | (() => any)
  /** Instancia Identity del vault (o getter, puede ser async). */
  identity: any | (() => any | Promise<any>)
  /** Namespace del flag local (por app). */
  storageKey?: string
}

/** Provider de Web Push concreto (todos los miembros son funciones llamables). */
export interface VaultPushProvider {
  supported(): boolean
  isEnabled(): boolean
  busy(): boolean
  error(): string
  enable(): Promise<boolean>
  disable(): Promise<boolean>
  ensureSubscribed(): Promise<void>
}

/** Provider de Web Push ligado al vault + proxy del ecosistema. */
export function createVaultPushProvider(cfg: VaultPushProviderConfig): VaultPushProvider

export class CloserClickNotifications extends HTMLElement {
  controller: NotificationsController | null
}

export default CloserClickNotifications

declare global {
  interface HTMLElementTagNameMap {
    'closer-click-notifications': CloserClickNotifications
  }
}
