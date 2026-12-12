const DB_NAME='roam-atlas-vault',VERSION=1
const STORES=['trips','itinerary','places','expenses','settings']
export function openVault(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,VERSION)
  request.onupgradeneeded=()=>{const db=request.result;for(const store of STORES)if(!db.objectStoreNames.contains(store))db.createObjectStore(store,{keyPath:store==='settings'?'key':'id'})}
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)
 })
}
export async function putRecord(store,value){const db=await openVault();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(value);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error)})}
export async function getAll(store){const db=await openVault();return new Promise((resolve,reject)=>{const req=db.transaction(store).objectStore(store).getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
