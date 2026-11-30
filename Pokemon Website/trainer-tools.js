function compareCheckpoints(game,points,records){
 const options=(index)=>points.map((step,i)=>`<option value="${esc(step.id)}" ${i===index?"selected":""}>${esc(step.title)}${records.get(step.id).entry.estimated?" (reconstructed)":""}</option>`).join("");
 return `<details class="guide-index" data-compare-game="${esc(game)}"><summary>Compare two checkpoints</summary><div class="tool-fields"><label>From<select data-compare>${options(points.length-2)}</select></label><label>To<select data-compare>${options(points.length-1)}</select></label></div><div data-comparison aria-live="polite">${checkpointDiff(records.get(points.at(-2).id),records.get(points.at(-1).id))}</div></details>`;
}

function checkpointDiff(previous,current){
 const from=previous.entry,to=current.entry;
 const remaining=[...from.party],changes=[];
 const estimated=from.estimated||to.estimated;
 for(const mon of to.party){
  let index=remaining.findIndex(old=>mon.pid!=null&&old.pid===mon.pid);
  if(index<0)index=remaining.findIndex(old=>(old.pid==null||mon.pid==null)&&old.dex===mon.dex);
  // A reconstructed party has no individual IDs. Match a unique ancestor only.
  if(index<0&&estimated){
   const ancestors=new Set();let dex=mon.dex;
   while(PREVO[dex]&&!ancestors.has(PREVO[dex])){dex=PREVO[dex];ancestors.add(dex)}
   const candidates=remaining.filter(old=>ancestors.has(old.dex)&&(old.pid==null||mon.pid==null));
   if(candidates.length===1)index=remaining.indexOf(candidates[0]);
  }
  if(index<0){changes.push(mon.name+" joined · Lv. "+mon.level);continue}
  const [old]=remaining.splice(index,1);
  if(old.dex!==mon.dex||old.name!==mon.name||old.level!==mon.level){
   const name=old.name===mon.name?mon.name:old.name+" → "+mon.name;
   changes.push(name+" · Lv. "+old.level+" → "+mon.level);
  }
 }
 for(const mon of remaining)changes.push(mon.name+" left the party");
 const milestones=current.milestones.filter(title=>!previous.milestones.includes(title));
 const timed=!estimated&&Number.isInteger(from.played)&&Number.isInteger(to.played)&&to.played>=from.played;
 const elapsed=timed?clockText(to.played-from.played):"Unavailable";
 const catches=Number.isInteger(from.caught)&&Number.isInteger(to.caught)?to.caught-from.caught:null;
 return `<div class="lab-metrics"><span><small>Play time between saves</small><b>${elapsed}</b></span><span><small>Completed milestones</small><b>${milestones.length}</b></span>${catches===null?"":`<span><small>Caught Pokédex change</small><b>${catches>0?"+":""}${catches}</b></span>`}</div><ul>${changes.map(c=>`<li>${esc(c)}</li>`).join("")}</ul>${changes.length?"":"<p>Same party and levels.</p>"}${milestones.length?`<p>${esc(milestones.join(" · "))}</p>`:""}`;
}

function pcWallpaper(game,box){
 const sets={
  "Ruby/Sapphire":"rs",Emerald:"e","FireRed/LeafGreen":box>12?"frlg":"rs",
  "Diamond/Pearl":"dp",Platinum:box>16?"pt":"dp","HeartGold/SoulSilver":box>16?"hgss":"dp",
  "Black/White":"bw","Black 2/White 2":box>16?"b2w2":"bw",
  "X/Y":"xy","Omega Ruby/Alpha Sapphire":box>16&&box<=24?"ao":"xy",
  "Sun/Moon":"xy","Ultra Sun/Ultra Moon":"xy"
 };
 const set=sets[game];
 if(!set)return "";
 const index=String((box-1)%24+1).padStart(2,"0");
 return `assets/pc-wallpapers/box_wp${index}${set}.png`;
}

