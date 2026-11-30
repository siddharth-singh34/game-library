"use strict";

const COLLECTION_KEY="hofCollection";
const BACKUP_KEYS=["bt","bl","caught","hofTeams","hofParty","hofMoves","hofStar","hofStoryGuide","hofGameRatings","hofFavorites",COLLECTION_KEY,"hofLegendHunt"];
function readCollection(key,fallback){
 try{return JSON.parse(profileStorage.getItem(key))??fallback}catch{return fallback}
}
const collection=readCollection(COLLECTION_KEY,{history:[],dream:[]});
// Keep the original import history before showing reconstructed checkpoints.
try{
 const key="hofCheckpointHistoryBeforeEstimates";
 if(collection.history.length&&!profileStorage.getItem(key)){
  profileStorage.setItem(key,JSON.stringify(collection.history));
 }
}catch{/* Import history itself is never rewritten by reconstruction. */}
const hunt=readCollection("hofLegendHunt",{});

function writeCollection(key,value){
 try{profileStorage.setItem(key,JSON.stringify(value));return true}
 catch{toast("Browser storage is full or unavailable. Export a backup to keep your records.");return false}
}

function partySnapshot(party){
 return (party||[]).map(m=>{
  const slots=typeof m.mv==="string"?m.mv.split(" · "):m.mv||[];
  const moves=slots.map(move=>typeof move==="string"?move:mvInfo(move)?.[0]).filter(Boolean);
  return {dex:m.dex,name:m.name,level:m.lv??m.level,pid:m.pid,...(m.metAt?{metAt:m.metAt,metLevel:m.metLevel}:{}),...(moves.length?{moves}:{})};
 });
}

function recordImportChanges(result,before){
 const {key,gyms,kanto,caught,party,hof,team}=result;
 const previousIds=new Set(before.caught||[]);
 const added=Array.isArray(caught)&&before.caught?caught.filter(d=>!previousIds.has(d)):[];
 const old=partySnapshot(before.party),current=partySnapshot(party);
 const gains=[],joined=[],left=[];
 const match=(a,b)=>a.dex===b.dex&&(a.pid==null||b.pid==null||a.pid===b.pid);
 if(before.party&&Array.isArray(party)){
  const remaining=old.slice();
  for(const mon of current){
   const index=remaining.findIndex(m=>match(m,mon));
   if(index<0){
    joined.push(mon.metAt?`${mon.name} (met at ${mon.metAt}${mon.metLevel?", Lv. "+mon.metLevel:""})`:mon.name);
    continue;
   }
   const [prior]=remaining.splice(index,1);
   if(mon.level>prior.level)gains.push(mon.name+" Lv. "+prior.level+" → "+mon.level);
  }
  left.push(...remaining.map(m=>m.name));
 }
 const prevBadges=new Set(before.ticks);
 const milestones=[...gyms,...(kanto||[]).map(i=>i+8)].filter(i=>!prevBadges.has("gym"+i)).map(i=>{
  return STORY_ROUTES[key]?.find(m=>m.id==="gym"+i)?.title||"Badge "+(i+1);
 });
 if(hof&&!prevBadges.has("champ"))milestones.push("League clear confirmed");
 const route=STORY_ROUTES[key];
 if(route&&result.storyItems?.length){
  const imported=guidePosition(route,{save:guideEvidence(result)}).index;
  const earlier=before.guide?guidePosition(route,{save:before.guide}).index:-1;
  for(const milestone of route.slice(Math.max(0,earlier),imported)){
   if(milestone.item&&result.storyItems.includes(milestone.item)&&!before.guide?.items?.includes(milestone.item)&&!milestones.includes(milestone.title))milestones.push(milestone.title);
  }
 }
 const checkpoint=route?.[guidePosition(route,{save:guideEvidence(result)}).index-1]?.id;
 const entry={game:key,played:result.clock?.played??null,at:new Date().toISOString(),party:current,checkpoint,
  caught:Array.isArray(caught)?caught.length:null,firstCatch:!before.caught,
  firstParty:!before.party,added,gains,joined,left,milestones,champion:team?.length?partySnapshot(team):[]};
 const latest=collection.history.find(previous=>previous.game===key);
 const evidence=route?guideEvidence(result):null;
 entry.progress=JSON.stringify(evidence);
 const sameProgress=latest?.progress===undefined?!milestones.length:latest.progress===entry.progress;
 const duplicate=latest&&sameProgress&&!added.length&&
  latest.checkpoint===entry.checkpoint&&JSON.stringify(latest.party)===JSON.stringify(entry.party)&&latest.caught===entry.caught&&
  JSON.stringify(latest.champion)===JSON.stringify(entry.champion);
 if(duplicate&&latest.played==null)latest.played=entry.played;
 if(result.stones){collection.stoneBags??={};collection.stoneBags[key]=result.stones}
 if(!duplicate)collection.history.unshift(entry);
 collection.latest=duplicate?latest:entry;
 writeCollection(COLLECTION_KEY,collection);
 return !duplicate;
}

