import { describe, expect, it } from 'vitest';
import {
  buildDecayCsv,
  buildHazardGeoJson,
  buildHazardKml,
  createCircleCoordinates,
  createWindPlumeCoordinates,
  escapeCsvCell,
} from '../gisExport';
import { formatDistance, formatMass, formatPressure, formatSpeed, formatTemp, formatThermalFlux } from '../units';
import { normalizeCoordinates } from '../security';
import { runSimulation } from '../physics';
import { HYDROCARBONS, SCENARIOS } from '../../constants/data';
import { DEFAULT_REGION } from '../../constants/regions';

describe('GIS exports, unit conversions, and coordinate normalization', () => {
  const bleve = SCENARIOS.find((s) => s.type === 'BLEVE')!;
  const propane = HYDROCARBONS.find((h) => h.id === 'propane')!;
  const sim = runSimulation(bleve, propane, 1000, 70, 12, 35, 5, 30, 60, 25, 180);

  it('builds valid GeoJSON FeatureCollection with epicenter, zones, and wind plume', () => {
    const fc = buildHazardGeoJson(sim, bleve, DEFAULT_REGION, propane);
    expect(fc.type).toBe('FeatureCollection');
    // 1 epicenter + 4 blast + 4 thermal + 1 wind plume = 10 features
    expect(fc.features).toHaveLength(10);
    expect(fc.features[0].geometry.type).toBe('Point');
    expect(fc.features.at(-1)?.properties.kind).toBe('wind_dispersion_plume');

    const circle = createCircleCoordinates(DEFAULT_REGION.lat, DEFAULT_REGION.lng, 500, 32);
    expect(circle).toHaveLength(33);
    expect(circle[0]).toEqual(circle[32]);

    const plume = createWindPlumeCoordinates(DEFAULT_REGION.lat, DEFAULT_REGION.lng, 180, 800, 200, 24);
    expect(plume).toHaveLength(25);
  });

  it('builds XML-safe KML and formula-injection-safe CSV', () => {
    const unsafeRegion = { ...DEFAULT_REGION, facility: 'Plant <Alpha> & "Beta"' };
    const kml = buildHazardKml(sim, bleve, unsafeRegion);
    expect(kml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(kml).toContain('&lt;Alpha&gt; &amp; &quot;Beta&quot;');

    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1234')).toBe("'+1234");
    const csv = buildDecayCsv(sim, bleve, DEFAULT_REGION, 30, 60);
    const rows = csv.split('\r\n');
    expect(rows.length).toBeGreaterThan(20);
    expect(rows[1]).toContain('Overpressure (psi)');
  });

  it('formats distances, pressures, fluxes, temperatures, mass, and speed in metric and imperial', () => {
    expect(formatDistance(500, 'metric')).toBe('500 m');
    expect(formatDistance(2500, 'metric')).toBe('2.50 km');
    expect(formatDistance(1000, 'imperial')).toBe('3281 ft');
    expect(formatDistance(5000, 'imperial')).toBe('3.11 mi');

    expect(formatPressure(1, 'metric')).toEqual({ value: '1.00', label: 'bar' });
    expect(formatPressure(1, 'imperial').label).toBe('psi');
    expect(formatThermalFlux(10, 'metric')).toEqual({ value: '10.0', label: 'kW/m²' });
    expect(formatThermalFlux(10, 'imperial').label).toBe('BTU/hr·ft²');
    expect(formatTemp(25, 'metric')).toBe('25 °C');
    expect(formatTemp(25, 'imperial')).toBe('77 °F');
    expect(formatMass(100, 'imperial').label).toBe('lb');
    expect(formatSpeed(60, 'metric')).toBe('60 km/h');
    expect(formatSpeed(60, 'imperial')).toBe('37 mph');
  });

  it('clamps custom geographic coordinates within safe map bounds', () => {
    expect(normalizeCoordinates(95, -200)).toEqual({ lat: 85, lng: -180 });
    expect(normalizeCoordinates(Number.NaN, 72.123456)).toEqual({ lat: 22.348, lng: 72.1235 });
  });
});
