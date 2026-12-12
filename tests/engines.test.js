import test from 'node:test'
import assert from 'node:assert/strict'
import {transferRisk} from '../src/engines/transferRisk.js'
import {optimizeRoute} from '../src/engines/routeOptimizer.js'
import {simplifyDebts} from '../src/engines/expenseSplit.js'
import {scoreDestinations} from '../src/engines/groupVote.js'

test('transfer risk golden vector stays close to reference',()=>{
 const result=transferRisk({layover:75,transit:38})
 assert.ok(Math.abs(result.percent-4.35)<0.15, `expected about 4.35%, got ${result.percent}`)
})
test('route optimizer never increases route distance',()=>{
 const points=[{lat:35.690921,lng:139.700258},{lat:35.714765,lng:139.796655},{lat:35.676397,lng:139.699326},{lat:35.710063,lng:139.810700},{lat:35.658517,lng:139.702288}]
 const result=optimizeRoute(points)
 assert.ok(result.after<=result.before)
 assert.equal(result.route.length,points.length)
})
test('debt simplifier conserves every cent',()=>{
 const transfers=simplifyDebts([{id:'a',name:'Alex',balanceCents:7500},{id:'b',name:'Bea',balanceCents:-2000},{id:'c',name:'Chen',balanceCents:-3000},{id:'d',name:'Dave',balanceCents:-2500}])
 assert.equal(transfers.length,3)
 assert.equal(transfers.reduce((sum,t)=>sum+t.cents,0),7500)
})
test('destination consensus ranks the strongest group preference first',()=>{
 const candidates=[{id:'onsen',name:'Onsen',cost:9000,distance:20000},{id:'teamlab',name:'TeamLab',cost:5000,distance:5000}]
 const votes=[['teamlab','onsen'],['teamlab','onsen'],['onsen','teamlab']]
 assert.equal(scoreDestinations(candidates,votes,6000)[0].id,'teamlab')
})