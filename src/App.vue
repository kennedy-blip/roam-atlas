<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { MapPin, Navigation, Search, LocateFixed, Route, Clock3, ArrowUpRight, ChevronRight, Compass, Menu, X, Map as MapIcon, Building2, Locate, RefreshCw, ExternalLink, ShieldCheck } from 'lucide-vue-next'
import 'leaflet/dist/leaflet.css'
import { KENYA_COUNTIES, KENYA_BOUNDS } from './data/kenya.js'
import { findKenyanPlace, buildKenyanRoute, formatDistance, formatDuration } from './services/kenyaRouting.js'
import { loadKenyaCountyBoundaries } from './services/kenyaBoundaries.js'

const mapElement = ref(null)
const fromQuery = ref('')
const toQuery = ref('')
const countyQuery = ref('')
const selectedCounty = ref(null)
const routeResult = ref(null)
const routeFrom = ref(null)
const routeTo = ref(null)
const routeBusy = ref(false)
const routeError = ref('')
const mapReady = ref(false)
const boundaryStatus = ref('loading')
const activePanel = ref('route')
const counties = KENYA_COUNTIES
const filteredCounties = computed(() => counties.filter(c => c.name.toLowerCase().includes(countyQuery.value.toLowerCase()) || c.headquarters.toLowerCase().includes(countyQuery.value.toLowerCase())))
const countyCount = computed(() => String(counties.length).padStart(2, '0'))
let map
let L
let routeLayer
let markersLayer
let countyBoundaryLayer

async function loadCountyLayer() {
  boundaryStatus.value = 'loading'
  if (countyBoundaryLayer && map) map.removeLayer(countyBoundaryLayer)
  try {
    const data = await loadKenyaCountyBoundaries()
    const normalize = value => String(value || '').toLowerCase().replace(/[^a-z]/g, '')
    countyBoundaryLayer = L.geoJSON(data, {
      style: { color: '#167b6a', weight: 1.2, opacity: .78, fillColor: '#38b99b', fillOpacity: .025 },
      onEachFeature: (feature, layer) => {
        const name = feature.properties?.county || feature.properties?.County || 'Kenya county'
        layer.bindTooltip(name)
        layer.on('click', () => {
          const county = counties.find(item => normalize(item.name) === normalize(name))
          if (county) selectCounty(county)
        })
      }
    }).addTo(map)
    countyBoundaryLayer.bringToBack()
    boundaryStatus.value = 'ready'
  } catch {
    // Keep the map and all 47 headquarters markers usable when the external GIS host is unavailable.
    boundaryStatus.value = 'unavailable'
  }
}

function selectCounty(county) {
  selectedCounty.value = county
  if (map) map.flyTo([county.lat, county.lon], 10, { duration: 1.1 })
  activePanel.value = 'counties'
}
function clearRoute() {
  routeResult.value = null
  routeError.value = ''
  if (routeLayer && map) map.removeLayer(routeLayer)
  if (markersLayer && map) map.removeLayer(markersLayer)
  routeLayer = null
  markersLayer = null
}
async function calculateRoute() {
  if (!fromQuery.value.trim() || !toQuery.value.trim()) {
    routeError.value = 'Enter both a starting point and destination in Kenya.'
    return
  }
  routeBusy.value = true
  routeError.value = ''
  clearRoute()
  try {
    // Public Nominatim requires a maximum of one request per second.
    const fromMatches = await findKenyanPlace(fromQuery.value)
    await new Promise(resolve => setTimeout(resolve, 1100))
    const toMatches = await findKenyanPlace(toQuery.value)
    routeFrom.value = fromMatches[0]
    routeTo.value = toMatches[0]
    const result = await buildKenyanRoute(routeFrom.value, routeTo.value)
    routeResult.value = result
    if (map && L) {
      routeLayer = L.geoJSON(result.geometry, {
        style: { color: '#18b99a', weight: 6, opacity: .92, lineCap: 'round', lineJoin: 'round' }
      }).addTo(map)
      markersLayer = L.layerGroup([
        L.marker([routeFrom.value.lat, routeFrom.value.lon], { icon: L.divIcon({ className: 'route-marker route-marker-start', html: '<span>A</span>', iconSize: [30, 30], iconAnchor: [15, 15] }) }),
        L.marker([routeTo.value.lat, routeTo.value.lon], { icon: L.divIcon({ className: 'route-marker route-marker-end', html: '<span>B</span>', iconSize: [30, 30], iconAnchor: [15, 15] }) })
      ]).addTo(map)
      map.fitBounds(routeLayer.getBounds(), { padding: [48, 48], maxZoom: 15 })
    }
  } catch (error) {
    routeError.value = error.message || 'Could not calculate this route.'
  } finally {
    routeBusy.value = false
  }
}
function showAllKenya() {
  selectedCounty.value = null
  if (map) map.fitBounds(KENYA_BOUNDS, { padding: [20, 20] })
}
onMounted(async () => {
  const leaflet = await import('leaflet')
  L = leaflet.default
  map = L.map(mapElement.value, { zoomControl: false, scrollWheelZoom: true, preferCanvas: true }).setView([-0.8, 37.9], 6)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map)
  L.control.zoom({ position: 'bottomright' }).addTo(map)
  const countyLayer = L.layerGroup()
  counties.forEach(county => {
    const marker = L.circleMarker([county.lat, county.lon], {
      radius: 5, color: '#f5fffc', weight: 1.5, fillColor: '#12a98c', fillOpacity: .95
    })
    marker.bindTooltip(`<strong>${county.name}</strong><br>${county.headquarters} · County HQ`)
    marker.on('click', () => selectCounty(county))
    marker.addTo(countyLayer)
  })
  countyLayer.addTo(map)
  loadCountyLayer()
  mapReady.value = true
  await nextTick()
  map.invalidateSize()
})
</script>

