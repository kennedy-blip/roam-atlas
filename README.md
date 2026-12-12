# Roam Atlas — Kenya

Kenya-first road and place discovery workspace built with Vue 3.5, Vite and pure JavaScript. TypeScript is intentionally excluded.

## Current Kenya experience
- Interactive OpenStreetMap view centred on Kenya.
- Clickable county boundary polygons loaded from the Survey of Kenya boundary layer shared through WWF-Kenya.
- Search all 47 counties and jump to county headquarters reference points.
- Search for Kenyan streets, estates, landmarks, towns and counties.
- Calculate a driving route and display its geometry, distance, estimated duration and readable road-step instructions.
- Responsive route explorer designed for desktop and mobile.
- Existing JavaScript, Go and Rust travel-engine foundations remain in the repository.

## Run locally
`npm install`  
`npm run dev`  
`npm test`  
`npm run build`

## Geographic data and attribution
- County directory: county names, county codes and headquarters reference coordinates maintained in `src/data/kenya.js`.
- County polygons: Survey of Kenya boundary data shared by the Ministry of Lands / Directorate of Physical Planning through WWF-Kenya. The source describes the layer as a 47-county boundary reference and warns it is not an authority on boundary delimitation: https://wwfke-giscoe.wwfkenya.org/arcgis/rest/services/Basedata_Kenya/KenyaCountyBoundary/MapServer
- Basemap: OpenStreetMap raster tiles. Attribution is displayed in the map.
- Place lookup: Nominatim / OpenStreetMap, restricted to Kenya.
- Road routing: OSRM public demo endpoint using OpenStreetMap road data.
- Kenya road inventory reference: Kenya Roads Board map portal: https://maps.krb.go.ke/kenya-roads-board12769/maps
- Downloadable national OSM extract: Geofabrik Kenya: https://download.geofabrik.de/africa/kenya/

OpenStreetMap data is available under the Open Database License (ODbL); see https://www.openstreetmap.org/copyright.

## Important coverage and production limits
This is the first Kenya-focused implementation, not a claim that every Kenyan street is already mapped. Street and address coverage varies by locality and by the completeness of OpenStreetMap contributions. County headquarters markers are reference points, and county polygons are indicative boundary data rather than a legal boundary determination.

The public Nominatim service allows a maximum of one request per second for the entire application, requires identifying referrer/user-agent information and attribution, and prohibits client-side autocomplete. See https://operations.osmfoundation.org/policies/nominatim/. The OSRM demo server is restricted to reasonable evaluation use, asks users not to exceed one request per second, and provides no uptime or data-update guarantees: https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server. These public services are not a production routing/geocoding backend. Before public production traffic, move geocoding and routing behind a controlled service and host/import a current Kenya road extract (for example, Geofabrik's PBF) into managed geospatial infrastructure. A production-grade rollout should add verified sub-county/ward boundaries, street-level coverage audits, offline regional map packages, traffic/road-condition feeds, and a user correction workflow.

## Build checks
GitHub Actions runs the zero-TypeScript guard, web build, JavaScript tests, Go tests, domain-engine smoke checks and Android packaging.
