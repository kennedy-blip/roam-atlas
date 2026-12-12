package travel

import "testing"

func TestSimplifyDebtsGoldenVector(t *testing.T) {
 transfers:=SimplifyDebts([]Balance{{"Alex",7500},{"Bea",-2000},{"Chen",-3000},{"Dave",-2500}})
 if len(transfers)!=3 {t.Fatalf("expected 3 transfers, got %d",len(transfers))}
 var total int64; for _,tr:=range transfers {total+=tr.Cents}
 if total!=7500 {t.Fatalf("expected 7500 cents settled, got %d",total)}
}
func TestDestinationConsensus(t *testing.T) {
 candidates:=[]Candidate{{ID:"onsen",Name:"Onsen",Cost:9000,Distance:20000},{ID:"teamlab",Name:"TeamLab",Cost:5000,Distance:5000}}
 rankings:=[][]string{{"teamlab","onsen"},{"teamlab","onsen"},{"onsen","teamlab"}}
 got:=ScoreDestinations(candidates,rankings,6000)
 if got[0].ID!="teamlab" {t.Fatalf("expected TeamLab first, got %s",got[0].ID)}
}
