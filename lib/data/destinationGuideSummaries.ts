// Auto-generated lightweight index derived from lib/data/destinationGuides.ts
// Keeps list & summary pages (/guides, /guides/[id], /destinations) fast by avoiding the full 293 KB guide bundle.

export type SpendTier = "Budget-friendly" | "Moderate" | "Higher-end";

export const SPEND_TIER_OPTIONS: SpendTier[] = [
  "Budget-friendly",
  "Moderate",
  "Higher-end",
];

export const SPEND_TIER_DESCRIPTIONS: Record<SpendTier, string> = {
  "Budget-friendly":
    "Simple local stays, public transit, and casual eateries keep everyday spending light.",
  Moderate:
    "Balanced day-to-day spend across boutique guesthouses, local dining, and shared island tours.",
  "Higher-end":
    "Boat tours, eco-fees, or limited regional routes make everyday trips higher than nearby stops.",
};

export interface DestinationGuideSummary {
  idealStay: string;
  bestMonths: string;
  hasWaterfalls: boolean;
  waterfalls: string[];
  landmarkNames: string[];
  spendTier: SpendTier;
  overviewLead: string;
  gettingAround: string;
  medicalAndSafety: string;
}

export const DESTINATION_GUIDE_SUMMARIES: Record<string, DestinationGuideSummary> = {
  "philippines": {
    "idealStay": "10 – 21 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [],
    "landmarkNames": [
      "Intramuros & Rizal Park",
      "Bacuit Bay & Kayangan Lake",
      "Chocolate Hills & Panglao Reef",
      "Cloud 9 & Sugba Lagoon",
      "Cordillera Highlands & Vigan"
    ],
    "spendTier": "Moderate",
    "overviewLead": "The Philippines is split into three broad regions—Luzon in the north, the Visayas across the central islands, and Mindanao in the south. Trying to cover all three in one week means losing half your trip to airports and ferry terminals.",
    "gettingAround": "Book domestic flights early (Cebu Pacific, Philippine Airlines, AirSWIFT). Between Visayas islands, use OceanJet or SuperCat ferries; in cities, use Grab.",
    "medicalAndSafety": "Major cities (Manila, Cebu, Davao) have international-standard hospitals (St. Luke's, Chong Hua). On smaller islands, clinics handle basics—keep comprehensive travel insurance with medical evacuation."
  },
  "siargao": {
    "idealStay": "5 – 8 days",
    "bestMonths": "Mar – Oct",
    "hasWaterfalls": true,
    "waterfalls": [
      "Taktak Falls"
    ],
    "landmarkNames": [
      "Cloud 9 Boardwalk & Surf Break",
      "Sugba Lagoon",
      "Magpupungko Rock Pools",
      "Maasin River & Coconut Viewpoint",
      "Naked, Daku & Guyam Islands",
      "Taktak Falls"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Siargao revolves around General Luna on the southeastern tip—a compact stretch of Tourism Road lined with specialty cafés, surf schools, smoothie bowls, and open-air restaurants. Even if you have never stood on a surfboard, the island's rhythm makes solo days effortless.",
    "gettingAround": "Bao-bao tuk-tuks run continuously along Tourism Road (PHP 30–50 short hops). Rent a scooter (~PHP 350–450/day) only if you have a valid licence and riding experience—always wear a helmet.",
    "medicalAndSafety": "Siargao Island Medical Center is in Dapa (~30 mins from General Luna), with smaller clinics in General Luna. Biggest real risk is scooter road rash—drive slowly and avoid wet sand on corners."
  },
  "el-nido": {
    "idealStay": "4 – 6 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Kuyawyaw Falls"
    ],
    "landmarkNames": [
      "Big Lagoon & Secret Lagoon",
      "Nacpan Beach",
      "Matinloc Shrine & Hidden Beach",
      "Las Cabañas (Maremegmeg) Beach",
      "Taraw Cliff Canopy Walk",
      "Kuyawyaw Falls"
    ],
    "spendTier": "Higher-end",
    "overviewLead": "El Nido sits at the northern tip of Palawan beside Bacuit Bay—a maze of sheer black-marble cliffs, turquoise lagoons, and 45 islands. While the classic island-hopping tours (Tours A, B, C, and D) are famous for a reason, standard big-boat departures can feel rushed if you go solo.",
    "gettingAround": "Tricycles run everywhere between Town Proper, Corong-Corong, Las Cabañas, and Lio (PHP 50–300 depending on distance). Always agree on the fare before boarding.",
    "medicalAndSafety": "El Nido has local clinics and a community hospital, but serious emergencies require transfer to Puerto Princesa. Drink strictly purified/bottled water (never tap water) to avoid stomach bugs."
  },
  "coron": {
    "idealStay": "4 – 5 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Concepcion Falls"
    ],
    "landmarkNames": [
      "Kayangan Lake",
      "Twin Lagoon & Barracuda Lake",
      "WWII Shipwreck Sites",
      "Maquinit Hot Springs",
      "Mount Tapyas View Deck",
      "Concepcion Falls"
    ],
    "spendTier": "Higher-end",
    "overviewLead": "Most visitors stay in Coron Town on Busuanga Island and take daily boats across the channel to Coron Island—ancestral domain of the Tagbanua people, where towering jagged limestone cliffs shelter some of the clearest freshwater-brackish lakes in Asia.",
    "gettingAround": "Coron Town is walkable; tricycles cover short town rides (PHP 20–50) and charters to Maquinit Hot Springs (~PHP 400 round-trip with waiting time).",
    "medicalAndSafety": "Coron District Hospital handles basic care; divers should confirm DAN or equivalent dive insurance. Respect Tagbanua sacred areas and always wear lifejackets where required on boat transfers."
  },
  "cebu": {
    "idealStay": "5 – 7 days",
    "bestMonths": "Dec – May (Jan for Sinulog)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Kawasan Falls & Badian Canyoneering"
    ],
    "landmarkNames": [
      "Moalboal Sardine Run & Turtle Point",
      "Kawasan Falls & Badian Canyoneering",
      "Osmeña Peak",
      "Pescador Island Reef",
      "Fort San Pedro & Basilica del Santo Niño"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Cebu is the most versatile hub in the Visayas. Most travellers land at Mactan-Cebu Airport, spend a night sampling heritage sites and Cebuano food in the city, and then head three hours southwest to Moalboal—a laid-back coastal strip famous for shore-entry reefs and canyoneering.",
    "gettingAround": "Use Grab in Cebu City (always meter or app). In Moalboal, tricycles shuttle between town, Panagsama, and White Beach (PHP 100–200), or rent a scooter to explore south.",
    "medicalAndSafety": "Cebu City has major hospitals (Chong Hua, CebuDoc); Moalboal has local clinics and Badian District Hospital nearby. Skip unethical wildlife feeding stops (like Oslob whale sharks) in favour of wild reef encounters in Moalboal."
  },
  "siquijor": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Cambugahay Falls"
    ],
    "landmarkNames": [
      "Cambugahay Falls",
      "Salagdoong Beach & Molave Forest",
      "Old Enchanted Balete Tree & Lazi Convent",
      "Tubod Marine Sanctuary",
      "Paliton Beach"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Long nicknamed the 'Island of Fire' for the glow of fireflies in its coastal trees, Siquijor is small enough to circle in a single scenic ride—roughly 75 kilometres around a smooth coastal road with almost no traffic.",
    "gettingAround": "The flat coastal road is beginner-friendly for confident riders (scooter ~PHP 350/day). If you don't ride, hire a friendly local tricycle for a full-day island loop (~PHP 1,200–1,500 split between passengers).",
    "medicalAndSafety": "Siquijor Provincial Hospital is in Siquijor Town for basics; serious medical care requires ferry transfer to Dumaguete. Very low crime rate—watch for stray dogs and unlit stretches if riding after dark."
  },
  "boracay": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Nov – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "White Beach (Stations 1, 2 & 3)",
      "Puka Shell Beach",
      "Bulabog Beach",
      "Diniwid Beach",
      "Willy's Rock & Spider Cove"
    ],
    "spendTier": "Moderate",
    "overviewLead": "After its landmark environmental rehabilitation, Boracay's White Beach is remarkably clean, well-organised, and completely car-free along the beachfront path. For solo travellers—especially first-time visitors to Southeast Asia—it is one of the easiest places to unwind without logistical stress.",
    "gettingAround": "White Beach is entirely walkable. Along the main road, hop-on electric tricycles (e-trikes) cost PHP 20–30 shared or PHP 150–250 chartered.",
    "medicalAndSafety": "Well-patrolled beachfront with tourist police, modern clinics in Station 2/Main Road, and easy mainland access. Remember Boracay's strict beach rules: no smoking, littering, or drinking alcohol directly on the sand."
  },
  "batanes": {
    "idealStay": "4 – 5 days",
    "bestMonths": "Mar – Jun",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Marlboro Hills (Rakuh a Payaman)",
      "Basco (Naidi) Lighthouse & Vayang Rolling Hills",
      "Valugan Boulder Beach",
      "Chavayan & Savidug Stone Houses",
      "Honesty Coffee Shop & San Carlos Church"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Closer to Taiwan than to Manila, the Batanes archipelago looks unlike anywhere else in the Philippines. Instead of palm-fringed resorts, you find dramatic volcanic cliffs plunging into the Pacific Ocean, grazing cattle on emerald hills, whitewashed lighthouses, and typhoon-proof Ivatan stone houses.",
    "gettingAround": "Accredited local tricycles and vans handle tours (regulated provincial rates). Bicycles are easy to rent in Basco for independent afternoon rides.",
    "medicalAndSafety": "One of the safest places in all of Asia for solo travellers. Batanes General Hospital is in Basco for basics; remote evacuations depend on weather, so travel insurance is essential."
  },
  "camiguin": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Mar – Sep",
    "hasWaterfalls": true,
    "waterfalls": [
      "Katibawasan Falls & Natural Springs"
    ],
    "landmarkNames": [
      "White Island Sandbar",
      "Sunken Cemetery",
      "Mantigue Island Nature Park",
      "Katibawasan Falls & Natural Springs",
      "Old Guiob Church Ruins"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Known as the 'Island Born of Fire', Camiguin is a tiny volcanic gem off northern Mindanao with more volcanoes per square kilometre than anywhere else on Earth—including dramatic Mt. Hibok-Hibok towering straight behind coastal palms.",
    "gettingAround": "Rent a scooter (~PHP 400/day) or hire a local motorela (tricycle) / multicab for a full-day ring-road tour (~PHP 1,500–2,000 split among passengers).",
    "medicalAndSafety": "Very calm, welcoming island with Camiguin General Hospital in Mambajao. Keep sun protection high on White Island (zero shade) and wear reef shoes at the Sunken Cemetery."
  },
  "bohol": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Chocolate Hills Complex",
      "Philippine Tarsier Sanctuary",
      "Loboc River & Stand-Up Paddle Trail",
      "Balicasag Island Marine Sanctuary",
      "Anda Beaches & Cabagnow Cave Pool"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Bohol pairs an easy beach base on Panglao Island with one of the richest countryside day loops in the Visayas. Within a couple of hours from the coast, the road climbs past bamboo groves and the slow green Loboc River into Carmen's surreal field of symmetrical Chocolate Hills.",
    "gettingAround": "Tricycles and tuk-tuks cover Panglao and Tagbilaran (agree on fares first, or expect PHP 150–300 between beaches). Rent a scooter or split a private van (~PHP 2,500–3,000/day) for the inland countryside loop.",
    "medicalAndSafety": "Good clinics on Panglao and full hospitals in Tagbilaran (Ramiro Community Hospital, ACE Medical Center). Wear helmets on rural roads and double-check tour inclusions before paying."
  },
  "sagada": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Nov – Apr",
    "hasWaterfalls": true,
    "waterfalls": [
      "Bomod-ok Falls (Big Falls)"
    ],
    "landmarkNames": [
      "Echo Valley & Hanging Coffins",
      "Sumaguing Cave (The Big Cave)",
      "Marlboro Hills Sunrise (Sea of Clouds)",
      "Bomod-ok Falls (Big Falls)",
      "Ganduyan Museum & Sagada Weaving"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Tucked 1,500 metres up in the Cordillera highlands of Mountain Province, Sagada feels worlds away from tropical beach itineraries. Temperatures hover in the crisp teens at night, local Arabica coffee grows on surrounding slopes, and indigenous Igorot heritage shapes daily life.",
    "gettingAround": "Town is compact and walkable. For trailheads (Marlboro Hills, Bomod-ok, Sumaguing), book regulated local shuttles and mandatory accredited guides directly at the Sagada Tourism Office.",
    "medicalAndSafety": "Very safe, quiet community with a town curfew around 9–10pm. St. Theodore's Hospital handles basic care; major emergencies require transfer to Bontoc or Baguio. Always use accredited guides for caves and hikes."
  },
  "vigan": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Nov – Apr",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Calle Crisologo",
      "Syquia Mansion & Crisologo Museum",
      "Pagburnayan Pottery Village",
      "St. Paul's Cathedral & Bantay Bell Tower",
      "Plaza Burgos & Plaza Salcedo"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Vigan is a UNESCO World Heritage town where Spanish colonial architecture blends seamlessly with Chinese and Ilocano craftsmanship. Its compact historic core is wonderfully walkable, letting solo travellers wander Calle Crisologo at dawn before tour groups arrive and step inside preserved ancestral homes.",
    "gettingAround": "The historic centre is completely walkable. Short tricycle rides to Pagburnayan or Bantay Bell Tower cost PHP 50–100; kalesa horse carriages are also regulated by hourly rate.",
    "medicalAndSafety": "Very safe, well-lit tourist town with Ilocos Sur Provincial Hospital and private hospitals nearby. Watch your footing on uneven cobblestones if walking in sandals after rain."
  },
  "puerto-princesa": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Puerto Princesa Subterranean River",
      "Honda Bay Islands (Cowrie, Luli & Starfish)",
      "Iwahig Firefly Mangrove River",
      "Nagtabon Beach",
      "Palawan Heritage Center & Baywalk"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Too many travellers treat Puerto Princesa solely as a van transit stop on the way to El Nido, missing one of the cleanest, greenest cities in the Philippines. Just 90 minutes northwest lies Sabang, gateway to the UNESCO-listed Underground River—an 8-kilometre navigable subterranean cavern winding beneath jungle-draped karst mountains.",
    "gettingAround": "Tricycles cover town hops (PHP 20–100) and Grab/metered taxis operate near the airport. Vans to El Nido (~5–6 hrs) and Port Barton (~3 hrs) depart from San Jose Terminal.",
    "medicalAndSafety": "Clean, orderly city with Adventist Hospital Palawan and Ospital ng Palawan—the main medical hub for all of Palawan province."
  },
  "manila": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Nov – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Intramuros & San Agustin Church",
      "Binondo (World's Oldest Chinatown)",
      "National Museum Complex",
      "Bonifacio Global City (BGC) High Street",
      "Ayala Museum & Legazpi / Salcedo Markets"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Metro Manila can feel overwhelming if you try to cross the metropolis at rush hour, yet it becomes genuinely rewarding when you explore it pocket by pocket. One morning you can walk 400-year-old Spanish stone ramparts in Intramuros and eat hand-pulled noodles in the world's oldest Chinatown; by evening you're grabbing rooftop cocktails or gallery-hopping in Makati and Bonifacio Global City (BGC).",
    "gettingAround": "Download Grab before landing—it is safe, fixed-fare, and air-conditioned. Avoid unmetered airport taxis; allow extra buffer time during weekday rush hours (7–9:30am & 5–8pm).",
    "medicalAndSafety": "Home to top JCI-accredited hospitals (St. Luke's BGC, Makati Medical Center). Stick to Grab at night, keep phones tucked away near busy roadsides in Old Manila, and base yourself in Makati or BGC."
  },
  "davao": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Mar – Oct",
    "hasWaterfalls": true,
    "waterfalls": [
      "Hagimit Falls"
    ],
    "landmarkNames": [
      "Philippine Eagle Center",
      "Samal Island (IGACOS)",
      "Eden Nature Park & Mount Apo Foothills",
      "Roxas Avenue Night Market",
      "Museo Dabawenyo & People's Park"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Set along Davao Gulf in the shadow of Mount Apo—the highest mountain in the Philippines—Davao City feels noticeably calmer, cleaner, and more orderly than Manila. It blends accessible urban comforts with immediate nature escapes: rainforest conservation centres in the highlands and white-sand coves just 15 minutes across the channel on Samal Island.",
    "gettingAround": "Grab and honest metered taxis are easy to hail citywide. For Malagos or Eden foothills, arrange a Grab/chartered car (~PHP 1,500–2,000 round-trip) or local bus.",
    "medicalAndSafety": "One of the safest major cities in the Philippines with strict local ordinances (note: public smoking ban and 1am liquor curfew) and major hospitals (Davao Doctors Hospital, Southern Philippines Medical Center)."
  },
  "bukidnon": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Feb – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Lovers Lane & Cedar Waterfalls",
      "Dila Falls",
      "CEDAR Falls"
    ],
    "landmarkNames": [
      "Impasug-ong Communal Ranch",
      "Dahilayan Forest & Adventure Park",
      "Monastery of the Transfiguration",
      "Lovers Lane & Cedar Waterfalls",
      "Mount Kitanglad & Panimahawa Ridge"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Landlocked high in northern Mindanao, Bukidnon surprises visitors who expect the Philippines to be all beaches. Here, crisp mountain breezes sweep across misty pine ridges, working cattle ranches, endless rows of Del Monte pineapple fields, and serene highland monasteries.",
    "gettingAround": "Public buses run along the main Sayre Highway, while habal-habal (motorbike taxis) reach viewpoints like Communal Ranch. Splitting a private car/van with a small crew is the most comfortable way to connect spread-out stops.",
    "medicalAndSafety": "Calm agricultural highlands with hospitals in Malaybalay and full tertiary hospitals in Cagayan de Oro (~1.5–2 hrs away). Pack warm layers and rain gear—mountain weather shifts quickly."
  },
  "banaue": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Feb – May (bright green terraces)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Tappiya Falls"
    ],
    "landmarkNames": [
      "Batad Rice Terraces Amphitheatre",
      "Tappiya Falls",
      "Banaue Main Viewpoint",
      "Hapao & Bangaan Terraces"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Often paired with Sagada on a Cordillera loop, Banaue is the gateway to the UNESCO-listed rice terraces of Batad, Bangaan, and Hapao. Unlike bus-window viewpoints, staying overnight inside Batad village lets you watch mist lift off the amphitheatre at dawn with almost no crowds.",
    "gettingAround": "Tricycles cover short town hops, while public jeepneys or shared vans connect Banaue to Batad Saddle. Batad itself is strictly foot-only.",
    "medicalAndSafety": "Basic health clinic in Banaue town; nearest full hospitals are in Lagawe or Solano. Hire registered local guides at the tourism office and carry a headlamp and grip shoes."
  },
  "baguio": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Nov – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "BenCab Museum",
      "Camp John Hay",
      "Session Road & Burnham Park",
      "Baguio Public Market & Night Market"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Sitting around 1,500 metres in the Benguet mountains, Baguio has been the Philippines' favorite cool-weather escape for generations. Beyond classic parks, the city has blossomed into a creative hub packed with specialty coffee roasters, thrift shops, galleries, and Cordillera cuisine.",
    "gettingAround": "White metered taxis are honest and affordable; GrabTaxi also operates. Downtown is best explored on foot during off-peak hours to skip hill traffic.",
    "medicalAndSafety": "Well-equipped hospitals including Baguio General Hospital and Notre Dame de Chartres. Stay aware in dense night-market crowds and wear a jacket against sudden mountain fog."
  },
  "la-union": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Oct – Mar (peak surf) · Apr – May (calm beach)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Tangadan Falls"
    ],
    "landmarkNames": [
      "Urbiztondo Beach (The Point)",
      "Tangadan Falls",
      "Luna Pebble Beach & Watchtower",
      "Immuki Island Tidal Pools"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Affectionately called 'Elyu', the stretch around San Juan in La Union is Northern Luzon's liveliest surf and creative beach town. A compact coastal strip connects beginner-friendly waves with hostel rooftops, vinyl bars, ceramic studios, and Manila-calibre brunch cafés.",
    "gettingAround": "Walkable along the San Juan beach strip. Tricycles handle nearby hops; scooters can be rented with a valid license.",
    "medicalAndSafety": "Well-lit main strip; note the highway gets busy with fast buses—look both ways crossing to the beach. Main hospital is in nearby San Fernando (~20 min)."
  },
  "legazpi": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Feb – May (clearest Mayon views)",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Mayon Volcano & Cagsawa Ruins",
      "Daraga Church (Nuestra Señora de la Porteria)",
      "Sumlang Lake & Quitinday Green Hills",
      "Legazpi Boulevard & Embarcadero"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Dominated by Mayon Volcano's breathtaking cone, Legazpi City is a friendly, relaxed gateway to the Bicol Peninsula. Mornings frequently reveal the peak in dramatic clarity before clouds wrap around the summit by late morning.",
    "gettingAround": "GrabCar works reliably around Legazpi/Daraga alongside tricycles and modern jeepneys. For Camalig or Donsol, split a private car/van or take public UV Express vans.",
    "medicalAndSafety": "Safe, friendly city with full regional hospitals (Bicol Regional Hospital). Respect PHIVOLCS exclusion zones—never attempt unguided summit climbs."
  },
  "tagaytay": {
    "idealStay": "1 – 2 days",
    "bestMonths": "Nov – Apr",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Taal Ridge Viewpoints",
      "People's Park in the Sky",
      "Puzzle Mansion & Museo Orlina",
      "Caleruega & Sonya's Garden"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Perched along the cool rim of the ancient Taal caldera, Tagaytay is the quickest reset from Manila's urban buzz. Misty mornings reveal sweeping views of Taal Lake and the active volcano island rising in the centre.",
    "gettingAround": "Public jeepneys and tricycles run along Aguinaldo Highway. For spread-out garden stops like Caleruega, a hired tricycle/car is simplest.",
    "medicalAndSafety": "Calm, safe highland town with clinics and Tagaytay Medical Center. Note that boat trips onto Taal Volcano Island itself remain restricted when PHIVOLCS alerts are active—enjoy the views safely from the ridge."
  },
  "port-barton": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Pamuayan Falls"
    ],
    "landmarkNames": [
      "Port Barton Bay & Sunset Shore",
      "German Island (Inaladelan)",
      "White Beach & Coconut Beach",
      "Pamuayan Falls"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Tucked between Puerto Princesa and El Nido, Port Barton feels like El Nido a decade ago: a gentle curve of palm-lined sand, wooden bangkas resting in glassy water, and evenings lit softly by beachfront lanterns rather than late-night clubs.",
    "gettingAround": "The village itself is flat and completely walkable. Scooters and local tricycles handle trips to waterfalls and neighbouring coves.",
    "medicalAndSafety": "Small barangay clinic handles minor issues; major hospitals are ~3 hrs away in Puerto Princesa. Carry mosquito repellent and travel insurance."
  },
  "dumaguete": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Nov – Jun",
    "hasWaterfalls": true,
    "waterfalls": [
      "Casaroro Falls & Valencia Hot Springs",
      "Niludhan Falls",
      "Pulangbato Falls"
    ],
    "landmarkNames": [
      "Apo Island Marine Sanctuary",
      "Rizal Boulevard",
      "Casaroro Falls & Valencia Hot Springs",
      "Balinsasayao Twin Lakes"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Nicknamed the 'City of Gentle People', Dumaguete is relaxed, walkable, and unusually welcoming for solo travellers. Shade-lined Rizal Boulevard hums gently at dusk with students, street food, and sea breezes looking straight out toward Siquijor.",
    "gettingAround": "Easy-to-hail tricycles (pedicabs) run everywhere downtown for modest fixed fares; buses go south to Malatapay/Dauin for Apo Island boats.",
    "medicalAndSafety": "Reputable hospitals (Silliman Medical Center) right in town and one of the safest, friendliest everyday atmospheres in the Visayas."
  },
  "malapascua": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Kimud Shoal & Monad Shoal",
      "Bounty Beach",
      "Langob Beach",
      "Kalanggaman Island Day Trip"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Floating quietly off Cebu's northern tip, Malapascua is small enough to walk across in an hour and has zero cars. It earned global fame as the only place where scuba divers can reliably see graceful pelagic thresher sharks at dawn—almost every single morning of the year.",
    "gettingAround": "Zero cars on the island—explore on foot or by cheap habal-habal motorbike along sandy paths.",
    "medicalAndSafety": "Basic barangay health station; closest full hospital is back on Cebu mainland (Bogo City / Cebu City). Verify DAN or scuba-specific travel insurance before diving."
  },
  "bantayan": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Feb – Jun",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Kota Beach & Sandbar",
      "Virgin Island (Silion)",
      "Ogtong Cave & Paradise Beach",
      "Omagieca Obo-ob Mangrove Garden"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Sitting just west of Malapascua across the northern tip of Cebu, Bantayan moves at half speed. Powdery white beaches, clear turquoise shallows, and warm local hospitality make it one of the Philippines' best islands for doing very little—or cruising coastal roads by scooter with nowhere urgent to be.",
    "gettingAround": "Rent a scooter or bicycle in Santa Fe, or use cheap local tricycles around town.",
    "medicalAndSafety": "Very safe, relaxed island with district hospital in Bantayan Town and full tertiary care back in Cebu City."
  },
  "iloilo": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Islas de Gigantes (Cabugao Gamay)",
      "Iloilo River Esplanade",
      "Miagao Church (UNESCO)",
      "Calle Real & Molo Mansion"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Iloilo City is widely praised as one of the Philippines' most liveable, walkable, and food-loving cities. Tree-lined river esplanades, grand 19th-century mansions, and UNESCO baroque churches blend seamlessly with a warm, unhurried local welcome.",
    "gettingAround": "GrabCar and metered taxis are safe and reliable around the city; Ceres buses and air-conditioned vans run north to Estancia/Carles for Gigantes (~3–3.5 hrs).",
    "medicalAndSafety": "Widely regarded as one of the cleanest, safest cities in the Philippines with strong hospitals (The Medical City Iloilo, St. Paul's)."
  },
  "puerto-galera": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Tamaraw Falls",
      "Tukuran Falls"
    ],
    "landmarkNames": [
      "Sabang & Small La Laguna",
      "White Beach",
      "Tamaraw Falls",
      "Verde Island Passage Reef"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Sitting along the Verde Island Passage—widely considered one of the richest marine corridors on earth—Puerto Galera has long welcomed solo divers, weekend beach-goers, and underwater photographers without requiring a domestic flight.",
    "gettingAround": "Tricycles link piers to White Beach and Sabang; scooters are popular for coastal loops.",
    "medicalAndSafety": "Basic local clinics in town; major hospitals are across the strait in Batangas City. Keep dive insurance active if scuba diving."
  },
  "bacolod": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Nov – May (Oct for MassKara Festival)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Mambukal Mountain Resort"
    ],
    "landmarkNames": [
      "The Ruins (Talisay)",
      "Silay Heritage Ancestral Houses",
      "Manokan Country",
      "Mambukal Mountain Resort"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Bacolod earns its nickname, the 'City of Smiles', effortlessly. Wide relaxed streets, unbeatable comfort food—especially charcoal-grilled chicken inasal—and lush nearby mountain resorts make it a wonderfully low-stress solo stop.",
    "gettingAround": "GrabCar and metered taxis work reliably across Bacolod, Talisay, and Silay; modern jeepneys cover major boulevards.",
    "medicalAndSafety": "Very friendly, relaxed city with strong hospitals (Riverside Medical Center, Bacolod Adventist)."
  },
  "balabac": {
    "idealStay": "3 – 5 days",
    "bestMonths": "Feb – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Onok Island",
      "Punta Sebaring (Bugsuk)",
      "Candaraman & Mansalangan Sandbars",
      "Patawan Island"
    ],
    "spendTier": "Higher-end",
    "overviewLead": "Sitting at the very southern tip of Palawan near Borneo, Balabac is genuinely wild: zero big resorts, minimal phone signal, and sandbars so bright they look painted against glowing aquamarine reefs. It is easily one of the most jaw-dropping seascapes left in Southeast Asia.",
    "gettingAround": "Strictly boat-based between islands; pre-arranged DOT-registered operators handle all transfers safely.",
    "medicalAndSafety": "Remote frontier with minimal clinic capacity; nearest major hospitals are 6–8 hours away in Puerto Princesa. Pack basic first aid, electrolytes, jellyfish/insect protection, and strong travel insurance."
  },
  "donsol": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Dec – May (whale shark peak)",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Donsol Bay Whale Shark Sanctuary",
      "Ogod River Firefly Watching",
      "Ticao Pass & Manta Bowl",
      "Dancalan Beach"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Long before crowded feeding tours existed elsewhere, Donsol pioneered ethical, no-feeding, no-touching marine eco-tourism. Certified local Butanding Interaction Officers (BIOs) spot wild whale sharks migrating naturally into nutrient-rich Donsol Bay.",
    "gettingAround": "Tricycles cover short hops between Dancalan and town; official boats launch directly from the Tourism Center.",
    "medicalAndSafety": "Quiet small town; closest major hospitals are in Legazpi or Sorsogon City (~1.5 hrs away). Always follow no-touch distance rules."
  },
  "baler": {
    "idealStay": "2 – 4 days",
    "bestMonths": "Oct – Mar (surf) · Apr – Jun (calm coast)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Ditumabo Mother Falls",
      "Ditumabo Falls"
    ],
    "landmarkNames": [
      "Sabang Beach",
      "Ditumabo Mother Falls",
      "Millennium Balete Tree & Diguisit",
      "Baler Heritage Town (Museo de Baler & Church)"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Tucked on Luzon's Pacific coast behind the green wall of the Sierra Madre mountains, Baler blends mellow longboard surf with history, rainforest waterfalls, and generous countryside hospitality. It feels slightly more grounded and rustic than La Union, with spacious beaches and strong community surf culture.",
    "gettingAround": "Tricycles are plentiful and affordable with posted municipal zone fares; Sabang itself is completely walkable.",
    "medicalAndSafety": "Calm, welcoming surf town with Aurora Memorial Hospital nearby. Strong Pacific rip currents appear during typhoon swells—follow local lifeguards."
  },
  "pagudpud": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Nov – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Bangui Windmills",
      "Saud Beach & Blue Lagoon",
      "Paoay Church (UNESCO)",
      "Kapurpurawan Rock Formation & Cape Bojeador"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Stretching across the top corner of Luzon, Ilocos Norte rewards travellers who love wide coastal horizons, quirky historic architecture, and hearty northern food. Pair Laoag's Spanish-era bell towers and Paoay Church with Pagudpud's sweeping white windmills and calm Saud Beach.",
    "gettingAround": "Public buses run frequently between Vigan, Laoag, Bangui, and Pagudpud; local tricycles cover coastal landmarks easily.",
    "medicalAndSafety": "Safe, welcoming northern province with full hospitals in Laoag and Batac. Respect rough surf advisories on windy Blue Lagoon days."
  },
  "hundred-islands": {
    "idealStay": "1 – 2 days",
    "bestMonths": "Nov – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Governor's Island Viewdeck",
      "Quezon & Children's Island",
      "Marcos Island & Imelda Cave",
      "Pilgrimage & Lopez Islands"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Just five hours north of Manila, Hundred Islands National Park is one of the Philippines' easiest, most cheerful island-hopping escapes. Over a hundred wooded mushroom-shaped limestone islets dot the gentle waters of Lingayen Gulf.",
    "gettingAround": "All park boats are standardized and registered through the Lucap Wharf Tourism Desk with posted transparent rates.",
    "medicalAndSafety": "Calm sheltered bay with life vests mandated on every registered boat. Closest hospital is in Alaminos town proper."
  },
  "pinatubo": {
    "idealStay": "1 – 2 days",
    "bestMonths": "Nov – May",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Pinatubo Crater Lake",
      "Crow Valley Lahar Canyon",
      "Aeta Community Village",
      "Angeles / Clark Culinary Stop"
    ],
    "spendTier": "Moderate",
    "overviewLead": "Born from one of the largest eruptions of the 20th century, Mount Pinatubo's crater lake is a dramatic testament to nature's rebound: vivid turquoise water cradled by jagged ochre-and-ash canyon walls.",
    "gettingAround": "Mandatory accredited 4×4 vehicle + local guide from Santa Juliana Tourism Center.",
    "medicalAndSafety": "Minimal shade along the trail—pack sun protection, dust mask, electrolyte water, and closed-toe grip shoes. Check booking cut-offs (many require advance passport/ID registration)."
  },
  "hinatuan": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Mar – Oct (calmer rainfall)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Tinuy-an Falls"
    ],
    "landmarkNames": [
      "Hinatuan Enchanted River",
      "Tinuy-an Falls",
      "Britania Group of Islands",
      "Cagdianao & Talisay River Mouth"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Surrounded by mossy limestone banks and towering rainforest, the Hinatuan Enchanted River shimmers with an unreal glassy sapphire hue so clear you can watch schools of fish drift metres below. Just up the highway, you can pair it with the wide roaring tiers of Tinuy-an Falls and the quiet white-sand Britania islets.",
    "gettingAround": "Habal-habal (motorbike taxis) and tricycles connect town centres to river and waterfall gates; split a van for multi-stop loops.",
    "medicalAndSafety": "Very welcoming Caraga corridor with local hospitals in Bislig and Tandag. Follow all lifeguard boundaries at the deep main spring."
  },
  "cagayan-de-oro": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Dec – May (dry) · Jun – Nov (big rapids)",
    "hasWaterfalls": true,
    "waterfalls": [],
    "landmarkNames": [
      "Cagayan de Oro River Canyon",
      "Mapawa Nature Park",
      "Macahambus Adventure Park & Gorge",
      "Divisoria & Gaston Park"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Known nationwide as the 'City of Golden Friendship', Cagayan de Oro (CDO) is equal parts energetic transit hub and outdoor playground. Most solo travellers arrive for the famous Cagayan de Oro River white-water rafting—gliding through lush emerald canyon walls with welcoming local river guides.",
    "gettingAround": "GrabCar, metered taxis, and modern jeepneys run reliably citywide. Agora Terminal handles onward buses to Camiguin (via Balingoan) and Bukidnon/Davao.",
    "medicalAndSafety": "Major urban hospitals (Northern Mindanao Medical Center, Polymedic) and very friendly hospitality. Stick with DOT-accredited rafting outfitters."
  },
  "iligan": {
    "idealStay": "2 – 3 days",
    "bestMonths": "Dec – May (Sep for Diyandi Festival)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Tinago Falls",
      "Maria Cristina Falls",
      "Mimbalut Falls"
    ],
    "landmarkNames": [
      "Tinago Falls",
      "Maria Cristina Falls",
      "Mimbalut Falls",
      "Timoga Cold Springs"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Sitting just 90 minutes west of Cagayan de Oro's airport along Northern Mindanao's coast, Iligan is home to more than twenty waterfalls ranging from towering hydroelectric drops to turquoise jungle amphitheatres.",
    "gettingAround": "Jeepneys and tricycles cover town cheaply; for Tinago and Maria Cristina Falls, hiring a vetted local driver or split car (~PHP 1,800–2,500/day) is far smoother.",
    "medicalAndSafety": "Iligan has modern city hospitals (Adventist Medical Center, Mercy Community Hospital). Stick to main tourist waterfall areas during daylight hours and check current regional guidance before heading further southwest."
  },
  "biliran": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Mar – Aug (Jun for Pintados via Tacloban)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Ulan-Ulan Falls",
      "Tinago Falls (Caibiran)",
      "Tomalistis Falls & Mainit Hot Springs",
      "Recoletos Falls"
    ],
    "landmarkNames": [
      "Ulan-Ulan Falls",
      "Tinago Falls (Caibiran)",
      "Sambawan Island",
      "Tomalistis Falls & Mainit Hot Springs"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Connected to Leyte by a scenic sea bridge just 2.5 hours north of Tacloban Airport, Biliran packs an astonishing concentration of multi-tiered jungle waterfalls, hot springs, and clear offshore islets into a compact loop you can circle in a single day.",
    "gettingAround": "Scooters (~PHP 400–500/day) and local habal-habal drivers who double as waterfall guides are the easiest way around the island's smooth paved loop.",
    "medicalAndSafety": "Biliran Provincial Hospital is located right in Naval. Exceptionally safe, low-crime island—watch for wet moss on waterfall rocks and sudden mountain showers."
  },
  "samar": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Mar – Aug",
    "hasWaterfalls": true,
    "waterfalls": [
      "Tarangban Falls",
      "Bangon Falls"
    ],
    "landmarkNames": [
      "Tarangban Falls",
      "Langun-Gobingob Caves",
      "Ulot River Torpedo Boat Run",
      "Sohoton Natural Bridge National Park"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Samar Island Natural Park shelters one of the largest remaining tracts of lowland rainforest in the Philippines. Just across the iconic San Juanico Bridge from Tacloban, limestone highlands hide massive cave chambers, multi-tiered waterfalls, and turquoise jungle rivers.",
    "gettingAround": "Inter-town vans connect the main highway cheaply; community tourism desks at Paranas and Calbiga arrange accredited guides and habal-habal transfers.",
    "medicalAndSafety": "Always register at municipal tourism offices and use accredited local caving/river guides—never enter caves solo or during heavy rainfall."
  },
  "romblon": {
    "idealStay": "4 – 5 days",
    "bestMonths": "Dec – May",
    "hasWaterfalls": true,
    "waterfalls": [
      "Cantingas River & Cataja / Dagubdob Falls",
      "Cataja Falls"
    ],
    "landmarkNames": [
      "Cresta de Gallo",
      "Bonbon Beach & Fort San Andres",
      "Cantingas River & Cataja / Dagubdob Falls",
      "Romblon Marble Workshops"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Tucked peacefully in the Sibuyan Sea between Luzon and the Visayas, Romblon province is made up of three main islands—Tablas, Romblon Island, and wildly forested Sibuyan. While known locally as the Marble Capital of the Philippines, travellers fall in love with its near-empty beaches and impossibly clear rivers.",
    "gettingAround": "Tricycles, scooters (~PHP 400–500/day), and scheduled inter-island passenger boats connect Tablas, Romblon, and Sibuyan.",
    "medicalAndSafety": "Romblon Provincial Hospital is in Odiongan with district hospitals on Romblon and Sibuyan. Extremely safe, low-crime province; respect sea-weather advisories before crossing between islands."
  },
  "catanduanes": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Mar – Aug (calm cliffs) · Sep – Nov (surf)",
    "hasWaterfalls": true,
    "waterfalls": [
      "Maribina Falls",
      "Loop Pair Maribina Falls"
    ],
    "landmarkNames": [
      "Binurong Point",
      "Maribina Falls",
      "Puraran Beach (Majestic Wave)",
      "Tuwad-Tuwadan Blue Lagoon & Balacay Point"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Sitting off Bicol's eastern shoulder facing the open Pacific Ocean, Catanduanes rewards travellers who go one step past Mayon Volcano. Sweeping green clifftops at Binurong Point plunge straight into cobalt surf, while inland hills hide turquoise cascades like Maribina Falls.",
    "gettingAround": "Rent a scooter in Virac (~PHP 450/day) or charter a friendly local tricycle for the scenic Virac–Bato–Baras coastal loop.",
    "medicalAndSafety": "Eastern Bicol Medical Center is in Virac. Cliff paths at Binurong can get slippery in wind or rain—stay back from sheer ledges and hire the required local barangay guide."
  },
  "caramoan": {
    "idealStay": "3 – 4 days",
    "bestMonths": "Dec – May (Sep for Peñafrancia via Naga)",
    "hasWaterfalls": false,
    "waterfalls": [],
    "landmarkNames": [
      "Matukad Island",
      "Lahos Island",
      "Cotivas & Manlawi Sandbars",
      "Cagbalinad & Tayak Lagoon"
    ],
    "spendTier": "Budget-friendly",
    "overviewLead": "Perched at the eastern tip of Camarines Sur in Bicol, the Caramoan Peninsula hides dozens of towering karst islands, secret tide-dependent beaches, and clear emerald lagoons made famous by international Survivor seasons.",
    "gettingAround": "Tricycles shuttle between Guijalo Port, Town Proper, and Paniman Beach; island-hopping boats launch directly from Paniman shoreline.",
    "medicalAndSafety": "Caramoan Municipal Hospital handles basic care; always follow Coast Guard sea advisories and confirm lifejackets are aboard before departing Paniman."
  }
};

export function getDestinationGuideSummary(id: string): DestinationGuideSummary | undefined {
  return DESTINATION_GUIDE_SUMMARIES[id];
}

export function destinationHasWaterfallsSummary(id: string): boolean {
  return Boolean(DESTINATION_GUIDE_SUMMARIES[id]?.hasWaterfalls);
}

export function getDestinationWaterfallNamesSummary(id: string): string[] {
  return DESTINATION_GUIDE_SUMMARIES[id]?.waterfalls ?? [];
}

export function getDestinationSpendTierSummary(id: string, budgetNote?: string): SpendTier {
  if (budgetNote) {
    const matches = Array.from(budgetNote.matchAll(/£(\d+)/g)).map((m) => Number(m[1]));
    if (matches.length === 1) return matches[0] > 58 ? "Higher-end" : "Moderate";
    if (matches.length >= 2) {
      const mid = (matches[0] + matches[1]) / 2;
      if (mid <= 42) return "Budget-friendly";
      if (mid <= 58) return "Moderate";
      return "Higher-end";
    }
  }
  return DESTINATION_GUIDE_SUMMARIES[id]?.spendTier ?? "Moderate";
}
