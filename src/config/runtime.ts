// #region runtime-config
export interface AppConfig {
  ENVIRONMENT: string
  API_BASE_URL: string
  RATES_URL: string
  /** true: the built-in fake server answers. false: calls go to a real API at API_BASE_URL */
  USE_MOCK_API: boolean
}

declare global {
  interface Window {
    __APP_CONFIG__?: Partial<AppConfig>
  }
}

/** Fail loudly: a clear message beats an empty screen. */
export function readConfig(source = window.__APP_CONFIG__): AppConfig {
  if (!source?.API_BASE_URL) {
    throw new Error('API address is not configured. Set API_BASE_URL in config.js, then refresh.')
  }
  return {
    ENVIRONMENT: source.ENVIRONMENT ?? 'unknown',
    API_BASE_URL: source.API_BASE_URL,
    RATES_URL: source.RATES_URL ?? '',
    USE_MOCK_API: source.USE_MOCK_API ?? true,
  }
}
// #endregion runtime-config
