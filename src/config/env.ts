export type AppEnvironment = 'development' | 'staging' | 'production';

export interface AppConfig {
  appName: string;
  environment: AppEnvironment;
  version: string;
  buildSha: string;
  buildTime: string;
  satelliteTileUrl: string;
  darkTileUrl: string;
  telemetryEndpoint: string | null;
  diagnosticsEnabled: boolean;
}

const DEFAULT_SATELLITE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const DEFAULT_DARK_TILE_URL =
  'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';

export function sanitizeHttpsUrl(raw: string | undefined, fallback: string): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return fallback;
    return trimmed;
  } catch {
    return fallback;
  }
}

export function sanitizeOptionalHttpsUrl(raw: string | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

export function normalizeEnvironment(raw: string | undefined, isProdMode: boolean): AppEnvironment {
  const normalized = (raw ?? '').trim().toLowerCase();
  if (normalized === 'development' || normalized === 'staging' || normalized === 'production') {
    return normalized;
  }
  return isProdMode ? 'production' : 'development';
}

function getBuildDefine(name: 'version' | 'sha' | 'time', fallback: string): string {
  try {
    if (name === 'version' && typeof __APP_VERSION__ === 'string' && __APP_VERSION__) {
      return __APP_VERSION__;
    }
    if (name === 'sha' && typeof __BUILD_SHA__ === 'string' && __BUILD_SHA__) {
      return __BUILD_SHA__;
    }
    if (name === 'time' && typeof __BUILD_TIME__ === 'string' && __BUILD_TIME__) {
      return __BUILD_TIME__;
    }
  } catch {
    /* ignore when running outside Vite define injection (e.g. Vitest) */
  }
  return fallback;
}

export function getAppConfig(): AppConfig {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : undefined;
  const isProdMode = Boolean(env?.PROD);

  return {
    appName: 'Threat Zone Enterprise',
    environment: normalizeEnvironment(env?.VITE_APP_ENV, isProdMode),
    version: env?.VITE_APP_VERSION?.trim() || getBuildDefine('version', '1.0.0'),
    buildSha: env?.VITE_BUILD_SHA?.trim() || getBuildDefine('sha', 'local'),
    buildTime: getBuildDefine('time', new Date(0).toISOString()),
    satelliteTileUrl: sanitizeHttpsUrl(env?.VITE_SATELLITE_TILE_URL, DEFAULT_SATELLITE_TILE_URL),
    darkTileUrl: sanitizeHttpsUrl(env?.VITE_DARK_TILE_URL, DEFAULT_DARK_TILE_URL),
    telemetryEndpoint: sanitizeOptionalHttpsUrl(env?.VITE_TELEMETRY_ENDPOINT),
    diagnosticsEnabled: env?.VITE_ENABLE_DIAGNOSTICS !== 'false',
  };
}
