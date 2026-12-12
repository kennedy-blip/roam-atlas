export function simplifyDebts(participants){
 const balances=participants.map(p=>({id:p.id,name:p.name,cents:Math.round(p.balanceCents)}))
 const total=balances.reduce((s,p)=>s+p.cents,0)
 if(total!==0)throw new Error('Balances must net to zero.')
 const debtors=balances.filter(p=>p.cents<0).sort((a,b)=>a.cents-b.cents)
 const creditors=balances.filter(p=>p.cents>0).sort((a,b)=>b.cents-a.cents)
 const transfers=[];let d=0,c=0
 while(d<debtors.length&&c<creditors.length){
  const amount=Math.min(-debtors[d].cents,creditors[c].cents)
  if(amount)transfers.push({from:debtors[d].name,to:creditors[c].name,cents:amount})
  debtors[d].cents+=amount;creditors[c].cents-=amount
  if(debtors[d].cents===0)d++;if(creditors[c].cents===0)c++
 }
 return transfers
}