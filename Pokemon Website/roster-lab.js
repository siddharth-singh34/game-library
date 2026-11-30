const attackChart={"Normal": {"Rock": 0.5, "Ghost": 0.0, "Steel": 0.5}, "Fighting": {"Normal": 2.0, "Flying": 0.5, "Poison": 0.5, "Rock": 2.0, "Bug": 0.5, "Ghost": 0.0, "Steel": 2.0, "Psychic": 0.5, "Ice": 2.0, "Dark": 2.0, "Fairy": 0.5}, "Flying": {"Fighting": 2.0, "Rock": 0.5, "Bug": 2.0, "Steel": 0.5, "Grass": 2.0, "Electric": 0.5}, "Poison": {"Poison": 0.5, "Ground": 0.5, "Rock": 0.5, "Ghost": 0.5, "Steel": 0.0, "Grass": 2.0, "Fairy": 2.0}, "Ground": {"Flying": 0.0, "Poison": 2.0, "Rock": 2.0, "Bug": 0.5, "Steel": 2.0, "Fire": 2.0, "Grass": 0.5, "Electric": 2.0}, "Rock": {"Fighting": 0.5, "Flying": 2.0, "Ground": 0.5, "Bug": 2.0, "Steel": 0.5, "Fire": 2.0, "Ice": 2.0}, "Bug": {"Fighting": 0.5, "Flying": 0.5, "Poison": 0.5, "Ghost": 0.5, "Steel": 0.5, "Fire": 0.5, "Grass": 2.0, "Psychic": 2.0, "Dark": 2.0, "Fairy": 0.5}, "Ghost": {"Normal": 0.0, "Ghost": 2.0, "Psychic": 2.0, "Dark": 0.5}, "Steel": {"Rock": 2.0, "Steel": 0.5, "Fire": 0.5, "Water": 0.5, "Electric": 0.5, "Ice": 2.0, "Fairy": 2.0}, "Fire": {"Rock": 0.5, "Bug": 2.0, "Steel": 2.0, "Fire": 0.5, "Water": 0.5, "Grass": 2.0, "Ice": 2.0, "Dragon": 0.5}, "Water": {"Ground": 2.0, "Rock": 2.0, "Fire": 2.0, "Water": 0.5, "Grass": 0.5, "Dragon": 0.5}, "Grass": {"Flying": 0.5, "Poison": 0.5, "Ground": 2.0, "Rock": 2.0, "Bug": 0.5, "Steel": 0.5, "Fire": 0.5, "Water": 2.0, "Grass": 0.5, "Dragon": 0.5}, "Electric": {"Flying": 2.0, "Ground": 0.0, "Water": 2.0, "Grass": 0.5, "Electric": 0.5, "Dragon": 0.5}, "Psychic": {"Fighting": 2.0, "Poison": 2.0, "Steel": 0.5, "Psychic": 0.5, "Dark": 0.0}, "Ice": {"Flying": 2.0, "Ground": 2.0, "Steel": 0.5, "Fire": 0.5, "Water": 0.5, "Grass": 2.0, "Ice": 0.5, "Dragon": 2.0}, "Dragon": {"Steel": 0.5, "Dragon": 2.0, "Fairy": 0.0}, "Dark": {"Fighting": 0.5, "Ghost": 2.0, "Psychic": 2.0, "Dark": 0.5, "Fairy": 0.5}, "Fairy": {"Fighting": 2.0, "Poison": 0.5, "Steel": 0.5, "Fire": 0.5, "Dragon": 2.0, "Dark": 2.0}};
const beforeFairy={"35": ["Normal"], "36": ["Normal"], "39": ["Normal"], "40": ["Normal"], "122": ["Psychic"], "173": ["Normal"], "174": ["Normal"], "175": ["Normal"], "176": ["Normal", "Flying"], "183": ["Water"], "184": ["Water"], "209": ["Normal"], "210": ["Normal"], "280": ["Psychic"], "281": ["Psychic"], "282": ["Psychic"], "298": ["Normal"], "303": ["Steel"], "439": ["Psychic"], "468": ["Normal", "Flying"], "546": ["Grass"], "547": ["Grass"]};

