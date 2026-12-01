import { beforeEach, describe, expect, it } from 'vitest';
import { getAppConfig, normalizeEnvironment, sanitizeHttpsUrl, sanitizeOptionalHttpsUrl } from '../../config/env';
import { clearTelemetryEvents, exportDiagnosticsReport, getTelemetryEvents, recordTelemetry } from '../telemetry';

describe('env config and telemetry diagnostics', () => {
  beforeEach(() => {
    clearTelemetryEvents();
  });

  it('sanitizes HTTPS URLs and rejects insecure protocols', () => {
    const fallback = 'https://server.arcgisonline.com/tile/{z}/{y}/{x}';
    expect(sanitizeHttpsUrl('https://tiles.example.com/{z}/{y}/{x}', fallback)).toBe(
      'https://tiles.example.com/{z}/{y}/{x}'
    );
    expect(sanitizeHttpsUrl('http://insecure.example.com', fallback)).toBe(fallback);
    expect(sanitizeHttpsUrl('javascript:alert(1)', fallback)).toBe(fallback);
    expect(sanitizeOptionalHttpsUrl('')).toBeNull();
    expect(sanitizeOptionalHttpsUrl('http://telemetry.local')).toBeNull();
    expect(sanitizeOptionalHttpsUrl('https://telemetry.example.com/ingest')).toBe(
      'https://telemetry.example.com/ingest'
    );
  });

  it('normalizes environment names safely', () => {
    expect(normalizeEnvironment('STAGING', true)).toBe('staging');
    expect(normalizeEnvironment('development', true)).toBe('development');
    expect(normalizeEnvironment('invalid', true)).toBe('production');
    expect(normalizeEnvironment(undefined, false)).toBe('development');
  });

  it('provides valid default AppConfig', () => {
    const cfg = getAppConfig();
    expect(cfg.appName).toBe('Threat Zone Enterprise');
    expect(cfg.satelliteTileUrl.startsWith('https://')).toBe(true);
    expect(cfg.darkTileUrl.startsWith('https://')).toBe(true);
  });

  it('buffers telemetry events with a strict cap and exports diagnostics JSON', () => {
    for (let i = 0; i < 60; i++) {
      recordTelemetry('info', 'test', `event-${i}`);
    }
    const events = getTelemetryEvents();
    expect(events).toHaveLength(50);
    expect(events[0].message).toBe('event-10');
    expect(events[49].message).toBe('event-59');

    const report = JSON.parse(exportDiagnosticsReport()) as {
      service: string;
      recentEvents: unknown[];
    };
    expect(report.service).toBe('Threat Zone Enterprise');
    expect(report.recentEvents).toHaveLength(20);
  });
});
