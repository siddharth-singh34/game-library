// Keep the journal index and the main navigation in the same order.
const journalSections = [
 {title:"Pokémon collection", pages:[6,5,4,0]},
 {title:"League records", pages:[3,2,1,7,8]}
];
const journalMarks = ["✦","✎","↗","⚑","✧","⌕","▤","★","◷"];
const consoleMarks = {
 GBA:'<path d="M5 6h10c3 0 4 2 4 4s-1 4-4 4H5c-3 0-4-2-4-4s1-4 4-4Z"/><rect x="6.5" y="8" width="7" height="4" rx=".5"/><path d="M2.8 10h2.4m-1.2-1.2v2.4m11.3-.5h.1m1.7-1.4h.1"/>',
 DS:'<rect x="3" y="1.5" width="14" height="17" rx="2"/><path d="M3 9.7h14"/><rect x="6.6" y="3.5" width="6.8" height="4.2" rx=".4"/><rect x="6.6" y="11.6" width="6.8" height="4.7" rx=".4"/><path d="M4.8 14h.1m10.2 0h.1"/>',
 "3DS":'<rect x="1.5" y="2" width="17" height="16" rx="2"/><path d="M1.5 10h17"/><rect x="4.1" y="4.2" width="11.8" height="3.8" rx=".4"/><rect x="6.7" y="11.8" width="6.6" height="4" rx=".4"/><circle cx="4.1" cy="13" r=".8"/><path d="M15.8 13.5h.1"/>',
 Switch:'<rect x="1" y="4.5" width="18" height="11" rx="3"/><path d="M5.6 4.5v11m8.8-11v11"/><circle cx="3.4" cy="8.3" r=".6"/><circle cx="16.6" cy="11.7" r=".6"/>'
};

function journalLink(route, title, mark, active, color) {
 const current = active ? ' aria-current="page"' : "";
 return `<a class="journal-link" href="#${route}"${current}>
  <span class="journal-mark" style="--mark:${color}" aria-hidden="true">${mark}</span>${esc(title)}</a>`;
}

function journalNav() {
 const group = (title,links) => `<section class="nav-group"><h2>${title}</h2>${links}</section>`;
 const games = Object.keys(P).map(p=>journalLink(slug(p),label[p],
  `<svg class="console-mark" viewBox="0 0 20 20" focusable="false">${consoleMarks[p]}</svg>`,
  S.p===p,PLATFORM_ACCENT[p])).join("");
 const tools = journalSections.map(section=>group(section.title,section.pages.map(i=>
  journalLink("extras-"+slug(EX[i]),EX_INFO[i][0],journalMarks[i],S.p==="Extras"&&S.g===EX[i],EX_INFO[i][2])
 ).join(""))).join("");
 return group("Trainer journal",journalLink("overview","Overview","◉",S.p==="Overview","#b63635")+
  journalLink("favorites","Favorites","♥",S.p==="Favorites","#bd4771"))+
  group("Game library",games)+tools+
  journalLink("extras","Journal index","☷",S.p==="Extras"&&!S.g,"#58645f");
}

