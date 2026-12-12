package travel

import "sort"

type Candidate struct { ID string; Name string; Cost float64; Distance float64; Score float64 }
func ScoreDestinations(candidates []Candidate, rankings [][]string, budget float64) []Candidate {
 voters:=float64(len(rankings)); if voters<1 {voters=1}; m:=len(candidates)
 out:=append([]Candidate(nil),candidates...)
 for i:=range out {
  base:=0.0
  for _,ranking:=range rankings { for rank,id:=range ranking {if id==out[i].ID {base+=float64(m-rank);break}} }
  costPenalty:=0.0; if budget>0 && out[i].Cost>budget {costPenalty=(out[i].Cost-budget)/budget*1.5*voters}
  distancePenalty:=out[i].Distance/25000; if distancePenalty>1 {distancePenalty=1}; distancePenalty*=0.8*voters
  out[i].Score=base-costPenalty-distancePenalty
 }
 sort.SliceStable(out,func(i,j int)bool{return out[i].Score>out[j].Score})
 return out
}
