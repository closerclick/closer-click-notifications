// Smoke test (Node, sin DOM): el módulo debe importar y el controlador operar
// sin navegador (permiso 'unsupported', notify no lanza, prefs en memoria).
import assert from 'node:assert'
import { createNotifications, createVaultPushProvider, CloserClickNotifications } from '../src/index.js'

let failed = 0
const ok = (name, fn) => { try { fn(); console.log('  ✓', name) } catch (e) { failed++; console.error('  ✗', name, '\n   ', e.message) } }

ok('exports presentes', () => {
  assert.equal(typeof createNotifications, 'function')
  assert.equal(typeof createVaultPushProvider, 'function')
  assert.equal(typeof CloserClickNotifications, 'function')
})

const ctrl = createNotifications({
  storageKey: 'smoke',
  categories: [
    { key: 'a', label: { es: 'A', en: 'A' } },
    { key: 'b', label: 'B', default: false },
  ],
})

ok('defaults por categoría', () => {
  assert.equal(ctrl.get('a'), true)
  assert.equal(ctrl.get('b'), false)
  assert.equal(ctrl.soundEnabled, true)
})

ok('set / shouldNotify', () => {
  ctrl.set('a', false)
  assert.equal(ctrl.get('a'), false)
  assert.equal(ctrl.shouldNotify('a'), false)
  assert.equal(ctrl.shouldNotify('b'), false)
  ctrl.set('b', true)
  assert.equal(ctrl.shouldNotify('b'), true)
})

ok('set ignora claves desconocidas', () => {
  ctrl.set('zzz', true)
  assert.equal(ctrl.get('zzz'), undefined)
})

ok('sin navegador: unsupported / notify null', async () => {
  assert.equal(ctrl.permission(), 'unsupported')
  assert.equal(ctrl.supported, false)
  const r = await ctrl.notify('b', { title: 'hi' })
  assert.equal(r, null)
})

ok('subscribe se dispara en set', () => {
  let n = 0
  const off = ctrl.subscribe(() => { n++ })
  ctrl.set('a', true)
  assert.equal(n, 1)
  off()
  ctrl.set('a', false)
  assert.equal(n, 1)
})

ok('createVaultPushProvider expone la API', () => {
  const p = createVaultPushProvider({ proxyClient: {}, identity: {}, storageKey: 'smoke' })
  for (const m of ['supported', 'isEnabled', 'busy', 'error', 'enable', 'disable', 'ensureSubscribed']) {
    assert.equal(typeof p[m], 'function', 'falta ' + m)
  }
  assert.equal(p.supported(), false) // sin navegador
})

ok('push integrado en el controlador', () => {
  const pushed = createNotifications({
    storageKey: 'smoke2',
    categories: [{ key: 'x', label: 'X' }],
    push: createVaultPushProvider({ proxyClient: {}, identity: {}, storageKey: 'smoke2' }),
  })
  assert.ok(pushed.push)
  assert.equal(pushed.push.enabled, false)
  assert.equal(typeof pushed.push.enable, 'function')
})

console.log(failed ? `\n${failed} fallo(s)` : '\nOK')
process.exit(failed ? 1 : 0)
