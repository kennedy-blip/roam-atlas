const R=6371000
export function haversine(a,b){
 const rad=Math.PI/180, p1=a.lat*rad,p2=b.lat*rad,dp=(b.lat-a.lat)*rad,dl=(b.lng-a.lng)*rad
 const h=Math.sin(dp/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2
 return 2*R*Math.atan2(Math.sqrt(h),Math.sqrt(1-h))
}
export function routeDistance(points){return points.slice(1).reduce((s,p,i)=>s+haversine(points[i],p),0)}
export function optimizeRoute(points){
 if(points.length<4)return {route:[...points],before:routeDistance(points),after:routeDistance(points),iterations:0}
 const route=[...points], before=routeDistance(route);let changed=true,iterations=0
 while(changed&&iterations<200){changed=false;iterations++
  for(let i=1;i<route.length-2;i++)for(let k=i+1;k<route.length-1;k++){
   const old=haversine(route[i-1],route[i])+haversine(route[k],route[k+1])
   const next=haversine(route[i-1],route[k])+haversine(route[i],route[k+1])
   if(next<old-1){route.splice(i,k-i+1,...route.slice(i,k+1).reverse());changed=true}
  }
 }
 return {route,before,after:routeDistance(route),iterations}
}