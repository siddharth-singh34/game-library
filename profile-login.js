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
 const sessionKey="trainer.session.v1";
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
 async function unlock(bytes,id,creatingSalt){
  const vaultKey="trainer.account."+id;
  const session=JSON.stringify({id,key:encode(bytes)});
  const key=await crypto.subtle.importKey("raw",bytes,"AES-GCM",false,["encrypt","decrypt"]);
  const stored=nativeStore.getItem(vaultKey);
  let account=JSON.parse(stored);
  let records={};
  if(creatingSalt){
   if(account)throw Error("An account already uses this email on this browser.");
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const data=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:encoder.encode("journal-data-v1")},key,encoder.encode("{}"));
   account={salt:creatingSalt,iv:encode(iv),data:encode(new Uint8Array(data))};
   nativeStore.setItem(vaultKey,JSON.stringify(account));
  }
  try{records=JSON.parse(decoder.decode(await decrypt(key,account,"journal-data-v1")))}catch{throw Error("The email or password didn’t unlock this profile.")}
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
    nativeStore.setItem(vaultKey,JSON.stringify({salt:account.salt,iv:encode(iv),data:encode(new Uint8Array(data))}));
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
  window.lockTrainerProfile=async()=>{try{await flush();sessionStorage.removeItem(sessionKey);location.replace("../game-library.html")}catch{alert("Unable to save changes. Export a backup before signing out.")}};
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
 const switchMode=document.getElementById("switch-account-mode");
 const submit=form.querySelector('[type="submit"]');
 const title=document.querySelector(".login h1,main header h1");
 const confirmation=form.elements.confirmPassword;
 function validateConfirmation(){
  const mismatch=creating && confirmation.value && confirmation.value!==form.password.value;
  confirmation.setCustomValidity(mismatch?"Your passwords don’t match. Enter the same password in both fields.":"");
 }
 form.addEventListener("input",validateConfirmation);
 function showPassword(button,visible){
  const input=document.getElementById(button.getAttribute("aria-controls"));
  input.type=visible?"text":"password";
  button.classList.toggle("visible",visible);
  button.setAttribute("aria-label",(visible?"Hide ":"Show ")+(input===confirmation?"password confirmation":"password"));
 }
 const eyes=form.querySelectorAll(".eye");
 for(const eye of eyes)eye.onclick=()=>showPassword(eye,!eye.classList.contains("visible"));
 let creating=false;
 switchMode.onclick=()=>{
  creating=!creating;
  for(const eye of eyes)showPassword(eye,false);
  confirmation.closest(".password-field").hidden=!creating;
  confirmation.disabled=!creating;
  confirmation.value="";
  validateConfirmation();
  title.textContent=creating?"Create account":"Profile sign in";
  submit.textContent=creating?"Create account":"Sign in";
  switchMode.textContent=creating?"Back to sign in":"Create account";
  form.password.autocomplete=creating?"new-password":"current-password";
  form.password.minLength=creating?8:1;
  form.password.value="";
  status.textContent=creating?"Your journal stays in this browser. Choose a password of at least 8 characters.":"";
  form.email.focus();
 };
 async function signIn(savedKey){
  const button=form.querySelector('[type="submit"]');button.disabled=true;switchMode.disabled=true;status.textContent="Unlocking profile…";
  try{
   await navigator.locks.request("trainer-profile-session",{ifAvailable:true},async lock=>{
    if(!lock)throw Error("This profile is open in another tab. Sign out there first.");
    try{
     if(savedKey){
      const session=JSON.parse(savedKey);
      await unlock(decode(session.key),session.id);
     }else{
      const email=form.email.value.trim().toLowerCase();
      const digest=await crypto.subtle.digest("SHA-256",encoder.encode(email));
      const id=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
      const account=nativeStore.getItem("trainer.account."+id);
      if(creating&&account)throw Error("An account already uses this email on this browser.");
      const salt=creating?encode(crypto.getRandomValues(new Uint8Array(16))):JSON.parse(account)?.salt;
      if(!salt)throw Error("The email or password didn’t unlock this profile.");
      await unlock(await passwordKey(email,form.password.value,salt),id,creating?salt:null);
     }
    }catch(error){if(savedKey)sessionStorage.removeItem(sessionKey);throw error}
    await new Promise(()=>{});
   });
  }catch(error){document.documentElement.classList.remove("resuming");status.textContent=error.message;form.password.value="";confirmation.value="";validateConfirmation();form.password.focus();button.disabled=false;switchMode.disabled=false}
 }
 form.onsubmit=e=>{
  e.preventDefault();
  validateConfirmation();
  if(form.reportValidity())signIn();
 };
 const savedKey=sessionStorage.getItem(sessionKey);
 if(savedKey)signIn(savedKey);
})();
