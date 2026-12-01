const enc=new TextEncoder();
const cookie="__Host-gl_session";
const week=7*86400;
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(value))),b=>b.toString(16).padStart(2,"0")).join("");
function reply(data,status=200,headers={}){
 return Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...headers}});
}
function sessionCookie(token,seconds){return cookie+"="+token+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age="+seconds}
export async function verifier(proof,salt){
 const key=await crypto.subtle.importKey("raw",enc.encode(proof),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode(salt),iterations:100000},key,256);
 return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
async function json(request,max){
 const reader=request.body?.getReader();if(!reader)throw Error("body");
 const chunks=[];let total=0;
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();throw Error("size")}chunks.push(value)}
 return JSON.parse(await new Blob(chunks).text());
}
async function api(req,env,url){
 const method=req.method,path=url.pathname,db=env.DB,now=Math.floor(Date.now()/1000);
 const query=(sql,...args)=>db.prepare(sql).bind(...args);
 if(method!=="GET"&&(req.headers.get("Origin")!==url.origin||!req.headers.get("Content-Type")?.startsWith("application/json")))return reply({error:"Invalid request origin."},403);
 if(path==="/api/login"&&method==="POST"){
  const {email,proof}=await json(req,2048);
  if(typeof email!=="string"||email.length>254||typeof proof!=="string"||!/^[A-Za-z0-9+/]{43}=$/.test(proof))return reply({error:"Invalid sign-in."},401);
  const ip=await digest(req.headers.get("CF-Connecting-IP")||"local");
  const bucket=Math.floor(now/600)+":"+ip;
  const count=await query("INSERT INTO login_attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts",bucket,now+600).first();
  if(count.attempts>20)return reply({error:"Too many attempts. Try again in ten minutes."},429);
  const user=await query("SELECT id,salt,verifier FROM users WHERE email=?",email.trim().toLowerCase()).first();
  const actual=await verifier(proof,user?.salt||"unregistered-account");
  let different=0;const expected=user?.verifier||" ".repeat(44);
  for(let i=0;i<44;i++)different|=actual.charCodeAt(i)^expected.charCodeAt(i);
  if(!user||different)return reply({error:"Incorrect email or password."},401);
  const token=crypto.randomUUID()+crypto.randomUUID();
  await db.batch([query("DELETE FROM login_attempts WHERE expires<?",now),query("DELETE FROM sessions WHERE expires<=?",now),query("INSERT INTO sessions VALUES(?,?,?)",await digest(token),user.id,now+week)]);
  return reply({id:user.id},200,{"Set-Cookie":sessionCookie(token,week)});
 }
 const token=(req.headers.get("Cookie")||"").split(/;\s*/).find(x=>x.startsWith(cookie+"="))?.slice(cookie.length+1);
 if(!token)return reply({error:"Sign in to continue."},401);
 const hash=await digest(token);
 const session=await query("SELECT u.id,u.version FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?",hash,now).first();
 if(!session)return reply({error:"Your session expired. Sign in again."},401);
 const id=session.id;
 if(req.headers.has("X-Journal-User")&&req.headers.get("X-Journal-User")!==id)return reply({error:"Account changed. Sign in again."},401);
 if(path==="/api/session"&&method==="GET")return reply({id,version:session.version});
 if(path==="/api/logout"&&method==="POST"){
  await query("DELETE FROM sessions WHERE token=?",hash).run();return reply({},200,{"Set-Cookie":sessionCookie("",0)});
 }
 if(path!=="/api/journal")return reply({},404);
 if(method==="GET"){
  const {results}=await query("SELECT u.version,u.write_id,j.data FROM users u LEFT JOIN journal j ON u.id=j.user_id WHERE u.id=? ORDER BY j.part",id).all();
  return reply({version:results[0].version,writeId:results[0].write_id,blob:results.map(x=>x.data||"").join("")});
 }
 if(method!=="PUT")return reply({},405);
 const {version,writeId,blob}=await json(req,16*1024*1024);
 if(!Number.isSafeInteger(version)||version<0||typeof writeId!=="string"||!/^[-0-9a-f]{36}$/.test(writeId)||typeof blob!=="string"||!/^([A-Za-z0-9+/]{16})\.[A-Za-z0-9+/]+={0,2}$/.test(blob))return reply({error:"Invalid journal."},400);
 const statements=[query("UPDATE users SET version=version+1,write_id=? WHERE id=? AND version=?",writeId,id,version)];
 // Every chunk is fenced by the winning revision and write ID in the same transaction.
 statements.push(query("DELETE FROM journal WHERE user_id=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND version=? AND write_id=?)",id,id,version+1,writeId));
 for(let offset=0,part=0;offset<blob.length;offset+=256000,part++){
  statements.push(query("INSERT INTO journal SELECT id,?,? FROM users WHERE id=? AND version=? AND write_id=?",part,blob.slice(offset,offset+256000),id,version+1,writeId));
 }
 const [result]=await db.batch(statements);
 if(!result.meta.changes){
  const current=await query("SELECT version,write_id FROM users WHERE id=?",id).first();
  if(current.write_id!==writeId||current.version!==version+1)return reply({error:"Journal changed on another device."},409);
 }
 return reply({version:version+1});
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(!url.pathname.startsWith("/api/"))return env.ASSETS.fetch(req);
 try{return await api(req,env,url)}catch(e){
  if(e instanceof SyntaxError||["body","size"].includes(e.message))return reply({error:"Invalid request body."},e.message==="size"?413:400);
  return reply({error:"Sync service unavailable. Please retry."},503);
 }
}};