function journalContext() {
 const brand=document.querySelector(".journal-brand");
 const atLibrary=S.p==="Library";
 brand.href=atLibrary?"#library":"#overview";
 brand.lastChild.textContent=atLibrary?"Game Journal":"Hall of Fame";
 const inTools=S.p==="Extras", inGame=Object.hasOwn(P,S.p);
 const parts=['<a href="../game-library.html">Game library</a>','<a href="#overview">Pokémon</a>'];
 if(inTools){
  if(S.g)parts.push('<a href="#extras">Journal index</a>',esc(EX_INFO[EX.indexOf(S.g)][0]));
  else parts.push("Journal index");
 }else if(inGame&&S.g){
  parts.push(`<a href="#${slug(S.p)}">${label[S.p]}</a>`,esc(S.g.replaceAll("/"," / ")));
 }else parts.push(esc(label[S.p]||S.p));
 const cover=g=>`<img src="assets/covers/${GAME_COVERS[g]}" alt=""><span>${esc(g.replaceAll("/"," / "))}</span>`;
 const switcher=inGame&&S.g?`<div class="game-switch"><span>Switch game</span><details class="cover-picker">
  <summary aria-label="Switch game, current game ${esc(S.g)}">${cover(S.g)}<span aria-hidden="true">▾</span></summary>
  <nav aria-label="Games for ${esc(label[S.p])}">${P[S.p].map(g=>`<a href="#${slug(S.p)}-${slug(g)}" ${g===S.g?'aria-current="page"':''}>${cover(g)}</a>`).join("")}</nav>
 </details></div>`:"";
 return `<nav aria-label="Breadcrumb" class="journal-crumb">${parts.join('<span aria-hidden="true">/</span>')}</nav>${switcher}`;
}

function journalLibrary() {
 return `<section class="journal-library"><h2>Game library</h2><div class="system-shelf">${Object.entries(P).map(([p,games])=>{
  const cleared=games.filter(D).length;
  const images=games.slice(0,3).reverse().map(g=>`<img src="assets/covers/${GAME_COVERS[g]}" alt="">`).join("");
  return `<a class="system-card" href="#${slug(p)}" style="--platform:${PLATFORM_ACCENT[p]}">
   <span class="system-art" aria-hidden="true">${images}</span><strong>${label[p]}</strong>
   <span class="system-progress">${cleared} / ${games.length} cleared <span aria-hidden="true">↗</span></span>
   <progress value="${cleared}" max="${games.length}" aria-label="${label[p]} games cleared"></progress></a>`;
 }).join("")}</div></section>${releaseTimeline()}`;
}

