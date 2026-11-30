"use strict";

const POSTGAME_GUIDES={
 "Ruby/Sapphire":[
  ["Battle Tower","Return to Littleroot after the League and take the S.S. Ticket from Norman.","Board the S.S. Tidal from Slateport or Lilycove and travel to the Battle Tower."]],
 Emerald:[
  ["Battle Frontier","Get the S.S. Ticket from Norman at home after the League.","Board the S.S. Tidal and speak to Scott. Travel to the Battle Frontier and try its seven facilities."]],
 "FireRed/LeafGreen":[
  ["National Pokédex","Register at least 60 caught species and beat the League.","Visit Professor Oak in Pallet Town."],
  ["Celio’s Network Machine","Show Celio the National Dex on One Island and retrieve the Ruby from the Rocket-guarded cave at Mt. Ember.","Give Celio the Ruby for the Rainbow Pass. Visit Four Island and help Lorelei in Icefall Cave.","On Six Island, use Cut on the Dotted Hole door. Drop through the holes in the order up, left, right, down.","After Gideon steals the Sapphire, go to the Rocket Warehouse on Five Island. Defeat the Rockets and return the Sapphire to Celio."]],
 "Diamond/Pearl":[
  ["National Pokédex","See the Sinnoh Dex species, then show your Pokédex to Rowan in Sandgem Town.","If you need to see the other version’s cover legendary, speak to Cynthia’s grandmother in Celestic Town."],
  ["Stark Mountain","Take the ferry from Snowpoint to the Fight Area. With the National Dex, follow Routes 225–227 to Stark Mountain.","Escort Buck through the mountain. After he takes the Magma Stone, visit him in the Survival Area and return to the deepest room."]],
 Platinum:[
  ["National Pokédex","Finish seeing the Sinnoh Dex species, then speak to Rowan at his lab in Sandgem Town."],
  ["Stark Mountain","Take the ferry from Snowpoint to the Fight Area and follow Routes 225–227 to Stark Mountain.","Follow Buck inside and defeat the Galactic commanders. After Looker intervenes, return to the inn in the Survival Area and talk to Buck.","Go back to the deepest room to encounter Heatran."]],
 "HeartGold/SoulSilver":[
  ["Embedded Tower","After defeating Red, collect a Kanto starter from Oak in Pallet Town.","Visit Mr. Pokémon on Route 30 for the Blue Orb in HeartGold or the Red Orb in SoulSilver.","Take Surf and Rock Climb to Route 47 and follow the lower path to the tower."]],
 "Black/White":[
  ["The Seven Sages","Meet Looker at home in Nuvema Town after the credits.","Find the six remaining sages at Route 18, the Dreamyard basement, Relic Castle, Cold Storage, Chargestone Cave, and Route 14."],
  ["Champion Alder","Return to the Pokémon League and clear the upgraded Elite Four teams.","Defeat Alder to complete your first Champion battle."]],
 "Black 2/White 2":[
  ["N’s castle","Return to Victory Road and follow N’s Zoroark through the newly accessible passage.","Defeat N at his castle to receive the Dark Stone in Black 2 or the Light Stone in White 2."],
  ["Dragonspiral Tower and Giant Chasm","Climb Dragonspiral Tower north of Icirrus with the stone and catch Zekrom in Black 2 or Reshiram in White 2.","Return to the deepest Giant Chasm chamber to catch Kyurem and collect the DNA Splicers."]],
 "X/Y":[
  ["Looker Bureau","Enter Lumiose City after the League and follow the Holo Clip to Looker’s office near Rouge Plaza.","Check back with Looker between cases and follow the clues through Lumiose."],
  ["Mega Ring upgrade","Take the train from Lumiose Station to Kiloude City and do a battle at the Battle Maison.","Defeat your rival in northern Kiloude, then meet Sycamore at the Anistar sundial."]],
 "Omega Ruby/Alpha Sapphire":[
  ["Delta Episode · The stolen Key Stone","After the credits, leave home in Littleroot and check on your neighbor.","Go to Petalburg and confront the team admin near Wally’s house. Continue to Devon in Rustboro to speak with Mr. Stone.","Head to Granite Cave’s mural room and battle Zinnia."],
  ["Delta Episode · Space Center","Meet Steven at the Mossdeep Space Center. Go to Meteor Falls and follow the cave to find Steven and the Draconid elder.","Return through Devon in Rustboro, then go back to Mossdeep Space Center and defeat the invading team.","Follow the team to its Lilycove hideout. After Zinnia leaves, meet Wallace at the Sky Pillar entrance off Route 131."],
  ["Delta Episode · Rayquaza and Deoxys","Climb Sky Pillar with Zinnia and catch Rayquaza at the summit.","Defeat Zinnia, then face Deoxys during the space sequence."],
  ["Battle Resort","After the Delta Episode, get the S.S. Ticket at home.","Board the S.S. Tidal and choose Battle Resort to unlock the Battle Maison."]],
 "Sun/Moon":[
  ["Ultra Beast investigation","After the League, follow the invitation to the Route 8 motel and speak with Looker and Anabel.","Follow their reports from island to island. Catch the requested Ultra Beasts and return to report each mission.","After the final report, search Ten Carat Hill’s Farthest Hollow for Necrozma."]],
 "Ultra Sun/Ultra Moon":[
  ["Poni Grove Ultra Beasts","After the League, join Hau and the Ultra Recon Squad at Poni Grove.","Catch Blacephalon in Ultra Sun or Stakataka in Ultra Moon and finish the encounter sequence."],
  ["Episode Rainbow Rocket","Use the Festival Plaza console and clear the Rainbow Rocket takeover.","Go to Aether Paradise and enter Lusamine’s mansion. Work through the rooms, defeat the returning team bosses, then defeat Giovanni."]]
};