function smallParty(party){
 return party.length?`<ul class="collection-party">${party.map(m=>`<li>${m.dex?favoriteSprite(m.dex):""}<b>${esc(m.name)}</b>${m.level!=null?`<small>Lv. ${esc(m.level)}</small>`:""}</li>`).join("")}</ul>`:"";
}



function checkpointRecords(game){
 const route=STORY_ROUTES[game];
 if(!route)return "";
 const imports=collection.history.filter(entry=>entry.game===game);
 const snapshots=new Map();
 const completed=new Set();
 for(const entry of imports.slice().reverse()){
  for(const milestone of entry.milestones)completed.add(milestone);
  if(entry.checkpoint&&entry.party.length){
   snapshots.set(entry.checkpoint,{entry,milestones:[...completed]});
  }
 }
 return snapshots;
}

function checkpointTeamHistory(game){
 const route=STORY_ROUTES[game];
 if(!route)return "";
 const snapshots=checkpointRecords(game);
 const champion=collection.history.find(entry=>entry.game===game&&entry.champion.length);
 const points=route.filter(step=>snapshots.has(step.id));
 const entries=points.map(step=>{
  const {entry,milestones}=snapshots.get(step.id);
  return `<li><h3>After ${esc(step.title)}</h3><small>Save imported ${esc(new Date(entry.at).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}))}</small>${smallParty(entry.party)}
   <details><summary>Milestones up to this checkpoint</summary>
    ${milestones.length?`<ul>${milestones.map(title=>`<li>${esc(title)}</li>`).join("")}</ul>`:"<p>No additional milestones were recorded in the import history by this point.</p>"}
   </details></li>`;
 }).join("");
 return `<details class="guide-index checkpoint-teams">
  <summary>Checkpoint teams${points.length?` · ${points.length} checkpoints`:""}</summary>
  <p>Import an in-game save after a gym, trial, or League clear to record the party and levels at that point.</p>
  ${points.length>1?compareCheckpoints(game,points,snapshots):""}
  ${entries?`<ol class="checkpoint-team-list">${entries}</ol>`:"<p>No checkpoint teams recorded for this game yet.</p>"}
  ${champion?`<h3>Hall of Fame team</h3>${smallParty(champion.champion)}`:""}
 </details>`;
}

function importDetails(entry){
 const point=STORY_ROUTES[entry.game]?.find(step=>step.id===entry.checkpoint);
 const items=[
  point&&entry.party.length?"Party recorded after "+point.title:"",
  entry.firstCatch&&entry.caught!=null?`Caught Pokémon recorded: ${entry.caught}`:"",
  entry.added.length?`New catches (${entry.added.length}): ${entry.added.map(d=>SP[d]?.n||"#"+d).join(", ")}`:"",
  entry.joined.length?"Joined the party: "+entry.joined.join(", "):"",
  entry.left.length?"Left the party: "+entry.left.join(", "):"",
  ...entry.gains,...entry.milestones
 ].filter(Boolean);
 return items.length?`<ul class="collection-changes">${items.map(line=>`<li>${esc(line)}</li>`).join("")}</ul>`:"<p>No changes detected in catches, party, or milestones.</p>";
}