function toggleJournal(open) {
 document.getElementById("journal-toggle").setAttribute("aria-expanded", String(open));
 document.getElementById("journal-nav").classList.toggle("expanded",open);
}
document.addEventListener("click",event=>{
 if(event.target.closest("#journal-toggle")){
  toggleJournal(document.getElementById("journal-toggle").getAttribute("aria-expanded")!=="true");
 }else if(event.target.closest("#journal-nav a, .journal-brand")){
  const menu=document.getElementById("journal-toggle");
  if(menu.getAttribute("aria-expanded")==="true"){
   toggleJournal(false);
   menu.focus();
  }
 }
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&document.getElementById("journal-toggle").getAttribute("aria-expanded")==="true"){
  toggleJournal(false);
  document.getElementById("journal-toggle").focus();
 }
});
document.addEventListener("click",event=>{
 const open=document.querySelector(".cover-picker[open]");
 if(open&&(!open.contains(event.target)||event.target.closest("a")))open.open=false;
});
document.addEventListener("keydown",event=>{
 const open=document.querySelector(".cover-picker[open]");
 if(open&&event.key==="Escape"){open.open=false;open.querySelector("summary").focus()}
});
const journalReleaseDates=[
 ["1996-02-27","Red/Green","Game Boy"],["1996-10-15","Blue","Game Boy"],
 ["1998-09-12","Yellow","Game Boy"],["1999-11-21","Gold/Silver","Game Boy Color"],
 ["2000-12-14","Crystal","Game Boy Color"],["2002-11-21","Ruby/Sapphire"],
 ["2004-01-29","FireRed/LeafGreen"],["2004-09-16","Emerald"],["2006-09-28","Diamond/Pearl"],
 ["2008-09-13","Platinum"],["2009-09-12","HeartGold/SoulSilver"],["2010-09-18","Black/White"],
 ["2012-06-23","Black 2/White 2"],["2013-10-12","X/Y"],["2014-11-21","Omega Ruby/Alpha Sapphire"],
 ["2016-11-18","Sun/Moon"],["2017-11-17","Ultra Sun/Ultra Moon"],["2018-11-16","Let’s Go Pikachu/Eevee"],
 ["2019-11-15","Sword/Shield"],["2021-11-19","Brilliant Diamond/Shining Pearl"],
 ["2022-01-28","Legends: Arceus"],["2022-11-18","Scarlet/Violet"],["2025-10-16","Legends: Z-A"]
];
function releaseTimeline(){
 const format=new Intl.DateTimeFormat("en",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
 const entries=journalReleaseDates.map(([date,game,legacyPlatform])=>{
  const platform=Object.keys(P).find(key=>P[key].includes(game));
  const title=esc(game.replaceAll("/"," / "));
  const classic={
   "Red/Green":["red","Choose your first partner in Pallet Town and set out to fill Professor Oak’s Pokédex across Kanto."],
   Blue:["blue","Japan’s Blue edition revisits Kanto with redrawn Pokémon sprites and a different selection of wild encounters."],
   Yellow:["yellow","Pikachu follows you through Kanto, where familiar faces from the animated series join the adventure."],
   "Gold/Silver":["gold","Explore Johto as day turns to night, raise Pokémon Eggs, then cross into Kanto for another Gym challenge."],
   Crystal:["crystal","Track Suicune through Johto and put your strongest team to the test in the Battle Tower."]
  };
  const file=platform?GAME_COVERS[game]:classic[game][0]+".jpg";
  const description=platform?gameReviews[game].summary:classic[game][1];
  return `<li><details class="release-entry"><summary><img loading="lazy" src="assets/covers/${file}" alt=""><span><time datetime="${date}">${format.format(new Date(date))}</time><strong>${title}</strong><small>${game==="Legends: Z-A"?"Nintendo Switch / Switch 2":legacyPlatform||label[platform]}</small></span></summary><div><p>${esc(description)}</p>${platform?`<a href="#${slug(platform)}-${slug(game)}">Open game ↗</a>`:""}</div></details></li>`;
 }).join("");
 return `<details class="review-panel release-timeline"><summary>Pokémon release timeline</summary><p>Main-series games by their original Japanese release date. Paired versions share an entry.</p><ol>${entries}</ol><a href="https://www.pokemon.co.jp/game/" target="_blank" rel="noopener">Pokémon’s Japanese game archive ↗</a></details>`;
}

// Hover previews close when the pointer leaves. Clicking pins the entry open.
document.addEventListener("pointerover",event=>{
 const card=event.target.closest(".release-entry");
 if(event.pointerType==="mouse"&&card&&!card.open){card.dataset.preview="";card.open=true}
});
document.addEventListener("pointerout",event=>{
 const card=event.target.closest(".release-entry[data-preview]");
 if(card&&!card.contains(event.relatedTarget)){delete card.dataset.preview;card.open=false}
});
document.addEventListener("click",event=>{
 const card=event.target.closest(".release-entry[data-preview] > summary")?.parentElement;
 if(card){event.preventDefault();delete card.dataset.preview}
});
function trackingHome(){
 location.replace("../game-library.html");
 return '<section class="card"><div class="ch"><h2>Game library</h2></div><a href="../game-library.html">Open game library</a></section>';
}

function championTrainerScene(){
 const trainers=[];
 for(const [platform,games] of Object.entries(P)){
  for(const game of games){
   if(!(D(game)||guideRuns[game]?.save?.league||BL[game]?.includes("champ")))continue;
   const [,trainer,sprite,,artist]=WALL_ART[game];
   const caption=trainer+" · "+short(game);
   const art=sprite.split("/").pop();
   trainers.push(`<a href="#${slug(platform)}-${slug(game)}" aria-label="${esc(caption)}" title="${esc(caption+(artist?" · Sprite by "+artist:""))}"><img src="assets/trainer-lineup/${art}.png" alt=""></a>`);
  }
 }
 return `<div class="trainer-scene"><nav class="earned-trainers" aria-label="Trainers from completed games">${trainers.join("")}</nav></div>`;
}
