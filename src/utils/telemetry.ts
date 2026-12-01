import { getAppConfig } from '../config/env';

export type TelemetryLevel = 'info' | 'warn' | 'error' | 'metric';

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  level: TelemetryLevel;
  category: string;
  message: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface WebGLCapability {
  supported: boolean;
  version: 'webgl2' | 'webgl1' | 'none';
  renderer: string;
}

const MAX_EVENTS = 50;
const eventBuffer: TelemetryEvent[] = [];
let initialized = false;

function nextId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function recordTelemetry(
  level: TelemetryLevel,
  category: string,
  message: string,
  metadata?: Record<string, string | number | boolean>
): TelemetryEvent {
  const event: TelemetryEvent = {
    id: nextId(),
    timestamp: new Date().toISOString(),
    level,
    category,
    message: message.slice(0, 500),
    metadata,
  };

  eventBuffer.push(event);
  if (eventBuffer.length > MAX_EVENTS) {
    eventBuffer.shift();
  }

  const config = getAppConfig();
  if (config.telemetryEndpoint && level === 'error' && typeof navigator !== 'undefined') {
    try {
      const payload = JSON.stringify({
        service: 'threat-zone',
        version: config.version,
        buildSha: config.buildSha,
        environment: config.environment,
        event,
      });
      if (typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(config.telemetryEndpoint, blob);
      }
    } catch {
      /* never throw from telemetry transport */
    }
  }

  return event;
}

export function getTelemetryEvents(): readonly TelemetryEvent[] {
  return [...eventBuffer];
}

export function clearTelemetryEvents(): void {
  eventBuffer.length = 0;
}

export function detectWebGLSupport(): WebGLCapability {
  if (typeof document === 'undefined') {
    return { supported: false, version: 'none', renderer: 'ssr-or-node' };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    if (gl2) {
      const debugInfo = gl2.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo
        ? String(gl2.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
        : 'WebGL2 Hardware Context';
      return { supported: true, version: 'webgl2', renderer };
    }
    const gl1 = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl1) {
      return { supported: true, version: 'webgl1', renderer: 'WebGL1 Context' };
    }
  } catch {
    /* ignore context creation errors */
  }
  return { supported: false, version: 'none', renderer: 'unavailable' };
}

export function getNavigationMetrics(): Record<string, number> {
  if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
    return {};
  }
  const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const nav = entries[0];
  if (!nav) return {};
  return {
    domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
    loadCompleteMs: Math.round(nav.loadEventEnd),
    ttfbMs: Math.round(nav.responseStart - nav.requestStart),
  };
}

export function initTelemetry(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const config = getAppConfig();
  recordTelemetry('info', 'lifecycle', 'Application telemetry initialized', {
    version: config.version,
    environment: config.environment,
  });

  window.addEventListener('error', (ev) => {
    recordTelemetry('error', 'runtime', ev.message || 'Unhandled window error', {
      filename: ev.filename ? ev.filename.split('/').pop() ?? 'unknown' : 'unknown',
      lineno: ev.lineno || 0,
    });
  });

  window.addEventListener('unhandledrejection', (ev) => {
    const reason = ev.reason instanceof Error ? ev.reason.message : String(ev.reason ?? 'Unknown rejection');
    recordTelemetry('error', 'promise', reason);
  });

  window.addEventListener(
    'load',
    () => {
      const metrics = getNavigationMetrics();
      if (Object.keys(metrics).length > 0) {
        recordTelemetry('metric', 'performance', 'Initial page load timing', metrics);
      }
    },
    { once: true }
  );
}

export function exportDiagnosticsReport(): string {
  const config = getAppConfig();
  const webgl = detectWebGLSupport();
  const navMetrics = getNavigationMetrics();
  const online = typeof navigator !== 'undefined' ? navigator.onLine : true;

  return JSON.stringify(
    {
      service: config.appName,
      version: config.version,
      buildSha: config.buildSha,
      buildTime: config.buildTime,
      environment: config.environment,
      online,
      webgl,
      performance: navMetrics,
      recentEvents: eventBuffer.slice(-20),
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
}