function collectionOverview(){
 const recent=collection.latest||collection.history[0],game=recent?.game||Object.keys(guideRuns).reverse().find(g=>guideRuns[g].save);
 const platform=Object.keys(P).find(p=>P[p].includes(game));
 const route=game?STORY_ROUTES[game]:null,run=game?effectiveGuideRun(game):null;
 const position=route?guidePosition(route,run).index:-1;
 const checkpoint=position>=0?route?.[position]:null;
 const last=position>0?route?.[position-1]:null;
 const firstStep=checkpoint?.steps.find((_,i)=>run.checks?.id!==checkpoint.id||!run.checks.steps.includes(i));
 const path=platform?slug(platform)+"-"+slug(game):"";
 return `<section class="collection-panel" aria-label="Continue playing">
  <div class="collection-header"><div><h2>Where did I leave off?</h2><p>${game?fmt(game):"Import an in-game save to see your party and next checkpoint here."}</p></div>
  ${path?`<a class="tab nx" href="#${path}${route?"-guide":""}">${route?"Resume guide":"Open game"}</a>`:'<button class="tab nx" data-imp="1">Import save</button>'}</div>
  ${game?`${last?`<p>Last completed · ${esc(last.title)}</p>`:""}<p>${checkpoint?"Next checkpoint · "+esc(checkpoint.title):position>=0?"All guide checkpoints complete.":"Choose your checkpoint in the story guide."}</p>
   ${firstStep?`<p><strong>Next step</strong> · ${esc(firstStep)}</p>`:""}
   ${smallParty(partySnapshot(PARTY[ALIAS[game]||game]))}`:""}
  ${recent?`<details class="guide-index" open><summary>Latest save changes</summary>${importDetails(recent)}</details>
  <details class="guide-index"><summary>Pokémon timeline · ${collection.history.length} imports</summary><ol class="collection-timeline">
   ${collection.history.map(entry=>`<li><strong>${fmt(entry.game)}</strong> · <time datetime="${esc(entry.at)}">${esc(new Date(entry.at).toLocaleString())}</time>
    ${entry.party.length?"<h4>Current party</h4>"+smallParty(entry.party):""}
    ${entry.champion.length?"<h4>Champion team</h4>"+smallParty(entry.champion):""}${importDetails(entry)}</li>`).join("")}
  </ol></details>`:""}
  <div class="collection-tools"><button class="tab" data-collection-export>Export backup</button><button class="tab" data-collection-restore>Restore backup</button></div>
 </section>`;
}

function dreamTeam(caught){
 const slots=collection.dream;
 const choices=caught.filter(d=>!slots.includes(d));
 return `<section class="collection-panel dream-panel"><h2>Dream team</h2><p>Choose up to six of your caught Pokémon for a shareable trainer card.</p>
  <div class="dream-slots">${Array.from({length:6},(_,i)=>{
   const d=slots[i],mon=d&&SP[d];
   return mon?`<div>${favoriteSprite(d)}<b>${esc(mon.n)}</b><button class="tab" data-dream-remove="${i}" aria-label="Remove ${esc(mon.n)}">Remove</button></div>`:"<div><span>Open slot</span></div>";
  }).join("")}</div>
  <div class="collection-tools">${slots.length<6&&choices.length?`<label>Add to dream team <select data-dream-add><option value="">Choose a caught Pokémon</option>${choices.map(d=>`<option value="${d}">${esc(SP[d].n)}</option>`).join("")}</select></label>`:""}
  ${slots.length?'<button class="tab" data-dream-export>Download trainer card</button>':""}</div>
 </section>`;
}

function downloadCollection(filename,blob){
 const url=URL.createObjectURL(blob),link=document.createElement("a");
 link.href=url;link.download=filename;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}

async function exportDream(){
 const canvas=document.createElement("canvas");
 canvas.width=960;canvas.height=460;
 const ctx=canvas.getContext("2d");
 ctx.fillStyle="#251b45";ctx.fillRect(0,0,960,460);
 ctx.fillStyle="#ffffff";ctx.font="bold 38px sans-serif";ctx.fillText("My Pokémon Dream Team",36,58);
 await Promise.all(collection.dream.slice().map(async(d,i)=>{
  const x=36+i%3*300,y=85+Math.floor(i/3)*178;
  ctx.fillStyle="#423366";ctx.fillRect(x,y,286,162);
  ctx.fillStyle="#ffffff";ctx.font="bold 20px sans-serif";ctx.fillText(SP[d].n,x+16,y+140,254);
  const img=new Image();
  img.crossOrigin="anonymous";
  img.src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+d+".png";
  try{await img.decode();ctx.drawImage(img,x+88,y+5,110,110)}catch{}
 }));
 canvas.toBlob(blob=>{if(blob)downloadCollection("pokemon-dream-team.png",blob)},"image/png");
}