function labCard(title,body,open=false){
 return `<details class="lab-card" ${open?"open":""}><summary>${title}</summary><div class="lab-body">${body}</div></details>`;
}
function boxSearch(){
 return labCard("Search every PC box",'<label>Species or nickname<input type="search" data-box-find placeholder="Search your collection"></label><div class="lab-grid" data-found aria-live="polite"></div>');
}
function labMon(mon,detail,attrs=""){
 const content=`${favoriteSprite(mon.dex)}<span><b>${esc(mon.nick||mon.name)}</b><small>${esc(detail)}</small></span>`;
 return attrs?`<button type="button" class="lab-mon" ${attrs}>${content}</button>`:`<div class="lab-mon">${content}</div>`;
}
function searchBoxes(input){
 const query=input.value.trim().toLowerCase(), matches=[];
 if(query)for(const [game,mons] of Object.entries(collection.boxes||{})){
  for(const mon of mons)if([mon.name,mon.nick].some(n=>n?.toLowerCase().includes(query))){
   matches.push(labMon(mon,[short(game),"Box "+mon.box+" · Slot "+mon.slot,mon.metAt].filter(Boolean).join(" · "),`data-found-game="${esc(game)}" data-found-box="${mon.box}" data-found-slot="${mon.slot}"`));
  }
 }
 input.closest(".lab-body").querySelector("[data-found]").innerHTML=matches.join("")||(query?"<p>No boxed Pokémon match.</p>":"");
}
function coverage(game,team){
 const legacy=P.GBA.includes(game)||P.DS.includes(game);
 const types=Object.keys(attackChart).filter(t=>!legacy||t!=="Fairy");
 const factor=(attack,defense)=>legacy&&defense==="Steel"&&["Dark","Ghost"].includes(attack)?0.5:attackChart[attack]?.[defense]??1;
 const weaknesses={},immunities={},moves=new Set();
 for(const mon of team){
  const defenses=legacy&&beforeFairy[mon.dex]?beforeFairy[mon.dex]:typeOf(mon);
  for(const t of types){
   const multiplier=defenses.reduce((n,d)=>n*factor(t,d),1);
   if(multiplier>1)weaknesses[t]=(weaknesses[t]||0)+1;
   if(multiplier===0)immunities[t]=(immunities[t]||0)+1;
  }
  for(const id of Array.isArray(mon.mv)?mon.mv:[]){
   const move=mvInfo(id);
   if(move&&Number(move[3])>0)for(const t of types)if(factor(move[1],t)>1)moves.add(t);
  }
 }
 return {weaknesses,immunities,moves};
}
function teamLab(game,party,boxes){
 if(!party.length)return labCard("Team coverage","<p>Import a save with a current party to preview a swap.</p>");
 const option=(m,i)=>`<option value="${i}">${esc(m.nick||m.name)}${m.box?" · Box "+m.box+" / "+m.slot:""}</option>`;
 return labCard("Team coverage & swap preview",`<div class="lab-fields"><label>Party slot<select data-lab-party>${party.map(option).join("")}</select></label><label>Preview boxed Pokémon<select data-lab-box><option value="">Current team</option>${boxes.map(option).join("")}</select></label></div><div data-coverage aria-live="polite">${coverageView(game,party,party)}</div>`);
}
function coverageView(game,before,after){
 const current=coverage(game,before),preview=coverage(game,after);
 const chips=(pairs)=>pairs.map(([t,label])=>`<span class="lab-chip" style="--type:${TC[t]}">${t}${label}</span>`).join("")||"None";
 const counts=(a,b,min)=>Object.keys(attackChart).filter(t=>(a[t]||0)>=min||(b[t]||0)>=min).map(t=>[t,a[t]===b[t]?" ×"+b[t]:" "+(a[t]||0)+" → "+(b[t]||0)]);
 return `<div class="lab-party">${after.map(m=>`<span title="${esc(m.name)}">${favoriteSprite(m.dex)}<small>${esc(m.nick||m.name)}</small></span>`).join("")}</div><h4>Shared type weaknesses</h4>${chips(counts(current.weaknesses,preview.weaknesses,2))}<h4>Type immunities</h4>${chips(counts(current.immunities,preview.immunities,1))}<h4>Super-effective targets · recorded damaging moves</h4>${chips([...preview.moves].map(t=>[t,current.moves.has(t)?"":" +"]).concat([...current.moves].filter(t=>!preview.moves.has(t)).map(t=>[t," −"])))}
 <small>Based on types and recorded move data. Abilities and held-item effects are excluded.</small>`;
}
function evolutionLab(game,mons){
 const guides=CATCH_GUIDES[plannerVersions(game)[0][1]]||{},bag=collection.stoneBags?.[game];
 const cards=[];
 for(const m of mons){
  for(const d of KIDS[m.dex]||[]){
   const base=SP[m.dex]?.n;
   const note=(guides[d]||[]).find(s=>s.toLowerCase().includes(base.toLowerCase())&&/^(trade |evolve )/i.test(s)&&!s.includes(" / ")&&s!=="Evolve "+base);
   if(!note)continue;
   const level=note.match(/at Lv\.?\s*(\d+)$/i),stone=note.match(/(?:with|use) (?:a |an )?([a-z]+ stone)$/i);
   let status="Check conditions";
   if(level&&m.lv>0)status=m.lv>=Number(level[1])?"Ready on next level-up":"Lv. "+m.lv+" / "+level[1];
   if(stone&&bag)status=bag[stone[1].toLowerCase()]?"Stone in Bag":"Stone needed";
   if(/^Trade/i.test(note))status="Trade required";
   cards.push(labMon({dex:d,name:(m.nick||m.name)+" → "+SP[d].n},[m.box?"Box "+m.box+" / "+m.slot:"Party",note,status].join(" · ")));
  }
 }
 return labCard("Evolution helper",cards.length?`<div class="lab-grid">${cards.join("")}</div>`:"<p>No documented evolution conditions for this roster in this edition.</p>");
}
function routePanel(version){
 const areas=new Map();
 for(const v of [version,"the-isle-of-armor-"+version,"the-crown-tundra-"+version]){
  for(const [dex,records] of Object.entries(CATCH_DATA[v]||{}))for(const [id,levels] of Object.entries(records)){
   const [place,...terms]=CATCH_LABELS[id].split(" · ");
   if(!areas.has(place))areas.set(place,[]);
   areas.get(place).push({dex:+dex,terms,levels});
  }
 }
 return areas;
}
function routeBrowser(game,v,place,missing=true){
 const areas=routePanel(v),places=[...areas.keys()].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 if(!places.length)return "<p>No route encounter tables for this edition.</p>";
 const selected=areas.has(place)?place:places[0],caught=new Set(CAUGHT[game]||[]),byDex=new Map();
 for(const {dex,terms,levels} of areas.get(selected)){
  if(missing&&caught.has(dex))continue;
  if(!byDex.has(dex))byDex.set(dex,new Set());
  byDex.get(dex).add([...terms,"Lv. "+[...new Set(levels)].join("–")].join(" · "));
 }
 return `<div class="lab-fields"><label>Area<select data-route-place>${places.map(p=>`<option ${p===selected?"selected":""}>${esc(p)}</option>`).join("")}</select></label><label><input data-route-missing type="checkbox" ${missing?"checked":""}> Uncaught only</label></div><div class="lab-grid">${[...byDex].map(([dex,methods])=>labMon({dex,name:SP[dex].n},[...methods].join(" / "))).join("")||"<p>All listed encounters here are caught.</p>"}</div>`;
}
document.addEventListener("input",e=>{if(e.target.matches("[data-box-find]"))searchBoxes(e.target)});
document.addEventListener("click",e=>{
 const hit=e.target.closest("[data-found-game]");if(!hit)return;
 const game=hit.dataset.foundGame,box=+hit.dataset.foundBox,slot=+hit.dataset.foundSlot;
 const m=collection.boxes[game].find(p=>p.box===box&&p.slot===slot);
 S.sum={game,k:short(game),box,slot,dex:m.dex};render(true);
});
document.addEventListener("change",e=>{
 const t=e.target,pc=t.closest("[data-pc-game]"),planner=t.closest("[data-catch-game]");
 if(pc&&t.matches("[data-lab-party],[data-lab-box]")){
  const game=pc.dataset.pcGame,party=PARTY[short(game)]||[],preview=party.slice(),chosen=pc.querySelector("[data-lab-box]").value;
  if(chosen!=="")preview[+pc.querySelector("[data-lab-party]").value]=collection.boxes[game][+chosen];
  pc.querySelector("[data-coverage]").innerHTML=coverageView(game,party,preview);
 }
 if(planner&&t.matches("[data-route-place],[data-route-missing],[name=version]")){
  const area=planner.querySelector("[data-route-body]");
  area.innerHTML=routeBrowser(planner.dataset.catchGame,planner.querySelector("[name=version]").value,area.querySelector("select")?.value,area.querySelector("input")?.checked??true);
  if(t.matches("[data-route-place],[data-route-missing]"))area.querySelector(t.tagName).focus();
 }
});
const stoneNames=["Sun","Moon","Fire","Thunder","Water","Leaf"];
function stonePocket(bytes,start,slots,gen,key=0){
 if(start==null||start+slots*4>bytes.length)return null;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),bag={};
 for(let i=0;i<slots;i++){
  const at=start+i*4,id=view.getUint16(at,true)&(gen===7?1023:65535);
  const name=stoneNames[id-(gen===3?93:80)]||({107:"Shiny",108:"Dusk",109:"Dawn",849:"Ice"})[gen===3?0:id];
  const qty=gen===7?(view.getUint32(at,true)>>>10)&1023:view.getUint16(at+2,true)^(key&65535);
  if(name&&qty>0)bag[name.toLowerCase()+" stone"]=qty;
 }
 return bag;
}

