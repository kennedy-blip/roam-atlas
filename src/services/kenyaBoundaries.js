const COUNTY_BOUNDARY_QUERY = 'https://wwfke-giscoe.wwfkenya.org/arcgis/rest/services/Basedata_Kenya/KenyaCountyBoundary/FeatureServer/0/query'

export async function loadKenyaCountyBoundaries(signal) {
  const url = new URL(COUNTY_BOUNDARY_QUERY)
  url.search = new URLSearchParams({
    where: '1=1',
    outFields: 'county',
    returnGeometry: 'true',
    outSR: '4326',
    maxAllowableOffset: '0.002',
    geometryPrecision: '5',
    f: 'geojson'
  }).toString()
  const response = await fetch(url, { signal, headers: { Accept: 'application/geo+json, application/json' } })
  if (!response.ok) throw new Error('County boundary service is unavailable.')
  const data = await response.json()
  if (data.type !== 'FeatureCollection' || !Array.isArray(data.features) || data.features.length < 40) {
    throw new Error('County boundary service returned incomplete data.')
  }
  return data
}
