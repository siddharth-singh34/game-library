import {api,credentials,bytes,importKey,legacyRecords,loadJournal} from "./sync.js";
const sessionKey="journal.sync.session";
const form=document.querySelector("form"),status=document.querySelector("[role=status]");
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
 function showPassword(button,visible){
  const input=document.getElementById(button.getAttribute("aria-controls"));
  input.type=visible?"text":"password";
  button.classList.toggle("visible",visible);
  button.setAttribute("aria-label",(visible?"Hide ":"Show ")+"password");
 }
 const eyes=form.querySelectorAll(".eye");
 for(const eye of eyes)eye.onclick=()=>showPassword(eye,!eye.classList.contains("visible"));

function notice(message){
 let box=document.getElementById("sync-notice");
 if(!box){
  box=document.createElement("div");box.id="sync-notice";box.setAttribute("role","status");
  box.style.cssText="position:fixed;bottom:12px;left:12px;z-index:10001;max-width:min(90vw,480px);background:#fff8df;color:#233831;padding:12px;border-radius:8px";
  document.body.append(box);
 }
 box.textContent=message;
}
async function show(session,email,password){
 const journal=await loadJournal(session.id,await importKey(session.key));
 let migrationWarning="";
 if(password){
  try{
   for(const source of await legacyRecords(localStorage,email,password)){
    const marker="journal.migrated."+session.id+"."+source.name;
    if(localStorage.getItem(marker))continue;
    await journal.migrate(source.records);
    localStorage.setItem(marker,"1");
   }
  }catch{migrationWarning="Local migration needs attention. Your original records are preserved. Export the original journal backup and review it before restoring."}
 }
 const library=document.documentElement.hasAttribute("data-library");
 async function logout(){
  try{
   await journal.flush();
   await api("logout","POST",{},session.id);
   sessionStorage.removeItem(sessionKey);location.replace(library?"./index.html":"../index.html");
  }catch(e){notice(e.message)}
 }
 sessionStorage.setItem(sessionKey,JSON.stringify(session));
 form.reset();
 if(library){
  document.querySelector(".login").hidden=true;
  document.getElementById("library-home").hidden=false;
  const button=document.getElementById("library-logout");button.hidden=false;
  button.onclick=logout;installProfileMenu(button.parentElement,[button]);
 }else{
  window.profileStorage=journal.storage;
  window.lockTrainerProfile=logout;
  const packed=bytes(window.freshJournal);
  const html=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  document.open();document.write(html);document.close();
  function attachMenu(){
   const mast=document.querySelector(".journal-mast");
   if(mast)installProfileMenu(mast,[mast.querySelector("[data-imp]"),mast.querySelector('[onclick*="lockTrainerProfile"]')].filter(Boolean));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",attachMenu,{once:true});else attachMenu();
 }
 function issue(e){
  if(e.status===401){sessionStorage.removeItem(sessionKey);notice("Session expired. Sign in again to sync your saved local draft.");return}
  notice(e.message);
  if(journal.conflict()){
   const button=document.createElement("button");button.textContent="Save local copy and load cloud journal";
   button.onclick=async()=>{
    if(!confirm("Download a backup of this device’s journal and open the cloud version?"))return;
    journal.exportDraft();await journal.discard();location.reload();
   };
   document.querySelector("#sync-notice").append(" ",button);
  }
 }
 window.addEventListener("journal-sync-error",e=>issue(e.detail));
 if(migrationWarning)notice(migrationWarning);
 async function refresh(){if(!document.hidden)try{await journal.refresh()}catch(e){issue(e)}}
 window.addEventListener("online",refresh);window.addEventListener("focus",refresh);
 setInterval(refresh,30000);
 if(journal.dirty())journal.flush().catch(issue);
 addEventListener("beforeunload",e=>{if(journal.dirty()){e.preventDefault();e.returnValue=""}});
 addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
}
async function signIn(saved){
 const button=form.querySelector('[type="submit"]');button.disabled=true;status.textContent="Signing in…";
 try{
  await navigator.locks.request("trainer-profile-session",{ifAvailable:true},async lock=>{
   if(!lock)throw Error("The journal is already open in another tab.");
   const email=form.email.value.trim().toLowerCase(),password=form.password.value;
   let session;
   if(saved){
    session=JSON.parse(saved);
    if((await api("session")).id!==session.id)throw Error("Sign in again.");
   }else{
    const {proof,key}=await credentials(email,password);
    const {id}=await api("login","POST",{email,proof});session={id,key};
   }
   await show(session,email,password);
   await new Promise(()=>{});
  });
 }catch(e){
  sessionStorage.removeItem(sessionKey);document.documentElement.classList.remove("resuming");
  status.textContent=e.message;form.password.value="";form.password.focus();button.disabled=false;
 }
}
form.onsubmit=e=>{e.preventDefault();if(form.reportValidity())signIn()};
const saved=sessionStorage.getItem(sessionKey);
if(saved)signIn(saved);
