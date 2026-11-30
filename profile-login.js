"use strict";
(()=>{
 const nativeStore=window.localStorage;
 const encoder=new TextEncoder(),decoder=new TextDecoder();
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 function encode(bytes){
  let text="";
  for(let offset=0;offset<bytes.length;offset+=32768)text+=String.fromCharCode(...bytes.subarray(offset,offset+32768));
  return btoa(text);
 }
 async function decrypt(key,record,domain){
  return crypto.subtle.decrypt({name:"AES-GCM",iv:decode(record.iv),additionalData:encoder.encode(domain)},key,decode(record.data));
 }
 const sessionKey="owner.session.v1";
 async function passwordKey(email,password,salt){
  const material=await crypto.subtle.importKey("raw",encoder.encode(JSON.stringify([email,password])),"PBKDF2",false,["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:decode(salt),iterations:600000,hash:"SHA-256"},material,256));
 }

 function installProfileMenu(header, actions){
  if(!header || !actions.length)return;
  const group=document.createElement("div");
  group.className="account-menu";
  group.innerHTML='<button class="account-trigger" type="button" aria-controls="account-actions" aria-expanded="false">Profile ▾</button><div id="account-actions" hidden><div></div></div>';
  header.append(group);
  const trigger=group.firstElementChild,panel=group.lastElementChild;
  panel.firstElementChild.append(...actions);
  let pinned=false;
  function show(open){panel.hidden=!open;trigger.setAttribute("aria-expanded",String(open))}
  function close(){pinned=false;show(false)}
  trigger.onclick=()=>{pinned=!pinned;show(pinned)};
  group.onpointerenter=e=>{if(e.pointerType==="mouse")show(true)};
  group.onpointerleave=()=>{if(!pinned&&!panel.contains(document.activeElement))show(false)};
  document.addEventListener("pointerdown",e=>{if(!group.contains(e.target))close()});
  group.onfocusout=e=>{if(!group.contains(e.relatedTarget))close()};
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){close();trigger.focus()}});
  panel.onclick=()=>{close();trigger.focus()};
  const style=document.createElement("style");
  style.textContent=`.account-menu{position:relative;margin-inline-start:auto;z-index:50}.account-trigger{font:inherit;font-weight:700;padding:9px 15px;border:1px solid currentColor;border-radius:9px;cursor:pointer;background:#fff2cb;color:#292525}#account-actions{position:absolute;inset-inline-end:0;top:100%;padding-top:5px;min-width:155px}#account-actions[hidden]{display:none}#account-actions>div{padding:5px;border:1px solid #adb6ae;border-radius:10px;background:#fffdf7;box-shadow:0 6px 20px #10151c33}#account-actions button{display:block;width:100%;margin:0;text-align:start;background:transparent;border:0;border-radius:6px;color:#213831;font:inherit;padding:9px 12px;cursor:pointer}#account-actions button:is(:hover,:focus-visible){background:#e5eee8}@media(prefers-reduced-motion:no-preference){#account-actions>div{animation:account-roll .15s ease-out;transform-origin:top right}@keyframes account-roll{from{opacity:0;transform:translateY(-4px) scaleY(.94)}}}`;
  document.head.append(style);
 }
 async function unlock(bytes){
  const verifier=encode(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)));
  if(verifier!=="8Z9SokWSaQkue3TVrsqqVncWcG3eJVM9orfT6fNzIlA=")throw Error("The email or password didn’t unlock this profile.");
  const vaultKey="owner.journal.v1",session=encode(bytes);
  const key=await crypto.subtle.importKey("raw",bytes,"AES-GCM",false,["encrypt","decrypt"]);
  const stored=nativeStore.getItem(vaultKey);
  const records=stored?JSON.parse(decoder.decode(await decrypt(key,JSON.parse(stored),"journal-data-v1"))):{};
  if(document.documentElement.hasAttribute("data-library")){
   sessionStorage.setItem(sessionKey,session);
   form.reset();
   document.querySelector(".login").hidden=true;
   document.getElementById("library-home").hidden=false;
   const logout=document.getElementById("library-logout");
   logout.hidden=false;
   installProfileMenu(logout.parentElement,[logout]);
   logout.onclick=()=>{sessionStorage.removeItem(sessionKey);location.reload()};
   addEventListener("pageshow",event=>{if(event.persisted)location.reload()});
   return;
  }
  const packed=decode(window.freshJournal);
  const html=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  let pending=Promise.resolve(),revision=0,saved=0;
  function flush(){
   const target=revision;
   pending=pending.catch(()=>{}).then(async()=>{
    if(saved>=target)return;
    const version=revision,iv=crypto.getRandomValues(new Uint8Array(12));
    const data=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:encoder.encode("journal-data-v1")},key,encoder.encode(JSON.stringify(records)));
    nativeStore.setItem(vaultKey,JSON.stringify({iv:encode(iv),data:encode(new Uint8Array(data))}));
    saved=version;
   });
   return pending;
  }
  function changed(){
   revision++;
   flush().catch(()=>{if(typeof toast==="function")toast("Encrypted changes could not be saved. Keep this tab open and export a backup.")});
  }
  revision++;
  await flush();
  window.profileStorage={getItem:name=>records[name]??null,setItem(name,value){if(records[name]!==String(value)){records[name]=String(value);changed()}},removeItem(name){delete records[name];changed()}};
  window.lockTrainerProfile=async()=>{try{await flush();sessionStorage.removeItem(sessionKey);location.replace("../index.html")}catch{alert("Unable to save changes. Export a backup before signing out.")}};
  sessionStorage.setItem(sessionKey,session);
  document.open();
  document.write(html);
  document.close();
  function attachMenu(){
   const mast=document.querySelector(".journal-mast");
   if(mast)installProfileMenu(mast,[mast.querySelector("[data-imp]"),mast.querySelector('[onclick*="lockTrainerProfile"]')].filter(Boolean));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",attachMenu,{once:true});else attachMenu();
  addEventListener("beforeunload",e=>{if(revision!==saved){e.preventDefault();e.returnValue=""}});
  addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
 }
 const form=document.querySelector("form"),status=document.querySelector("[role=status]");
 function showPassword(button,visible){
  const input=document.getElementById(button.getAttribute("aria-controls"));
  input.type=visible?"text":"password";
  button.classList.toggle("visible",visible);
  button.setAttribute("aria-label",(visible?"Hide ":"Show ")+"password");
 }
 const eyes=form.querySelectorAll(".eye");
 for(const eye of eyes)eye.onclick=()=>showPassword(eye,!eye.classList.contains("visible"));
 async function signIn(savedKey){
  const button=form.querySelector('[type="submit"]');button.disabled=true;status.textContent="Unlocking profile…";
  try{
   await navigator.locks.request("trainer-profile-session",{ifAvailable:true},async lock=>{
    if(!lock)throw Error("This profile is open in another tab. Sign out there first.");
    try{
     const bytes=savedKey?decode(savedKey):await passwordKey(form.email.value.trim().toLowerCase(),form.password.value,"iG/klZkVV7Z4njn3WI/rN5rD+a4=");
     await unlock(bytes);
    }catch(error){if(savedKey)sessionStorage.removeItem(sessionKey);throw error}
    await new Promise(()=>{});
   });
  }catch(error){document.documentElement.classList.remove("resuming");status.textContent=error.message;form.password.value="";form.password.focus();button.disabled=false}
 }
 form.onsubmit=e=>{
  e.preventDefault();
  if(form.reportValidity())signIn();
 };
 const savedKey=sessionStorage.getItem(sessionKey);
 if(savedKey)signIn(savedKey);
})();