function exportCollection(){
 const records={};
 for(const key of BACKUP_KEYS){const value=profileStorage.getItem(key);if(value!==null)records[key]=JSON.parse(value)}
 downloadCollection("pokemon-website-backup.json",new Blob([JSON.stringify({format:"pokemon-hall-of-fame",version:1,records},null,2)],{type:"application/json"}));
}

async function restoreCollection(file){
 try{
  if(file.size>5_000_000)throw Error();
  const {format,version,records}=JSON.parse(await file.text());
  if(format!=="pokemon-hall-of-fame"||version!==1||!records||typeof records!=="object"||Array.isArray(records))throw Error();
  const entries=Object.entries(records);
  if(!entries.length||entries.some(([key,val])=>!BACKUP_KEYS.includes(key)||!validBackupRecord(key,val)))throw Error();
  if(!confirm("Restore this backup? It will replace matching records in this browser."))return;
  const previous=entries.map(([key])=>[key,profileStorage.getItem(key)]);
  try{for(const [key,value] of entries)profileStorage.setItem(key,JSON.stringify(value))}
  catch(error){
   for(const [key,value] of previous){if(value===null)profileStorage.removeItem(key);else profileStorage.setItem(key,value)}
   throw error;
  }
  await lockTrainerProfile();
 }catch{toast("This Pokémon backup could not be restored. Your current collection is still open.")}
}

