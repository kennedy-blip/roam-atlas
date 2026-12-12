# Roam Atlas

Offline-first travel planning workspace built with Vue 3.5 and pure ES2024 JavaScript. TypeScript is intentionally excluded.

## Development
`npm install` · `npm run dev` · `npm run build`

## Current implementation
- Responsive itinerary day board with reservation/pass drawer
- Offline-ready local trip persistence using IndexedDB
- Route optimization, transfer-risk estimate, and integer-cent settlement engine
- Packing, trip export, theme switching, and installable web manifest
- GitHub Actions zero-TypeScript guard and production web build

## Honest capability notes
The Tokyo itinerary is demo content. Map visuals are schematic; this build does not include street-level vector tiles or live transit/airline integrations. The pass view is a preview, not a real ticket barcode. Background geofencing, encrypted document storage, live currency rates, native Android packaging, and Rust/Go parity builds remain future phases.
