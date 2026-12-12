import test from 'node:test'
import assert from 'node:assert/strict'
import { KENYA_COUNTIES, KENYA_BOUNDS } from '../src/data/kenya.js'
import { formatDistance, formatDuration } from '../src/services/kenyaRouting.js'

test('Kenya directory contains all 47 unique county codes and names', () => {
  assert.equal(KENYA_COUNTIES.length, 47)
  assert.equal(new Set(KENYA_COUNTIES.map(county => county.code)).size, 47)
  assert.equal(new Set(KENYA_COUNTIES.map(county => county.name)).size, 47)
  assert.ok(KENYA_COUNTIES.every(county => county.lat >= -5 && county.lat <= 6 && county.lon >= 33 && county.lon <= 43))
})

test('Kenya map bounds cover the country', () => {
  assert.deepEqual(KENYA_BOUNDS, [[-4.8, 33.7], [5.6, 42.2]])
})

test('route distance and duration formatting is readable', () => {
  assert.equal(formatDistance(0.45), '450 m')
  assert.equal(formatDistance(12.34), '12.3 km')
  assert.equal(formatDuration(35), '35 min')
  assert.equal(formatDuration(95), '1 hr 35 min')
})

import { describeManeuver } from '../src/services/kenyaRouting.js'

test('route instructions include useful maneuver wording and road names', () => {
  assert.equal(describeManeuver({ maneuver: { type: 'turn', modifier: 'left' }, name: 'A104' }), 'Turn left onto A104')
  assert.equal(describeManeuver({ maneuver: { type: 'continue', modifier: 'straight' }, name: 'Thika Road' }), 'Continue onto Thika Road')
  assert.equal(describeManeuver({ maneuver: { type: 'arrive' }, name: '' }), 'Arrive at your destination')
})