function validBackupRecord(key,value){
 if(key==="bt")return Array.isArray(value)&&value.every(v=>typeof v==="string");
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 if(key==="caught"||key==="bl")return Object.values(value).every(Array.isArray);
 if(key==="hofParty"||key==="hofTeams")return Object.values(value).every(team=>Array.isArray(team)&&team.every(m=>m&&typeof m.name==="string"&&Number.isInteger(m.dex)));
 if(key===COLLECTION_KEY){
  const validEntry=e=>e&&typeof e.at==="string"&&Object.values(P).some(games=>games.includes(e.game))&&
   ["party","champion","added","joined","left","gains","milestones"].every(k=>Array.isArray(e[k]));
  return Array.isArray(value.history)&&value.history.every(validEntry)&&(!value.latest||validEntry(value.latest))&&
   Array.isArray(value.dream)&&value.dream.length<=6&&value.dream.every(d=>Number.isInteger(d)&&SP[d]);
 }
 if(key==="hofLegendHunt")return Object.values(value).every(ids=>Array.isArray(ids)&&ids.every(d=>Number.isInteger(d)&&SP[d]));
 return true;
}
const orasEncounter=(file,caption)=>[
 "https://www.serebii.net/omegarubyalphasapphire/"+file+"-ow.jpg",
 "https://www.serebii.net/omegarubyalphasapphire/legendary.shtml",
 caption
];
function encounterGallery(route,entries){
 const source="https://www.serebii.net/"+route;
 const folder=source.slice(0,source.lastIndexOf("/")+1);
 return Object.fromEntries(Object.entries(entries).map(([name,photos])=>[name,photos.map(photo=>{
  const [file,caption]=Array.isArray(photo)?photo:[photo];
  return [folder+file,source,caption];
 })]));
}
const LEGENDARY_PHOTOS={
 "Ruby/Sapphire":encounterGallery("rubysapphire/legendary.shtml",{
  "Groudon / Kyogre":["groudon-ow.png", "kyogre-ow.png"],
  "Rayquaza":["rayquaza-ow.png"],
  "Latios / Latias":["roamer.png"],
  "Regirock, Regice and Registeel":["regirock-ow.png", "regice-ow.png", "registeel-ow.png"]
 }),
 "Emerald":encounterGallery("emerald/legendary.shtml",{
  "Rayquaza":["rayquaza1.png"],
  "Groudon and Kyogre":["groudon2.png", "kyogre2.png"],
  "Latias / Latios":["eon5.png"],
  "Regirock, Regice and Registeel":["regirock.png", "regice.png", "registeel.png"]
 }),
 "FireRed/LeafGreen":encounterGallery("fireredleafgreen/legendary.shtml",{
  "Articuno":["articuno-ow.png"],
  "Zapdos":["zapdos-ow.png"],
  "Moltres":["moltres-ow.png"],
  "Mewtwo":["mewtwo-ow.png"],
  "Raikou, Entei or Suicune":["raikou.png", "entei.png", "suicune.png"]
 }),
 "Diamond/Pearl":encounterGallery("diamondpearl/legendaries.shtml",{
  "Dialga / Palkia":["dialga-ow.png", "palkia-ow.png"],
  "Uxie and Azelf":["uxie.png", "azelf-ow.png"],
  "Mesprit":["mesprit.png"],
  "Heatran":["heatran-ow.png"],
  "Cresselia":["cresselia-ow.png"],
  "Giratina":["giratina-ow.png"],
  "Regigigas":["regigigas-ow.png"]
 }),
 "Platinum":encounterGallery("platinum/legends.shtml",{
  "Giratina":["giratina-ow.png"],
  "Dialga and Palkia":["dialga-ow.png", "palkia-ow.png"],
  "Uxie and Azelf":["uxie-ow.png", "azelf-ow.png"],
  "Mesprit":["mesprit-ow.png"],
  "Heatran":["heatran-ow.png"],
  "Cresselia":["cresselia-ow.png"],
  "Articuno, Zapdos and Moltres":["articuno.png", "zapdos.png", "moltres.png"],
  "Regigigas":["regigigas-ow.png"]
 }),
 "HeartGold/SoulSilver":encounterGallery("heartgoldsoulsilver/legends.shtml",{
  "Ho-Oh and Lugia":[["hooh-ow.png","Ho-Oh on Bell Tower’s roof"],["lugia-ow.png","Lugia in the Whirl Islands"]],
  "Raikou and Entei":[["raikou.png","A wild Raikou battle"],["entei.png","A wild Entei battle"]],
  "Suicune":[["suicune-ow2.png","One of Suicune’s sightings"]],
  "Articuno, Zapdos and Moltres":[["articuno-ow.png","Articuno inside Seafoam Islands"],["zapdos-ow.png","Zapdos outside the Power Plant"],["moltres-ow.png","Moltres inside Mt. Silver"]],
  "Mewtwo":[["mewtwo-ow.png","Mewtwo in Cerulean Cave"]],
  "Kyogre / Groudon and Rayquaza":[["kyogre-ow.png","Kyogre in HeartGold"],["groudon-ow.png","Groudon in SoulSilver"],["rayquaza-ow.png","Rayquaza at Embedded Tower"]]
 }),
 "Black/White":encounterGallery("blackwhite/legendary.shtml",{
  "Reshiram / Zekrom":["reshiram-ow.png"],
  "Cobalion, Terrakion and Virizion":["kobaruon-ow.png", "terakion-ow.png", "birijion-ow.png"],
  "Tornadus / Thundurus":["torunerosu.png", "borurotosu.png"],
  "Landorus":["randorosu-ow.png"],
  "Kyurem":["kyuremu-ow.png"]
 }),
 "Black 2/White 2":encounterGallery("black2white2/legendary.shtml",{
  "Cobalion, Virizion and Terrakion":["cobalion-ow.png", "virizion-ow.png", "terrakion-ow.png"],
  "Zekrom / Reshiram and Kyurem":["zekrom-ow.png", "reshiram-ow.png", "kyurem-ow.png"],
  "Uxie, Mesprit and Azelf":["uxie-ow.png", "mesprit-ow.png", "azelf-ow.png"],
  "Latios / Latias":["latios-ow.png", "latias-ow.png"],
  "Cresselia":["cresselia-ow.png"],
  "Heatran":["heatran-ow.png"]
 }),
 "X/Y":encounterGallery("xy/legendary.shtml",{
  "Xerneas / Yveltal":["xerneas-ow.jpg", "yveltal-ow.jpg"],
  "Zygarde":["zygarde-ow.jpg"],
  "Mewtwo":["mewtwo-ow.jpg"],
  "Articuno, Zapdos or Moltres":["roamer.jpg"]
 }),
 "Sun/Moon":encounterGallery("sunmoon/legendary.shtml",{
  "Solgaleo / Lunala":["solgaleo-ow.jpg", "lunala-ow.jpg"],
  "Tapu Koko, Lele, Bulu and Fini":["tapukoko-ow.jpg", "tapulele-ow.jpg", "tapubulu-ow.jpg", "tapufini-ow.jpg"],
  "Necrozma":["necrozma-ow.jpg"],
  "Cosmog":["cosmog-ow.jpg"]
 }),
 "Ultra Sun/Ultra Moon":encounterGallery("ultrasunultramoon/legendary.shtml",{
  "Solgaleo / Lunala":["solgaleo-ow.jpg", "lunala-ow.jpg"],
  "Necrozma":["necrozma-ow.jpg"],
  "Tapu Koko, Lele, Bulu and Fini":["tapukoko-ow.jpg", "tapulele-ow.jpg", "tapubulu-ow.jpg", "tapufini-ow.jpg"],
  "Wormhole legendaries":["articuno-ow.jpg", "heatran-ow.jpg", "dialga-ow.jpg"],
  "Cosmog":["cosmog-ow.jpg"]
 }),
 "Omega Ruby/Alpha Sapphire":{
  "Groudon / Kyogre":[orasEncounter("groudon","Groudon in the Cave of Origin"),orasEncounter("kyogre","Kyogre in the Cave of Origin")],
  "Ho-Oh / Lugia":[orasEncounter("hooh","Ho-Oh encounter at Sea Mauville"),orasEncounter("lugia","Lugia encounter below Sea Mauville")],
  "Latios / Latias":[orasEncounter("latios","Latios at Southern Island"),orasEncounter("latias","Latias at Southern Island")],
  "Uxie, Mesprit and Azelf":orasEncounter("uxie","The lake trio’s encounter at Nameless Cavern"),
  "Raikou, Entei and Suicune":orasEncounter("raikou","The roaming trio’s encounter at Trackless Forest"),
  "Palkia / Dialga and Giratina":orasEncounter("palkia","The sky rift south of Dewford"),
  "Reshiram / Zekrom and Kyurem":[orasEncounter("reshiram","The encounter in Fabled Cave"),orasEncounter("kyurem","Kyurem’s encounter in Gnarled Den")],
  "Tornadus / Thundurus and Landorus":[orasEncounter("tornadus","The storm cloud near Fortree"),orasEncounter("landorus","Landorus’s encounter near Fortree")],
  Regigigas:orasEncounter("regigigas","Regigigas encounter at Island Cave"),
  Cresselia:orasEncounter("cresselia","Cresselia encounter at Crescent Isle"),
  Heatran:orasEncounter("heatran","Heatran encounter in Scorched Slab"),
  "Cobalion, Terrakion and Virizion":orasEncounter("virizion","The encounter at Pathless Plain"),
  "Regirock, Regice and Registeel":[orasEncounter("regirock","Regirock at Desert Ruins"),orasEncounter("regice","Regice at Island Cave"),orasEncounter("registeel","Registeel at Ancient Tomb")],
  "Rayquaza and Deoxys":[
   ["https://static.oraswiki.com/assets/images/locations/caves/sky-pillar/01-pokemon-oras-rayquaza-appears.jpg","https://oraswiki.com/locations/caves-forests/sky-pillar/","Rayquaza appears at the Sky Pillar summit"],
   ["https://static.oraswiki.com/assets/images/locations/caves/sky-pillar/04-pokemon-oras-battling-deoxys.jpg","https://oraswiki.com/locations/caves-forests/sky-pillar/","Deoxys battle during the Delta Episode"]
  ]
 }
};
const LEAGUE_HUNTS={
 "Ruby/Sapphire":[384,380,381],Emerald:[382,383,380,381],
 "FireRed/LeafGreen":[150,243,244,245],
 "Diamond/Pearl":[485,488,487,486],Platinum:[483,484,485,488,144,145,146,486],
 "HeartGold/SoulSilver":[144,145,146,150,382,383,384],
 "Black/White":[646],"Black 2/White 2":[643,644,646,480,481,482,380,381,488,485],
 "X/Y":[150,718,144,145,146],"Omega Ruby/Alpha Sapphire":[384,386],
 "Sun/Moon":[785,786,787,788,800,789],"Ultra Sun/Ultra Moon":[785,786,787,788,789]
};

