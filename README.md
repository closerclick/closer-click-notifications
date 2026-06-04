# @closerclick/closer-click-notifications

Notificaciones compartidas del ecosistema **Closer Click**. Unifica lo que cada
app reimplementaba por separado (messenger, eco, chess, pronóstico, gymbro):

1. **`createNotifications(config)`** — controlador *data-agnostic* y sin framework:
   permiso del navegador + **preferencias por categoría con scope por app** +
   disparo (`notify`) respetando permiso y prefs. Web Push opcional.
2. **`<closer-click-notifications>`** — Web Component (panel de ajustes): activar
   permiso, togglear cada categoría, sonido y push. Shadow DOM, bilingüe es/en,
   temable por CSS vars (`--ccn-*`). **Sin JS de terceros ni cookies.**
3. **`createVaultPushProvider(...)`** — Web Push (app cerrada) ligado al transporte
   del ecosistema (`closer-click-proxy-client`) y firmado por el vault de identidad.

El ecosistema es mixto Vue/vanilla → la UI va como **custom element** (mismo patrón
que `closer-click-support` / `closer-click-profile` / `closer-click-nav`).

## Instalar

```bash
npm i @closerclick/closer-click-notifications
```

## Uso (controlador + disparo)

```js
import { createNotifications } from '@closerclick/closer-click-notifications'

const notifications = createNotifications({
  storageKey: 'eco',                      // scope: namespacea las prefs por app
  categories: [
    { key: 'replies', label: { es: 'Respuestas', en: 'Replies' }, hint: { es: 'Cuando responden a tu eco.', en: 'When someone replies.' } },
    { key: 'reposts', label: { es: 'Reposts', en: 'Reposts' }, default: true },
  ],
  sound: true,                            // incluye toggle de sonido (default true)
})

// Disparar (no hace nada si falta permiso o la categoría está apagada):
await notifications.notify('replies', {
  title: 'Nueva respuesta',
  body: '@ada respondió tu eco',
  icon: '/icon-192.png',
  tag: 'eco-reply',
  onClick: () => location.assign('/#replies'),
})
```

`notify` usa el Service Worker (`registration.showNotification`) cuando hay uno
activo (mejor en móvil/PWA) y si no `new Notification`. El **sonido** lo controla
la preferencia `sound` (vía el flag `silent` del SO).

## Panel de ajustes (Web Component)

```js
import '@closerclick/closer-click-notifications'   // registra el custom element
```

```html
<closer-click-notifications modal lang="es"></closer-click-notifications>
```

```js
// tras montar, asigná el controlador (propiedad JS, no atributo):
document.querySelector('closer-click-notifications').controller = notifications
```

En Vue 3, configurá `isCustomElement: (tag) => tag.startsWith('closer-click-')` en
`compilerOptions` del plugin de Vue, y enlazá el controlador con un `ref`:

```html
<closer-click-notifications :ref="el => el && (el.controller = notifications)" modal />
```

### Atributos

| Atributo  | Descripción |
|-----------|-------------|
| `modal`   | envuelve en backdrop (click fuera = cerrar, emite `cc-notif-close`) |
| `heading` | título del panel (override) |
| `lang`    | `es` \| `en` \| `auto` (default `auto`) |

### Propiedad JS

- `.controller` — el objeto devuelto por `createNotifications(...)`.

### Eventos (bubbles, composed)

- `cc-notif-change` — `detail { key, value }` (toggle de categoría/sonido).
- `cc-notif-permission` — `detail { permission }` (tras pedir permiso).
- `cc-notif-push` — `detail { enabled }` (toggle de push).
- `cc-notif-close` — cerrar (X o backdrop en modo `modal`).

## Web Push (app cerrada)

```js
import { createNotifications, createVaultPushProvider } from '@closerclick/closer-click-notifications'
import { getWebSocketProxyClient } from '@closerclick/closer-click-proxy-client'
import { Identity } from '@closerclick/closer-click-identity'

const notifications = createNotifications({
  storageKey: 'messenger',
  categories: [ /* … */ ],
  push: createVaultPushProvider({
    proxyClient: () => getWebSocketProxyClient(),
    identity: () => Identity.connect(),     // instancia o getter (async ok)
    storageKey: 'messenger',
  }),
})

// Re-registra la subscription tras cada identify (los endpoints rotan):
await notifications.push.ensureSubscribed()
```

El "timbre" **no transporta contenido**: el Service Worker despierta y la app
reconecta e `identify()` drena la cola cifrada del proxy. La subscription se liga
a la **misma pubkey del vault** usada en `identify`, con un sobre firmado por el vault.

## Tema (CSS custom properties)

```css
closer-click-notifications {
  --ccn-bg: #12161d;
  --ccn-accent: #2dd4bf;
  --ccn-radius: 14px;
}
```

`--ccn-bg`, `--ccn-bg-2..4`, `--ccn-border`, `--ccn-text`, `--ccn-muted`,
`--ccn-accent`, `--ccn-accent-text`, `--ccn-danger`, `--ccn-gold`, `--ccn-radius`,
`--ccn-font`.

## Licencia

MIT
