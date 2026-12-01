# Consequence Physics Model Validation Dossier

This document specifies the physical equations, assumptions, boundary limits, and automated benchmark verifications implemented in [`src/utils/physics.ts`](../src/utils/physics.ts).

## 1. Reference Standards & Literature

- **CCPS / AIChE**: *Guidelines for Vapor Cloud Explosions, Pressure Vessel Burst, BLEVE, and Flash Fire Hazards* (2nd Ed.).
- **Kinney & Graham (1985)**: *Explosive Shocks in Air* — empirical side-on peak overpressure vs. scaled distance ($Z$).
- **Buck (1981)**: Saturation vapor pressure of water for atmospheric humidity attenuation.
- **OISD-116 / OISD-117 / OSHA 29 CFR 1910.119**: Emergency response perimeter & process safety criteria.

## 2. Implemented Equations

### 2.1 Vapor Cloud Explosion (VCE) & TNT Equivalence
$$M_{\text{TNT}} = \frac{\eta \cdot M_{\text{fuel}} \cdot \Delta H_c}{E_{\text{TNT}}}, \quad E_{\text{TNT}} = 4.68\text{ MJ/kg}$$

### 2.2 Kinney-Graham Blast Wave Overpressure
$$Z = \frac{R}{M_{\text{TNT}}^{1/3}}, \quad \frac{P_{so}}{P_0} = \frac{808\left[1 + (Z/4.5)^2\right]}{\sqrt{1 + (Z/0.048)^2}\sqrt{1 + (Z/0.32)^2}\sqrt{1 + (Z/1.35)^2}}$$

### 2.3 BLEVE Fireball, Jet Fire & Pool Fire Thermal Radiation
- **Fireball Diameter**: $D_{\text{max}} = 7.93 \cdot M_{\text{fuel}}^{1/3}$
- **Burn Duration**: $t_b = 0.45 \cdot M_{\text{fuel}}^{1/3}$ ($M \le 30{,}000\text{ kg}$) or $2.6 \cdot M_{\text{fuel}}^{1/6}$ ($M > 30{,}000\text{ kg}$)
- **Atmospheric Transmissivity**: $\tau_{\text{atm}} = \text{clamp}\!\left(2.02 \cdot [P_w \cdot (x - D/2)]^{-0.09},\ 0.1,\ 1.0\right)$
- **Received Thermal Flux**: $E_{\text{rad}} = \tau_{\text{atm}} \cdot F_{\text{view}} \cdot \text{SEP}$

### 2.4 Wind Dispersion Plume Envelope
Computes downwind LFL drift distance and crosswind half-width from involved fuel mass, stoichiometric fuel concentration, and wind velocity (`computeWindPlumeEnvelope`).

## 3. Automated Benchmark Verification

All mathematical properties and boundary constraints are continuously verified in [`src/utils/__tests__/physics.test.ts`](../src/utils/__tests__/physics.test.ts):

1. **Water Saturation Accuracy**: $P_{\text{sat}}(25^\circ\text{C}) \approx 3169\text{ Pa}$ and $P_{\text{sat}}(100^\circ\text{C}) \approx 101\text{ kPa}$.
2. **Binary Search Solver Convergence**: `findRadiusForOverpressure` and `findRadiusForThermalFlux` invert forward decay functions to $< 0.01\text{ bar}$ / $< 0.1\text{ kW/m}^2$.
3. **Zone Monotonicity**: Across all 7 preset scenarios (`VCE`, `OVERPRESSURE`, `BLEVE`, `JET_FIRE`, `POOL_FIRE`), $R_{\text{Zone 1}} \le R_{\text{Zone 2}} \le R_{\text{Zone 3}} \le R_{\text{Zone 4}}$.
4. **Humidity Attenuation**: Higher relative humidity strictly reduces received thermal flux at equal standoff distances.
5. **Input Resilience**: `NaN`, `Infinity`, and out-of-range parameters are bounded deterministically via `SIMULATION_LIMITS` without producing non-finite outputs.
