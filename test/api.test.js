import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { unstable_startWorker } from 'wrangler'

let worker
let shop
const call = async (path, { method = 'GET', body, cookie, type = 'application/json', ip = '10.0.0.1' } = {}) => {
  const r = await worker.fetch(`http://localhost/api${path}`, {
    method,
    headers: { 'cf-connecting-ip': ip, ...(body && { 'content-type': type }), ...(cookie && { cookie }) },
    body: body && JSON.stringify(body)
  })
  return { status: r.status, data: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] }
}
const post = (path, body, more) => call(path, { method: 'POST', body, ...more })
const person = { shoot: 1, name: 'Тест', phone: '+380 44 000 00 01', agree: true }
const free = async (date) => (await call('/shop')).data.days.find((d) => d.date === date).slots

before(async () => {
  worker = await unstable_startWorker({
    config: 'wrangler.jsonc',
    bindings: { ADMIN_PASSWORD: { type: 'plain_text', value: 'test-password' } },
    dev: { persist: false, server: { port: 0 }, inspector: false, logLevel: 'error' }
  })
  shop = (await call('/shop')).data
})
after(() => worker.dispose())

test('two people want the same hour, one gets it, a cancel frees it once', async () => {
  const { date } = shop.days[3]
  const all = await Promise.all([1, 2].map(() => post('/bookings', { ...person, date, slot: 13 })))
  assert.deepEqual(all.map((r) => r.status).sort(), [201, 409])
  assert.equal(all.find((r) => r.status === 409).data.error, 'slot_gone')
  assert.deepEqual(await free(date), [10, 16])
  const { token } = all.find((r) => r.status === 201).data
  const row = (await call(`/bookings/${token}`)).data
  assert.equal(row.price, 3800)
  assert.equal(row.phone, undefined)
  assert.equal((await post(`/bookings/${token}/cancel`, {})).status, 200)
  assert.equal((await post(`/bookings/${token}/cancel`, {})).status, 409)
  assert.deepEqual(await free(date), [10, 13, 16])
  assert.equal((await post('/bookings', { ...person, date, slot: 13 })).status, 201)
})

test('bad input is refused', async () => {
  assert.deepEqual(Object.keys((await post('/bookings', { phone: 'abc' }, { ip: '10.0.0.3' })).data.fields).sort(), ['agree', 'name', 'phone', 'slot'])
  const good = { ...person, date: shop.days[1].date, slot: 10 }
  for (const date of ['2020-01-01', '2999-01-01', 'zzz']) assert.equal((await post('/bookings', { ...good, date }, { ip: '10.0.0.3' })).data.error, 'slot_gone')
  assert.equal((await post('/bookings', { ...good, slot: 11 }, { ip: '10.0.0.3' })).status, 422)
  assert.equal((await post('/bookings', { ...good, shoot: 99 }, { ip: '10.0.0.3' })).data.error, 'shoot_gone')
  assert.equal((await call('/bookings', { method: 'POST', body: good, type: 'text/plain' })).status, 415)
})

test('admin needs the password, moves bookings along and changes prices', async () => {
  assert.equal((await call('/admin/board')).status, 401)
  assert.equal((await call('/admin/board', { cookie: `proiavka_admin=${Date.now() + 1e6}.${'0'.repeat(64)}` })).status, 401)
  assert.equal((await post('/admin/login', { password: 'nope' })).status, 401)
  const { cookie } = await post('/admin/login', { password: 'test-password' })
  const { token } = (await post('/bookings', { ...person, date: shop.days[5].date, slot: 16 }, { ip: '10.0.0.4' })).data
  const row = (await call('/admin/board', { cookie })).data.bookings.find((o) => o.token === token)
  const set = (status) => call(`/admin/bookings/${row.id}`, { method: 'PATCH', body: { status }, cookie })
  assert.equal((await set('shot')).status, 200)
  assert.equal((await post(`/bookings/${token}/cancel`, {})).status, 409)
  assert.equal((await set('cancelled')).status, 200)
  assert.equal((await set('new')).status, 422)
  const save = (body) => call('/admin/shoots/4', { method: 'PATCH', body, cookie })
  assert.equal((await save({ price: 0, minutes: 60, frames: 5, is_active: true })).status, 422)
  assert.equal((await save({ price: 100, minutes: 60, frames: 5, is_active: false })).status, 200)
  assert.ok(!(await call('/shop')).data.shoots.some((s) => s.id === 4))
})