const HUNT_CHECKPOINTS={
 Platinum:{485:"post-2"},
 "Omega Ruby/Alpha Sapphire":{384:"post-2",386:"post-2",485:"gym7"},
 "Black 2/White 2":{643:"post-1",644:"post-1"},
 "FireRed/LeafGreen":{150:"post-2"},
 "Sun/Moon":{800:"post-1"}
};

function legendaryCards(game,cleared,position=-1){
 const caught=new Set(CAUGHT[game]||[]),logged=new Set(BL[game]||[]),manual=hunt[game]||[];
 return LEGENDARY_GUIDES[game].map(([name,place,steps])=>{
  const title=" "+name.toLowerCase().replace(/[\/,]/g," ")+" ";
  const ids=name.startsWith("Tapu ")?[785,786,787,788]:Object.keys(SP).filter(d=>SP[d]&&title.includes(" "+SP[d].n.toLowerCase()+" ")).map(Number);
  const photo=LEGENDARY_PHOTOS[game]?.[name];
  const gates=LEAGUE_HUNTS[game]||[];
  const photos=photo?(Array.isArray(photo[0])?photo:[photo]):[];
  return `<div><dt>${esc(name)}</dt><dd><strong>${esc(place)}</strong><p>${esc(steps)}</p>
   <span class="hunt-preview">${ids.map(favoriteSprite).join("")}</span>
   ${photos.length?`<div class="hunt-gallery">${photos.map(([src,source,caption],i)=>{
    const label=caption||place+(photos.length>1?` · View ${i+1}`:"");
    return `<figure class="hunt-figure"><a href="${source}" target="_blank" rel="noopener" aria-label="Screenshot source for ${esc(label)}"><img class="hunt-photo" loading="lazy" src="${src}" alt="${esc(label)}" onerror="this.closest('figure').hidden=true"></a><figcaption>${esc(label)}</figcaption></figure>`;
   }).join("")}</div>`:""}
   <div class="hunt-controls">${ids.map(d=>{
    const verified=caught.has(d)||logged.has("l"+d),marked=manual.includes(d);
    const route=STORY_ROUTES[game],gate=route.findIndex(m=>m.id===HUNT_CHECKPOINTS[game]?.[d]);
    const status=verified||marked?"Caught":!cleared&&gates.includes(d)?"After League":gate>=0&&position>gate?"Ready to hunt":gate>=0&&position>=0?"After "+route[gate].title:"Check requirements";
    return `<button class="tab ${verified||marked?"on":""}" data-hunt-dex="${d}" aria-pressed="${verified||marked}" ${verified?"disabled":""} title="${verified?"Catch recorded in this game":"Toggle caught for "+esc(SP[d].n)}">${esc(SP[d].n)} · ${esc(status)}</button>`;
   }).join("")||`<small>Check the encounter requirements above</small>`}</div></dd></div>`;
 }).join("");
}

function boxedLocations(dex,game){
 const rows=[];
 for(const [title,box] of Object.entries(collection.boxes||{})){
  if(game&&game!==title)continue;
  for(const mon of box.filter(p=>p.dex===dex)){
   rows.push(`<li>${esc(short(title))} · Box ${esc(mon.box)}, slot ${esc(mon.slot)} · ${mon.metAt?"Met at "+esc(mon.metAt):"Location unavailable"}${mon.metLevel?" · Lv. "+esc(mon.metLevel):""}</li>`);
  }
 }
 return rows.length?`<details class="dx-info"><summary>Boxed Pokémon · ${rows.length}</summary><ul>${rows.join("")}</ul></details>`:"";
}
