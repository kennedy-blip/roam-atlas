package travel

import "sort"

type Balance struct { Name string; Cents int64 }
type Transfer struct { From string; To string; Cents int64 }

func SimplifyDebts(input []Balance) []Transfer {
 balances := append([]Balance(nil), input...)
 var total int64
 for _, b := range balances { total += b.Cents }
 if total != 0 { return nil }
 debtors, creditors := []Balance{}, []Balance{}
 for _, b := range balances { if b.Cents < 0 { debtors=append(debtors,b) }; if b.Cents > 0 { creditors=append(creditors,b) } }
 sort.Slice(debtors,func(i,j int)bool{return debtors[i].Cents<debtors[j].Cents})
 sort.Slice(creditors,func(i,j int)bool{return creditors[i].Cents>creditors[j].Cents})
 out:=[]Transfer{}; d,c:=0,0
 for d<len(debtors)&&c<len(creditors) {
  amount:=-debtors[d].Cents; if creditors[c].Cents<amount {amount=creditors[c].Cents}
  if amount>0 {out=append(out,Transfer{debtors[d].Name,creditors[c].Name,amount})}
  debtors[d].Cents+=amount; creditors[c].Cents-=amount
  if debtors[d].Cents==0 {d++}; if creditors[c].Cents==0 {c++}
 }
 return out
}
