import test from 'node:test'
import assert from 'node:assert/strict'
import app from './worker.js'

test('the health route returns JSON', async () => {
  const response = await app.request('/api/health')
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true })
})

test('unknown API paths return 404', async () => {
  assert.equal((await app.request('/api/missing')).status, 404)
})
