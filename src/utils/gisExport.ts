import type { Hydrocarbon, IndianRegion, ScenarioPreset, SimulationResult } from '../types/physics';
import { getOverpressureAtDistance, getThermalFluxAtDistance } from './physics';

const EARTH_RADIUS_M = 6371000;

function destinationPoint(lat: number, lng: number, bearingDeg: number, distanceM: number): [number, number] {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const brng = (bearingDeg * Math.PI) / 180;
  const dByR = distanceM / EARTH_RADIUS_M;

  const newLat = Math.asin(
    Math.sin(latRad) * Math.cos(dByR) + Math.cos(latRad) * Math.sin(dByR) * Math.cos(brng)
  );
  const newLng =
    lngRad +
    Math.atan2(
      Math.sin(brng) * Math.sin(dByR) * Math.cos(latRad),
      Math.cos(dByR) - Math.sin(latRad) * Math.sin(newLat)
    );

  return [
    Math.round(((newLng * 180) / Math.PI) * 1e6) / 1e6,
    Math.round(((newLat * 180) / Math.PI) * 1e6) / 1e6,
  ];
}

export function createCircleCoordinates(lat: number, lng: number, radiusM: number, segments = 64): number[][] {
  const coords: number[][] = [];
  const safeRadius = Math.max(1, radiusM);
  for (let i = 0; i <= segments; i++) {
    const bearing = (i / segments) * 360;
    coords.push(destinationPoint(lat, lng, bearing, safeRadius));
  }
  return coords;
}

export function createWindPlumeCoordinates(
  lat: number,
  lng: number,
  windDirectionDeg: number,
  downwindReachM: number,
  crosswindHalfWidthM: number,
  segments = 48
): number[][] {
  const coords: number[][] = [];
  const dirRad = (windDirectionDeg * Math.PI) / 180;
  const latScale = 1 / ((Math.PI / 180) * EARTH_RADIUS_M);
  const lngScale = 1 / ((Math.PI / 180) * EARTH_RADIUS_M * Math.cos((lat * Math.PI) / 180));

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * 2 * Math.PI;
    // Teardrop / downwind-elongated ellipse originating at epicenter
    const along = ((1 + Math.cos(theta)) / 2) * downwindReachM;
    const cross = Math.sin(theta) * crosswindHalfWidthM * (0.45 + 0.55 * ((1 + Math.cos(theta)) / 2));

    const northM = along * Math.cos(dirRad) - cross * Math.sin(dirRad);
    const eastM = along * Math.sin(dirRad) + cross * Math.cos(dirRad);

    coords.push([
      Math.round((lng + eastM * lngScale) * 1e6) / 1e6,
      Math.round((lat + northM * latScale) * 1e6) / 1e6,
    ]);
  }
  return coords;
}

export interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  metadata: Record<string, string | number>;
  features: Array<{
    type: 'Feature';
    properties: Record<string, string | number>;
    geometry: {
      type: 'Point' | 'Polygon';
      coordinates: number[] | number[][][];
    };
  }>;
}

export function buildHazardGeoJson(
  result: SimulationResult,
  scenario: ScenarioPreset,
  region: IndianRegion,
  hydrocarbon: Hydrocarbon
): GeoJsonFeatureCollection {
  const features: GeoJsonFeatureCollection['features'] = [
    {
      type: 'Feature',
      properties: {
        kind: 'epicenter',
        facility: region.facility,
        site: region.name,
        state: region.state,
        scenario: scenario.name,
        model: scenario.type,
        fuel: `${hydrocarbon.name} (${hydrocarbon.formula})`,
        tntMassKg: result.tntMass,
        blastEnergyMj: result.blastEnergy,
      },
      geometry: {
        type: 'Point',
        coordinates: [region.lng, region.lat],
      },
    },
  ];

  for (const zone of result.overpressureZones) {
    features.push({
      type: 'Feature',
      properties: {
        kind: 'overpressure_zone',
        zone: zone.zone,
        label: zone.label,
        thresholdBar: zone.threshold,
        thresholdPsi: zone.thresholdPsi ?? Math.round(zone.threshold * 14.5038 * 100) / 100,
        radiusMeters: zone.radius,
        stroke: zone.color,
        fill: zone.color,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [createCircleCoordinates(region.lat, region.lng, zone.radius)],
      },
    });
  }

  for (const zone of result.thermalZones) {
    features.push({
      type: 'Feature',
      properties: {
        kind: 'thermal_zone',
        zone: zone.zone,
        label: zone.label,
        thresholdKwM2: zone.threshold,
        radiusMeters: zone.radius,
        stroke: zone.color,
        fill: zone.color,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [createCircleCoordinates(region.lat, region.lng, zone.radius)],
      },
    });
  }

  if (result.windPlume) {
    features.push({
      type: 'Feature',
      properties: {
        kind: 'wind_dispersion_plume',
        windSpeedKph: result.windPlume.windSpeedKph,
        windDirectionDeg: result.windPlume.windDirectionDeg,
        downwindReachM: result.windPlume.downwindReachM,
        lflBoundaryM: result.windPlume.lflBoundaryM,
        stroke: '#F59E0B',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          createWindPlumeCoordinates(
            region.lat,
            region.lng,
            result.windPlume.windDirectionDeg,
            result.windPlume.downwindReachM,
            result.windPlume.crosswindHalfWidthM
          ),
        ],
      },
    });
  }

  return {
    type: 'FeatureCollection',
    metadata: {
      generator: 'Threat Zone Enterprise',
      generatedAt: new Date().toISOString(),
      disclaimer: 'For emergency pre-planning and educational visualization only; not a certified QRA replacement.',
    },
    features,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hexToKmlColor(hex: string, alphaHex = '66'): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `${alphaHex}0000ff`;
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  // KML uses aabbggrr
  return `${alphaHex}${b}${g}${r}`.toLowerCase();
}

