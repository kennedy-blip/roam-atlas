function erfc(x){
 const z=Math.abs(x),t=1/(1+0.5*z)
 const ans=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))
 return x>=0?ans:2-ans
}
export function transferRisk({layover=75,transit=38,mu=2.45,sigma=.82,gamma=-10}={}){
 const available=layover-transit
 const z=available<=gamma?-Infinity:(Math.log(available-gamma)-mu)/(sigma*Math.SQRT2)
 const probability=available<=gamma?1:Math.max(0,Math.min(1,.5*erfc(z)))
 return {probability,percent:probability*100,tier:probability>.15?'HIGH':probability>.05?'MODERATE':'LOW',available}
}