const speciesGrowth=[null, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 3, 3, 2, 2, 3, 3, 2, 2, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 1, 1, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1, 1, 3, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 3, 3, 3, 3, 2, 1, 1, 2, 3, 3, 3, 3, 2, 2, 4, 4, 4, 4, 3, 3, 2, 4, 4, 4, 4, 3, 4, 4, 2, 2, 2, 2, 2, 4, 2, 3, 2, 2, 2, 2, 2, 2, 4, 2, 3, 3, 2, 2, 4, 1, 4, 2, 2, 2, 2, 1, 1, 3, 2, 2, 3, 1, 1, 1, 1, 2, 2, 2, 2, 1, 3, 2, 2, 2, 2, 2, 1, 3, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 1, 1, 1, 2, 2, 6, 6, 1, 1, 1, 5, 5, 5, 4, 4, 4, 6, 6, 3, 2, 3, 3, 4, 3, 1, 1, 1, 2, 2, 1, 1, 2, 2, 5, 6, 4, 6, 6, 1, 1, 6, 6, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 6, 3, 3, 2, 2, 6, 6, 2, 2, 5, 5, 5, 5, 5, 5, 2, 4, 3, 3, 3, 3, 1, 3, 4, 2, 2, 2, 4, 4, 4, 5, 5, 5, 1, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 2, 2, 2, 4, 4, 2, 2, 2, 2, 2, 2, 2, 3, 6, 6, 2, 2, 3, 4, 3, 3, 3, 2, 2, 2, 2, 2, 2, 3, 4, 2, 1, 1, 1, 1, 4, 4, 1, 1, 1, 1, 2, 2, 1, 5, 5, 1, 1, 1, 4, 2, 2, 1, 2, 2, 2, 3, 2, 2, 2, 4, 1, 2, 1, 2, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 4, 4, 4, 2, 2, 4, 4, 4, 2, 2, 2, 2, 3, 4, 4, 4, 4, 4, 4, 2, 2, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 3, 3, 4, 4, 4, 4, 4, 4, 2, 2, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 4, 4, 4, 1, 1, 1, 2, 2, 4, 4, 4, 1, 1, 1, 2, 2, 2, 2, 2, 2, 4, 4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 4, 4, 4, 2, 2, 2, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 3, 1, 1, 2, 2, 2, 2, 3, 1, 1, 4, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const xpThresholds={"1": [0, 10, 33, 80, 156, 270, 428, 640, 911, 1250, 1663, 2160, 2746, 3430, 4218, 5120, 6141, 7290, 8573, 10000, 11576, 13310, 15208, 17280, 19531, 21970, 24603, 27440, 30486, 33750, 37238, 40960, 44921, 49130, 53593, 58320, 63316, 68590, 74148, 80000, 86151, 92610, 99383, 106480, 113906, 121670, 129778, 138240, 147061, 156250, 165813, 175760, 186096, 196830, 207968, 219520, 231491, 243890, 256723, 270000, 283726, 297910, 312558, 327680, 343281, 359370, 375953, 393040, 410636, 428750, 447388, 466560, 486271, 506530, 527343, 548720, 570666, 593190, 616298, 640000, 664301, 689210, 714733, 740880, 767656, 795070, 823128, 851840, 881211, 911250, 941963, 973360, 1005446, 1038230, 1071718, 1105920, 1140841, 1176490, 1212873, 1250000], "2": [0, 8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728, 2197, 2744, 3375, 4096, 4913, 5832, 6859, 8000, 9261, 10648, 12167, 13824, 15625, 17576, 19683, 21952, 24389, 27000, 29791, 32768, 35937, 39304, 42875, 46656, 50653, 54872, 59319, 64000, 68921, 74088, 79507, 85184, 91125, 97336, 103823, 110592, 117649, 125000, 132651, 140608, 148877, 157464, 166375, 175616, 185193, 195112, 205379, 216000, 226981, 238328, 250047, 262144, 274625, 287496, 300763, 314432, 328509, 343000, 357911, 373248, 389017, 405224, 421875, 438976, 456533, 474552, 493039, 512000, 531441, 551368, 571787, 592704, 614125, 636056, 658503, 681472, 704969, 729000, 753571, 778688, 804357, 830584, 857375, 884736, 912673, 941192, 970299, 1000000], "3": [0, 6, 21, 51, 100, 172, 274, 409, 583, 800, 1064, 1382, 1757, 2195, 2700, 3276, 3930, 4665, 5487, 6400, 7408, 8518, 9733, 11059, 12500, 14060, 15746, 17561, 19511, 21600, 23832, 26214, 28749, 31443, 34300, 37324, 40522, 43897, 47455, 51200, 55136, 59270, 63605, 68147, 72900, 77868, 83058, 88473, 94119, 100000, 106120, 112486, 119101, 125971, 133100, 140492, 148154, 156089, 164303, 172800, 181584, 190662, 200037, 209715, 219700, 229996, 240610, 251545, 262807, 274400, 286328, 298598, 311213, 324179, 337500, 351180, 365226, 379641, 394431, 409600, 425152, 441094, 457429, 474163, 491300, 508844, 526802, 545177, 563975, 583200, 602856, 622950, 643485, 664467, 685900, 707788, 730138, 752953, 776239, 800000], "4": [0, 9, 57, 96, 135, 179, 236, 314, 419, 560, 742, 973, 1261, 1612, 2035, 2535, 3120, 3798, 4575, 5460, 6458, 7577, 8825, 10208, 11735, 13411, 15244, 17242, 19411, 21760, 24294, 27021, 29949, 33084, 36435, 40007, 43808, 47846, 52127, 56660, 61450, 66505, 71833, 77440, 83335, 89523, 96012, 102810, 109923, 117360, 125126, 133229, 141677, 150476, 159635, 169159, 179056, 189334, 199999, 211060, 222522, 234393, 246681, 259392, 272535, 286115, 300140, 314618, 329555, 344960, 360838, 377197, 394045, 411388, 429235, 447591, 466464, 485862, 505791, 526260, 547274, 568841, 590969, 613664, 636935, 660787, 685228, 710266, 735907, 762160, 789030, 816525, 844653, 873420, 902835, 932903, 963632, 995030, 1027103, 1059860], "5": [0, 15, 52, 122, 237, 406, 637, 942, 1326, 1800, 2369, 3041, 3822, 4719, 5737, 6881, 8155, 9564, 11111, 12800, 14632, 16610, 18737, 21012, 23437, 26012, 28737, 31610, 34632, 37800, 41111, 44564, 48155, 51881, 55737, 59719, 63822, 68041, 72369, 76800, 81326, 85942, 90637, 95406, 100237, 105122, 110052, 115015, 120001, 125000, 131324, 137795, 144410, 151165, 158056, 165079, 172229, 179503, 186894, 194400, 202013, 209728, 217540, 225443, 233431, 241496, 249633, 257834, 267406, 276458, 286328, 296358, 305767, 316074, 326531, 336255, 346965, 357812, 367807, 378880, 390077, 400293, 411686, 423190, 433572, 445239, 457001, 467489, 479378, 491346, 501878, 513934, 526049, 536557, 548720, 560922, 571333, 583539, 591882, 600000], "6": [0, 4, 13, 32, 65, 112, 178, 276, 393, 540, 745, 967, 1230, 1591, 1957, 2457, 3046, 3732, 4526, 5440, 6482, 7666, 9003, 10506, 12187, 14060, 16140, 18439, 20974, 23760, 26811, 30146, 33780, 37731, 42017, 46656, 50653, 55969, 60505, 66560, 71677, 78533, 84277, 91998, 98415, 107069, 114205, 123863, 131766, 142500, 151222, 163105, 172697, 185807, 196322, 210739, 222231, 238036, 250562, 267840, 281456, 300293, 315059, 335544, 351520, 373744, 390991, 415050, 433631, 459620, 479600, 507617, 529063, 559209, 582187, 614566, 639146, 673863, 700115, 737280, 765275, 804997, 834809, 877201, 908905, 954084, 987754, 1035837, 1071552, 1122660, 1160499, 1214753, 1254796, 1312322, 1354652, 1415577, 1460276, 1524731, 1571884, 1640000]};
function boxedLevel(dex,experience){
 const levels=xpThresholds[speciesGrowth[dex]];
 if(!levels||experience>levels[99])return 0;
 const next=levels.findIndex(value=>value>experience);
 return next<0?100:next;
}