function pcBrowser(game,box=1){
 const records=collection.boxes?.[game];
 if(!records)return `<section class="trainer-tool"><h2>PC boxes</h2><p>${Object.hasOwn(CAPS,game)?"Import this game’s save to browse its PC boxes.":"PC box imports are unavailable for this game."}</p>${boxSearch()}</section>`;
 const counts={GBA:14,DS:game.includes("Black")?24:18,"3DS":game.includes("Sun")?32:31};
 const total=counts[Object.keys(P).find(k=>P[k].includes(game))]||32;
 const slots=records.filter(m=>m.box===box);
 return `<section class="trainer-tool" data-pc-game="${esc(game)}"><h2>PC boxes</h2><div class="tool-fields"><label>Box<select data-box-number>${Array.from({length:total},(_,i)=>`<option value="${i+1}" ${box===i+1?"selected":""}>Box ${i+1}</option>`).join("")}</select></label><span>${slots.length} / 30 Pokémon</span></div><div class="pc-grid pc-scenery" style="--box-art:url('${pcWallpaper(game,box)}')" aria-label="Box ${box} storage">${Array.from({length:30},(_,i)=>{
 const m=slots.find(p=>p.slot===i+1);
 const art=m?.name?.startsWith("Alolan ")?`<img data-sprite-fallback="assets/pokeball.ico" src="https://play.pokemonshowdown.com/sprites/gen5/${slug(SP[m.dex].n)}-alola.png" alt="" loading="lazy">`:m?favoriteSprite(m.dex):"";
 return m?`<button style="--slot-type:${TC[typeOf(m)[0]]||"#91bca7"}" data-box-slot="${i+1}" aria-label="Slot ${i+1}, ${esc(m.name)}"><small aria-hidden="true">${String(i+1).padStart(2,"0")}</small>${art}<b>${esc(m.nick||m.name)}</b></button>`:`<span aria-label="Empty slot ${i+1}">·</span>`;
 }).join("")}</div><div class="lab-tools">${boxSearch()}${teamLab(game,PARTY[short(game)]||[],records)}${evolutionLab(game,[...(PARTY[short(game)]||[]),...records])}</div></section>`;
}

function plannerVersions(game){
 return game.replace("Let’s Go Pikachu/Eevee","Lets Go Pikachu/Lets Go Eevee").split("/").map(name=>[name,name==="Legends: Z-A"?"legends-za":slug(name)]);
}
function catchPlanner(game){
 const versions=plannerVersions(game);
 return `<section class="trainer-tool" data-catch-game="${esc(game)}"><h2>Catch planner</h2><form data-catch-search class="tool-fields"><label>Version<select name="version">${versions.map(([name,v])=>`<option value="${v}">${esc(name)}</option>`).join("")}</select></label><div class="planner-picker"><label for="catch-query">Pokémon name or number</label><input id="catch-query" type="search" required name="species" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="catch-options" autocomplete="off" value="${esc(SP[GAME_POKEDEX[game][0]].n)}"><div id="catch-options" role="listbox" aria-label="Pokémon" hidden></div></div><button class="tab" type="submit">Find locations</button></form><div data-catch-results aria-live="polite">${catchResults(game,versions[0][1],GAME_POKEDEX[game][0])}</div>${labCard("Browse encounters by route",`<div data-route-body>${routeBrowser(game,versions[0][1])}</div>`)}</section>`;
}
function catchResults(game,v,dex){
 if(!SP[dex])return "<p>Choose a Pokémon by name or National Pokédex number.</p>";
 const notes=CATCH_GUIDES[v]?.[dex]||[],rows=[];
 const route=STORY_ROUTES[game]||[];
 const pos=route.length?guidePosition(route,effectiveGuideRun(game)).index:-1;
 for(const edition of [v,"the-isle-of-armor-"+v,"the-crown-tundra-"+v]){
  for(const [id,[low,high]] of Object.entries(CATCH_DATA[edition]?.[dex]||{})){
   const [area,...terms]=CATCH_LABELS[id].split(" · ");
   const location=area.replace(/^(kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar) /,"");
   const normalized=" "+slug(location).replaceAll("-"," ")+" ";
   const step=route.findIndex(s=>(" "+slug([s.title,...s.steps].join(" ")).replaceAll("-"," ")+" ").includes(normalized));
   rows.push({order:step<0?Infinity:step,html:`<li><div class="encounter-heading"><strong>${esc(area)}</strong><b>Lv. ${low===high?low:low+"–"+high}</b></div><div class="encounter-terms">${terms.map(t=>`<span>${esc(t)}</span>`).join("")}</div>${step>=0?`<small>Story guide · ${esc(route[step].title)}${pos>=0?(step<pos?" (passed)":step===pos?" (current)":" (ahead)"):""}</small>`:""}</li>`});
  }
 }

 return `<header class="planner-mon">${favoriteSprite(dex)}<h3><small>Pokédex #${String(dex).padStart(3,"0")}</small>${esc(SP[dex].n)}</h3></header>${notes.length?`<ul class="planner-notes">${notes.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}${rows.length?`<ul class="catch-areas">${rows.sort((a,b)=>a.order-b.order).map(row=>row.html).join("")}</ul>`:""}${!rows.length&&!notes.length?"<p>No acquisition record in the local guide for this version.</p>":""}<a href="https://pokemondb.net/pokedex/${dex}#dex-locations" target="_blank" rel="noopener">Species location reference</a>`;
}
function searchPlanner(form){
 const value=form.elements.species.value.trim(),index=/^#?\d+$/.test(value)?Number(value.replace("#","")):SP.findIndex(p=>p&&p.n.toLowerCase()===value.toLowerCase());
 const panel=form.closest("[data-catch-game]");
 panel.querySelector("[data-catch-results]").innerHTML=catchResults(panel.dataset.catchGame,form.elements.version.value,index);
}
document.addEventListener("submit",e=>{if(e.target.matches("[data-catch-search]")){e.preventDefault();searchPlanner(e.target)}});
document.addEventListener("change",e=>{
 const target=e.target;
 if(target.matches("[data-catch-search] select"))searchPlanner(target.form);
 if(target.matches("[data-box-number]")){
  const panel=target.closest("[data-pc-game]");S.pcBox={game:panel.dataset.pcGame,box:+target.value};panel.outerHTML=pcBrowser(panel.dataset.pcGame,+target.value);
  document.querySelector("[data-box-number]").focus();
 }
 if(target.matches("[data-compare]")){
  const panel=target.closest("[data-compare-game]"),records=checkpointRecords(panel.dataset.compareGame);
  const [a,b]=Array.from(panel.querySelectorAll("select"),s=>records.get(s.value));
  panel.querySelector("[data-comparison]").innerHTML=checkpointDiff(a,b);
 }
});
document.addEventListener("click",e=>{
 const button=e.target.closest("[data-box-slot]");if(!button)return;
 const panel=button.closest("[data-pc-game]"),box=+panel.querySelector("select").value;
 const m=collection.boxes[panel.dataset.pcGame].find(p=>p.box===box&&p.slot===+button.dataset.boxSlot);
 if(!m)return;
 const game=panel.dataset.pcGame;
 S.sum={game,k:short(game),box,slot:m.slot,dex:m.dex};
 render(true);
});
function closeCatchPicker(input){
 input.setAttribute("aria-expanded","false");
 input.removeAttribute("aria-activedescendant");
 input.parentElement.querySelector("[role=listbox]").hidden=true;
}
function showCatchPicker(input,query){
 const list=input.parentElement.querySelector("[role=listbox]");
 const term=query.trim().toLowerCase().replace(/^#/,"");
 list.innerHTML=SP.flatMap((p,d)=>p&&(p.n.toLowerCase().includes(term)||String(d).startsWith(term))?
  [`<div id="catch-option-${d}" role="option" aria-selected="false" data-catch-option="${d}">${favoriteSprite(d)}<strong>${esc(p.n)}</strong><small>#${d}</small></div>`]:[]).join("")||"<p>No matching Pokémon</p>";
 list.hidden=false;list.scrollTop=0;
 input.setAttribute("aria-expanded","true");input.removeAttribute("aria-activedescendant");
}
function chooseCatch(input,option){
 input.value=SP[Number(option.dataset.catchOption)].n;
 closeCatchPicker(input);searchPlanner(input.form);
}
document.addEventListener("focusin",e=>{if(e.target.id==="catch-query"){e.target.select();showCatchPicker(e.target,"")}});
document.addEventListener("input",e=>{if(e.target.id==="catch-query")showCatchPicker(e.target,e.target.value)});
document.addEventListener("focusout",e=>{if(e.target.id==="catch-query")closeCatchPicker(e.target)});
document.addEventListener("mousedown",e=>{if(e.target.closest("[data-catch-option]"))e.preventDefault()});
document.addEventListener("click",e=>{
 const option=e.target.closest("[data-catch-option]");
 if(option)chooseCatch(option.closest("form").elements.species,option);
 else if(e.target.id==="catch-query"&&e.target.getAttribute("aria-expanded")==="false")showCatchPicker(e.target,"");
});
document.addEventListener("keydown",e=>{
 const input=e.target;if(input.id!=="catch-query")return;
 if(e.key==="Escape"){closeCatchPicker(input);return}
 const list=input.parentElement.querySelector("[role=listbox]");
 if(e.key==="Enter"&&!list.hidden){
  const active=list.querySelector('[aria-selected=true]');
  if(active){e.preventDefault();chooseCatch(input,active)}else closeCatchPicker(input);
  return;
 }
 if(!["ArrowUp","ArrowDown"].includes(e.key))return;
 e.preventDefault();if(list.hidden)showCatchPicker(input,"");
 const active=list.querySelector('[aria-selected=true]');
 const next=e.key==="ArrowDown"?(active?.nextElementSibling||list.firstElementChild):(active?.previousElementSibling||list.lastElementChild);
 if(!next?.dataset.catchOption)return;
 active?.setAttribute("aria-selected","false");next.setAttribute("aria-selected","true");
 input.setAttribute("aria-activedescendant",next.id);next.scrollIntoView({block:"nearest"});
});

function leagueHistory(game){
 const seen=new Set(),teams=[];
 const add=party=>{
  if(!party?.length)return;
  const key=JSON.stringify(party.map(m=>[m.dex,m.level,m.name]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));
  if(!seen.has(key)){seen.add(key);teams.push(party)}
 };
 for(const record of [...collection.history].reverse())if(record.game===game&&!record.estimated)add(record.champion);
 for(const party of collection.leagueTeams?.[game]||[])add(party);
 if(teams.length<1)return "";
 return `<details class="guide-index"><summary>League-winning lineups · ${teams.length}</summary>${teams.map((party,i)=>`<details class="guide-index" ${i===0?"open":""}><summary>Recorded lineup ${i+1}</summary>${smallParty(party)}</details>`).join("")}</details>`;
}

const areaStops=[
 ["Rustboro","Hoenn","Item","Visit the Cutter’s house to collect Cut."],
 ["Rusturf Tunnel","Hoenn","Revisit","Return with Rock Smash to clear the rocks separating the couple."],
 ["Celadon","Kanto","Gift","Use the rear entrance of Celadon Mansion to find Eevee upstairs."],
 ["Goldenrod","Johto","Gift","After meeting Bill in Ecruteak, return to his home in Goldenrod for Eevee."],
 ["Oreburgh Gate","Sinnoh","Revisit","Return with Rock Smash to explore the lower floor."],
 ["Castelia","Unova","Item","Visit the Battle Company and explore its floors for items."],
 ["Lumiose","Kalos","Gift","Meet Professor Sycamore in his lab for a choice of Kanto starters."],
 ["Melemele Meadow","Alola","Revisit","Return with Lapras Paddle to explore the water in Kala’e Bay beyond Seaward Cave."]
];
function areaChecklist(game,step){
 const regions={"Ruby/Sapphire":"Hoenn","Omega Ruby/Alpha Sapphire":"Hoenn",Emerald:"Hoenn","FireRed/LeafGreen":"Kanto","HeartGold/SoulSilver":"Johto",Platinum:"Sinnoh","Diamond/Pearl":"Sinnoh","Black/White":"Unova","Black 2/White 2":"Unova","X/Y":"Kalos","Sun/Moon":"Alola","Ultra Sun/Ultra Moon":"Alola"};
 const normalize=s=>" "+slug(s).replaceAll("-"," ")+" ";
 const text=normalize([step.title,...step.steps].join(" "));
 const rows=areaStops.filter(([place,region])=>region===regions[game]&&text.includes(normalize(place))).map(([place,,kind,note])=>[kind,place,note]);
 const versions=plannerVersions(game);
 for(const [edition,v] of versions){
  const areas=new Map();
  for(const [dex,records] of Object.entries(CATCH_DATA[v]||{})){
   for(const id of Object.keys(records)){
    const place=CATCH_LABELS[id].split(" · ")[0].replace(/^(kanto|johto|hoenn|sinnoh|unova|kalos|alola) /,"");
    if(!text.includes(normalize(place)))continue;
    if(!areas.has(place))areas.set(place,new Set());
    areas.get(place).add(SP[dex].n);
   }
  }
  for(const [place,names] of areas)rows.push(["Encounters",place,edition+" · "+[...names].join(", ")]);
 }
 if(!rows.length)return "";
 const checks=guideRuns[game]?.areaChecks||{};
 return `<details class="guide-index"><summary>Before you leave this area</summary>${rows.map(([kind,place,note])=>{
  const key=[step.id,kind,place,note].join("|");
  return `<p><label><input type="checkbox" data-area-check="${esc(key)}" ${checks[key]?"checked":""}> <strong>${esc(place)} · ${kind}</strong><br>${esc(note)}</label></p>`;
 }).join("")}</details>`;
}
document.addEventListener("change",e=>{
 const el=e.target,run=guideRuns[S.g]||{};
 if(el.hasAttribute("data-area-check"))updateGuide({...run,areaChecks:{...run.areaChecks,[el.dataset.areaCheck]:el.checked}});
 if(el.hasAttribute("data-hide-spoilers")){
  updateGuide({...run,hideSpoilers:el.checked});
  el.closest(".guide").querySelector("[data-guide-spoilers]").hidden=el.checked;
 }
});
function readPlayClock(bytes,offset){
 if(offset==null||offset+4>bytes.length)return null;
 const hours=bytes[offset]+256*bytes[offset+1],minutes=bytes[offset+2],seconds=bytes[offset+3];
 return minutes<60&&seconds<60?hours*3600+minutes*60+seconds:null;
}
function clockFor(game){
 return collection.clocks?.[game]||initialGameClocks[game]||{};
}
function clockText(seconds){
 return Number.isInteger(seconds)?Math.floor(seconds/3600)+"h "+Math.floor(seconds%3600/60)+"m":"Unrecorded";
}
function libraryClocks(game){
 const clock=clockFor(game);
 return `<span class="library-clocks"><span>Played <b>${clockText(clock.played)}</b></span><span>First League clear <b>${clockText(clock.clear)}</b></span></span>`;
}
function timeRankings(){
 const board=(key,title)=>{
  const games=Object.values(P).flat().filter(g=>Number.isInteger(clockFor(g)[key]));
  games.sort((a,b)=>(clockFor(a)[key]-clockFor(b)[key])*(key==="clear"?1:-1));
  return `<section><h2>${title}</h2><ol>${games.map((g,i)=>`<li><span>${i+1}</span><img src="assets/covers/${GAME_COVERS[g]}" alt=""><a href="#${slug(Object.keys(P).find(p=>P[p].includes(g)))}-${slug(g)}">${esc(short(g))}</a><b>${clockText(clockFor(g)[key])}</b></li>`).join("")}</ol>${games.length?"":"<p>No recorded times yet.</p>"}</section>`;
 };
 return `<section class="card" style="--a:#23665a"><div class="ch"><div><h2>Time rankings</h2><p>In-game clocks from your saves. First clears rank by the fastest recorded finish.</p></div></div><div class="clock-boards">${board("played","Most time played")}${board("clear","Fastest first League clear")}</div></section>`;
}