export function buildHazardKml(
  result: SimulationResult,
  scenario: ScenarioPreset,
  region: IndianRegion
): string {
  const activeZones = result.thermalZones.length > 0 ? result.thermalZones : result.overpressureZones;
  const placemarks = activeZones
    .map((zone) => {
      const ring = createCircleCoordinates(region.lat, region.lng, zone.radius)
        .map(([lng, lat]) => `${lng},${lat},0`)
        .join(' ');
      const styleColor = hexToKmlColor(zone.color, '55');
      const lineColor = hexToKmlColor(zone.color, 'ff');
      return `    <Placemark>
      <name>${escapeXml(zone.label)} (${zone.radius} m)</name>
      <description>${escapeXml(zone.description)}</description>
      <Style>
        <LineStyle><color>${lineColor}</color><width>2</width></LineStyle>
        <PolyStyle><color>${styleColor}</color></PolyStyle>
      </Style>
      <Polygon>
        <outerBoundaryIs><LinearRing><coordinates>${ring}</coordinates></LinearRing></outerBoundaryIs>
      </Polygon>
    </Placemark>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${escapeXml(`Threat Zone - ${region.facility} (${scenario.name})`)}</name>
    <Placemark>
      <name>${escapeXml(region.facility)} Epicenter</name>
      <description>${escapeXml(`Model: ${scenario.type} | TNT Eq: ${result.tntTons.toFixed(3)} tons`)}</description>
      <Point><coordinates>${region.lng},${region.lat},0</coordinates></Point>
    </Placemark>
${placemarks}
  </Document>
</kml>`;
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildDecayCsv(
  result: SimulationResult,
  scenario: ScenarioPreset,
  region: IndianRegion,
  ambientTemp: number,
  humidity: number
): string {
  const lines: string[] = [
    ['Threat Zone Consequence Export', region.facility, scenario.name, scenario.type]
      .map(escapeCsvCell)
      .join(','),
    ['Distance (m)', 'Overpressure (bar)', 'Overpressure (psi)', 'Thermal Flux (kW/m2)']
      .map(escapeCsvCell)
      .join(','),
  ];

  const maxR = Math.max(
    ...result.overpressureZones.map((z) => z.radius),
    ...result.thermalZones.map((z) => z.radius),
    100
  );
  const hasThermal = result.thermalZones.length > 0 && result.fireballDiameter > 0;
  const steps = 40;
  const start = Math.max(5, Math.round(maxR * 0.05));
  const end = Math.round(maxR * 1.4);
  const step = Math.max(1, (end - start) / steps);

  for (let d = start; d <= end; d += step) {
    const dist = Math.round(d);
    const bar = getOverpressureAtDistance(dist, result.tntMass);
    const psi = bar * 14.5038;
    const flux = hasThermal
      ? getThermalFluxAtDistance(
          dist,
          result.fireballDiameter,
          result.surfaceEmissivePower,
          ambientTemp,
          humidity / 100
        )
      : 0;
    lines.push([dist, bar.toFixed(4), psi.toFixed(2), flux.toFixed(2)].map(escapeCsvCell).join(','));
  }

  return lines.join('\r\n');
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
