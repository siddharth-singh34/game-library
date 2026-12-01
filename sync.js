const enc=new TextEncoder(),dec=new TextDecoder();
export function b64(input){
 const bytes=new Uint8Array(input);let text="";
 for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768));
 return btoa(text);
}
export const bytes=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
async function derive(password,salt,length){
 const material=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);
 return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},material,length));
}
export async function credentials(email,password){
 const bits=await derive(password,enc.encode("game-library:v2:"+email.trim().toLowerCase()),512);
 return {proof:b64(bits.slice(0,32)),key:b64(bits.slice(32))};
}
export const importKey=raw=>crypto.subtle.importKey("raw",bytes(raw),"AES-GCM",false,["encrypt","decrypt"]);
export async function seal(key,id,data){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(id)},key,enc.encode(JSON.stringify(data)));
 return b64(iv)+"."+b64(cipher);
}
export async function open(key,id,blob){
 const [iv,data]=blob.split(".");
 return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(iv),additionalData:enc.encode(id)},key,bytes(data))));
}
export async function legacyRecords(storage,email,password){
 const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(email)));
 const id=Array.from(hash,b=>b.toString(16).padStart(2,"0")).join("");
 const sources=[];
 const local=storage.getItem("trainer.account."+id);
 if(local){const box=JSON.parse(local);sources.push({name:"account",box,salt:box.salt})}
 const owner=storage.getItem("owner.journal.v1");
 if(owner&&id==="dfa2e0c9a5d740b7b51a69b567cfe935b6d1a7901b2e4f6944beb9a24baec9ff")sources.push({name:"owner",box:JSON.parse(owner),salt:"iG/klZkVV7Z4njn3WI/rN5rD+a4="});
 const result=[];
 for(const {name,box,salt} of sources){
  const raw=await derive(JSON.stringify([email,password]),bytes(salt),256);
  const key=await importKey(b64(raw));
  result.push({name,records:await open(key,"journal-data-v1",box.iv+"."+box.data)});
 }
 return result;
}
// Merge independent settings and game records. Arrays are whole values so deletions
// and ordering in a party or checkpoint history cannot be silently reversed.
function mergeValue(base,mine,theirs,path){
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(equal(mine,base))return theirs;
 if(equal(theirs,base)||equal(mine,theirs))return mine;
 const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
 if(obj(mine)&&obj(theirs)&&(base===undefined||obj(base))){
  const result=Object.create(null);
  for(const k of new Set([...Object.keys(base||{}),...Object.keys(mine),...Object.keys(theirs)])){
   const value=mergeValue(base?.[k],mine[k],theirs[k],path+"."+k);
   if(value!==undefined)result[k]=value;
  }
  return result;
 }
 throw Error("Conflicting edits to "+path+".");
}
export function mergeRecords(base,mine,theirs){
 const result=Object.create(null);
 for(const k of new Set([...Object.keys(base),...Object.keys(mine),...Object.keys(theirs)])){
  let value;
  if(mine[k]===base[k])value=theirs[k];
  else if(theirs[k]===base[k]||mine[k]===theirs[k])value=mine[k];
  else {
   const parse=v=>v===undefined?undefined:JSON.parse(v);
   value=JSON.stringify(mergeValue(parse(base[k]),parse(mine[k]),parse(theirs[k]),k));
  }
  if(value!==undefined)result[k]=value;
 }
 return result;
}
let database;
async function cache(id,value){
 database??=new Promise((resolve,reject)=>{
  const r=indexedDB.open("game-library-sync",1);
  r.onupgradeneeded=()=>r.result.createObjectStore("drafts");
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 });
 const db=await database;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction("drafts",value===undefined?"readonly":"readwrite"),store=tx.objectStore("drafts");
  const r=value===undefined?store.get(id):value===null?store.delete(id):store.put(value,id);
  tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);
 });
}
export async function api(path,method="GET",body,id){
 const response=await fetch("/api/"+path,{method,cache:"no-store",credentials:"same-origin",
  headers:{...(body?{"Content-Type":"application/json"}:{}),...(id?{"X-Journal-User":id}:{})},
  body:body?JSON.stringify(body):undefined});
 const data=await response.json();
 if(!response.ok)throw Object.assign(Error(data.error||"Request failed"),{status:response.status});
 return data;
}
export async function loadJournal(id,key){
 const remote=await api("journal","GET",undefined,id);
 const cloud=remote.blob?await open(key,id,remote.blob):{};
 const local=await cache(id);
 const draft=local?await open(key,id+":draft",local):null;
 let records=draft?.records||cloud,base=draft?.base||cloud,version=draft?.version??remote.version;
 let conflict=false;
 function reconcile(latest,revision){
  try{records=mergeRecords(base,records,latest)}catch{conflict=true;return}
  base=latest;version=revision;
 }
 if(draft&&version!==remote.version)reconcile(cloud,remote.version);
 let tail=Promise.resolve(),edits=0,ack=0;
 if(draft)edits++;
 async function save(){
  const generation=edits;
  if(generation===ack)return;
  const snapshot={...records};
  await cache(id,await seal(key,id+":draft",{base,records:snapshot,version}));
  if(conflict)throw Error("Both devices edited the same record. Export this browser’s backup before choosing a copy.");
  const blob=await seal(key,id,snapshot);
  try{await api("journal","PUT",{version,writeId:crypto.randomUUID(),blob},id)}
  catch(e){
   if(e.status!==409)throw e;
   const newer=await api("journal","GET",undefined,id);
   reconcile(await open(key,id,newer.blob),newer.version);
   if(conflict)throw Error("Sync conflict. Export this browser’s backup before choosing a copy.");
   // The running journal also caches parsed values. Reload after reconciliation.
   await save();location.reload();return;
  }
  version++;base=snapshot;ack=generation;
  if(edits===ack)await cache(id,null);
 }
 function flush(){tail=tail.catch(()=>{}).then(save);return tail}
 function report(e){window.dispatchEvent(new CustomEvent("journal-sync-error",{detail:e}))}
 function changed(){edits++;flush().catch(report)}
 return {
  storage:{getItem:k=>Object.hasOwn(records,k)?records[k]:null,setItem(k,v){v=String(v);if(records[k]!==v){records[k]=v;changed()}},removeItem(k){if(Object.hasOwn(records,k)){delete records[k];changed()}}},
  async migrate(incoming){records=mergeRecords({},incoming,records);edits++;await flush()},
  flush,dirty:()=>edits!==ack,conflict:()=>conflict,
  exportDraft(){
   const data=Object.fromEntries(Object.entries(records).filter(([name])=>["bt","bl","caught","hofTeams","hofParty","hofMoves","hofStar","hofStoryGuide","hofGameRatings","hofFavorites","hofCollection","hofLegendHunt"].includes(name)).map(([name,value])=>[name,JSON.parse(value)]));
   const url=URL.createObjectURL(new Blob([JSON.stringify({format:"pokemon-hall-of-fame",version:1,records:data})],{type:"application/json"}));
   const a=document.createElement("a");a.href=url;a.download="journal-conflict-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  },
  async discard(){await tail.catch(()=>{});await cache(id,null);ack=edits},
  async refresh(){await flush();const current=await api("session","GET",undefined,id);if(!this.dirty()&&current.version!==version)location.reload()},
 };
}
