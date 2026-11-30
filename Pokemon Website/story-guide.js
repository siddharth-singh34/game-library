"use strict";

// Each entry guides the player from the preceding milestone to the next one.
const STORY_ROUTES=(()=>{
 const route=(rows,badgeOrder=rows.map((_,i)=>i))=>rows.map(([title,...steps],i)=>({id:"gym"+badgeOrder[i],title,steps}));
 const league=(...steps)=>({id:"champ",title:"First League clear",steps});
 const hoenn=route([
  ["Stone Badge · Rustboro","Choose your starter on Route 101, meet your rival on Route 103, then head west from Oldale.","Meet Wally at Petalburg Gym, then follow Route 104 through Petalburg Woods to Rustboro.","Beat Roxanne at Rustboro Gym."],
  ["Knuckle Badge · Dewford","Follow Route 116 to Rusturf Tunnel and rescue Peeko and the Devon Goods.","Visit Devon in Rustboro, then ask Mr. Briney at his Route 104 cottage to sail to Dewford.","Beat Brawly at Dewford Gym."],
  ["Dynamo Badge · Mauville","Deliver Steven’s Letter in Granite Cave. In Omega Ruby or Alpha Sapphire, the story room is open from the entrance level.","Ask Mr. Briney to sail to Slateport. Talk to Dock at the Shipyard, then deliver the goods at the Oceanic Museum and defeat the grunts.","Go north on Route 110, beat your rival and Wally, and challenge Wattson in Mauville."],
  ["Heat Badge · Lavaridge","Get Rock Smash in Mauville. Clear the boulders on Route 111, then go west via Route 112 and Fiery Path.","Continue through Routes 113 and 114 to Meteor Falls and see the Meteorite scene.","Return to Route 112, take the cable car to Mt. Chimney and beat the team leader. Descend Jagged Pass to Lavaridge and defeat Flannery."],
  ["Balance Badge · Petalburg","Return to Petalburg via the western routes and Rusturf Tunnel, or use your unlocked transport.","Beat Norman in Petalburg Gym and collect Surf from Wally’s family."],
  ["Feather Badge · Fortree","Surf east from Mauville across Route 118 and follow Route 119 to the Weather Institute. Clear out the grunts.","Beat your rival on Route 119 and continue to Fortree. Meet Steven on Route 120 for the Devon Scope.","Return to the Gym entrance, reveal the Kecleon, and defeat Winona."],
  ["Mind Badge · Mossdeep","Follow Routes 120 and 121 to Lilycove. Follow the team to Mt. Pyre via Route 122.","Clear the hideout sequence for your version. In Emerald, go to the Magma Hideout at Jagged Pass and the Slateport Harbor scene before clearing the Aqua Hideout.","Once the coast is clear, surf east via Route 124 to Mossdeep and defeat Tate and Liza."],
  ["Rain Badge · Sootopolis","Get Dive from Steven in Mossdeep. In Emerald, clear the Space Center first. In Omega Ruby or Alpha Sapphire, visit him after the Gym.","Dive on Route 128 to reach Seafloor Cavern and confront the team leader. Use the underwater entrance on Route 126 to reach Sootopolis.","In Ruby, Sapphire, Omega Ruby, or Alpha Sapphire, resolve the Cave of Origin encounter. In Emerald, speak to Wallace there, visit Sky Pillar, and return after Rayquaza ends the crisis.","Beat the Sootopolis Gym Leader: Wallace in Ruby, Sapphire and the remakes, or Juan in Emerald."]
 ]);
 hoenn.push(league("Get Waterfall. In Ruby or Sapphire it is inside Cave of Origin, in Emerald Wallace gives it to you, and in Omega Ruby or Alpha Sapphire Wallace gives it to you after his Gym.","Surf toward Ever Grande City via Route 128, climb the waterfall, and cross Victory Road.","Heal at the League and beat the Elite Four and Champion."));

 const kanto=route([
  ["Boulder Badge · Pewter","Choose your starter in Pallet Town. Collect Oak’s Parcel from Viridian’s Poké Mart and bring it back to his lab.","Head north through Viridian Forest to Pewter City and defeat Brock."],
  ["Cascade Badge · Cerulean","Take Route 3 east from Pewter, cross Mt. Moon, and follow Route 4 to Cerulean.","Challenge Misty at Cerulean Gym."],
  ["Thunder Badge · Vermilion","Cross Nugget Bridge and help Bill on Route 25 to get the S.S. Ticket.","Take the Underground Path from Route 5 to Route 6 and continue to Vermilion. Board the S.S. Anne and get Cut from the captain.","Cut the tree by Vermilion Gym, solve the paired switches, and beat Lt. Surge."],
  ["Rainbow Badge · Celadon","Get Flash through Diglett’s Cave and the Route 2 gate if you want light in Rock Tunnel. Head east from Cerulean on Routes 9 and 10.","Cross Rock Tunnel, leave Lavender westbound, and use the Route 8 Underground Path to reach Celadon.","Use Cut to reach Celadon Gym and defeat Erika."],
  ["Soul Badge · Fuchsia","In Celadon’s Game Corner, open the secret stairs, clear the Rocket Hideout, and take the Silph Scope.","Climb Lavender’s Pokémon Tower, rescue Mr. Fuji, then collect the Poké Flute from him.","Wake the Snorlax on Route 12 and follow the coast to Fuchsia, or take Cycling Road from Celadon if you have the Bicycle. Defeat Koga."],
  ["Marsh Badge · Saffron","Collect Tea from the woman in Celadon Mansion and give it to a Saffron gate guard.","Enter Silph Co., get the Card Key on 5F, and use the 3F warp route to reach your rival and Giovanni.","After Team Rocket leaves, challenge Sabrina in Saffron Gym."],
  ["Volcano Badge · Cinnabar","In Fuchsia’s Safari Zone, get Surf from the Secret House. Return the Gold Teeth to the warden for Strength if you plan to use Seafoam Islands.","Surf south of Pallet on Route 21 to Cinnabar. Find the Secret Key in Pokémon Mansion.","Unlock Cinnabar Gym and defeat Blaine."],
  ["Earth Badge · Viridian","If you went to the Sevii Islands with Bill after Blaine, finish the Lostelle errand and return to mainland Kanto.","Return to Viridian City and beat Giovanni at the reopened Gym."]
 ]);
 kanto.push(league("Head west from Viridian on Route 22, battle your rival, and pass the badge gates on Route 23.","Use Strength to cross Victory Road and heal at Indigo Plateau.","Defeat the Elite Four and your rival."));

 const firstSinnoh=[
  ["Coal Badge · Oreburgh","Get your starter and Pokédex, then travel through Jubilife to Route 203.","Cross Oreburgh Gate. Find Roark at the bottom of Oreburgh Mine, then beat him at the Gym."],
  ["Forest Badge · Eterna","Return to Jubilife and help Rowan against Team Galactic. Follow Route 204 and Ravaged Path to Floaroma.","Defeat the Galactic grunts in Floaroma Meadow, unlock Valley Windworks, and beat Mars.","Follow Route 205 through Eterna Forest. Challenge Gardenia at Eterna Gym."]
 ];
 const toVeilstone=["Cobble Badge · Veilstone","Use Cut to clear Eterna’s Galactic building and get a Bicycle. Ride down Route 206, then cross Route 207 and Mt. Coronet to Hearthome if you have not already arrived. Visit the Contest Hall to open the eastern exit.","Go east over Route 209 through Solaceon, then take the southern half of Route 210 and Route 215 to Veilstone.","Defeat Maylene at Veilstone Gym."];
 const toPastoria=["Fen Badge · Pastoria","Help recover the Pokédex outside the Veilstone Galactic Warehouse.","Head south on Route 214 through Valor Lakefront, then west along Route 213 to Pastoria.","Defeat Crasher Wake at Pastoria Gym."];
 const lateSinnoh=[
  ["Mine Badge · Canalave","Chase the Galactic grunt from Pastoria to Valor Lakefront if that scene is unfinished. Use Cynthia’s SecretPotion on the Psyduck on Route 210.","Deliver the Old Charm in Celestic Town and receive Surf. Resolve any remaining Hearthome Gym challenge first.","Surf west of Jubilife across Route 218 to Canalave, battle your rival, and defeat Byron."],
  ["Icicle Badge · Snowpoint","Meet your rival at Canalave Library. Investigate Lake Valor and then Lake Verity.","Take the northern Mt. Coronet exit from Route 211 and follow Routes 216 and 217 through the snow.","Enter Snowpoint from Acuity Lakefront and defeat Candice."],
  ["Beacon Badge · Sunyshore","Visit Lake Acuity, then enter Galactic HQ in Veilstone. Get the Galactic Key, defeat Cyrus, and free the lake Pokémon.","Climb Mt. Coronet to Spear Pillar. Resolve the legendary encounter; in Platinum, follow Cynthia into the Distortion World.","Take Route 222 east to Sunyshore, find Volkner at the lighthouse, and beat him at the Gym."]
 ];
 const sinnohLeague=league("Get Waterfall from Jasmine on Sunyshore’s north beach.","Surf north along Route 223, climb the waterfall, and cross Victory Road with the required field moves.","Defeat the Elite Four and Cynthia.");
 const diamond=[...route([...firstSinnoh,toVeilstone,toPastoria,["Relic Badge · Hearthome","Chase the Galactic grunt from Pastoria toward Valor Lakefront. Get the SecretPotion and Old Charm from Cynthia.","Use the medicine on the Psyduck on Route 210, go to Celestic Town, and defeat the Galactic grunt at the ruins. Give the Old Charm to Cynthia’s grandmother and get Surf.","Return to Hearthome and defeat Fantina."] ,["Mine Badge · Canalave","With Surf and the Relic Badge, surf west of Jubilife on Route 218.","Battle your rival in Canalave and defeat Byron at the Gym."],...lateSinnoh.slice(1)]),sinnohLeague];
 const platinum=[...route([...firstSinnoh,["Relic Badge · Hearthome","Clear the Galactic building in Eterna, collect your Bicycle, and travel down Cycling Road.","Cross Route 207 and Mt. Coronet to Hearthome. Find Fantina at the Contest Hall, then challenge her at the Gym."],toVeilstone,toPastoria,...lateSinnoh],[0,1,4,2,3,5,6,7]),sinnohLeague];

 const johto=route([
  ["Zephyr Badge · Violet","Get your starter, visit Mr. Pokémon via Route 30, and return to Elm after the rival encounter.","Continue through Route 31 to Violet, clear Sprout Tower, and defeat Falkner."],
  ["Hive Badge · Azalea","Pick up the Egg from Elm’s aide, then take Route 32 and Union Cave to Azalea.","Speak to Kurt, clear Team Rocket from Slowpoke Well, and defeat Bugsy."],
  ["Plain Badge · Goldenrod","Beat your rival before Ilex Forest. Round up the Farfetch’d to get Cut and open the forest path.","Follow Route 34 to Goldenrod. Get the Radio Card at the Radio Tower so Whitney returns to her Gym, then defeat her and collect the badge."],
  ["Fog Badge · Ecruteak","Get the SquirtBottle from the Goldenrod flower shop, then head north via Routes 35 and 36.","Use it on Sudowoodo and continue up Route 37. At Burned Tower, battle your rival and release the roaming Pokémon.","Defeat Morty at Ecruteak Gym."],
  ["Storm Badge · Cianwood","Get Surf from the Ecruteak Dance Theater if needed. Follow Routes 38 and 39 to Olivine and talk to Jasmine at the top of the lighthouse.","Surf across Routes 40 and 41 to Cianwood and defeat Chuck. Pick up the SecretPotion from the pharmacy."],
  ["Mineral Badge · Olivine","Return from Cianwood and give the SecretPotion to Jasmine at the top of Olivine Lighthouse.","Meet Jasmine at Olivine Gym and beat her."],
  ["Glacier Badge · Mahogany","Head east via Route 42 to Mahogany and north on Route 43 to the Lake of Rage.","Resolve the red Gyarados encounter, meet Lance, and clear the Rocket Hideout beneath the Mahogany shop.","Defeat Pryce at Mahogany Gym."],
  ["Rising Badge · Blackthorn","Return to Goldenrod, pick up a disguise in the Underground, and clear the Rocket takeover at the Radio Tower and Underground.","Go east from Mahogany via Route 44 and Ice Path to Blackthorn.","Beat Clair, then answer the elder in Dragon’s Den to earn the badge."]
 ]);
 johto.push(league("Get the Master Ball from Elm, defeat the Kimono Girls in Ecruteak, and resolve the Ho-Oh or Lugia encounter for your version.","From New Bark, surf east via Routes 27 and 26, cross Tohjo Falls, and traverse Victory Road.","Heal at Indigo Plateau and defeat the Elite Four and Lance."));
 johto.push(...route([
  ["Thunder Badge · Vermilion","Get the S.S. Ticket from Elm. Board the S.S. Aqua in Olivine and find the missing granddaughter on board.","Disembark in Vermilion and defeat Lt. Surge."],
  ["Marsh Badge · Saffron","Go north from Vermilion on Route 6 to Saffron.","Use the Gym warp panels to reach Sabrina and defeat her."],
  ["Cascade Badge · Cerulean","Reach the Power Plant via Route 9 and Route 10; speak to its manager.","Chase the Rocket grunt from Cerulean Gym to Nugget Bridge and retrieve the Machine Part from the Gym’s inner tubes. Return it to the plant.","Find Misty on Route 25, then challenge her back in Cerulean."],
  ["Rainbow Badge · Celadon","Travel west from Saffron through Route 7.","Use Cut and the Gym’s back path to reach Erika, then defeat her."],
  ["Soul Badge · Fuchsia","Follow Cycling Road south of Celadon. Alternatively, use the coastal routes south of Lavender.","Navigate the invisible walls in Fuchsia Gym and beat Janine."],
  ["Boulder Badge · Pewter","After restoring the Power Plant, get the EXPN Card at Lavender Radio Tower.","Tune to the Poké Flute station next to the Snorlax outside Diglett’s Cave, then cross the cave.","Go north on Route 2 and defeat Brock in Pewter."],
  ["Volcano Badge · Seafoam Islands","Go south through Viridian and Pallet Town. Surf via Route 21 to Cinnabar, then east on Route 20 to Seafoam Islands.","Enter Seafoam and climb the ladder to Blaine’s Gym. Defeat Blaine."],
  ["Earth Badge · Viridian","With the other seven Kanto badges, speak to Blue on Cinnabar Island.","Travel to Viridian and beat Blue at the Gym."]
 ],[10,13,9,11,12,8,14,15]));
 johto.push({id:"red",title:"Red · Mt. Silver",steps:["Show all 16 badges to Professor Oak in Pallet Town to unlock Mt. Silver and get Rock Climb.","Enter Mt. Silver from Route 28 and climb to the summit with your field moves and supplies.","Defeat Red at the summit."]});

 const unova=route([
  ["Trio Badge · Striaton","Choose your starter in Nuvema. Follow Route 1 to Accumula, watch Team Plasma’s speech, and battle N.","Continue north on Route 2 to Striaton. Battle Cheren at the Trainers’ School; the Dreamyard gift monkey can cover your starter’s weakness.","Solve the type-match curtains and beat the Gym Leader."],
  ["Basic Badge · Nacrene","Get Cut from Fennel and use it at the Dreamyard. Help Bianca and Munna against Team Plasma.","Go west through Route 3, recover the stolen Pokémon in Wellspring Cave, then head to Nacrene.","Beat Lenora at the Nacrene Museum Gym."],
  ["Insect Badge · Castelia","Pursue Team Plasma through Pinwheel Forest and return the stolen Dragon Skull to Lenora.","Cross Skyarrow Bridge to Castelia. Meet Burgh near the Gym, follow the events at Prime Pier, and confront Team Plasma in their city hideout.","Beat Burgh at Castelia Gym."],
  ["Bolt Badge · Nimbasa","Head north on Route 4 and challenge your rivals along the way.","At Nimbasa, help the Day-Care Man and follow the Ferris wheel scene with N.","Ride the roller coasters in Nimbasa Gym and beat Elesa."],
  ["Quake Badge · Driftveil","Leave Nimbasa west on Route 5, battle Cheren, then cross the Driftveil Drawbridge.","Go south to Cold Storage. Find and beat Team Plasma so Clay will open his Gym.","Defeat Clay at Driftveil Gym."],
  ["Jet Badge · Mistralton","Go north via Route 6. Meet Clay at the Chargestone Cave entrance and cross the cave, confronting Team Plasma inside.","In Mistralton, follow Skyla to the top of Celestial Tower on Route 7 and ring the bell.","Return to Mistralton Gym and beat Skyla."],
  ["Freeze Badge · Icirrus","Head north through Route 7 and cross Twist Mountain after the Cheren battle.","Arrive in Icirrus City and defeat Brycen at the Gym."],
  ["Legend Badge · Opelucid","Investigate Dragonspiral Tower, then go to Relic Castle through Desert Resort and follow the story to Nacrene Museum.","Collect the Light Stone or Dark Stone, then go east from Icirrus through Route 8, Tubeline Bridge, and Route 9.","Beat Drayden in Black or Iris in White at Opelucid Gym."]
 ]);
 unova.push(league("Leave Opelucid north through Route 10. Pass the badge gates and cross Victory Road.","Beat the Elite Four. Follow N into his castle, resolve the legendary encounter, and defeat N and Ghetsis."));

 const unova2=route([
  ["Basic Badge · Aspertia","Meet Bianca at Aspertia’s lookout and choose your starter. Follow Hugh and Bianca toward Route 19 and Floccesy.","Find Hugh’s missing Herdier at Floccesy Ranch and meet Alder again.","Return to Aspertia’s Trainers’ School and defeat Cheren."],
  ["Toxic Badge · Virbank","Return to Floccesy and follow Route 20 east, using the path newly open to you.","Meet Roxie in Virbank, enter the Gym in the basement, and defeat her."],
  ["Insect Badge · Castelia","Visit Pokéstar Studios, make the required film, then return to Virbank and deal with Team Plasma at the docks and Route 20.","Take the ferry to Castelia. Enter Castelia Sewers from the pier with Hugh and chase out Team Plasma.","Return to the Gym and beat Burgh."],
  ["Bolt Badge · Nimbasa","Take Route 4 north and continue through Join Avenue to Nimbasa.","Find Elesa at the new Gym near the roller coaster and win the runway battles."],
  ["Quake Badge · Driftveil","Take Route 5 west and cross Driftveil Drawbridge.","In Driftveil, meet the former Team Plasma members on the hill and battle Rood.","Follow the conveyor belts at Driftveil Gym and beat Clay."],
  ["Jet Badge · Mistralton","Enter the Pokémon World Tournament south of Driftveil and finish the required tournament.","Follow Hugh to the Plasma Frigate and battle the grunts. Head north from Driftveil on Route 6, then cross Chargestone Cave.","Reach Mistralton and defeat Skyla at the Gym."],
  ["Legend Badge · Opelucid","Meet Professor Juniper at Celestial Tower on Route 7, then return to the airport and fly with Skyla to Lentimas.","Cross Reversal Mountain with Bianca, continue through Undella to Route 13 and Lacunosa, and confront Team Plasma.","Cross Route 12, Village Bridge and Route 11 to Opelucid. Defeat Drayden."],
  ["Wave Badge · Humilau","After leaving Opelucid Gym, follow Drayden’s story scene and repel Team Plasma during the freeze.","Return to Undella and take Marine Tube to Humilau.","Find Marlon in town and cross the Gym’s lily pads to defeat him."]
 ]);
 unova2.push(league("Find the Colress Machine on Route 22, then go through Route 21 and Seaside Cave to the Plasma Frigate.","Clear the Frigate and Giant Chasm story, including the battle against Ghetsis.","Follow Route 23 and Victory Road, then defeat the Elite Four and Iris."));

 const kalos=route([
  ["Bug Badge · Santalune","Meet your friends in Aquacorde, choose a starter, and take your mother the letter.","Follow Route 2 through Santalune Forest and Route 3. Beat the Roller Skater by the Gym for Roller Skates.","Defeat Viola in Santalune Gym."],
  ["Cliff Badge · Cyllage","Go through Route 4 to Lumiose, visit Professor Sycamore, and leave through Route 5 to Camphrier.","Help at Parfum Palace via Route 6 to get the Poké Flute. Wake Snorlax on Route 7 and cross Connecting Cave to Route 8.","Visit the Fossil Lab in Ambrette, follow Route 9 to Glittering Cave and deal with Team Flare, then go north on Route 8’s coastal path to Cyllage.","Climb Cyllage Gym and beat Grant."],
  ["Rumble Badge · Shalour","Take Route 10 north, defeat the Team Flare grunts, and pass through Geosenge.","Cross Route 11 and Reflection Cave to Shalour. Visit the Tower of Mastery and battle your rival.","Beat Korrina at Shalour Gym."],
  ["Plant Badge · Coumarine","Return to the Tower of Mastery for the Mega Ring battle. Get Surf from your rival as you leave for Route 12.","Cross Route 12 to Coumarine and take the monorail. Battle your rival outside the Gym.","Climb the Gym’s vines and defeat Ramos."],
  ["Voltage Badge · Lumiose","Enter Route 13 from Coumarine and find the Power Plant Pass near the boulder by the Team Flare grunt.","Clear the Kalos Power Plant and enter Lumiose from the north.","Visit Prism Tower and answer the quiz to challenge Clemont."],
  ["Fairy Badge · Laverre","Take the post-Gym call and meet your friends at the Route 14 gate.","Leave Lumiose on Route 14, battle your rival at the route entrance, and cross the marsh to Laverre.","Navigate Laverre Gym’s warp panels and beat Valerie."],
  ["Psychic Badge · Anistar","Clear Team Flare from the Poké Ball Factory north of Laverre.","Take Route 15 to Dendemille and help Abomasnow in Frost Cavern so Mamoswine will let you through Route 17.","Ride Mamoswine through the snow to Anistar and beat Olympia."],
  ["Iceberg Badge · Snowbelle","Return to Lysandre Café. Clear Lysandre Labs and the Team Flare Secret HQ in Geosenge, including your version’s legendary encounter.","Proceed from Anistar through Route 18 and Couriway, then cross Route 19 to Snowbelle.","Find Wulfric beyond Route 20 in Pokémon Village. Return to Snowbelle and defeat him."]
 ]);
 kalos.push(league("Take Route 21 from Snowbelle to the badge gates, and cross Victory Road.","Defeat the Elite Four and Diantha."));

 const alolaIntro=[
  ["Ilima’s trial · Verdant Cavern","Finish the Iki Town and Mahalo Trail opening scenes and get your starter.","Visit Kukui’s lab and clear Trainers’ School. Cross Hau’oli City, resolve Ilima’s challenge near the marina, then follow Route 2.","Enter Verdant Cavern and clear Ilima’s trial, including its Totem battle."],
  ["Hala’s grand trial · Iki Town","Leave Verdant Cavern for Route 3 and find Nebby in Melemele Meadow.","Return to Iki Town and defeat Hala. Register Tauros Charge after the trial."],
  ["Lana’s trial · Brooklet Hill","Travel to Akala from the Hau’oli waterfront, or take the Mantine Surf sequence from Big Wave Beach in Ultra Sun and Ultra Moon.","Continue through Heahea, Route 4, Paniola Ranch and Route 5 to Brooklet Hill.","Meet Lana, use Lapras to check the water spots, and defeat the Totem Pokémon."],
  ["Kiawe’s trial · Wela Volcano Park","Use Waterium Z to pass the Sudowoodo at the Route 5 barricade into Route 6. Continue via Royal Avenue to Route 7.","Climb Wela Volcano Park and answer Kiawe’s dance questions, then win the Totem battle."],
  ["Mallow’s trial · Lush Jungle","Pass north through Route 7 and Dividing Peak Tunnel, then follow Route 8 to Lush Jungle.","Meet Mallow, gather the trial ingredients, and defeat Totem Lurantis."],
  ["Olivia’s grand trial · Ruins of Life","Meet Kukui at the Dimensional Research Lab in Heahea. Cross Diglett’s Tunnel to Route 9 and Konikoni.","Visit Olivia’s shop, continue through Memorial Hill and Akala Outskirts, and resolve the battles on the way.","Defeat Olivia at the Ruins of Life."],
  ["Sophocles’s trial · Hokulani Observatory","Follow the story through Hano Grand Resort and Aether Paradise to Malie City. Find Kukui in Malie Garden and do the library scene with Lillie.","Take Route 10 north and ride the bus to Mount Hokulani.","Enter the observatory and finish Sophocles’s trial for Electrium Z."],
  ["Acerola’s trial · Abandoned Thrifty Megamart","Follow the Malie Garden story, then travel via Routes 11 and 12 to Route 13 and Tapu Village.","Visit the Aether House on Route 15, then meet Acerola at the abandoned site on Route 14.","Photograph the disturbances and defeat Totem Mimikyu."],
  ["Nanu’s grand trial · Ula’ula Island","Get Sharpedo Jet from Grimsley on Route 15. Cross Routes 15 and 16 to Ula’ula Meadow and Route 17.","Enter Po Town, investigate Shady House and defeat Guzma to rescue the stolen Pokémon.","Return to the Aether House and face Nanu before departing for Aether Paradise."]
 ];
 const pmi=(item,title,...steps)=>({id:title.split(" · ")[0],title,steps,item});
 const trialRewards=[807,813,809,808,811,819,810,820,822];
 const commonAlola=alolaIntro.map(([title,...steps],i)=>pmi(trialRewards[i],title,...steps));
 const sun=[...commonAlola,
  pmi(815,"Hapu’s grand trial · Vast Poni Canyon","Clear the Aether Paradise story, then sail to Seafolk Village.","Cross Poni Wilds and Ancient Poni Path, get Machamp Shove, and visit the Ruins of Hope. Collect the second flute on Exeggutor Island.","Return to Ancient Poni Path, head to Vast Poni Canyon, and defeat Hapu near the entrance."),
  pmi(821,"Kommo-o’s trial · Vast Poni Canyon","Cross Vast Poni Canyon and enter the trial chamber near the far exit.","Defeat Totem Kommo-o and take Dragonium Z."),
  pmi(null,"Altar · Poni Island","Continue to the Altar, play the flutes with Lillie, and follow her into Ultra Space.","Battle Lusamine and resolve the legendary encounter after returning."),
  league("Return to Tapu Village and take the elevator toward Mount Lanakila. Cross the mountain and heal at the summit.","Defeat the Elite Four and Professor Kukui.")
 ];
 const ultra=[...commonAlola,
  pmi(821,"Kommo-o’s trial · Vast Poni Canyon","Clear the Aether Paradise story and sail to Seafolk Village. Cross Poni Wilds and Ancient Poni Path, get Machamp Shove, and visit the Ruins of Hope.","Collect the second flute on Exeggutor Island and return to Poni Island. Enter Vast Poni Canyon and cross its bridges and caves.","Beat Totem Kommo-o and claim Dragonium Z."),
  pmi(null,"Necrozma · Ultra Megalopolis","Go to the Altar and play both flutes with Lillie. Face the fused Necrozma in the story battle.","Ride through the Ultra Wormhole to Ultra Megalopolis and defeat Ultra Necrozma atop Megalo Tower."),
  pmi(824,"Mina’s trial · Seafolk Village","After returning from Ultra Megalopolis, meet and battle Mina in Seafolk Village.","Get Ilima’s petal at Hau’oli Cemetery. In Lush Jungle, battle Mallow in Ultra Sun or Lana in Ultra Moon to collect both petals.","Visit Kiawe at Wela Volcano Park, Sophocles at Hokulani Observatory, and Nanu at the Aether House for the remaining petals.","Return to Mina and defeat Totem Ribombee."),
  pmi(815,"Hapu’s grand trial · Exeggutor Island","After Mina’s trial, take the boat from Seafolk Village back to Exeggutor Island.","Defeat Hapu and collect Groundium Z."),
  league("Head to the Mount Lanakila entrance by Tapu Village, battle Gladion, and ascend to the summit.","Heal and face the Elite Four, then defeat Hau.")
 ];

 const routes={
  "Ruby/Sapphire":hoenn,Emerald:hoenn,"Omega Ruby/Alpha Sapphire":hoenn,
  "FireRed/LeafGreen":kanto,"Diamond/Pearl":diamond,Platinum:platinum,
  "HeartGold/SoulSilver":johto,"Black/White":unova,"Black 2/White 2":unova2,
  "X/Y":kalos,"Sun/Moon":sun,"Ultra Sun/Ultra Moon":ultra
 };
 for(const [game,checkpoints] of Object.entries(POSTGAME_GUIDES)){
  routes[game]=routes[game].concat(checkpoints.map(([title,...steps],i)=>({id:`post-${i+1}`,title,steps})));
 }
 return routes;
})();
