# Roam Atlas — Kenya

Kenya-first road and place discovery workspace built with Vue 3.5, Vite and pure JavaScript. TypeScript is intentionally excluded.

## Current Kenya experience
- Interactive OpenStreetMap view centred on Kenya.
- Search all 47 counties and jump to each county headquarters reference point.
- Search for Kenyan streets, estates, landmarks, towns and counties.
- Calculate a driving route and display its geometry, distance, estimated duration and available road-step names.
- Responsive route explorer designed for desktop and mobile.
- Existing JavaScript, Go and Rust travel-engine foundations remain in the repository.

## Run locally
`npm install`  
`npm run dev`  
`npm test`  
`npm run build`

## Geographic data and attribution
- County directory: county names, county codes and headquarters reference coordinates maintained in `src/data/kenya.js`. Headquarters points are not county boundary polygons.
- Basemap: OpenStreetMap raster tiles. Attribution is displayed in the map.
- Place lookup: Nominatim / OpenStreetMap, restricted to Kenya.
- Road routing: OSRM public demo endpoint using OpenStreetMap road data.
- Kenya county boundary reference: Survey of Kenya data shared by the Ministry of Lands / Directorate of Physical Planning through WWF-Kenya: https://wwfke-giscoe.wwfkenya.org/arcgis/rest/services/Basedata_Kenya/KenyaCountyBoundary/MapServer
- Kenya road inventory reference: Kenya Roads Board map portal: https://maps.krb.go.ke/kenya-roads-board12769/maps
- Downloadable national OSM extract: Geofabrik Kenya: https://download.geofabrik.de/africa/kenya/

OpenStreetMap data is available under the Open Database License (ODbL); see https://www.openstreetmap.org/copyright.

## Important coverage and production limits
This is the first Kenya-focused implementation, not a claim that every Kenyan street is already mapped. Street and address coverage varies by locality and by the completeness of OpenStreetMap contributions. County markers are headquarters reference points, not official boundary polygons.

The public Nominatim and OSRM demo services are suitable only for low-volume evaluation and have usage policies and availability limits. Before public production traffic, move geocoding and routing behind a controlled service and host/import a current Kenya road extract (for example, Geofabrik's PBF) into managed geospatial infrastructure. A production-grade rollout should add verified county/sub-county/ward boundaries, street-level coverage audits, offline regional map packages, traffic/road-condition feeds, and a user correction workflow.

## Build checks
GitHub Actions runs the zero-TypeScript guard, web build, JavaScript tests, Go tests, domain-engine smoke checks and Android packaging.
