export function scoreDestinations(candidates,votes,budgetCap){
 const voters=Math.max(1,votes.length),m=candidates.length
 return candidates.map((candidate,index)=>{
  const base=votes.reduce((sum,ranking)=>{const rank=ranking.indexOf(candidate.id);return sum+(rank<0?0:m-rank)},0)
  const costPenalty=Math.max(0,(candidate.cost-budgetCap)/Math.max(1,budgetCap))*1.5*voters
  const distancePenalty=Math.min(1,candidate.distance/25000)*.8*voters
  return {...candidate,score:Number((base-costPenalty-distancePenalty).toFixed(3))}
 }).sort((a,b)=>b.score-a.score)
}