const HOENN_REGIS=[
 ["Regirock, Regice and Registeel","Sealed Chamber unlocks Desert Ruins (Route 111), Island Cave (Route 105), and Ancient Tomb (Route 120).","Dive at the Route 134 dive spot, use Dig at the back inscription, then use Relicanth and Wailord in the first and last party slots. Emerald reverses their order. Each ruin has a separate Braille puzzle."]
];
const KANTO_BIRDS=[
 ["Articuno","Seafoam Islands","Use Strength to drop boulders through the holes and stop the currents."],
 ["Zapdos","Power Plant","Surf from Route 10 near the Rock Tunnel entrance."],
 ["Moltres","Mt. Ember, One Island","Climb to the summit using Strength."]
];
const SINNOH_LAKES=[
 ["Uxie and Azelf","Lake Acuity and Lake Valor","After the Spear Pillar or Distortion World story, Surf to each lake’s central cavern."],
 ["Mesprit","Lake Verity, then roaming Sinnoh","Interact with it in the cavern, then track it with the Pokétch Marking Map."],
 ["Heatran","Stark Mountain","Return to the deepest room after completing the Buck storyline."],
 ["Cresselia","Fullmoon Island, then roaming Sinnoh","After the League and National Dex, speak to the sailor’s family in Canalave and sail to Fullmoon Island. Track Cresselia after it flees."]
];
const ALOLA_TAPUS=[
 ["Tapu Koko, Lele, Bulu and Fini","Ruins of Conflict, Ruins of Life, Ruins of Abundance and Ruins of Hope, respectively.","After the League, visit each shrine and interact with the statue. Bring Machamp Shove for the ruins with boulder puzzles."]
];
const LEGENDARY_GUIDES={
 "Ruby/Sapphire":[
  ["Groudon / Kyogre","Cave of Origin, Sootopolis","Groudon is Ruby’s story encounter and Kyogre is Sapphire’s."],
  ["Rayquaza","Sky Pillar, Route 131","Return after the League and use the Mach Bike to cross the cracked floors."],
  ["Latios / Latias","Roaming Hoenn","After the League, watch the TV at home. Latios roams in Ruby and Latias in Sapphire."],...HOENN_REGIS],
 Emerald:[
  ["Rayquaza","Sky Pillar, Route 131","Return after it ends the Sootopolis crisis. Bring the Mach Bike for the cracked floors."],
  ["Groudon and Kyogre","Terra Cave and Marine Cave","After the League, ask the Route 119 Weather Institute about abnormal weather and go to the reported route. The scientist will direct you to the other cave afterward."],
  ["Latias / Latios","Roaming Hoenn","After the League, choose red for Latias or blue for Latios during the TV conversation at home."],...HOENN_REGIS],
 "FireRed/LeafGreen":[...KANTO_BIRDS,
  ["Mewtwo","Cerulean Cave","Complete Celio’s Network Machine, then Surf to the entrance northwest of Cerulean."],
  ["Raikou, Entei or Suicune","Roaming mainland Kanto","After completing Celio’s quest, the roamer is Raikou if you chose Squirtle, Entei if you chose Bulbasaur, or Suicune if you chose Charmander."]],
 "Diamond/Pearl":[
  ["Dialga / Palkia","Spear Pillar","Climb Mt. Coronet for the story encounter. Dialga is in Diamond and Palkia is in Pearl."],...SINNOH_LAKES,
  ["Giratina","Turnback Cave","After unlocking Spring Path off Route 214, enter the cave and pass three pillar rooms in under 30 rooms."],
  ["Regigigas","Snowpoint Temple","After the League and National Dex, bring Regirock, Regice and Registeel in your party."]],
 Platinum:[
  ["Giratina","Distortion World","Catch it after defeating Cyrus, or return to Turnback Cave if you missed the encounter."],
  ["Dialga and Palkia","Spear Pillar","After the League, speak with Cynthia’s grandmother in Celestic Town. Get the National Dex and collect the Adamant and Lustrous Orbs inside Mt. Coronet, then return to the summit."],...SINNOH_LAKES,
  ["Articuno, Zapdos and Moltres","Roaming Sinnoh","After getting the National Dex, speak to Oak in Eterna City and track the birds with the Marking Map."],
  ["Regigigas","Snowpoint Temple","Bring the three Regis to awaken it. The in-game Regi caves require the event Regigigas."]],
 "HeartGold/SoulSilver":[
  ["Ho-Oh and Lugia","Bell Tower · Whirl Islands","For Ho-Oh, climb Bell Tower in Ecruteak. For Lugia, Surf to the Whirl Islands and head deep into the caves. Your game’s story leads you to one of them. To reach the other, get its wing from the man in Pewter City."],
  ["Raikou and Entei","Routes across Johto","Go downstairs in Ecruteak’s Burned Tower to set them loose. Check the Pokégear map for their current routes before heading into the grass."],
  ["Suicune","Route 25, by Bill’s house","Keep following Suicune and Eusine as they move from Johto to Kanto. Once Misty is back at Cerulean Gym, return to Route 25 for the battle."],
  ["Articuno, Zapdos and Moltres","Seafoam Islands · Power Plant · Mt. Silver","Head into Seafoam Islands for Articuno. With all 16 badges, look outside the Power Plant for Zapdos. Ask Oak to open the way to Mt. Silver, then look inside the mountain for Moltres."],
  ["Mewtwo","Cerulean Cave","Once you have all 16 badges, Surf to the cave entrance northwest of Cerulean City. Make your way to the lowest floor to find Mewtwo."],
  ["Kyogre / Groudon and Rayquaza","Embedded Tower, off Route 47","After beating Red, pick up a Kanto starter from Oak and visit Mr. Pokémon for the orb. Use it at Embedded Tower to meet Kyogre in HeartGold or Groudon in SoulSilver. Bring Oak the Kyogre and Groudon caught at the tower to get the Jade Orb and return for Rayquaza."]],
 "Black/White":[
  ["Reshiram / Zekrom","N’s Castle","Reshiram appears in Black and Zekrom in White during the story."],
  ["Cobalion, Terrakion and Virizion","Mistralton Cave, Victory Road and Pinwheel Forest","Use Surf from Route 6 to reach Cobalion first. Its encounter opens the other two."],
  ["Tornadus / Thundurus","Route 7, then roaming Unova","After the eighth badge, visit the Route 7 house in the storm. Tornadus roams in Black and Thundurus in White."],
  ["Landorus","Abundant Shrine off Route 14","Bring both Tornadus and Thundurus to the shrine."],
  ["Kyurem","Giant Chasm near Route 13","After the main story, reach the central pond, then head north into the cave after the snow falls."]],
 "Black 2/White 2":[
  ["Cobalion, Virizion and Terrakion","Routes 13, 11 and 22, respectively","Approach their overworld encounters during the story."],
  ["Zekrom / Reshiram and Kyurem","Dragonspiral Tower and Giant Chasm","Clear the N’s Castle checkpoint and follow the Dragonspiral Tower and Giant Chasm steps above."],
  ["Uxie, Mesprit and Azelf","Nacrene City, Celestial Tower and Route 23","First visit the Cave of Being off Route 20 after the League to release the trio."],
  ["Latios / Latias","Dreamyard","Visit after the League and follow it through the ruins. Latios is in Black 2 and Latias in White 2."],
  ["Cresselia","Marvelous Bridge","Pick up the Lunar Wing at the Strange House near Reversal Mountain."],
  ["Heatran","Reversal Mountain","Find the Magma Stone on Route 18 and take it into the mountain’s side chamber."]],
 "X/Y":[
  ["Xerneas / Yveltal","Team Flare Secret HQ, Geosenge Town","Xerneas appears in X and Yveltal in Y during the story."],
  ["Zygarde","Terminus Cave off Route 18","After the League, reach the deepest chamber."],
  ["Mewtwo","Pokémon Village","After the League, Surf to the cave at the back of the village."],
  ["Articuno, Zapdos or Moltres","Roaming Kalos, then Sea Spirit’s Den","After the League, track repeated encounters via the Pokédex. Chespin leads to Articuno, Fennekin to Zapdos, and Froakie to Moltres."]],
 "Omega Ruby/Alpha Sapphire":[
  ["Groudon / Kyogre","Cave of Origin, Sootopolis","Groudon is Omega Ruby’s story encounter and Kyogre is Alpha Sapphire’s."],
  ["Rayquaza and Deoxys","Sky Pillar and the Delta Episode finale","Follow the Delta Episode checkpoints. If you miss Deoxys, clear the League again and return to Sky Pillar."],
  ["Latios / Latias","Southern Island","Follow Steven during the Route 118 story to receive Latios in Omega Ruby or Latias in Alpha Sapphire. An Eon Ticket lets you revisit the island for the other Pokémon."],
  ["Ho-Oh / Lugia","Sea Mauville","Recover the Scanner underwater and trade it to Captain Stern in Slateport. Take the Clear Bell to the upper deck in Omega Ruby or the Tidal Bell underwater in Alpha Sapphire."],
  ["Uxie, Mesprit and Azelf","Nameless Cavern near Sootopolis","Soar with three Pokémon at maximum friendship. Uxie appears from 8–8:59 p.m., Azelf from 9 p.m.–3:59 a.m., and Mesprit from 4 a.m.–7:59 p.m."],
  ["Raikou, Entei and Suicune","Trackless Forest east of Rustboro","Soar with Lugia or Ho-Oh. Raikou appears at minutes 00–19, Entei at 20–39, and Suicune at 40–59."],
  ["Palkia / Dialga and Giratina","Sky rift south of Dewford","Soar with Uxie, Mesprit and Azelf to meet Palkia in Omega Ruby or Dialga in Alpha Sapphire. Bring both Palkia and Dialga for Giratina."],
  ["Reshiram / Zekrom and Kyurem","Fabled Cave and Gnarled Den","Soar southeast of Mauville with a level-100 Pokémon for Reshiram in Omega Ruby or Zekrom in Alpha Sapphire. Bring both to unlock Gnarled Den near Fallarbor for Kyurem."],
  ["Tornadus / Thundurus and Landorus","Storm cloud near Fortree","Soar with Castform to meet Tornadus in Omega Ruby or Thundurus in Alpha Sapphire. Return with both to meet Landorus."],
  ["Regigigas","Island Cave, Route 105","After catching the three Regis, bring all three in daytime. Regice needs a nickname and a cold held item, such as a Casteliacone."],
  ["Cresselia","Crescent Isle","Check for this randomly appearing Mirage Spot south of Ever Grande while soaring."],
  ["Heatran","Scorched Slab, Route 120","Enter via the lake and descend to the deepest room."],
  ["Cobalion, Terrakion and Virizion","Pathless Plain near Pacifidlog","Soar with three fully EV-trained Pokémon. Cobalion appears Wednesday, Friday or Sunday, Terrakion Tuesday or Saturday, and Virizion Monday or Thursday."],...HOENN_REGIS],
 "Sun/Moon":[
  ["Solgaleo / Lunala","Altar of the Sunne / Moone","Catch the version mascot during the story after returning from Ultra Space."],...ALOLA_TAPUS,
  ["Necrozma","Ten Carat Hill, Farthest Hollow","Finish Looker’s Ultra Beast investigation and search the tall grass."],
  ["Cosmog","Lake of the Sunne / Moone","After the League, bring your version mascot to the Altar at night in Sun or during the day in Moon. Cross the portal, then visit the lake from Ula’ula Meadow."]],
 "Ultra Sun/Ultra Moon":[
  ["Solgaleo / Lunala","Mahalo Trail above Iki Town","Return after the Necrozma story, before or after the League, to see Lillie and catch your version mascot."],
  ["Necrozma","Mount Lanakila","Look for it in the crater on the climb to the League."],...ALOLA_TAPUS,
  ["Wormhole legendaries","Altar of the Sunne / Moone","Use Ultra Warp Ride and aim for distant colored wormholes with bright double rings. Legendary availability depends on color, version, and in some cases Pokémon in your party."],
  ["Cosmog","Lake of the Sunne / Moone","After the League, bring your version mascot to the Altar at night in Ultra Sun or during the day in Ultra Moon. Enter the reverse world and visit the lake."]]
};
