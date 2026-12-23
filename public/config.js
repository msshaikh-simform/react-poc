// Runtime configuration. Edit this file per environment; no rebuild needed.
// Never put secrets here: the browser downloads it.
window.__APP_CONFIG__ = {
  ENVIRONMENT: 'local',
  API_BASE_URL: '/api',
  USE_MOCK_API: true, // false = call a real API at API_BASE_URL
  RATES_URL: 'https://open.er-api.com/v6/latest/USD',
}
