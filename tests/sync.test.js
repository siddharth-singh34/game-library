import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Miniflare} from "miniflare";
import {verifier} from "../worker/index.js";
import {b64,bytes,credentials,importKey,legacyRecords,mergeRecords,open,seal} from "../sync.js";

test("Worker auth, session lifecycle, D1 isolation and synchronized encrypted revisions",async t=>{
 const mf=new Miniflare({modules:true,script:await readFile(new URL("../worker/index.js",import.meta.url),"utf8"),compatibilityDate:"2025-11-01",d1Databases:["DB"]});
 t.after(()=>mf.dispose());
 const db=await mf.getD1Database("DB");
 for(const sql of (await readFile(new URL("../migrations/0001_sync.sql",import.meta.url),"utf8")).split(";").filter(s=>s.trim()))await db.prepare(sql).run();
 const origin="https://example.test",email="player@example.invalid",password="sample-password";
 const {proof,key}=await credentials(email,password);
 for(const [id,address,secret] of [["A",email,proof],["B","other@example.invalid",b64(crypto.getRandomValues(new Uint8Array(32)))]]){
  const salt=crypto.randomUUID();
  await db.prepare("INSERT INTO users(id,email,salt,verifier) VALUES(?,?,?,?)").bind(id,address,salt,await verifier(secret,salt)).run();
 }
 const request=(path,method="GET",body,cookie="",extra={})=>mf.dispatchFetch(origin+"/api/"+path,{method,headers:{Cookie:cookie,Origin:origin,"Content-Type":"application/json",...extra},body:body?JSON.stringify(body):undefined});
 const login=()=>request("login","POST",{email,proof});
 assert.equal((await request("journal")).status,401);
 assert.equal((await request("login","POST",{email,proof:b64(new Uint8Array(32))})).status,401);
 assert.equal((await request("login","POST",{email,proof},"",{Origin:"https://other.invalid"})).status,403);
 const session=await login();assert.equal(session.status,200);
 const header=session.headers.get("Set-Cookie");
 for(const attr of ["HttpOnly","Secure","SameSite=Strict","Path=/"])assert.ok(header.includes(attr));
 const first=header.split(";")[0],second=(await login()).headers.get("Set-Cookie").split(";")[0];
 assert.notEqual(first,second);
 const cipher=await importKey(key),records={hofCollection:JSON.stringify({history:[],notes:"x".repeat(300000)})};
 const write={blob:await seal(cipher,"A",records),version:0,writeId:crypto.randomUUID()};
 assert.equal((await request("journal","PUT",write,first)).status,200);
 assert.equal((await request("journal","PUT",write,first)).status,200);
 const fetched=await (await request("journal","GET",null,second)).json();
 assert.equal(fetched.version,1);assert.deepEqual(await open(cipher,"A",fetched.blob),records);
 assert.equal((await request("journal","PUT",{...write,writeId:crypto.randomUUID()},second)).status,409);
 assert.equal((await request("journal","GET",null,first,{"X-Journal-User":"B"})).status,401);
 const rows=await db.prepare("SELECT data FROM journal WHERE user_id='A'").all();
 assert.ok(rows.results.length>1);assert.ok(rows.results.every(r=>!r.data.includes("hofCollection")));
 assert.equal((await db.prepare("SELECT count(*) AS n FROM journal WHERE user_id='B'").first()).n,0);
 await request("logout","POST",{},first);
 assert.equal((await request("session","GET",null,first)).status,401);
 assert.equal((await request("session","GET",null,second)).status,200);
 await db.prepare("UPDATE sessions SET expires=0").run();
 assert.equal((await request("session","GET",null,second)).status,401);
});

test("migration decrypts individual legacy vaults without changing either the source or another user's storage",async()=>{
 const email="trainer@example.invalid",pw="test password",enc=new TextEncoder();
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const raw=await crypto.subtle.importKey("raw",enc.encode(JSON.stringify([email,pw])),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},raw,256);
 const records={hofGameRatings:'{"Emerald":8}',hofCollection:'{"history":[{"game":"Emerald"}]}'};
 const [iv,data]=(await seal(await importKey(b64(bits)),"journal-data-v1",records)).split(".");
 const id=Buffer.from(await crypto.subtle.digest("SHA-256",enc.encode(email))).toString("hex");
 const stored=JSON.stringify({salt:b64(salt),iv,data}),storage={getItem:k=>k==="trainer.account."+id?stored:null};
 assert.deepEqual((await legacyRecords(storage,email,pw))[0].records,records);
 assert.deepEqual(await legacyRecords(storage,"other@example.invalid",pw),[]);
 await assert.rejects(legacyRecords(storage,email,"wrong"));
 assert.equal(storage.getItem("trainer.account."+id),stored);
});

test("independent edits merge and conflicting edits retain both inputs",()=>{
 const base={ratings:'{"X":5}'},local={ratings:'{"X":6}'},remote={ratings:'{"X":5,"Y":4}'};
 assert.deepEqual(JSON.parse(mergeRecords(base,local,remote).ratings),{X:6,Y:4});
 assert.throws(()=>mergeRecords(base,local,{ratings:'{"X":9}'}),/Conflicting/);
 assert.equal(local.ratings,'{"X":6}');assert.equal(base.ratings,'{"X":5}');
});
