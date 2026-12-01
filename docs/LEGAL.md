# Legal, Engineering Disclaimer & Privacy Policy

## 1. Engineering Safety Disclaimer & Limitation of Liability

**Threat Zone Enterprise** is provided for **incident pre-planning, consequence visualization, emergency response training, and educational process safety awareness**.

- It uses simplified analytical and empirical correlations (CCPS TNT equivalence, Kinney-Graham overpressure, and point-source/fireball thermal models).
- It **must not** be used as a standalone replacement for formal site-specific Quantitative Risk Assessments (QRA), Computational Fluid Dynamics (CFD) studies, Process Hazard Analyses (PHA), Layer of Protection Analysis (LOPA), or HAZOP studies certified by licensed process safety engineers under OISD, PESO, DISH, OSHA, or Seveso III regulations.
- The authors and contributors assume no liability for operational decisions, facility siting, or emergency response actions derived solely from client-side simulation outputs.

## 2. Privacy & Zero-PII Telemetry Policy

- **Client-Side Execution**: All physics calculations, scenario serialization (`#scenario=...` URL hashes), GIS exports (`.geojson`, `.kml`, `.csv`), and saved QRA studies (`localStorage`) execute locally inside the user's browser.
- **No Account or Tracking Cookies**: Threat Zone does not set advertising cookies, analytics trackers, or require user registration.
- **Optional Operational Telemetry**: Only when an administrator explicitly configures `VITE_TELEMETRY_ENDPOINT` (HTTPS required) will anonymized runtime error diagnostics be transmitted via `navigator.sendBeacon`. No scenario payloads, facility selections, or personal identifiers are included in diagnostic exports.
- **External Map Tiles**: When Satellite or Tactical Dark mode is selected in an online browser, tile requests are sent directly to the configured HTTPS tile provider (default: Esri ArcGIS). In **Offline Grid** mode, zero external network requests are made.

## 3. Licensing

Distributed under the [MIT License](../LICENSE).