<template>
  <div class="kenya-app">
    <header class="kenya-topbar">
      <a class="kenya-brand" href="#" @click.prevent="showAllKenya">
        <span class="brand-symbol"><Compass :size="22" /></span>
        <span class="brand-name">roam<span>atlas</span><small>KENYA, MAPPED.</small></span>
      </a>
      <div class="country-chip"><span class="kenya-flag">🇰🇪</span> KENYA ONLY <span class="chip-divider"></span> 47 COUNTIES</div>
      <div class="topbar-right"><span class="data-status"><i></i> LIVE MAP DATA</span><button class="top-icon" aria-label="Reset map" @click="showAllKenya"><RefreshCw :size="16" /></button></div>
    </header>

    <main class="kenya-main">
      <section class="intro-block">
        <div class="intro-copy">
          <div class="overline"><span></span> YOUR KENYA ROUTE COMPANION</div>
          <h1>Every road leads <em>somewhere.</em></h1>
          <p>Explore counties, find places and plan journeys from major highways to local streets.</p>
        </div>
        <div class="coverage-stats">
          <div><strong>47</strong><span>COUNTIES</span></div>
          <div><strong>∞</strong><span>PLACES TO FIND</span></div>
          <div><strong>01</strong><span>COUNTRY. ALL OF IT.</span></div>
        </div>
      </section>

      <section class="explorer-layout">
        <aside class="explorer-sidebar">
          <div class="panel-tabs">
            <button :class="{active:activePanel==='route'}" @click="activePanel='route'"><Route :size="15"/> Plan route</button>
            <button :class="{active:activePanel==='counties'}" @click="activePanel='counties'"><Building2 :size="15"/> Counties</button>
          </div>

          <div v-if="activePanel==='route'" class="panel-content">
            <div class="panel-heading"><span class="panel-kicker">POINT A → POINT B</span><h2>Where are you going?</h2><p>Search a street, estate, landmark, town or county.</p></div>
            <form class="route-form" @submit.prevent="calculateRoute">
              <label class="place-field"><span class="field-dot origin"></span><span class="field-copy"><small>STARTING POINT</small><input v-model="fromQuery" placeholder="e.g. Kenyatta Avenue, Nairobi" autocomplete="off" /></span></label>
              <div class="field-connector"></div>
              <label class="place-field"><span class="field-dot destination"></span><span class="field-copy"><small>DESTINATION</small><input v-model="toQuery" placeholder="e.g. Diani Beach, Kwale" autocomplete="off" /></span></label>
              <button class="route-submit" type="submit" :disabled="routeBusy"><Navigation :size="17"/>{{routeBusy?'Finding your route…':'Find driving route'}}</button>
            </form>
            <p v-if="routeError" class="route-error" role="alert">{{routeError}}</p>
            <div v-if="routeResult" class="route-result">
              <div class="result-title"><span>ROUTE FOUND</span><ShieldCheck :size="17"/></div>
              <div class="result-stats"><div><strong>{{formatDistance(routeResult.distanceKm)}}</strong><small>DISTANCE</small></div><div><strong>{{formatDuration(routeResult.durationMinutes)}}</strong><small>EST. DRIVE</small></div></div>
              <div class="route-endpoints"><div><b>A</b><span>{{routeFrom?.name}}</span></div><div><b>B</b><span>{{routeTo?.name}}</span></div></div>
              <div class="steps-heading">ROUTE STEPS <span>{{routeResult.steps.length}} segments</span></div>
              <ol class="route-steps"><li v-for="(step,index) in routeResult.steps.slice(0,7)" :key="index"><span>{{index+1}}</span><div><b>{{step.instruction}}</b><small>{{formatDistance(step.distanceKm)}} · {{formatDuration(step.durationMinutes)}}</small></div></li></ol>
              <p v-if="routeResult.steps.length>7" class="more-steps">Showing first 7 steps. Full route is drawn on the map.</p>
              <button class="clear-route" @click="clearRoute">Clear route</button>
            </div>
            <div v-else class="route-hint"><MapPin :size="18"/><div><b>From your street to any county</b><p>Try a building, road name, estate, market, stage or landmark. Add the town or county if the name is common.</p></div></div>
            <div class="provider-note">Place search uses public Nominatim (user-triggered only; max 1 request/second for the whole app; no autocomplete). Routing uses the OSRM demo service (max 1 request/second; no uptime guarantee). These are evaluation services, not a production backend. Read the <a href="https://operations.osmfoundation.org/policies/nominatim/" target="_blank" rel="noreferrer">Nominatim usage policy</a> and <a href="https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server" target="_blank" rel="noreferrer">OSRM demo policy</a>. Street coverage varies by location.</div>
          </div>

          <div v-else class="panel-content county-panel">
            <div class="panel-heading"><span class="panel-kicker">THE WHOLE COUNTRY</span><h2>Explore all 47 counties</h2><p>Select a county to zoom to its headquarters area.</p></div>
            <label class="county-search"><Search :size="16"/><input v-model="countyQuery" placeholder="Search county or headquarters"/></label>
            <div class="county-list">
              <button v-for="county in filteredCounties" :key="county.code" :class="['county-row',{selected:selectedCounty?.code===county.code}]" @click="selectCounty(county)">
                <span class="county-number">{{String(county.code).padStart(2,'0')}}</span><span class="county-name"><b>{{county.name}}</b><small>HQ · {{county.headquarters}}</small></span><ChevronRight :size="16"/>
              </button>
              <div v-if="!filteredCounties.length" class="no-counties">No county matches that search.</div>
            </div>
            <div class="provider-note">County headquarters markers are reference points, not county boundary polygons.</div>
          </div>
        </aside>

        <section class="map-panel">
          <div class="map-top-overlay"><div class="map-title"><span class="map-live-dot"></span><div><b>KENYA ROAD EXPLORER</b><small>Interactive map · Street and place search</small></div></div><button @click="showAllKenya"><LocateFixed :size="15"/> Show all Kenya</button></div>
          <div ref="mapElement" class="kenya-map" aria-label="Interactive map of Kenya"></div>
          <div v-if="boundaryStatus==='unavailable'" role="status" style="position:absolute;z-index:500;top:76px;left:14px;right:14px;max-width:420px;padding:10px 12px;border:1px solid rgba(226,170,95,.38);border-radius:12px;background:rgba(20,27,30,.94);color:#f2d8ad;font-size:12px;line-height:1.45;backdrop-filter:blur(12px)">County outline layer is temporarily unavailable because the external map server could not establish a secure connection. The map, county headquarters and place search remain available. <button @click="loadCountyLayer" style="margin-left:8px;color:#fff;text-decoration:underline;background:none;border:0;cursor:pointer;font:inherit">Retry</button></div>
          <div v-if="!mapReady" class="map-loading">Loading Kenya map…</div>
          <div v-if="selectedCounty && !routeResult" class="selected-county-card"><button class="close-selected" @click="selectedCounty=null"><X :size="15"/></button><span>SELECTED COUNTY · {{String(selectedCounty.code).padStart(2,'0')}}</span><h3>{{selectedCounty.name}}</h3><p><MapPin :size="13"/> Headquarters: {{selectedCounty.headquarters}}</p><button @click="fromQuery=selectedCounty.headquarters+', Kenya';activePanel='route'">Use as route starting point <ArrowUpRight :size="14"/></button></div>
          <div class="map-legend"><span><i class="legend-county"></i> County HQ</span><span><i class="legend-road"></i> Calculated route</span><span><i class="legend-tiles"></i> OpenStreetMap</span></div>
        </section>
      </section>

      <section class="county-strip">
        <div><span class="panel-kicker">ONE COUNTRY. 47 DESTINATIONS.</span><h2>Start anywhere in Kenya.</h2></div>
        <button @click="activePanel='counties'">Browse all counties <ArrowUpRight :size="15"/></button>
        <div class="county-chips"><button v-for="county in counties.slice(0,12)" :key="county.code" @click="selectCounty(county)">{{county.name}}</button><span>+ {{counties.length-12}} more counties</span></div>
      </section>
      <footer class="kenya-footer"><span>ROAM ATLAS · BUILT FOR KENYA</span><span>Map data © OpenStreetMap contributors · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Attribution & licence <ExternalLink :size="11"/></a></span></footer>
    </main>
  </div>
</template>