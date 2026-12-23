import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { resetDb } from '../mocks/db'
import { handlers } from '../mocks/handlers'
import { simulation } from '../mocks/simulation'
import { useSession } from '../shared/store/session'

// Same fake server as the browser, running inside the test process
const server = setupServer(...handlers)

window.__APP_CONFIG__ = { API_BASE_URL: '/api', ENVIRONMENT: 'test' }

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  resetDb()
  localStorage.clear()
  useSession.getState().clear()
  Object.assign(simulation, { latencyMs: 0, failNext: false, serverDown: false, expireToken: false, emptyList: false })
})
afterAll(() => server.close())
simulation.latencyMs = 0
