import type { UnitSystem } from '../types/physics';

export function formatDistance(meters: number, unit: UnitSystem): string {
  if (!Number.isFinite(meters) || meters < 0) return unit === 'imperial' ? '0 ft' : '0 m';
  if (unit === 'imperial') {
    const feet = meters * 3.28084;
    if (feet >= 5280) {
      return `${(feet / 5280).toFixed(2)} mi`;
    }
    return `${feet.toFixed(0)} ft`;
  }
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${meters.toFixed(0)} m`;
}

export function formatPressure(bar: number, unit: UnitSystem): { value: string; label: string } {
  const safeBar = Number.isFinite(bar) ? bar : 0;
  if (unit === 'imperial') {
    return { value: (safeBar * 14.5038).toFixed(2), label: 'psi' };
  }
  return { value: safeBar.toFixed(2), label: 'bar' };
}

export function formatThermalFlux(kwM2: number, unit: UnitSystem): { value: string; label: string } {
  const safe = Number.isFinite(kwM2) ? kwM2 : 0;
  if (unit === 'imperial') {
    // 1 kW/m² = 317.0 BTU/(hr·ft²)
    return { value: Math.round(safe * 317.0).toLocaleString(), label: 'BTU/hr·ft²' };
  }
  return { value: safe.toFixed(1), label: 'kW/m²' };
}

export function formatTemp(celsius: number, unit: UnitSystem): string {
  if (!Number.isFinite(celsius)) return unit === 'imperial' ? '32 °F' : '0 °C';
  if (unit === 'imperial') {
    return `${((celsius * 9) / 5 + 32).toFixed(0)} °F`;
  }
  return `${celsius.toFixed(0)} °C`;
}

export function formatMass(kg: number, unit: UnitSystem): { value: string; label: string } {
  const safe = Number.isFinite(kg) ? kg : 0;
  if (unit === 'imperial') {
    return { value: Math.round(safe * 2.20462).toLocaleString(), label: 'lb' };
  }
  return { value: Math.round(safe).toLocaleString(), label: 'kg' };
}

export function formatSpeed(kph: number, unit: UnitSystem): string {
  const safe = Number.isFinite(kph) ? kph : 0;
  if (unit === 'imperial') {
    return `${(safe * 0.621371).toFixed(0)} mph`;
  }
  return `${safe.toFixed(0)} km/h`;
}
