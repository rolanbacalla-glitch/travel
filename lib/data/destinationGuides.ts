export interface DestinationLandmark {
  name: string;
  area: string;
  category: string;
  summary: string;
  tip: string;
}

export interface DestinationActivity {
  title: string;
  format: "Great Solo" | "Better with a Crew";
  duration: string;
  description: string;
}

export interface DestinationArea {
  name: string;
  vibe: string;
  bestFor: string;
  description: string;
}

export interface DestinationDayStop {
  day: string;
  title: string;
  plan: string;
}

export interface DestinationLogistics {
  gettingThere: string;
  gettingAround: string;
  bestTime: string;
  connectivity: string;
  cashAndAtms: string;
  medicalAndSafety: string;
  localTip: string;
}

export interface DestinationFieldGuide {
  idealStay: string;
  bestMonths: string;
  entryHub: string;
  pace: string;
  overviewHeadline: string;
  overviewParagraphs: string[];
  landmarks: DestinationLandmark[];
  activities: DestinationActivity[];
  whereToStay: DestinationArea[];
  localFood: { dish: string; note: string }[];
  sampleFlow: DestinationDayStop[];
  logistics: DestinationLogistics;
  soloFitSummary: string;
  budgetNote: string;
}

export const DESTINATION_GUIDES: Record<string, DestinationFieldGuide> = {
  philippines: {
    idealStay: "10 – 21 days",
    bestMonths: "Dec – May",
    entryHub: "Manila (MNL) or Cebu (CEB)",
    pace: "Multi-region · Flexible loops",
    overviewHeadline:
      "Plan by region, not by checklist—7,641 islands reward slower loops.",
    overviewParagraphs: [
      "The Philippines is split into three broad regions—Luzon in the north, the Visayas across the central islands, and Mindanao in the south. Trying to cover all three in one week means losing half your trip to airports and ferry terminals.",
      "For solo travellers, the smoothest approach is picking one anchor hub (like Cebu for the Visayas or El Nido/Coron for Palawan) and linking 2 to 3 nearby stops. English is widely spoken nationwide, locals are genuinely welcoming, and joining a small verified crew helps split private boats, vans, and local guides without surrendering your own pace.",
    ],
    landmarks: [
      {
        name: "Intramuros & Rizal Park",
        area: "Manila, Luzon",
        category: "Historic Core",
        summary:
          "The 16th-century walled city of Manila, anchored by UNESCO-listed San Agustin Church and Fort Santiago.",
        tip: "Pair a late-afternoon walking loop with a food crawl across the Pasig River in Binondo.",
      },
      {
        name: "Bacuit Bay & Kayangan Lake",
        area: "Northern Palawan",
        category: "Limestone Seascapes",
        summary:
          "Towering karst cliffs, emerald lagoons, and crystal-clear lakes connecting El Nido and Coron.",
        tip: "Book a 3-to-4 day Linapacan expedition boat between El Nido and Coron if you have extra time.",
      },
      {
        name: "Chocolate Hills & Panglao Reef",
        area: "Bohol, Visayas",
        category: "Natural Wonder",
        summary:
          "Over 1,200 symmetrical limestone mounds paired with protected tarsier sanctuaries and clear reef drop-offs.",
        tip: "Easily combined with Cebu and Siquijor via fast OceanJet ferries.",
      },
      {
        name: "Cloud 9 & Sugba Lagoon",
        area: "Siargao, Mindanao",
        category: "Surf & Island Life",
        summary:
          "The country's surf capital, known for palm-lined roads, wooden boardwalk waves, and turquoise inland lagoons.",
        tip: "Even non-surfers love Siargao for its café culture, island hopping, and easy solo community.",
      },
      {
        name: "Cordillera Highlands & Vigan",
        area: "Northern Luzon",
        category: "Culture & Mountains",
        summary:
          "Cool pine valleys in Sagada, centuries-old rice terraces, and cobblestone Spanish colonial streets in Vigan.",
        tip: "Pack a warm layer—highland evenings drop to 12–16°C even when Manila is humid.",
      },
    ],
    activities: [
      {
        title: "Build a Visayas Ferry Loop",
        format: "Great Solo",
        duration: "7 – 10 days",
        description:
          "Fly into Cebu and hop by fast ferry between Moalboal, Bohol, and Siquijor without needing domestic flights between stops.",
      },
      {
        title: "Split a Private Bangka in Palawan",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Sharing a private outrigger boat with 4–6 travellers lets you reverse the standard tour route and beat midday crowds.",
      },
      {
        title: "Join a Local Street-Food Walk",
        format: "Better with a Crew",
        duration: "3 hours",
        description:
          "Explore Binondo (Manila), Sugbo Mercado (Cebu), or Roxas Night Market (Davao) to sample multiple regional dishes together.",
      },
      {
        title: "Take an Intro Surf or Freedive Session",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Beginner-friendly schools in Siargao, Panglao, and Moalboal make it effortless to learn a skill and meet fellow travellers.",
      },
    ],
    whereToStay: [
      {
        name: "Cebu Hub (Visayas Loop)",
        vibe: "Best first-timer base",
        bestFor: "Easy ferries & mixed terrain",
        description:
          "Direct international flights into Mactan-Cebu (CEB) with fast ferries to Bohol, Siquijor, and Negros plus direct flights to Siargao and Palawan.",
      },
      {
        name: "Palawan Corridor (El Nido & Coron)",
        vibe: "Dramatic & aquatic",
        bestFor: "Lagoons, kayaking & island expeditions",
        description:
          "Ideal if your priority is dramatic karst scenery, snorkelling, and multi-day island trips between northern Palawan and the Calamian Islands.",
      },
      {
        name: "Northern Luzon Circuit",
        vibe: "Cool, scenic & cultural",
        bestFor: "Mountains, heritage & off-beach travel",
        description:
          "Combine Manila, Vigan, Sagada, or a flight up to Batanes if you want cooler weather, history, and dramatic highland roads.",
      },
    ],
    localFood: [
      {
        dish: "Sinigang & Adobo",
        note: "Everyday comfort staples—tamarind-sour broth and soy-vinegar braised pork or chicken found in every region.",
      },
      {
        dish: "Kinilaw",
        note: "Fresh local catch cured in cane vinegar, calamansi, ginger, and chilli—especially great in Visayas and Mindanao.",
      },
      {
        dish: "Halo-Halo",
        note: "Shaved ice layered with ube, sweet beans, leche flan, and evaporated milk for hot afternoons.",
      },
    ],
    sampleFlow: [
      {
        day: "Days 1 – 2",
        title: "Arrive & Orient in Manila or Cebu",
        plan: "Pick up a local eSIM/SIM, withdraw PHP cash, adjust to the timezone, and explore Intramuros or Old Cebu.",
      },
      {
        day: "Days 3 – 6",
        title: "First Island Anchor (Palawan or Visayas)",
        plan: "Fly or ferry to El Nido, Bohol, or Moalboal for lagoons, reefs, and your first crew boat day.",
      },
      {
        day: "Days 7 – 10",
        title: "Slow Coastal or Highland Contrast",
        plan: "Shift gears to Siargao's café-and-surf rhythm, Siquijor's waterfalls, or Sagada's cool mountain trails.",
      },
    ],
    logistics: {
      gettingThere:
        "Main international gateways are Manila (MNL) and Mactan-Cebu (CEB). Cebu is often calmer and faster for onward Visayas and Siargao flights.",
      gettingAround:
        "Book domestic flights early (Cebu Pacific, Philippine Airlines, AirSWIFT). Between Visayas islands, use OceanJet or SuperCat ferries; in cities, use Grab.",
      bestTime:
        "December to May is the dry season across most of the archipelago. Siargao's surf peaks from August to November.",
      connectivity:
        "Smart and Globe offer strong 4G/5G in cities and major towns; buy an eSIM (Airalo/GlobeOne/Smart) before landing and cache offline maps for islands.",
      cashAndAtms:
        "Cards work in malls, hotels, and BGC/Makati, but smaller islands, ferries, and tricycles are cash-first. Carry PHP 50, 100, and 500 bills.",
      medicalAndSafety:
        "Major cities (Manila, Cebu, Davao) have international-standard hospitals (St. Luke's, Chong Hua). On smaller islands, clinics handle basics—keep comprehensive travel insurance with medical evacuation.",
      localTip:
        "Build a buffer day before your international flight home; tropical weather can shift small-island flights and ferry schedules.",
    },
    soloFitSummary:
      "High English fluency, welcoming local culture, and clear regional transport corridors make the Philippines very approachable solo when you pace your route.",
    budgetNote:
      "Domestic hops and private boat shares vary by region—budget £35–£70/day excluding international flights.",
  },

  siargao: {
    idealStay: "5 – 8 days",
    bestMonths: "Mar – Oct",
    entryHub: "Sayak Airport (IAO)",
    pace: "Laid-back · Surf & cafés",
    overviewHeadline:
      "Palm-lined roads, approachable surf breaks, and the easiest island in the country to meet people solo.",
    overviewParagraphs: [
      "Siargao revolves around General Luna on the southeastern tip—a compact stretch of Tourism Road lined with specialty cafés, surf schools, smoothie bowls, and open-air restaurants. Even if you have never stood on a surfboard, the island's rhythm makes solo days effortless.",
      "Beyond town, the real magic opens up along the coastal highway north: endless coconut groves at Maasin River, emerald tidal pools at Magpupungko, and the quiet beaches of Pacifico and Burgos. Joining a small crew for a day makes boat trips to Sugba Lagoon and the Three Islands far cheaper and more social.",
    ],
    landmarks: [
      {
        name: "Cloud 9 Boardwalk & Surf Break",
        area: "General Luna",
        category: "Iconic Landmark",
        summary:
          "Siargao's famous timber pier overlooking reef-break waves—great for sunrise coffee, beginner lessons on the inside break, and sunset watching.",
        tip: "Walk out before 7am for golden light and uncrowded views.",
      },
      {
        name: "Sugba Lagoon",
        area: "Del Carmen (West Coast)",
        category: "Lagoon & Kayaking",
        summary:
          "A glassy turquoise lagoon surrounded by mangrove-covered hills, reachable by outrigger boat from Del Carmen port.",
        tip: "Leave General Luna by 7am to reach the lagoon before midday tour boats arrive.",
      },
      {
        name: "Magpupungko Rock Pools",
        area: "Pilar (North Coast)",
        category: "Natural Tidal Pools",
        summary:
          "Clear reef-enclosed rock pools that emerge only at low tide—ideal for swimming and cliff jumps.",
        tip: "Always check the daily tide chart before riding north; at high tide the pools disappear under surf.",
      },
      {
        name: "Maasin River & Coconut Viewpoint",
        area: "Maasin",
        category: "Scenic Drive",
        summary:
          "The sweeping Sea of Palms viewpoint and the emerald river below where locals guide bamboo rafts to a hidden lagoon.",
        tip: "Combine Maasin, Tayangban Cave Pool, and Magpupungko into one unhurried northern road loop.",
      },
      {
        name: "Naked, Daku & Guyam Islands",
        area: "Off General Luna",
        category: "Island Hopping",
        summary:
          "The classic three-island boat circuit: a bare white sandbar, a palm-shaded lunch island, and a tiny reef-ringed islet.",
        tip: "Split a private boat with 4–6 travellers so you can pick fresh seafood at General Luna market for lunch on Daku.",
      },
    ],
    activities: [
      {
        title: "Sunrise Surf Lesson at Jacking Horse",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Friendly local instructors guide beginners on soft-top boards right beside Cloud 9—easy to book solo on the spot.",
      },
      {
        title: "Private Three-Island & Corregidor Boat Day",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Splitting a licensed bangka boat with 4–6 verified travellers drops per-person cost and lets you add quiet Corregidor Island.",
      },
      {
        title: "North Island Scooter or Tuk-Tuk Loop",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Ride (or hire a shared bao-bao tuk-tuk if you don't ride a scooter) through Maasin, Magpupungko, and Pacifico Beach.",
      },
      {
        title: "Sunset Yoga & Communal Dinners",
        format: "Great Solo",
        duration: "Evening",
        description:
          "General Luna's boutique hostels, co-working cafés, and beachfront grills host nightly open tables ideal for solo travellers.",
      },
    ],
    whereToStay: [
      {
        name: "General Luna (Tourism Road)",
        vibe: "Social & walkable",
        bestFor: "First-time solo visitors & cafés",
        description:
          "Close to cafés, surf shops, ATMs, and nightly hangouts. You can walk or take short tricycle hops without needing a scooter.",
      },
      {
        name: "Catangnan / Cloud 9",
        vibe: "Surf-focused & breezy",
        bestFor: "Early-morning surfers",
        description:
          "Just 5–10 minutes east of Tourism Road with quieter lanes, boutique stays, and direct access to Cloud 9 and Secret Beach.",
      },
      {
        name: "Pacifico (San Isidro)",
        vibe: "Quiet & untamed",
        bestFor: "Slow stays & uncrowded waves",
        description:
          "About 60–75 minutes north of General Luna—wide palm-fringed beach, uncrowded surf, and peaceful nights.",
      },
    ],
    localFood: [
      {
        dish: "Grilled Kinilaw & Tuna Belly",
        note: "Freshly caught yellowfin tuna seared over charcoal along Tourism Road and General Luna market.",
      },
      {
        dish: "Pan de Surf & Pan de Coco",
        note: "Warm local bakery rolls stuffed with sweet coconut—perfect after a dawn surf session.",
      },
      {
        dish: "Smoothie Bowls & Specialty Coffee",
        note: "General Luna has one of the best café scenes in the Philippines, with strong Wi-Fi and tropical fruit bowls.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Settle into General Luna & Cloud 9",
        plan: "Arrive from Sayak Airport, grab coffee along Tourism Road, and catch sunset from the Cloud 9 boardwalk.",
      },
      {
        day: "Day 2",
        title: "Dawn Surf & Three-Island Boat Loop",
        plan: "Morning surf lesson followed by a shared bangka out to Guyam, Daku, and Naked Island.",
      },
      {
        day: "Day 3",
        title: "North Coast Road Trip",
        plan: "Time low tide for Magpupungko Rock Pools, stop at Coconut Viewpoint and Maasin River, and linger in Pacifico.",
      },
      {
        day: "Day 4",
        title: "Sugba Lagoon & Slow Evening",
        plan: "Early boat out of Del Carmen into Sugba Lagoon, returning for a relaxed dinner with your crew.",
      },
    ],
    logistics: {
      gettingThere:
        "Direct flights from Cebu (CEB) and Manila (MNL) land at Sayak Airport (IAO). Shared airport vans to General Luna take ~45 minutes (around PHP 300).",
      gettingAround:
        "Bao-bao tuk-tuks run continuously along Tourism Road (PHP 30–50 short hops). Rent a scooter (~PHP 350–450/day) only if you have a valid licence and riding experience—always wear a helmet.",
      bestTime:
        "March to October offers the sunniest skies and calmer island-hopping seas. Peak surf swell runs August to November; December–February brings heavier rains.",
      connectivity:
        "Many cafés and co-working spaces in General Luna run Starlink Wi-Fi. Mobile 4G (Smart/Globe) works in town but drops in rural stretches north.",
      cashAndAtms:
        "ATMs exist in General Luna (BPI, Landbank, PNB) but frequently run low on cash over busy weekends—bring backup PHP cash from Cebu or Manila.",
      medicalAndSafety:
        "Siargao Island Medical Center is in Dapa (~30 mins from General Luna), with smaller clinics in General Luna. Biggest real risk is scooter road rash—drive slowly and avoid wet sand on corners.",
      localTip:
        "Carry a 20L dry bag on every boat day and northern road trip; sudden tropical showers pass quickly.",
    },
    soloFitSummary:
      "Arguably the Philippines' easiest solo island: compact town centre, abundant cafés, and effortless group boat splits.",
    budgetNote:
      "Boutique hostels and shared boat/tuk-tuk splits keep daily costs around £30–£60/day.",
  },

  "el-nido": {
    idealStay: "4 – 6 days",
    bestMonths: "Dec – May",
    entryHub: "Lio Airport (ENI) or Puerto Princesa (PPS)",
    pace: "Scenic · Boat days & beach sunsets",
    overviewHeadline:
      "Dramatic limestone towers, hidden emerald lagoons, and wide sunset beaches north of town.",
    overviewParagraphs: [
      "El Nido sits at the northern tip of Palawan beside Bacuit Bay—a maze of sheer black-marble cliffs, turquoise lagoons, and 45 islands. While the classic island-hopping tours (Tours A, B, C, and D) are famous for a reason, standard big-boat departures can feel rushed if you go solo.",
      "Travelling with a small verified group lets you split a private boat and leave early to kayak Big Lagoon and Cadlao Lagoon in relative peace, then balance boat days with easy overland trips to Nacpan Beach and sunset drinks along Corong-Corong.",
    ],
    landmarks: [
      {
        name: "Big Lagoon & Secret Lagoon",
        area: "Miniloc Island (Tour A)",
        category: "Limestone Lagoons",
        summary:
          "Sheer karst walls opening into electric-blue shallow waters best explored silently by kayak.",
        tip: "Rent a kayak right at the lagoon mouth and paddle to the far corners away from anchored boats.",
      },
      {
        name: "Nacpan Beach",
        area: "45 mins north of town",
        category: "Long Sand Beach",
        summary:
          "A sweeping 4-kilometre golden beach backed by coconut palms, far calmer and wider than El Nido Town beach.",
        tip: "Take a shared shuttle van or tricycle up mid-morning and stay through sunset.",
      },
      {
        name: "Matinloc Shrine & Hidden Beach",
        area: "Outer Bacuit Bay (Tour C)",
        category: "Cliffs & Snorkelling",
        summary:
          "Dramatic coastal rock formations, clear coral gardens, and a sheltered cove tucked behind limestone walls.",
        tip: "Wear reef-safe sunscreen and water shoes—sharp limestone edges guard several swim-in coves.",
      },
      {
        name: "Las Cabañas (Maremegmeg) Beach",
        area: "15 mins south of town",
        category: "Sunset Spot",
        summary:
          "Palm-lined west-facing bay with beachfront lounges and a zip-line across to Depeldet Island.",
        tip: "Arrive by 4:45pm for front-row sunset views over Bacuit Bay.",
      },
      {
        name: "Taraw Cliff Canopy Walk",
        area: "El Nido Town Proper",
        category: "Viewpoint",
        summary:
          "A guided, harnessed steel-walkway climb over limestone crags giving panoramic views over the town and bay.",
        tip: "Book the official Canopy Walk (with harness and helmet) rather than unofficial scrambling trails.",
      },
    ],
    activities: [
      {
        title: "Early-Departure Private Tour A or C",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Pool together with 4–6 travellers to hire a licensed private bangka so you control departure time and skip peak congestion.",
      },
      {
        title: "Inland Beach Day at Nacpan & Duli Beach",
        format: "Great Solo",
        duration: "Half or full day",
        description:
          "Swap boat tours for long swims, beachfront lunches, and gentle surf waves at northern Duli Beach.",
      },
      {
        title: "Cadlao Island Kayak Escape",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Paddle across from Corong-Corong or Lio to quieter beaches like Paradise Beach and Pasandigan Cove.",
      },
      {
        title: "Sunset Hangout along Corong-Corong",
        format: "Great Solo",
        duration: "Evening",
        description:
          "Casual beachfront restaurants and sunset bars make Corong-Corong one of the friendliest places to meet travellers after tours.",
      },
    ],
    whereToStay: [
      {
        name: "Corong-Corong",
        vibe: "Relaxed & sunset-facing",
        bestFor: "Solo travellers wanting calm + easy access",
        description:
          "5–10 minutes south of Town Proper by tricycle, with sunset views, boutique guesthouses, and quieter nights than the centre.",
      },
      {
        name: "El Nido Town Proper",
        vibe: "Bustling & walkable",
        bestFor: "Convenience & social hostels",
        description:
          "Everything—tour offices, ATMs, ferries, and dining—is within a 10-minute walk, though streets are livelier at night.",
      },
      {
        name: "Lio Tourism Estate",
        vibe: "Clean, leafy & upscale",
        bestFor: "Quiet beach mornings & fast airport access",
        description:
          "15 minutes north near the airport, with a spotless swimmable beach, boardwalk restaurants, and serene evenings.",
      },
    ],
    localFood: [
      {
        dish: "Bangka Boat-Grilled Seafood",
        note: "Fresh squid, snapper, eggplant salad, and tropical fruit cooked right on the boat during island tours.",
      },
      {
        dish: "Tamilok & Palawan Cashews",
        note: "Local roasted Palawan cashew nuts make an easy boat snack; adventurous eaters try citrus-cured tamilok.",
      },
      {
        dish: "Artisanal Bakery & Beachfront Grills",
        note: "Town Proper and Corong-Corong offer fresh sourdough, Filipino silog breakfasts, and sunset seafood grills.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive & Sunset at Las Cabañas",
        plan: "Check into Corong-Corong or Town Proper, grab a tricycle to Las Cabañas for sunset, and meet your crew for dinner.",
      },
      {
        day: "Day 2",
        title: "Bacuit Bay Tour A (Lagoons)",
        plan: "Kayak Big Lagoon, swim at Shimizu Island and Seven Commandos Beach on a shared private boat.",
      },
      {
        day: "Day 3",
        title: "Nacpan Beach & Lio Rest Day",
        plan: "Take a break from boats with a wide-open beach day at Nacpan, stopping at Lio Beach for late lunch.",
      },
      {
        day: "Day 4",
        title: "Outer Islands (Tour C) or Taraw Walk",
        plan: "Explore Hidden Beach and Helicopter Island, or do the morning Canopy Walk before heading onward to Coron.",
      },
    ],
    logistics: {
      gettingThere:
        "Fastest option is AirSWIFT direct into Lio Airport (ENI) from Manila or Cebu (1.5 hrs). Budget alternative is flying to Puerto Princesa (PPS) and taking a 5–6 hr shared van north.",
      gettingAround:
        "Tricycles run everywhere between Town Proper, Corong-Corong, Las Cabañas, and Lio (PHP 50–300 depending on distance). Always agree on the fare before boarding.",
      bestTime:
        "December to May brings the calmest Bacuit Bay crossings. June to October is greener and quieter, though rough swells can pause outer-bay tours.",
      connectivity:
        "Fibre Wi-Fi and 4G work well in Town Proper, Corong-Corong, and Lio; expect zero signal out among the limestone islands.",
      cashAndAtms:
        "ATMs exist in Town Proper (BPI, RCBC, Euronet) but lines build up and cash can run out—bring PHP cash for eco-fees, kayaks, and tricycles.",
      medicalAndSafety:
        "El Nido has local clinics and a community hospital, but serious emergencies require transfer to Puerto Princesa. Drink strictly purified/bottled water (never tap water) to avoid stomach bugs.",
      localTip:
        "Pay the mandatory Eco-Tourism Development Fee (ETDF) once on Day 1 and keep the receipt—it remains valid for 10 days across all boat tours.",
    },
    soloFitSummary:
      "Visual showstopper that works far better when you split private boats with a small crew and stay in Corong-Corong.",
    budgetNote:
      "Slightly pricier than Visayas islands—plan £45–£85/day including boat tours and eco-fees.",
  },

  coron: {
    idealStay: "4 – 5 days",
    bestMonths: "Dec – May",
    entryHub: "Busuanga Airport (USU)",
    pace: "Adventurous · Lakes, reefs & wrecks",
    overviewHeadline:
      "Mirror-clear karst lakes, WWII shipwrecks, and volcanic hot springs at the edge of northern Palawan.",
    overviewParagraphs: [
      "Most visitors stay in Coron Town on Busuanga Island and take daily boats across the channel to Coron Island—ancestral domain of the Tagbanua people, where towering jagged limestone cliffs shelter some of the clearest freshwater-brackish lakes in Asia.",
      "Compared to El Nido, Coron feels slightly rawer and more adventure-driven: freediving through thermoclines at Barracuda Lake, snorkelling over lush coral gardens and sunken WWII supply ships, and unwinding in natural saltwater hot springs after a full day on the water.",
    ],
    landmarks: [
      {
        name: "Kayangan Lake",
        area: "Coron Island",
        category: "Iconic Lake",
        summary:
          "A short steep stair climb leads past the famous limestone bay viewpoint down into crystal-clear turquoise water.",
        tip: "Go as early as your boat operator allows—the viewpoint platform bottlenecks by 10:30am.",
      },
      {
        name: "Twin Lagoon & Barracuda Lake",
        area: "Coron Island",
        category: "Karst Lagoons",
        summary:
          "Twin Lagoon shifts between warm and cool currents under a narrow rock arch; Barracuda Lake is famed among freedivers for dramatic underwater rock walls.",
        tip: "Bring a mask and snorkel—even from the surface, visibility in Barracuda Lake is remarkable.",
      },
      {
        name: "WWII Shipwreck Sites",
        area: "Coron Bay",
        category: "Diving & Snorkelling",
        summary:
          "A dozen Japanese fleet vessels from 1944 now serve as thriving artificial reefs, with Skeleton Wreck and Lusong Gunboat accessible to snorkellers.",
        tip: "Certified scuba divers can explore deeper wrecks like the Irako and Akitsushima with PADI shops in town.",
      },
      {
        name: "Maquinit Hot Springs",
        area: "20 mins east of Coron Town",
        category: "Natural Saltwater Springs",
        summary:
          "One of the few natural saltwater hot springs in the world, heated to ~38–40°C amidst mangroves by the sea.",
        tip: "Visit around 5:30pm after a boat tour so the cooler evening air makes the warm pools relaxing.",
      },
      {
        name: "Mount Tapyas View Deck",
        area: "Coron Town",
        category: "Sunset Hike",
        summary:
          "721 concrete steps climbing above Coron Town for sweeping sunset views across Coron Island and the bay.",
        tip: "Start climbing around 4:45pm with water—it's hot on the way up and breezy at the top.",
      },
    ],
    activities: [
      {
        title: "Coron Island Super Ultimate Boat Loop",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a private boat to cover Kayangan Lake, Twin Lagoon, Barracuda Lake, and Siete Pecados reef at your own rhythm.",
      },
      {
        title: "Reef & Wreck Snorkel or Scuba Day",
        format: "Great Solo",
        duration: "Full day",
        description:
          "Join a reputable dive shop in Coron Town for Lusong Gunboat, Lusong Coral Garden, and Pass Island.",
      },
      {
        title: "Malcapuya & Ditaytayan Island Escape",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "A longer southern boat crossing rewarding you with powdery white sandbars and far fewer crowds than Coron Island.",
      },
      {
        title: "Sunset Climb + Maquinit Hot Springs",
        format: "Great Solo",
        duration: "Late afternoon",
        description:
          "Easy solo overland afternoon combining the Mount Tapyas climb with a soak at Maquinit.",
      },
    ],
    whereToStay: [
      {
        name: "Coron Town Proper",
        vibe: "Practical & lively",
        bestFor: "Walkable food, dive shops & boat departures",
        description:
          "Compact grid of guesthouses, dive centres, bakeries, and cafés within minutes of the public port.",
      },
      {
        name: "Hillside / Outskirts of Town",
        vibe: "Breezy & quiet",
        bestFor: "Views & restful sleep",
        description:
          "5–10 minutes from the port with boutique lodges overlooking Coron Bay—just a quick PHP 30–50 tricycle ride into town.",
      },
    ],
    localFood: [
      {
        dish: "Danggit Lamayo & Garlic Rice",
        note: "Marinated sun-dried rabbitfish—a classic Palawan breakfast paired with spiced vinegar.",
      },
      {
        dish: "Fresh Seafood Paluto",
        note: "Pick catch-of-the-day fish, prawns, or crabs at Coron Public Market and have a local grill cook it to order.",
      },
      {
        dish: "Coron Cashew Brittle",
        note: "Locally harvested and roasted cashews sold along the town streets.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Mount Tapyas & Maquinit",
        plan: "Fly into Busuanga (USU), settle into town, climb Mount Tapyas for sunset, and soak at Maquinit Hot Springs.",
      },
      {
        day: "Day 2",
        title: "Coron Island Lakes & Lagoons",
        plan: "Early private crew boat to Kayangan Lake, Twin Lagoon, Barracuda Lake, and Skeleton Wreck.",
      },
      {
        day: "Day 3",
        title: "Reefs, Wrecks or Malcapuya",
        plan: "Dive/snorkel the WWII wrecks and Coral Garden, or head south to Malcapuya Island's white beaches.",
      },
      {
        day: "Day 4",
        title: "Slow Morning or Ferry to El Nido",
        plan: "Browse the morning market for cashews and coffee, or board the fast ferry / multi-day expedition boat to El Nido.",
      },
    ],
    logistics: {
      gettingThere:
        "1-hour turboprop flights from Manila (MNL) or Cebu (CEB) into Francisco B. Reyes Airport (USU), followed by a 35–45 min shared van into Coron Town (~PHP 250). Fast ferries also connect El Nido and Coron (~4–5 hrs).",
      gettingAround:
        "Coron Town is walkable; tricycles cover short town rides (PHP 20–50) and charters to Maquinit Hot Springs (~PHP 400 round-trip with waiting time).",
      bestTime:
        "December to May for glassy bays and top underwater visibility. July–September can bring choppy sea crossings.",
      connectivity:
        "Smart and Globe 4G work reliably in Coron Town; zero reception on Coron Island lakes and outer reefs.",
      cashAndAtms:
        "Several ATMs operate in Coron Town, though cash is essential for entrance fees (paid separately to Tagbanua caretakers at each lake), boats, and tricycles.",
      medicalAndSafety:
        "Coron District Hospital handles basic care; divers should confirm DAN or equivalent dive insurance. Respect Tagbanua sacred areas and always wear lifejackets where required on boat transfers.",
      localTip:
        "Coron Town itself doesn't have a swimmable town beach—plan to get out on the water each day.",
    },
    soloFitSummary:
      "Fantastic for active solo travellers, snorkellers, and divers; easy to team up for private boat days.",
    budgetNote:
      "Lake entrance fees add up across stops—budget £45–£80/day with shared boats.",
  },

  cebu: {
    idealStay: "5 – 7 days",
    bestMonths: "Dec – May",
    entryHub: "Mactan-Cebu Airport (CEB)",
    pace: "High-energy · Reefs, falls & city food",
    overviewHeadline:
      "Snorkel through millions of swirling sardines off the beach, canyon through turquoise gorges, and eat the best lechon in the country.",
    overviewParagraphs: [
      "Cebu is the most versatile hub in the Visayas. Most travellers land at Mactan-Cebu Airport, spend a night sampling heritage sites and Cebuano food in the city, and then head three hours southwest to Moalboal—a laid-back coastal strip famous for shore-entry reefs and canyoneering.",
      "What makes Moalboal stand out for solo travellers is accessibility: you don't even need a boat to swim with the famous Sardine Run or spot sea turtles at Panagsama Beach, and guided Kawasan Falls canyoneering runs daily with small groups.",
    ],
    landmarks: [
      {
        name: "Moalboal Sardine Run & Turtle Point",
        area: "Panagsama Beach, Moalboal",
        category: "Marine Life",
        summary:
          "Millions of sardines form shimmering underwater baitballs just 20 metres off the reef drop-off—year-round and accessible right from shore.",
        tip: "Swim out before 8:30am for glassy water and softer sunlight penetrating the school.",
      },
      {
        name: "Kawasan Falls & Badian Canyoneering",
        area: "Badian (35 mins south of Moalboal)",
        category: "Adventure & Waterfalls",
        summary:
          "A 3–4 hour guided river trek down limestone gorges with optional cliff jumps ending at bright milky-blue waterfall pools.",
        tip: "Every jump is optional—tell your accredited local guide which heights you're comfortable with.",
      },
      {
        name: "Osmeña Peak",
        area: "Dalaguete Highlands",
        category: "Mountain Ridge",
        summary:
          "Cebu's highest jagged green ridge (~1,013m), just a 25-minute hike from the trailhead with sweeping views of the coast.",
        tip: "Bring a light windbreaker and go at sunrise before highland mist rolls in.",
      },
      {
        name: "Pescador Island Reef",
        area: "Off Moalboal",
        category: "Diving & Snorkelling",
        summary:
          "A dramatic coral wall and cathedral cavern packed with frogfish, nudibranchs, and reef fish.",
        tip: "Easy half-day boat trip from Panagsama Beach.",
      },
      {
        name: "Fort San Pedro & Basilica del Santo Niño",
        area: "Downtown Cebu City",
        category: "Heritage Quarter",
        summary:
          "Historic Spanish-era stone fort, Magellan's Cross, and the oldest Roman Catholic church in the Philippines.",
        tip: "Explore in the morning, then head to Sugbo Mercado night market in IT Park for dinner.",
      },
    ],
    activities: [
      {
        title: "Shore Snorkel the Sardine Run",
        format: "Great Solo",
        duration: "1 – 2 hours",
        description:
          "Rent a mask, fins, and lifevest (or hire a local freedive spotter) right on Panagsama Beach—no boat required.",
      },
      {
        title: "Badian Canyoneering to Kawasan Falls",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Far more fun cheering each other on through turquoise river slides and pools with a small verified group and licensed guides.",
      },
      {
        title: "White Beach Sunset & Chilled Cafés",
        format: "Great Solo",
        duration: "Late afternoon",
        description:
          "Basdaku (White Beach) sits 15 minutes north of Panagsama—wide sand for swimming when Panagsama's rocky shoreline is busy.",
      },
      {
        title: "Cebu City Food & Night Market Crawl",
        format: "Better with a Crew",
        duration: "Evening",
        description:
          "Sample crispy Cebu lechon, tuslob buwa, and barbecue skewers at Sugbo Mercado or Larsian.",
      },
    ],
    whereToStay: [
      {
        name: "Panagsama Beach, Moalboal",
        vibe: "Social, dive-friendly & walkable",
        bestFor: "Solo travellers & shore snorkelling",
        description:
          "Packed with dive shops, casual restaurants, hostels, and reef access right at the end of the main lane.",
      },
      {
        name: "Basdaku (White Beach), Moalboal",
        vibe: "Quiet & sandy",
        bestFor: "Peaceful beach stays",
        description:
          "A 15-minute tricycle ride from Panagsama with soft sand, calm evenings, and smaller family-run resorts.",
      },
      {
        name: "IT Park / Lahug, Cebu City",
        vibe: "Modern, safe & well-lit",
        bestFor: "Arrival or departure nights",
        description:
          "Walkable business district with 24-hour cafés, Sugbo Mercado night market, and quick Grab access to the airport and ferry piers.",
      },
    ],
    localFood: [
      {
        dish: "Cebu Lechon",
        note: "Herb-stuffed slow-roasted pork famous for crisp skin—try House of Lechon, Rico's, or Carcar Public Market on the drive south.",
      },
      {
        dish: "Puso (Hanging Rice) & BBQ",
        note: "Rice steamed inside woven coconut leaves, paired with smoky street-side pork or chicken skewers.",
      },
      {
        dish: "Dried Mangoes & Otap",
        note: "Cebu's signature sweet snacks—easy to pack for bus and ferry days.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Cebu City Heritage & Night Market",
        plan: "Explore Fort San Pedro and Santo Niño, then grab lechon and street food at Sugbo Mercado.",
      },
      {
        day: "Day 2",
        title: "Transfer to Moalboal & Sardine Run",
        plan: "Take the Ceres air-con bus or shared van to Moalboal (3 hrs) and do an afternoon shore snorkel.",
      },
      {
        day: "Day 3",
        title: "Badian Canyoneering & Kawasan Falls",
        plan: "Spend the morning canyoneering with accredited local guides and relax along Panagsama by evening.",
      },
      {
        day: "Day 4",
        title: "Osmeña Peak Sunrise & White Beach",
        plan: "Early highland ridge hike, afternoon swim at White Beach, and onward ferry planning to Bohol or Siquijor.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly directly into Mactan-Cebu International Airport (CEB). For Moalboal, catch a frequent yellow Ceres Liner bus from Cebu South Bus Terminal (~3–3.5 hrs, ~PHP 210) or split a private van.",
      gettingAround:
        "Use Grab in Cebu City (always meter or app). In Moalboal, tricycles shuttle between town, Panagsama, and White Beach (PHP 100–200), or rent a scooter to explore south.",
      bestTime:
        "December to May is driest; canyoneering and the Sardine Run operate year-round unless heavy storms temporarily close Badian River.",
      connectivity:
        "Strong 5G in Cebu City; reliable 4G and café Wi-Fi throughout Panagsama Beach.",
      cashAndAtms:
        "Plenty of ATMs in Cebu City and along Moalboal main town highway (5 mins from Panagsama). Bring small notes for buses, tricycles, and environmental fees.",
      medicalAndSafety:
        "Cebu City has major hospitals (Chong Hua, CebuDoc); Moalboal has local clinics and Badian District Hospital nearby. Skip unethical wildlife feeding stops (like Oslob whale sharks) in favour of wild reef encounters in Moalboal.",
      localTip:
        "Leave Cebu City before 7am when heading south to avoid heavy coastal highway traffic.",
    },
    soloFitSummary:
      "Unbeatable mix of city convenience, shore-accessible marine life, and big adventure—ideal first stop in the Visayas.",
    budgetNote:
      "Very budget-friendly: Ceres buses, shore snorkelling, and shared canyoneering keep costs around £28–£55/day.",
  },

  siquijor: {
    idealStay: "3 – 5 days",
    bestMonths: "Dec – May",
    entryHub: "Dumaguete (DGT) or Bohol via Ferry",
    pace: "Slow · Waterfalls, reefs & golden sunsets",
    overviewHeadline:
      "Easy coastal ring road, jungle waterfall swings, and the calmest sunset pace in the Visayas.",
    overviewParagraphs: [
      "Long nicknamed the 'Island of Fire' for the glow of fireflies in its coastal trees, Siquijor is small enough to circle in a single scenic ride—roughly 75 kilometres around a smooth coastal road with almost no traffic.",
      "Solo travellers fall for Siquijor because nothing feels rushed: swim in tiered turquoise pools at Cambugahay Falls in the morning, snorkel protected reefs at Tubod Marine Sanctuary after lunch, and gather with other travellers along San Juan's sunset coast by evening.",
    ],
    landmarks: [
      {
        name: "Cambugahay Falls",
        area: "Lazi (South)",
        category: "Tiered Waterfalls",
        summary:
          "Three-tiered milky turquoise pools shaded by jungle palms with rope swings and bamboo rafts.",
        tip: "Arrive right at 7:30–8am opening to swim in near-silence before day-trippers from Dumaguete land.",
      },
      {
        name: "Salagdoong Beach & Molave Forest",
        area: "Maria (East Coast)",
        category: "Coastal Cliffs",
        summary:
          "Clear twin coves framed by limestone rocks, reached via a shady man-made molave tree corridor.",
        tip: "Great midday stop along the island loop; check tide levels before using the cliff platforms.",
      },
      {
        name: "Old Enchanted Balete Tree & Lazi Convent",
        area: "Lazi",
        category: "Heritage & Folklore",
        summary:
          "A 400-year-old banyan tree with a natural spring pool beside one of the oldest coral-stone churches and convents in the Visayas.",
        tip: "Dress respectfully when stepping inside San Isidro Labrador Church.",
      },
      {
        name: "Tubod Marine Sanctuary",
        area: "San Juan",
        category: "Reef Snorkelling",
        summary:
          "A protected house reef right off Coco Grove shoreline teeming with giant clams, parrotfish, and turtles.",
        tip: "Pay the small sanctuary fee on the beach and snorkel close to high tide for easy entry over the coral.",
      },
      {
        name: "Paliton Beach",
        area: "San Juan (West Coast)",
        category: "Sunset Beach",
        summary:
          "Postcard curved cove lined with leaning palms facing straight into the sunset.",
        tip: "Walk 5 minutes past the main entrance to the quieter north end of the sand.",
      },
    ],
    activities: [
      {
        title: "Coastal Ring-Road Exploration",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Ride solo by scooter or split a local tricycle/multicab driver with 2–4 travellers to hit Cambugahay, Lazi Convent, and Salagdoong.",
      },
      {
        title: "Reef Snorkel & Sunset Swim in San Juan",
        format: "Great Solo",
        duration: "Afternoon",
        description:
          "Snorkel Tubod Marine Sanctuary, grab iced coffee along the San Juan strip, and watch sunset at Paliton Beach.",
      },
      {
        title: "Apo Island Day Boat (via Dumaguete/San Juan)",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Join a licensed boat trip out to nearby Apo Island marine reserve to swim with resident green sea turtles.",
      },
      {
        title: "Mt. Bandilaan & Cantabon Cave Trek",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Head inland to Siquijor's forested peak and wade through a guided limestone river cave with headlamps.",
      },
    ],
    whereToStay: [
      {
        name: "San Juan (West Coast)",
        vibe: "Social, breezy & sunset-facing",
        bestFor: "Almost all solo travellers",
        description:
          "Home to the island's best cafés, restaurants, beach bars, dive shops, and easy access to Paliton and Tubod.",
      },
      {
        name: "Siquijor Town (Near Port)",
        vibe: "Local & quiet",
        bestFor: "Early morning ferry departures",
        description:
          "Handy for a final night before an early boat, with local bakeries and the main market.",
      },
    ],
    localFood: [
      {
        dish: "Siquijor Pan Bisaya & Torta",
        note: "Traditional wood-fired local bread and rich sponge cakes sold at family bakeries around Lazi and Siquijor Town.",
      },
      {
        dish: "San Juan Cliffside & Beach Grills",
        note: "Fresh seafood curries, wood-fired pizzas, and sunset tapas overlooking the Bohol Sea.",
      },
      {
        dish: "Saang (Spider Conch) & Kinilaw",
        note: "Local coastal specialities served fresh with spiced vinegar near the ports.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Ferry Arrival & Paliton Sunset",
        plan: "Arrive from Bohol or Dumaguete, settle into San Juan, and catch sunset at Paliton Beach.",
      },
      {
        day: "Day 2",
        title: "Waterfalls & Heritage Loop",
        plan: "Early swim at Cambugahay Falls, explore Lazi Church & Convent, stop at the Balete Tree, and loop via Salagdoong.",
      },
      {
        day: "Day 3",
        title: "Tubod Reef & Mountain Views",
        plan: "Morning snorkel at Tubod Marine Sanctuary, then ride up to Mt. Bandilaan viewpoint or book an Apo Island boat.",
      },
    ],
    logistics: {
      gettingThere:
        "No commercial airport—reach Siquijor by fast ferry from Dumaguete (~45–60 mins, fly into DGT from Manila/Cebu) or OceanJet from Tagbilaran, Bohol (~1.5–2 hrs).",
      gettingAround:
        "The flat coastal road is beginner-friendly for confident riders (scooter ~PHP 350/day). If you don't ride, hire a friendly local tricycle for a full-day island loop (~PHP 1,200–1,500 split between passengers).",
      bestTime:
        "December to May offers clear water and dry roads. Note that Cambugahay Falls turns slightly brown for a day after heavy rain.",
      connectivity:
        "Smart and Globe 4G work well along San Juan and coastal towns; cafés in San Juan have steady Wi-Fi for light remote work.",
      cashAndAtms:
        "Limited ATMs (mostly in Siquijor Town and Larena) that occasionally run dry—withdraw enough PHP cash in Dumaguete, Bohol, or Cebu before crossing.",
      medicalAndSafety:
        "Siquijor Provincial Hospital is in Siquijor Town for basics; serious medical care requires ferry transfer to Dumaguete. Very low crime rate—watch for stray dogs and unlit stretches if riding after dark.",
      localTip:
        "Book your outward OceanJet ferry ticket a day or two early in high season (Feb–April), as morning seats sell out.",
    },
    soloFitSummary:
      "Gentle, safe, and effortlessly scenic—a favourite breather between busier islands.",
    budgetNote:
      "One of the best-value islands in the Philippines at roughly £25–£45/day.",
  },

  boracay: {
    idealStay: "3 – 5 days",
    bestMonths: "Nov – May",
    entryHub: "Caticlan Airport (MPH)",
    pace: "Easy · Walkable beach & sunsets",
    overviewHeadline:
      "Four kilometres of powder-fine white sand, effortless walkability, and calm evening swims.",
    overviewParagraphs: [
      "After its landmark environmental rehabilitation, Boracay's White Beach is remarkably clean, well-organised, and completely car-free along the beachfront path. For solo travellers—especially first-time visitors to Southeast Asia—it is one of the easiest places to unwind without logistical stress.",
      "The island naturally splits into distinct moods: quiet luxury and wide sand at Station 1, lively dining and cafés at Station 2, relaxed dive-and-hostel calm at Station 3, kitesurfing winds across the narrow neck at Bulabog Beach, and untouched coves up north at Puka Shell Beach.",
    ],
    landmarks: [
      {
        name: "White Beach (Stations 1, 2 & 3)",
        area: "West Coast",
        category: "Iconic Beach",
        summary:
          "Four kilometres of flour-soft coral sand facing calm, crystal-clear turquoise water and vivid paraw-sailboat sunsets.",
        tip: "Walk the full length at sunrise—Station 1 is widest and quietest before 9am.",
      },
      {
        name: "Puka Shell Beach",
        area: "Northern Tip",
        category: "Wilder Coastline",
        summary:
          "A resort-free, steeper bay backed by green hills where crushed puka shells mix into golden sand.",
        tip: "Take an electric trike up in the morning; waves are stronger here than on White Beach.",
      },
      {
        name: "Bulabog Beach",
        area: "East Coast",
        category: "Kitesurfing & Sunrise",
        summary:
          "Just a 10-minute walk across the island from Station 2, catching steady Amihan trade winds from November to April.",
        tip: "Watch kitesurfers over morning coffee even if you aren't taking lessons.",
      },
      {
        name: "Diniwid Beach",
        area: "Just north of Station 1",
        category: "Hidden Cove",
        summary:
          "A tiny, sheltered cove reached via a scenic cliffside walkway around the headland from Station 1.",
        tip: "Grab a late-afternoon drink along the cliff overlooking both bays.",
      },
      {
        name: "Willy's Rock & Spider Cove",
        area: "Station 1 / North",
        category: "Coastal Landmarks",
        summary:
          "Volcanic rock formation jutting right out of Station 1's shallows, an iconic foreground for sunset photos.",
        tip: "Explore at low tide when you can stroll right out on damp sand.",
      },
    ],
    activities: [
      {
        title: "Golden-Hour Paraw Sailing",
        format: "Better with a Crew",
        duration: "45 – 60 mins",
        description:
          "Split a traditional double-outrigger wooden sailboat with 3–5 travellers to glide silently past White Beach at sunset.",
      },
      {
        title: "Sunrise Walk & Beach Café Hopping",
        format: "Great Solo",
        duration: "Morning",
        description:
          "Stroll from Station 3 to Diniwid Beach along the beachfront footpath, stopping for iced coffee and mango shakes.",
      },
      {
        title: "Intro Kitesurfing or Paddleboarding",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Calm morning waters on White Beach are ideal for SUP; windy season turns Bulabog into a premier kitesurfing school hub.",
      },
      {
        title: "Crystal Cove & Reef Island Hop",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Short coastal boat circuit hitting Crocodile Island reef and quieter northern coves.",
      },
    ],
    whereToStay: [
      {
        name: "Station 3",
        vibe: "Relaxed & budget-friendly",
        bestFor: "Solo travellers who want quiet sand",
        description:
          "Shaded by palms with friendly boutique hostels, dive shops, and easy 10-minute walks up to Station 2 dining.",
      },
      {
        name: "Station 1",
        vibe: "Spacious & serene",
        bestFor: "Wider sand & quieter evenings",
        description:
          "The finest, widest stretch of White Beach with boutique hotels and calm water.",
      },
      {
        name: "Station 2 / D'Mall",
        vibe: "Central & lively",
        bestFor: "Dining variety & nightlife",
        description:
          "Right in the middle of restaurants, bakeries, ATMs, and live acoustic bars.",
      },
    ],
    localFood: [
      {
        dish: "Calamansi Muffins & Mango Shakes",
        note: "Boracay classics—grab fresh calamansi muffins at Real Coffee and chilled ripe mango shakes along the path.",
      },
      {
        dish: "Chori Burger",
        note: "Sweet-smoky grilled Filipino chorizo patty on a toasted bun from beachfront carts at sunset.",
      },
      {
        dish: "Seafood & Global Dining at Station 2",
        note: "From Filipino turo-turo eateries to fresh grilled seafood and international cafés along D'Mall.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "White Beach Walk & Paraw Sunset",
        plan: "Cross from Caticlan Jetty Port, drop bags at Station 1 or 3, and catch sunset on a shared paraw sailboat.",
      },
      {
        day: "Day 2",
        title: "Diniwid Cove & Puka Shell Beach",
        plan: "Morning cliff walk to Diniwid Beach, e-trike north to Puka Beach, and dinner near D'Mall.",
      },
      {
        day: "Day 3",
        title: "Bulabog Sunrise & Water Sports",
        plan: "Watch kitesurfers at Bulabog Beach, try SUP or snorkelling, and unwind with a beachfront massage.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly from Manila or Cebu into Godofredo P. Ramos Airport in Caticlan (MPH)—just 10 mins from Caticlan Jetty Port, then a 15-min ferry to Boracay. Avoid Kalibo (KLO) unless fares are much cheaper (adds a 2-hr van ride).",
      gettingAround:
        "White Beach is entirely walkable. Along the main road, hop-on electric tricycles (e-trikes) cost PHP 20–30 shared or PHP 150–250 chartered.",
      bestTime:
        "November to May (Amihan season) brings calm, crystal-clear water on White Beach. Note that green algae blooms occasionally appear along shallow edges in late March–May—harmless and cleared daily.",
      connectivity:
        "Strong 5G/4G across the island and reliable hotel/café Wi-Fi.",
      cashAndAtms:
        "ATMs and card payments are widely available around D'Mall and Stations 1–3, though small cash is handy for e-trikes and environmental fees at the jetty port.",
      medicalAndSafety:
        "Well-patrolled beachfront with tourist police, modern clinics in Station 2/Main Road, and easy mainland access. Remember Boracay's strict beach rules: no smoking, littering, or drinking alcohol directly on the sand.",
      localTip:
        "Have your confirmed hotel booking screenshot ready at Caticlan Jetty Port—officials verify accommodation before issuing ferry passes.",
    },
    soloFitSummary:
      "Zero-friction beach getaway: ultra-walkable, well-lit, and easy to enjoy solo without renting a vehicle.",
    budgetNote:
      "Wide range from £35/day in Station 3 hostels to upscale Station 1 stays.",
  },

  batanes: {
    idealStay: "4 – 5 days",
    bestMonths: "Mar – Jun",
    entryHub: "Basco Airport (BSO)",
    pace: "Peaceful · Rolling hills & stone heritage",
    overviewHeadline:
      "Windswept green headlands, centuries-old coral-stone houses, and the kindest, safest pace in the Philippines.",
    overviewParagraphs: [
      "Closer to Taiwan than to Manila, the Batanes archipelago looks unlike anywhere else in the Philippines. Instead of palm-fringed resorts, you find dramatic volcanic cliffs plunging into the Pacific Ocean, grazing cattle on emerald hills, whitewashed lighthouses, and typhoon-proof Ivatan stone houses.",
      "Batanes is famous nationwide for its honesty and calm—crime is virtually unheard of, people greet strangers on the road, and the local Honesty Coffee Shop runs entirely on trust. Because the province protects its fragile environment and limits mass tourism, exploring with an accredited Ivatan guide or small shared van is both respectful and effortless.",
    ],
    landmarks: [
      {
        name: "Marlboro Hills (Rakuh a Payaman)",
        area: "Mahatao, South Batan",
        category: "Pastoral Highlands",
        summary:
          "Sweeping communal emerald pastures where cows and horses roam freely overlooking Mount Iraya, Tayid Lighthouse, and the Pacific Ocean.",
        tip: "Walk slowly along the ridge paths and give grazing cattle plenty of space.",
      },
      {
        name: "Basco (Naidi) Lighthouse & Vayang Rolling Hills",
        area: "North Batan",
        category: "Iconic Viewpoints",
        summary:
          "Whitewashed lighthouse perched on Naidi Hills facing the West Philippine Sea, minutes from the undulating green slopes of Vayang.",
        tip: "Catch sunset at Basco Lighthouse and golden-hour breezes at Vayang.",
      },
      {
        name: "Valugan Boulder Beach",
        area: "East Coast, North Batan",
        category: "Volcanic Coastline",
        summary:
          "A dramatic shoreline paved entirely with smooth andesite boulders ejected centuries ago by Mount Iraya.",
        tip: "Visit at sunrise; the surf is too strong for swimming, so enjoy the rhythmic sound of rolling stones.",
      },
      {
        name: "Chavayan & Savidug Stone Houses",
        area: "Sabtang Island",
        category: "Living Heritage",
        summary:
          "Intact villages of traditional Ivatan limestone-and-cogon thatch homes built to withstand Pacific typhoons.",
        tip: "Cross early by faluwa boat (30 mins from Ivana Port) and stop at Morong Beach's natural rock arch.",
      },
      {
        name: "Honesty Coffee Shop & San Carlos Church",
        area: "Ivana & Mahatao",
        category: "Cultural Landmarks",
        summary:
          "The unstaffed trust-based café near Ivana Port and the 18th-century stone San Carlos Borromeo Church in Mahatao.",
        tip: "Bring exact small PHP coins and bills for the Honesty Coffee Shop drop-box.",
      },
    ],
    activities: [
      {
        title: "North & South Batan Scenic Circuit",
        format: "Better with a Crew",
        duration: "2 half/full days",
        description:
          "Split an accredited local guide and van/tricycle to cover North Batan (Vayang, Valugan, Basco Lighthouse) and South Batan (Marlboro Hills, Chawa View Deck, Alapad Pass).",
      },
      {
        title: "Sabtang Island Faluwa Boat Day",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Ride a traditional wooden faluwa across the channel to explore stone-house villages, Chamantad-Tinyan viewpoints, and Morong Beach.",
      },
      {
        title: "Bicycle Ride Around Basco & Mahatao",
        format: "Great Solo",
        duration: "2 – 3 hours",
        description:
          "Quiet, spotless coastal roads make cycling between Basco, Tukon Chapel, and Basco Lighthouse pure joy.",
      },
      {
        title: "Try Traditional Ivatan Weaving & Cuisine",
        format: "Great Solo",
        duration: "Afternoon",
        description:
          "Meet local artisans weaving vakul headpieces in Chavayan and enjoy home-cooked Ivatan lunches.",
      },
    ],
    whereToStay: [
      {
        name: "Basco Town Proper",
        vibe: "Friendly & convenient",
        bestFor: "Most solo travellers",
        description:
          "Walkable small town with homestays, boutique inns, local eateries, and easy access to the airport and morning tours.",
      },
      {
        name: "Tukon / Fundacion Hilltop",
        vibe: "Elevated & panoramic",
        bestFor: "Quiet ocean & Mount Iraya views",
        description:
          "10 minutes outside Basco overlooking both coasts and the iconic stone Mount Carmel Chapel.",
      },
    ],
    localFood: [
      {
        dish: "Uvud Balls & Luñis",
        note: "Ivatan classics—finely minced banana heart meatballs in clear broth, and golden salt-preserved pork.",
      },
      {
        dish: "Dibang (Flying Fish) & Turmeric Rice",
        note: "Seasonal grilled or dried flying fish served alongside fragrant yellow turmeric rice wrapped in breadfruit leaves.",
      },
      {
        dish: "Coconut Crab (Tatus) — Eat Sustainably",
        note: "Protected in many seasons; stick to abundant local reef fish, pork luñis, and fresh local veggies.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "North Batan & Basco Lighthouse Sunset",
        plan: "Land in Basco, visit Tukon Chapel, Valugan Boulder Beach, Vayang Rolling Hills, and sunset at Basco Lighthouse.",
      },
      {
        day: "Day 2",
        title: "South Batan & Marlboro Hills",
        plan: "Stop at Chawa View Deck, Mahatao Church, Honesty Coffee Shop, Alapad Pass, and linger at Marlboro Hills.",
      },
      {
        day: "Day 3",
        title: "Sabtang Island Heritage Crossing",
        plan: "Early faluwa crossing to Sabtang for Chavayan stone houses, Chamantad Viewpoint, and lunch at Morong Beach.",
      },
      {
        day: "Day 4",
        title: "Slow Basco Morning & Flight Out",
        plan: "Rent a bicycle for a final coastal spin, pick up local garlic and souvenirs, and head to Basco Airport.",
      },
    ],
    logistics: {
      gettingThere:
        "Direct flights operate from Clark (CRK) and Manila (MNL) into Basco Airport (BSO) on Philippine Airlines. Weather cancellations can happen—avoid booking a tight international connection the same evening.",
      gettingAround:
        "Accredited local tricycles and vans handle tours (regulated provincial rates). Bicycles are easy to rent in Basco for independent afternoon rides.",
      bestTime:
        "March to June offers the calmest seas for Sabtang crossings and clearest skies. November–February is cooler and misty; July–October is typhoon season.",
      connectivity:
        "Mobile signal (Smart/Globe) works in Basco and main towns, though speeds are modest and drop along remote cliffs.",
      cashAndAtms:
        "Bring enough PHP cash from Manila/Clark—Basco has very limited ATMs (Landbank/PNB) that can go offline, and almost all homestays and guides are cash-only.",
      medicalAndSafety:
        "One of the safest places in all of Asia for solo travellers. Batanes General Hospital is in Basco for basics; remote evacuations depend on weather, so travel insurance is essential.",
      localTip:
        "Pack a windproof light jacket, sturdy walking shoes for hilly viewpoints, and a couple of buffer days if visiting outside peak summer.",
    },
    soloFitSummary:
      "Unmatched safety, warm hospitality, and breathtaking quiet—ideal for solo travellers craving scenery and peace over nightlife.",
    budgetNote:
      "Flights are pricier than other domestic routes, but homestays and shared tours keep on-island costs around £40–£70/day.",
  },

  camiguin: {
    idealStay: "3 – 4 days",
    bestMonths: "Mar – Sep",
    entryHub: "Camiguin Airport (CGM) or Balingoan Ferry",
    pace: "Unhurried · Volcanoes, springs & sandbars",
    overviewHeadline:
      "Seven volcanoes, shifting white sandbars, and hot-and-cold natural springs packed onto one lush ring road.",
    overviewParagraphs: [
      "Known as the 'Island Born of Fire', Camiguin is a tiny volcanic gem off northern Mindanao with more volcanoes per square kilometre than anywhere else on Earth—including dramatic Mt. Hibok-Hibok towering straight behind coastal palms.",
      "Its 64-kilometre paved circumference road makes exploring a breeze: step onto the bare white arc of White Island at sunrise, snorkel over giant clams and the eerie Sunken Cemetery by midday, and alternate between icy Sto. Niño Cold Springs and steaming Ardent Hot Springs before dinner.",
    ],
    landmarks: [
      {
        name: "White Island Sandbar",
        area: "Off Yumbing, Mambajao",
        category: "Sandbar",
        summary:
          "A crescent of pure white sand floating in turquoise water with an uninterrupted backdrop of Mt. Hibok-Hibok and Mt. Vulcan.",
        tip: "Catch the first boat around 6am—there is zero natural shade, so morning light is cooler and magical.",
      },
      {
        name: "Sunken Cemetery",
        area: "Catarman (West Coast)",
        category: "Historic Reef Site",
        summary:
          "Marked by a giant white cross rising from the sea where a 1871 volcanic eruption submerged an old coastal graveyard, now a vibrant coral reef.",
        tip: "Bring snorkel gear—coral-encrusted tombstones lie just beneath clear water.",
      },
      {
        name: "Mantigue Island Nature Park",
        area: "Off Mahinog (East Coast)",
        category: "Marine Sanctuary",
        summary:
          "A small forested coral island ringed by bright white sand and a protected reef full of sea turtles.",
        tip: "Easy 20-minute boat ride from Mahinog port; go mid-morning for best light on the reef.",
      },
      {
        name: "Katibawasan Falls & Natural Springs",
        area: "Mambajao & Catarman",
        category: "Waterfalls & Springs",
        summary:
          "A slender 70-metre cascade plunging into a cool mossy pool, complemented by Sto. Niño Cold Spring, Soda Water Pool, and Ardent Hibok-Hibok Hot Spring.",
        tip: "Save Ardent Hot Springs for dusk when the mountain air cools down.",
      },
      {
        name: "Old Guiob Church Ruins",
        area: "Catarman",
        category: "Volcanic Heritage",
        summary:
          "16th-century coral-stone church walls standing roofless amidst greenery since the 1871 Mt. Vulcan eruption.",
        tip: "Minutes from the Sunken Cemetery—combine both in one west-coast afternoon.",
      },
    ],
    activities: [
      {
        title: "Sunrise Boat to White Island",
        format: "Better with a Crew",
        duration: "2 hours",
        description:
          "Split the fixed boat charter from Yumbing (up to 6 people per boat) to cut solo cost and enjoy sunrise views of Hibok-Hibok.",
      },
      {
        title: "Circumference Road Spring & Waterfall Loop",
        format: "Great Solo",
        duration: "Full day",
        description:
          "Circle the entire island at an easy pace stopping at Katibawasan Falls, Guiob Ruins, Sunken Cemetery, and Sto. Niño Cold Spring.",
      },
      {
        title: "Giant Clam Sanctuary & Mantigue Snorkel",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Walk out with local conservation guides in Guinsiliban to snorkel above rare giant clams before boating to Mantigue Island.",
      },
      {
        title: "Guided Mt. Hibok-Hibok Summit Hike",
        format: "Better with a Crew",
        duration: "6 – 7 hours",
        description:
          "For fit hikers, an accredited local guide leads up mossy volcanic slopes to crater-lake views across the Bohol Sea.",
      },
    ],
    whereToStay: [
      {
        name: "Yumbing / Agoho (Mambajao)",
        vibe: "Relaxed & coastal",
        bestFor: "Solo travellers & White Island access",
        description:
          "Close to the White Island jump-off, boutique beach inns, dive centres, and sunset eateries.",
      },
      {
        name: "Mambajao Town Proper",
        vibe: "Local & convenient",
        bestFor: "ATMs, cafés & quick airport hops",
        description:
          "Walkable provincial capital with markets, bakeries, and direct access to Katibawasan Falls and Hibok-Hibok.",
      },
    ],
    localFood: [
      {
        dish: "Camiguin Lanzones",
        note: "Celebrated as the sweetest lanzones fruit in the Philippines—harvest peaks around October.",
      },
      {
        dish: "Pastel de Camiguin",
        note: "Soft sweet buns filled with rich yema custard, baked fresh at VjANDEP in Mambajao.",
      },
      {
        dish: "Kiping",
        note: "Crisp cassava wafers drizzled with warm latik (caramelised coconut syrup), sold near the ruins and springs.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Sunken Cemetery & Sunset",
        plan: "Settle into Yumbing, visit Old Guiob Church Ruins, snorkel Sunken Cemetery, and catch sunset by the giant cross.",
      },
      {
        day: "Day 2",
        title: "White Island Dawn & Island Springs",
        plan: "6am boat to White Island, cool off at Katibawasan Falls and Sto. Niño Cold Spring, and soak at Ardent Hot Spring at dusk.",
      },
      {
        day: "Day 3",
        title: "Mantigue Island & Giant Clams",
        plan: "Head east to snorkel Mantigue Island and the Giant Clam Sanctuary before a slow seafood dinner.",
      },
    ],
    logistics: {
      gettingThere:
        "Direct flights from Cebu (CEB) land right at Camiguin Airport (CGM) in 45 mins. Alternatively, fly to Cagayan de Oro (CGY), take a 2-hr bus/van to Balingoan Port, and a 1-hr RORO ferry to Benoni.",
      gettingAround:
        "Rent a scooter (~PHP 400/day) or hire a local motorela (tricycle) / multicab for a full-day ring-road tour (~PHP 1,500–2,000 split among passengers).",
      bestTime:
        "March to September brings sunny days and calm crossings to White Island and Mantigue.",
      connectivity:
        "Smart and Globe 4G cover Mambajao and Yumbing well; Wi-Fi is steady enough for email and maps, lighter for heavy video calls.",
      cashAndAtms:
        "ATMs are concentrated in Mambajao Town Proper. Carry PHP cash for boat rentals, environmental fees, and motorelas.",
      medicalAndSafety:
        "Very calm, welcoming island with Camiguin General Hospital in Mambajao. Keep sun protection high on White Island (zero shade) and wear reef shoes at the Sunken Cemetery.",
      localTip:
        "Register on the CleanCamiguin QR tourism portal if requested at arrival ports, and bring cash for the small per-site environmental fees.",
    },
    soloFitSummary:
      "Intimate, deeply scenic, and easy to navigate—great for nature lovers who prefer volcanic springs over party scenes.",
    budgetNote:
      "Very affordable—shared boats and guesthouses average £28–£50/day.",
  },

  bohol: {
    idealStay: "3 – 5 days",
    bestMonths: "Dec – May",
    entryHub: "Panglao Airport (TAG) or Tagbilaran Ferry",
    pace: "Balanced · Hills, rivers & coral reefs",
    overviewHeadline:
      "Over 1,200 geological domes, tiny nocturnal tarsiers, emerald jungle rivers, and world-class reef walls.",
    overviewParagraphs: [
      "Bohol pairs an easy beach base on Panglao Island with one of the richest countryside day loops in the Visayas. Within a couple of hours from the coast, the road climbs past bamboo groves and the slow green Loboc River into Carmen's surreal field of symmetrical Chocolate Hills.",
      "Because fast ferries link Tagbilaran directly to Cebu and Siquijor, Bohol slots seamlessly into a solo Visayas itinerary. Split a private countryside car with a small crew to skip rushed bus stops, then spend your remaining days diving Balicasag Island or exploring quiet Anda on the east coast.",
    ],
    landmarks: [
      {
        name: "Chocolate Hills Complex",
        area: "Carmen (Central Bohol)",
        category: "Natural Wonder",
        summary:
          "More than 1,260 conical limestone hills that turn rich cocoa-brown in the dry season and lush emerald after rains.",
        tip: "Climb the viewpoint deck early morning or late afternoon for softer light and cooler steps.",
      },
      {
        name: "Philippine Tarsier Sanctuary",
        area: "Corella",
        category: "Ethical Wildlife Conservation",
        summary:
          "Protected forest habitat run by the Philippine Tarsier Foundation where you quietly observe one of the world's smallest primates.",
        tip: "Choose the official Corella sanctuary (not roadside photo stalls)—keep voices low and flash strictly off.",
      },
      {
        name: "Loboc River & Stand-Up Paddle Trail",
        area: "Loboc",
        category: "Emerald River",
        summary:
          "A tranquil palm-lined river winding through inland hills—skip noisy buffet boats and paddle quietly by SUP or kayak instead.",
        tip: "Book a twilight firefly paddle along the quieter stretches of the Loboc or Abatan River.",
      },
      {
        name: "Balicasag Island Marine Sanctuary",
        area: "35 mins by boat off Panglao",
        category: "Diving & Turtles",
        summary:
          "A protected reef drop-off famous for abundant green sea turtles, schooling jacks, and crisp coral walls.",
        tip: "Permits are capped daily—book through a licensed Panglao dive/boat shop a day in advance.",
      },
      {
        name: "Anda Beaches & Cabagnow Cave Pool",
        area: "East Bohol (2 hrs from Panglao)",
        category: "Off-the-Path Coast",
        summary:
          "Powdery white beaches, quiet reefs, and deep natural limestone sinkhole pools far from Alona's buzz.",
        tip: "Worth staying 1–2 nights if you prefer tranquil coastal villages over resort strips.",
      },
    ],
    activities: [
      {
        title: "Self-Paced Countryside Loop (Carmen & Corella)",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Share a local driver-car with 3–5 travellers so you visit Corella Tarsier Sanctuary, Chocolate Hills, and Bilar Man-Made Forest at your own pace.",
      },
      {
        title: "Balicasag Island Turtle Snorkel or Dive",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Morning boat out from Panglao for turtle spotting and steep reef walls.",
      },
      {
        title: "Loboc River Sunrise or Firefly Paddle",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Peaceful stand-up paddleboarding with local river guides far from the tour buses.",
      },
      {
        title: "Napaling Reef Freediving & Sardine Wall",
        format: "Great Solo",
        duration: "2 – 3 hours",
        description:
          "Easy shore-entry reef on northern Panglao with clear drop-offs and resident schools of sardines.",
      },
    ],
    whereToStay: [
      {
        name: "Panglao (Dumaluan or Alona Fringe)",
        vibe: "Convenient & breezy",
        bestFor: "Easy boat trips & cafés",
        description:
          "Stay slightly back from the busy centre of Alona Beach—or along wider, calmer Dumaluan Beach—for great dining without late-night noise.",
      },
      {
        name: "Loboc Riverside",
        vibe: "Jungle-calm & atmospheric",
        bestFor: "Nature lovers & slow mornings",
        description:
          "Eco-lodges tucked right along the emerald river, halfway between Panglao and the Chocolate Hills.",
      },
      {
        name: "Anda Peninsula",
        vibe: "Quiet & unspoilt",
        bestFor: "Escaping crowds",
        description:
          "Two hours east with serene white beaches, limestone cave pools, and friendly local guesthouses.",
      },
    ],
    localFood: [
      {
        dish: "Bohol Bee Farm Ice Cream & Organic Plates",
        note: "Malunggay, ginger, and spicy ginger-mango ice cream served in cassava cones overlooking the cliff on Panglao.",
      },
      {
        dish: "Kalamay Hati",
        note: "Sweet sticky rice, coconut milk, and brown sugar sealed inside polished coconut shells—Bohol's classic delicacy.",
      },
      {
        dish: "Fresh Panglao Grills & Cafés",
        note: "Plenty of Filipino seafood spots alongside specialty coffee shops and vegan cafés around Alona and Dauis.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive in Panglao & Napaling Reef",
        plan: "Land at Panglao Airport (TAG) or ferry into Tagbilaran, check in, and snorkel Napaling Reef before sunset.",
      },
      {
        day: "Day 2",
        title: "Countryside Loop: Hills, Tarsiers & River",
        plan: "Early start to Corella Tarsier Sanctuary, Chocolate Hills, and an afternoon SUP paddle on Loboc River.",
      },
      {
        day: "Day 3",
        title: "Balicasag Island & Slow Coast",
        plan: "Morning boat out to Balicasag reef for turtles, followed by an easy afternoon at Dumaluan Beach.",
      },
    ],
    logistics: {
      gettingThere:
        "Direct flights from Manila and Davao into Bohol-Panglao International Airport (TAG), or 2-hour OceanJet fast ferries from Cebu Pier 1 to Tagbilaran Port.",
      gettingAround:
        "Tricycles and tuk-tuks cover Panglao and Tagbilaran (agree on fares first, or expect PHP 150–300 between beaches). Rent a scooter or split a private van (~PHP 2,500–3,000/day) for the inland countryside loop.",
      bestTime:
        "December to May is driest (and when the hills turn their iconic chocolate brown around March–May).",
      connectivity:
        "Reliable 4G/5G across Panglao and Tagbilaran; signal dips briefly in forested interior valleys.",
      cashAndAtms:
        "ATMs and card readers are plentiful in Tagbilaran and Alona; carry PHP cash for sanctuary entrances, tricycles, and Anda.",
      medicalAndSafety:
        "Good clinics on Panglao and full hospitals in Tagbilaran (Ramiro Community Hospital, ACE Medical Center). Wear helmets on rural roads and double-check tour inclusions before paying.",
      localTip:
        "Skip the tourist-heavy floating buffet boats on Loboc River if you want peace—paddling the upper river with a local guide is far better.",
    },
    soloFitSummary:
      "Balanced mix of nature, wildlife, and reefs with effortless ferry links to Cebu and Siquijor.",
    budgetNote:
      "Countryside car splits and Panglao guesthouses average £35–£65/day.",
  },

  sagada: {
    idealStay: "3 – 4 days",
    bestMonths: "Nov – Apr",
    entryHub: "Manila Overnight Bus (or via Baguio)",
    pace: "Reflective · Pine trails, caves & mist",
    overviewHeadline:
      "Cool pine-scented mountain air, ancient cliffside burial traditions, deep limestone caves, and sunrise above a sea of clouds.",
    overviewParagraphs: [
      "Tucked 1,500 metres up in the Cordillera highlands of Mountain Province, Sagada feels worlds away from tropical beach itineraries. Temperatures hover in the crisp teens at night, local Arabica coffee grows on surrounding slopes, and indigenous Igorot heritage shapes daily life.",
      "Nearly all major sights in Sagada—Echo Valley's Hanging Coffins, Sumaguing Cave, and Bomod-ok Falls—require an accredited local town guide registered at the Municipal Tourism Office. That system keeps trails safe, supports the local community, and makes it super easy for solo travellers to pair up with a couple of others at the tourism desk to split guide fees.",
    ],
    landmarks: [
      {
        name: "Echo Valley & Hanging Coffins",
        area: "Central Sagada",
        category: "Cultural Heritage",
        summary:
          "A mossy limestone valley walk past St. Mary's Episcopal Church to centuries-old wooden coffins pinned high on sheer cliff faces.",
        tip: "Keep voices respectful—this is an active, sacred ancestral burial site.",
      },
      {
        name: "Sumaguing Cave (The Big Cave)",
        area: "South Sagada",
        category: "Guided Spelunking",
        summary:
          "Dramatic underground chambers filled with limestone formations, cool subterranean pools, and rope-assisted rock descents.",
        tip: "Wear grippy sandals or water shoes you don't mind getting wet, and go with an accredited SAGGAS guide.",
      },
      {
        name: "Marlboro Hills Sunrise (Sea of Clouds)",
        area: "Eastern Ridge",
        category: "Sunrise Trek",
        summary:
          "A moderate predawn trail opening onto golden mountain ridges floating above a valley blanket of clouds.",
        tip: "Pack a warm fleece and headlamp; temperatures at 5am can dip to 10–12°C.",
      },
      {
        name: "Bomod-ok Falls (Big Falls)",
        area: "Bangaan Village (North)",
        category: "Trek & Waterfall",
        summary:
          "A scenic downhill hike through terraced rice paddies and quiet northern villages to a towering 60-metre icy waterfall.",
        tip: "Save energy for the steady uphill stair climb back out—take your time and hydrate.",
      },
      {
        name: "Ganduyan Museum & Sagada Weaving",
        area: "Town Centre",
        category: "Craft & History",
        summary:
          "Intimate local museum of Cordillera artefacts alongside workshops where handwoven Igorot textiles are still made on wooden looms.",
        tip: "Great slow afternoon stop paired with locally roasted Sagada coffee.",
      },
    ],
    activities: [
      {
        title: "Sunrise Sea-of-Clouds Hike (Marlboro Hills)",
        format: "Better with a Crew",
        duration: "3 – 4 hours",
        description:
          "Split the local shuttle and accredited guide fee at the Tourism Office for the 4:30am departure—and optionally continue through Blue Soil Hills.",
      },
      {
        title: "Sumaguing Cave Guided Connection",
        format: "Better with a Crew",
        duration: "2 – 3 hours",
        description:
          "Small-group caving with experienced local guides carrying gas lamps and helping you navigate slick limestone.",
      },
      {
        title: "Echo Valley Walk & Slow Café Afternoon",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Walk through town, visit Echo Valley with a guide, browse Sagada Pottery, and linger at Yoghurt House or Gaia Café.",
      },
      {
        title: "Rice Terrace Trek to Bomod-ok Falls",
        format: "Better with a Crew",
        duration: "3 hours",
        description:
          "Walk across working stone rice terraces and pine ridges down to the refreshing mountain cascade.",
      },
    ],
    whereToStay: [
      {
        name: "Sagada Town Proper (Poblacion)",
        vibe: "Cozy & walkable",
        bestFor: "Solo travellers without a vehicle",
        description:
          "Walk to the Tourism Office, restaurants, cafés, bakeries, and the Echo Valley trailhead within 10 minutes.",
      },
      {
        name: "South Road / Ambasing Fringe",
        vibe: "Quiet & pine-view",
        bestFor: "Peaceful mountain mornings",
        description:
          "Wood-panelled lodges overlooking valleys and limestone ridges, a 10–15 minute walk south of the centre.",
      },
    ],
    localFood: [
      {
        dish: "Sagada Arabica Coffee & Lemon Pie",
        note: "Single-origin highland brew paired with thick tangy lemon pie from Sagada Lemon Pie House.",
      },
      {
        dish: "Homemade Yoghurt & Etag",
        note: "Thick mountain yoghurt with granola and bananas at Yoghurt House; savoury smoked highland pork (etag) in pinikpikan or stews.",
      },
      {
        dish: "Cordillera Mountain Rice & Fresh Greens",
        note: "Heirloom red rice, sayote tops, and hearty wood-fired meals built for cool mountain nights.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Register & Echo Valley",
        plan: "Check in, pay the environmental fee at the Tourism Office, walk Echo Valley & Hanging Coffins, and warm up with Sagada coffee.",
      },
      {
        day: "Day 2",
        title: "Marlboro Hills Sunrise & Sumaguing Cave",
        plan: "Pre-dawn cloud-sea trek, leisurely lunch in town, and afternoon spelunking in Sumaguing Cave.",
      },
      {
        day: "Day 3",
        title: "Bomod-ok Falls & Local Crafts",
        plan: "Morning rice-terrace hike to Big Falls, afternoon stop at Sagada Weaving and Ganduyan Museum before your return bus.",
      },
    ],
    logistics: {
      gettingThere:
        "Direct overnight Coda Lines buses depart Cubao, Manila around 8–9pm and arrive right in Sagada (~11–12 hrs). Alternatively, travel via Baguio (5–6 hrs from Manila) and take a scenic GL Trans bus along Halsema Highway (~6 hrs).",
      gettingAround:
        "Town is compact and walkable. For trailheads (Marlboro Hills, Bomod-ok, Sumaguing), book regulated local shuttles and mandatory accredited guides directly at the Sagada Tourism Office.",
      bestTime:
        "November to April offers crisp, dry hiking weather and the highest chance of clear cloud-sea sunrises. June–September brings heavy mountain rain and slippery caves.",
      connectivity:
        "Smart and Globe 4G work in Town Proper; expect limited or no signal inside caves and deep valleys.",
      cashAndAtms:
        "Withdraw all needed PHP cash in Manila or Baguio—Sagada has very few ATMs and most guesthouses, guides, and eateries are strictly cash-only.",
      medicalAndSafety:
        "Very safe, quiet community with a town curfew around 9–10pm. St. Theodore's Hospital handles basic care; major emergencies require transfer to Bontoc or Baguio. Always use accredited guides for caves and hikes.",
      localTip:
        "Pack layers (fleece/windbreaker), proper hiking shoes with traction, and motion-sickness tablets for the winding Cordillera mountain highway.",
    },
    soloFitSummary:
      "Deeply restorative highland escape—the town's official guide system makes solo hiking safe and easy to share.",
    budgetNote:
      "Very budget-friendly mountain stay at £22–£45/day including shared guide fees.",
  },

  vigan: {
    idealStay: "2 – 3 days",
    bestMonths: "Nov – Apr",
    entryHub: "Laoag Airport (LAO) or Manila Bus",
    pace: "Unhurried · Heritage walks & local food",
    overviewHeadline:
      "Cobblestone 16th-century streets, capiz-shell ancestral mansions, and the boldest savoury street food in northern Luzon.",
    overviewParagraphs: [
      "Vigan is a UNESCO World Heritage town where Spanish colonial architecture blends seamlessly with Chinese and Ilocano craftsmanship. Its compact historic core is wonderfully walkable, letting solo travellers wander Calle Crisologo at dawn before tour groups arrive and step inside preserved ancestral homes.",
      "Beyond the cobblestones, Vigan rewards slowing down to meet living artisans—watching potters spin red-clay burnay jars by hand, browsing loom-woven abel fabrics, and eating crispy empanadas under the stars at Plaza Burgos.",
    ],
    landmarks: [
      {
        name: "Calle Crisologo",
        area: "Mestizo District",
        category: "UNESCO Streetscape",
        summary:
          "Five pedestrian-only blocks of cobblestone lanes lined with preserved 18th- and 19th-century bahay na bato mansions and lantern-lit balconies.",
        tip: "Walk it twice: once at 6am for peaceful golden light and again after 7pm when warm streetlamps glow.",
      },
      {
        name: "Syquia Mansion & Crisologo Museum",
        area: "Historic Core",
        category: "Ancestral Houses",
        summary:
          "Restored heritage mansions displaying antique hardwood furniture, capiz windows, and Ilocano political and cultural history.",
        tip: "Only a 5-minute walk from Calle Crisologo—great midday escape from the sun.",
      },
      {
        name: "Pagburnayan Pottery Village",
        area: "5 mins west of town centre",
        category: "Living Craft",
        summary:
          "Traditional kiln workshops where master potters shape heavy earthenware burnay jars on foot-spun wheels—visitors can try throwing clay.",
        tip: "Tip the artisan or pick up a small handmade piece to support the workshop.",
      },
      {
        name: "St. Paul's Cathedral & Bantay Bell Tower",
        area: "Plaza Salcedo & Bantay",
        category: "Historic Architecture",
        summary:
          "Earthquake-baroque cathedral fronting Plaza Salcedo, plus the 1591 brick watchtower on a nearby hill overlooking the Abra River gap.",
        tip: "Climb Bantay Bell Tower late afternoon for wide sunset views over the plain.",
      },
      {
        name: "Plaza Burgos & Plaza Salcedo",
        area: "Town Centre",
        category: "Evening Gathering Spots",
        summary:
          "Twin historic squares—Plaza Burgos for sizzling fresh empanadas and Plaza Salcedo for evening fountain shows.",
        tip: "Plaza Burgos stalls fire up from late afternoon into the evening.",
      },
    ],
    activities: [
      {
        title: "Dawn & Dusk Heritage Walk",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Explore Calle Crisologo, St. Paul's Cathedral, and ancestral museums entirely on foot without needing a guide.",
      },
      {
        title: "Hands-On Burnay Pottery & Abel Weaving",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Take a short tricycle hop to Pagburnayan and Barangay Camangaan to watch traditional Ilocano pottery and hand-loom weaving.",
      },
      {
        title: "Ilocos Street-Food Crawl",
        format: "Better with a Crew",
        duration: "Evening",
        description:
          "Sample crispy Vigan empanadas, garlicky longganisa, okoy shrimp fritters, and sinanglaw soup around Plaza Burgos.",
      },
      {
        title: "Day Trip North to Paoay Church & Sand Dunes",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Combine UNESCO-listed Paoay Church (~1.5 hrs north) with coastal heritage stops along the Ilocos highway.",
      },
    ],
    whereToStay: [
      {
        name: "Mestizo District (Near Calle Crisologo)",
        vibe: "Atmospheric & heritage",
        bestFor: "Solo walkers & dawn photography",
        description:
          "Restored heritage inns right on or one block off the cobblestones—step straight out into history.",
      },
      {
        name: "Plaza Burgos / Liberation Blvd",
        vibe: "Lively & central",
        bestFor: "Easy transport & street food",
        description:
          "Minutes from bus terminals, ATMs, and late-evening food stalls.",
      },
    ],
    localFood: [
      {
        dish: "Vigan Empanada",
        note: "Bright orange crispy rice-flour pastry stuffed with green papaya, mung beans, egg, and Vigan longganisa—dipped in sukang Iloko vinegar.",
      },
      {
        dish: "Vigan Longganisa & Bagnet",
        note: "Small, punchy garlicky sausages for breakfast and twice-fried crispy pork belly served with tomato-onion KBL relish.",
      },
      {
        dish: "Royal Bibingka",
        note: "Warm, chewy baked glutinous rice cake topped with melted cheese—grab a box at Tongson's.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Cobblestones, Museums & Plaza Burgos",
        plan: "Arrive, stroll Calle Crisologo, visit Syquia Mansion and St. Paul's Cathedral, and feast on empanadas at Plaza Burgos.",
      },
      {
        day: "Day 2",
        title: "Artisan Workshops & Bantay Bell Tower",
        plan: "Morning craft hops to Pagburnayan pottery and loom weavers, sunset climb at Bantay Bell Tower, and evening lantern stroll.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly from Manila to Laoag Airport (LAO, 1 hr) then ride a bus/van south (~1.5–2 hrs), or take a direct Partas/Farinas air-con bus from Manila (Cubao/Pasay, ~8–9 hrs overnight).",
      gettingAround:
        "The historic centre is completely walkable. Short tricycle rides to Pagburnayan or Bantay Bell Tower cost PHP 50–100; kalesa horse carriages are also regulated by hourly rate.",
      bestTime:
        "November to April offers dry, pleasant walking weather. Midday heat peaks March–May—save museums and cafés for 12–3pm.",
      connectivity:
        "Strong 4G/5G (Smart & Globe) throughout Vigan City and reliable hotel Wi-Fi.",
      cashAndAtms:
        "Plenty of banks and ATMs around Plaza Burgos and Quezon Avenue; carry small PHP bills for street food, tricycles, and museum donations.",
      medicalAndSafety:
        "Very safe, well-lit tourist town with Ilocos Sur Provincial Hospital and private hospitals nearby. Watch your footing on uneven cobblestones if walking in sandals after rain.",
      localTip:
        "Visit Calle Crisologo before 7am—you'll have the entire UNESCO street almost to yourself before day-trippers arrive.",
    },
    soloFitSummary:
      "Compact, safe, and effortlessly walkable—an ideal 2-day cultural and culinary stop in Northern Luzon.",
    budgetNote:
      "Heritage inns and abundant street food keep costs around £25–£45/day.",
  },

  "puerto-princesa": {
    idealStay: "2 – 4 days",
    bestMonths: "Dec – May",
    entryHub: "Puerto Princesa Airport (PPS)",
    pace: "Grounded · Rivers, mangroves & bay islands",
    overviewHeadline:
      "Palawan's green eco-capital—UNESCO underground limestone caves, firefly-lit mangroves, and calm coastal bays.",
    overviewParagraphs: [
      "Too many travellers treat Puerto Princesa solely as a van transit stop on the way to El Nido, missing one of the cleanest, greenest cities in the Philippines. Just 90 minutes northwest lies Sabang, gateway to the UNESCO-listed Underground River—an 8-kilometre navigable subterranean cavern winding beneath jungle-draped karst mountains.",
      "Closer to town, you can island-hop shallow sandbars in Honda Bay, kayak silent mangrove tunnels lit by thousands of fireflies at dusk, and unwind at wide, uncrowded Nagtabon Beach before heading north.",
    ],
    landmarks: [
      {
        name: "Puerto Princesa Subterranean River",
        area: "Sabang (1.5 – 2 hrs north)",
        category: "UNESCO World Heritage",
        summary:
          "Paddle silently by rowboat inside a cathedral-like limestone cave system with dramatic stalactites and swiftlets overhead.",
        tip: "Daily visitor permits are strictly capped—book your permit or accredited tour at least 2–3 days ahead.",
      },
      {
        name: "Honda Bay Islands (Cowrie, Luli & Starfish)",
        area: "30 mins north of city centre",
        category: "Island Hopping",
        summary:
          "Calm, shallow turquoise bay dotted with shifting sandbars and easy beginner snorkel spots.",
        tip: "Morning tides are best for visiting Luli Sandbar before it submerges.",
      },
      {
        name: "Iwahig Firefly Mangrove River",
        area: "35 mins south of city",
        category: "Night Nature",
        summary:
          "Zero-motor paddleboat glide along quiet mangrove banks glowing with synchronised colonies of fireflies and occasional bioluminescent plankton.",
        tip: "Wear light long sleeves and apply insect repellent before boarding; keep phone screens dimmed.",
      },
      {
        name: "Nagtabon Beach",
        area: "45 mins west of city",
        category: "Quiet West-Coast Beach",
        summary:
          "A sweeping golden bay backed by jungle hills with gentle rolling surf and almost no crowds.",
        tip: "Great half-day escape for sunset if you want a beach break without getting on a boat.",
      },
      {
        name: "Palawan Heritage Center & Baywalk",
        area: "City Proper",
        category: "Local Culture",
        summary:
          "Well-curated museum tracing Palawan's indigenous communities and biodiversity, paired with breezy evening strolls along the Baywalk.",
        tip: "Combine with dinner at KaLui or Badjao Seafront Restaurant.",
      },
    ],
    activities: [
      {
        title: "Underground River & Sabang Mangrove Paddle",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a van or join a small accredited group to Sabang—add the quiet 45-minute community mangrove paddle after the cave.",
      },
      {
        title: "Honda Bay Island Hopping",
        format: "Better with a Crew",
        duration: "Half / full day",
        description:
          "Share a licensed boat out of Sta. Lourdes Wharf for Starfish Island, Luli Sandbar, and Cowrie Island.",
      },
      {
        title: "Evening Iwahig Firefly Watching",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Easy solo evening booking with local environmental guides and stargazing commentary.",
      },
      {
        title: "Afternoon Beach Escape to Nagtabon",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Take a shared tricycle/scooter out to the west coast for uncrowded swimming and sunset.",
      },
    ],
    whereToStay: [
      {
        name: "Rizal Avenue / Bancao-Bancao",
        vibe: "Leafy & convenient",
        bestFor: "Easy airport access & restaurants",
        description:
          "Minutes from PPS Airport with boutique eco-hotels, reliable cafés, ATMs, and tour pickups.",
      },
      {
        name: "Sabang Beach",
        vibe: "Jungle-meets-sea & serene",
        bestFor: "Early Underground River entry",
        description:
          "Staying a night in Sabang lets you beat city tour buses into the Underground River the next morning.",
      },
    ],
    localFood: [
      {
        dish: "KaLui Seafood Set & Lato Seaweed",
        note: "Palawan's iconic barefoot wooden restaurant serving fresh catch, coconut-curried veggies, and popping sea grapes (book ahead).",
      },
      {
        dish: "Chao Long Noodles",
        note: "A uniquely Palawanese Vietnamese-style beef stew noodle soup brought by refugee communities—served with crusty bread.",
      },
      {
        dish: "Fresh Seafood at Badjao Seafront",
        note: "Wooden boardwalk dining suspended over mangroves—great at sunset.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, City Heritage & Firefly Paddle",
        plan: "Land at PPS, grab Chao Long for lunch, stroll the Baywalk, and glide through Iwahig mangroves after dusk.",
      },
      {
        day: "Day 2",
        title: "Underground River & Sabang Coast",
        plan: "Full-day trip to the UNESCO Subterranean River plus the local mangrove paddle or Sabang zipline.",
      },
      {
        day: "Day 3",
        title: "Honda Bay or Nagtabon Before Heading North",
        plan: "Snorkel Honda Bay in the morning or relax at Nagtabon Beach before taking an afternoon van/bus up to Port Barton or El Nido.",
      },
    ],
    logistics: {
      gettingThere:
        "Frequent 1.5-hour flights from Manila (MNL) and Cebu (CEB) land at Puerto Princesa International Airport (PPS), right beside town.",
      gettingAround:
        "Tricycles cover town hops (PHP 20–100) and Grab/metered taxis operate near the airport. Vans to El Nido (~5–6 hrs) and Port Barton (~3 hrs) depart from San Jose Terminal.",
      bestTime:
        "December to May brings calm seas at Sabang Wharf (rough waves in rainy months can briefly pause Underground River boats).",
      connectivity:
        "Strong 4G/5G and fibre Wi-Fi in the city; limited mobile signal along the Sabang mountain road.",
      cashAndAtms:
        "Plenty of reliable ATMs along Rizal Avenue—stock up on PHP cash here if you are continuing north to Port Barton or El Nido.",
      medicalAndSafety:
        "Clean, orderly city with Adventist Hospital Palawan and Ospital ng Palawan—the main medical hub for all of Palawan province.",
      localTip:
        "Bring your passport/ID on Underground River day—permit holders are checked against ID at Sabang Wharf.",
    },
    soloFitSummary:
      "Calm, safe, and easy to organise solo—worth 2 to 3 real days rather than rushing straight onto an El Nido van.",
    budgetNote:
      "Reasonably priced city base at £30–£55/day including tours.",
  },

  manila: {
    idealStay: "2 – 3 days",
    bestMonths: "Nov – May",
    entryHub: "Ninoy Aquino International Airport (MNL)",
    pace: "Energetic · Heritage, museums & modern nightlife",
    overviewHeadline:
      "Skip the traffic myths—stick to walkable pockets from 16th-century Intramuros and Binondo to leafy BGC and Makati.",
    overviewParagraphs: [
      "Metro Manila can feel overwhelming if you try to cross the metropolis at rush hour, yet it becomes genuinely rewarding when you explore it pocket by pocket. One morning you can walk 400-year-old Spanish stone ramparts in Intramuros and eat hand-pulled noodles in the world's oldest Chinatown; by evening you're grabbing rooftop cocktails or gallery-hopping in Makati and Bonifacio Global City (BGC).",
      "For solo travellers, Manila is also the cultural heart of the country—home to the free National Museum complex, creative coffee bars in Poblacion and Legazpi Village, and easy Grab rides connecting every major neighbourhood.",
    ],
    landmarks: [
      {
        name: "Intramuros & San Agustin Church",
        area: "Old Manila",
        category: "Historic Walled City",
        summary:
          "Fort Santiago, cobblestone Plaza Roma, Manila Cathedral, and UNESCO-listed San Agustin Church—the oldest stone church in the Philippines (1607).",
        tip: "Explore on foot or join a guided Bambike (bamboo bicycle) tour to cover the walls comfortably.",
      },
      {
        name: "Binondo (World's Oldest Chinatown)",
        area: "Across Jones Bridge from Intramuros",
        category: "Food & Heritage",
        summary:
          "Established in 1594, buzzing with century-old bakeries, dumpling houses, herbal pharmacies, and lively market alleys.",
        tip: "Arrive hungry before noon—queues at Wai Ying, Dong Bei Dumplings, and Eng Bee Tin move fast.",
      },
      {
        name: "National Museum Complex",
        area: "Rizal Park / Ermita",
        category: "Art & Culture",
        summary:
          "Three grand neoclassical buildings (Fine Arts, Anthropology, and Natural History) with free admission and Juan Luna's monumental Spoliarium.",
        tip: "Closed Mondays; ideal air-conditioned escape during midday heat.",
      },
      {
        name: "Bonifacio Global City (BGC) High Street",
        area: "Taguig",
        category: "Modern Urban District",
        summary:
          "Pedestrian-first tree-lined boulevards, giant street-art murals, specialty cafés, and the Mind Museum.",
        tip: "One of the cleanest, safest districts in Metro Manila for solo evening walks.",
      },
      {
        name: "Ayala Museum & Legazpi / Salcedo Markets",
        area: "Makati",
        category: "Culture & Weekend Markets",
        summary:
          "Pre-colonial gold treasures and dioramas at Ayala Museum, plus beloved Saturday (Salcedo) and Sunday (Legazpi) open-air food markets.",
        tip: "If you're in Manila on a weekend morning, grab breakfast at Salcedo or Legazpi Market.",
      },
    ],
    activities: [
      {
        title: "Intramuros Bamboo Bike Tour + Binondo Food Crawl",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Pair a morning Bambike heritage ride through Fort Santiago with a shared dumpling, lumpia, and hopia crawl in Binondo.",
      },
      {
        title: "National Museum Trio & Intramuros Walk",
        format: "Great Solo",
        duration: "3 – 4 hours",
        description:
          "Spend a cool, inspiring morning across Fine Arts and Natural History, then walk across to Intramuros.",
      },
      {
        title: "Poblacion Rooftops & Speakeasy Hop",
        format: "Better with a Crew",
        duration: "Evening",
        description:
          "Makati's creative pocket packed with indie bars, Filipino craft beer taprooms, and late-night izakayas.",
      },
      {
        title: "Coffee & Street-Art Walk in BGC or Legazpi",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Walk shaded pedestrian blocks in BGC or Legazpi Village sampling third-wave Philippine single-origin coffee.",
      },
    ],
    whereToStay: [
      {
        name: "Legazpi Village / Greenbelt, Makati",
        vibe: "Leafy, walkable & polished",
        bestFor: "First-time solo visitors",
        description:
          "Safe, tree-lined sidewalks, parks, top cafés, Ayala Museum, and easy Grab rides to the airport or Intramuros.",
      },
      {
        name: "Bonifacio Global City (BGC)",
        vibe: "Modern, spotless & pedestrian-friendly",
        bestFor: "Calm walks & remote work",
        description:
          "Wide footpaths, international dining, murals, and ultra-reliable fibre internet.",
      },
      {
        name: "Poblacion, Makati",
        vibe: "Creative & social",
        bestFor: "Boutique hostels & evening buzz",
        description:
          "Makati's indie food-and-nightlife pocket—lively, youthful, and packed with solo travellers.",
      },
    ],
    localFood: [
      {
        dish: "Binondo Dumplings, Fresh Lumpia & Hopia",
        note: "Freshly hand-rolled kuchay dumplings, peanut-sauced lumpia, and flaky ube hopia along Ongpin and Carvajal streets.",
      },
      {
        dish: "Modern Filipino Tasting & Bistro Classics",
        note: "Try sisig, kare-kare, and sinigang reinvented at Manam, Toyo Eatery, or Poblacion's neighbourhood kitchens.",
      },
      {
        dish: "Philippine Single-Origin Coffee",
        note: "Look for Benguet, Sagada, and Mt. Apo beans at Yardstick (Legazpi) or Caravan Black (BGC).",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Old Manila: Intramuros, Museums & Binondo",
        plan: "Morning in Intramuros and San Agustin Church, lunch crawl in Binondo, afternoon at the National Museum, dinner in Makati.",
      },
      {
        day: "Day 2",
        title: "Modern Manila: Makati & BGC",
        plan: "Coffee in Legazpi Village, Ayala Museum, afternoon mural walk in BGC High Street, and sunset rooftop drinks in Poblacion.",
      },
    ],
    logistics: {
      gettingThere:
        "Ninoy Aquino International Airport (MNL) has four terminals—always double-check your terminal before departing, as transfers between terminals require road transit.",
      gettingAround:
        "Download Grab before landing—it is safe, fixed-fare, and air-conditioned. Avoid unmetered airport taxis; allow extra buffer time during weekday rush hours (7–9:30am & 5–8pm).",
      bestTime:
        "November to May is driest; December–February offers slightly cooler evenings for walking Intramuros.",
      connectivity:
        "Fast 5G nationwide carriers (Smart/Globe) and high-speed fibre Wi-Fi across Makati and BGC.",
      cashAndAtms:
        "Contactless cards and Apple/Google Pay work widely in Makati and BGC; carry small PHP cash for Binondo food stalls, Intramuros entrance fees, and markets.",
      medicalAndSafety:
        "Home to top JCI-accredited hospitals (St. Luke's BGC, Makati Medical Center). Stick to Grab at night, keep phones tucked away near busy roadsides in Old Manila, and base yourself in Makati or BGC.",
      localTip:
        "If connecting onward to domestic islands at MNL, leave at least 4 hours between international arrival and domestic departure—especially when changing terminals.",
    },
    soloFitSummary:
      "Much richer than a quick layover when you anchor in Makati or BGC and dedicate one focused day to Intramuros and Binondo.",
    budgetNote:
      "Great value for a major Asian capital: £30–£65/day using Grab and neighbourhood eateries.",
  },

  davao: {
    idealStay: "3 – 4 days",
    bestMonths: "Mar – Oct",
    entryHub: "Davao International Airport (DVO)",
    pace: "Orderly · Wildlife, food markets & island day trips",
    overviewHeadline:
      "Rare Philippine eagles, lush Mount Apo foothills, sprawling night-market grills, and quick ferries to Samal Island.",
    overviewParagraphs: [
      "Set along Davao Gulf in the shadow of Mount Apo—the highest mountain in the Philippines—Davao City feels noticeably calmer, cleaner, and more orderly than Manila. It blends accessible urban comforts with immediate nature escapes: rainforest conservation centres in the highlands and white-sand coves just 15 minutes across the channel on Samal Island.",
      "Solo travellers appreciate Davao's strict safety culture, straightforward metered taxis and Grab cars, thriving cacao-and-coffee scene, and famous Roxas Night Market where you can graze on grilled tuna and tropical fruit for a few pounds.",
    ],
    landmarks: [
      {
        name: "Philippine Eagle Center",
        area: "Malagos, Calinan (1 hr from city)",
        category: "Conservation Sanctuary",
        summary:
          "Rainforest sanctuary dedicated to breeding and protecting the critically endangered Philippine Eagle alongside native raptors.",
        tip: "Go in the morning when the foothill air is cool, and pair it with nearby Malagos Garden Resort's chocolate museum.",
      },
      {
        name: "Samal Island (IGACOS)",
        area: "15-min ferry across Davao Gulf",
        category: "Island Day Trip",
        summary:
          "Clear reefs, Hagimit Falls, and relaxed beaches just off the city coast—plus the Monfort Bat Sanctuary.",
        tip: "Catch a morning ferry from Sasa Wharf or a licensed island-hopping boat to Talikud Island for clearer water.",
      },
      {
        name: "Eden Nature Park & Mount Apo Foothills",
        area: "Toril (1 hr southwest)",
        category: "Mountain Park",
        summary:
          "Cool pine-shaded hillside gardens at 3,000 feet overlooking Davao Gulf, great for breezy walks and highland coffee.",
        tip: "Bring a light pullover—temperatures are noticeably cooler than downtown.",
      },
      {
        name: "Roxas Avenue Night Market",
        area: "Downtown Davao",
        category: "Street Food & Nightlife",
        summary:
          "A vibrant, orderly evening strip packed with smoky seafood grills, durian stalls, grilled isaw, and inexpensive street-side foot massages.",
        tip: "Starts around 5pm—arrive by 6:30pm for the freshest grilled tuna panga.",
      },
      {
        name: "Museo Dabawenyo & People's Park",
        area: "City Centre",
        category: "Culture & Green Space",
        summary:
          "Free museum spotlighting Mindanao's 11 indigenous ethnolinguistic groups, paired with a lush sculpture-filled urban park.",
        tip: "Easy 2-hour city loop between coffee stops.",
      },
    ],
    activities: [
      {
        title: "Malagos Eagle & Tree-to-Bar Chocolate Day",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Visit the Philippine Eagle Center and taste award-winning single-origin Davao dark chocolate right where the cacao grows.",
      },
      {
        title: "Samal & Talikud Island Boat Hop",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a boat across Davao Gulf to snorkel Coral Garden and relax along Talikud's quiet beaches.",
      },
      {
        title: "Roxas Night Market Food & Fruit Tasting",
        format: "Better with a Crew",
        duration: "Evening",
        description:
          "Try grilled tuna jaw, mangosteen, pomelo, and—if you dare—creamy Puyat durian along Magsaysay Fruit Stand.",
      },
      {
        title: "Guided Mount Apo Foothill or Summit Trek",
        format: "Better with a Crew",
        duration: "1 – 3 days",
        description:
          "Experienced hikers can arrange permitted multi-day climbs up the country's highest peak (2,954m) via Sta. Cruz or Kapatagan.",
      },
    ],
    whereToStay: [
      {
        name: "Poblacion / Abreeza / Lanang",
        vibe: "Clean, safe & well-connected",
        bestFor: "Solo travellers & quick airport/ferry access",
        description:
          "Close to modern cafés, malls, Roxas Night Market, and short rides to Sasa Wharf for Samal Island.",
      },
      {
        name: "Samal Island Coast",
        vibe: "Quiet & tropical",
        bestFor: "Slow beach mornings",
        description:
          "Beachfront eco-resorts a 15-minute barge ride from Davao City.",
      },
    ],
    localFood: [
      {
        dish: "Grilled Tuna Panga (Tuna Jaw) & Kinilaw",
        note: "Davao Gulf supplies some of the freshest yellowfin tuna in Asia—smoky, tender, and affordable.",
      },
      {
        dish: "Malagos Dark Chocolate & Mt. Apo Coffee",
        note: "Internationally awarded single-origin cacao and highland Arabica roasted right in Davao.",
      },
      {
        dish: "Durian, Pomelo & Mangosteen",
        note: "Peak tropical fruit harvest runs August to October—sweet Davao pomelo is a crowd favourite even for durian sceptics.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "City Culture & Roxas Night Market",
        plan: "Visit Museo Dabawenyo and People's Park, sample Mt. Apo coffee, and feast on grilled tuna at Roxas Night Market.",
      },
      {
        day: "Day 2",
        title: "Philippine Eagle Center & Cacao Highlands",
        plan: "Morning rainforest visit in Malagos followed by chocolate tasting and cool mountain air at Eden Nature Park.",
      },
      {
        day: "Day 3",
        title: "Samal & Talikud Island",
        plan: "Cross Davao Gulf for reef snorkelling, Hagimit Falls, and a relaxed seaside afternoon.",
      },
    ],
    logistics: {
      gettingThere:
        "Frequent direct flights from Manila (2 hrs), Cebu (1 hr), and international hubs like Singapore land at Francisco Bangoy International Airport (DVO).",
      gettingAround:
        "Grab and honest metered taxis are easy to hail citywide. For Malagos or Eden foothills, arrange a Grab/chartered car (~PHP 1,500–2,000 round-trip) or local bus.",
      bestTime:
        "Davao sits largely outside the main typhoon belt and is visitable year-round; March–October is great for wildlife parks and Samal beaches, and August brings the lively Kadayawan Festival.",
      connectivity:
        "Fast 5G and fibre Wi-Fi across the city; signal dips briefly in forested Malagos/Mount Apo slopes.",
      cashAndAtms:
        "ATMs and card payments are widespread across Davao; bring PHP cash for Roxas Night Market, fruit stands, and Samal ferries.",
      medicalAndSafety:
        "One of the safest major cities in the Philippines with strict local ordinances (note: public smoking ban and 1am liquor curfew) and major hospitals (Davao Doctors Hospital, Southern Philippines Medical Center).",
      localTip:
        "You cannot carry fresh durian onto flights or into most hotels—enjoy it right at the Magsaysay fruit stalls or try durian ice cream instead.",
    },
    soloFitSummary:
      "Clean, welcoming, and unusually easy to navigate solo—a refreshing blend of nature sanctuaries, islands, and great food.",
    budgetNote:
      "Very wallet-friendly city base at £25–£50/day.",
  },

  bukidnon: {
    idealStay: "3 – 4 days",
    bestMonths: "Feb – May",
    entryHub: "Cagayan de Oro Airport (CGY) or Davao (DVO)",
    pace: "Wide-open · Highlands, ranches & coffee farms",
    overviewHeadline:
      "Cool volcanic plateaus, rolling emerald ranchlands, sweeping pineapple fields, and dramatic mountain ridges in northern Mindanao.",
    overviewParagraphs: [
      "Landlocked high in northern Mindanao, Bukidnon surprises visitors who expect the Philippines to be all beaches. Here, crisp mountain breezes sweep across misty pine ridges, working cattle ranches, endless rows of Del Monte pineapple fields, and serene highland monasteries.",
      "It pairs effortlessly with Cagayan de Oro (just 1.5–2 hours north) or Davao City to the south. Because distances between viewpoints—Dahilayan, Impasug-ong Communal Ranch, and Claveria/Malaybalay—span wide scenic highways, splitting a local car or driver with a small crew makes Bukidnon smooth and relaxed.",
    ],
    landmarks: [
      {
        name: "Impasug-ong Communal Ranch",
        area: "Impasug-ong",
        category: "Highland Pastures",
        summary:
          "Rolling green cowboy hills backed by dramatic mountain peaks—often compared to New Zealand's countryside.",
        tip: "Visit in early morning or late afternoon for mist-free mountain silhouettes and cooler walking weather.",
      },
      {
        name: "Dahilayan Forest & Adventure Park",
        area: "Manolo Fortich (Mt. Kitanglad foothills)",
        category: "Pine Highlands & Zipline",
        summary:
          "Cool pine-forested plateau at 4,700 feet featuring Asia's longest dual zipline (840m), alpine coaster, and misty gardens.",
        tip: "Pack a light jacket—clouds frequently drift right through the pine trees by afternoon.",
      },
      {
        name: "Monastery of the Transfiguration",
        area: "Malaybalay City",
        category: "Architecture & Serenity",
        summary:
          "A striking pyramid-shaped chapel designed by National Artist Leandro Locsin, surrounded by quiet highland gardens and Benedictine coffee roasters.",
        tip: "Pick up a bag of Monks' Blend Bukidnon coffee from the monastery shop and observe quiet etiquette on the grounds.",
      },
      {
        name: "Lovers Lane & Cedar Waterfalls",
        area: "Impasug-ong",
        category: "Forest & Viewpoints",
        summary:
          "A forested reserve (CEDAR) with shaded hiking trails leading to three refreshing mountain waterfalls (Gantungan, Natigbasan, and Dila Falls).",
        tip: "Wear trail shoes with good grip—paths can be damp under the canopy.",
      },
      {
        name: "Mount Kitanglad & Panimahawa Ridge",
        area: "Impasug-ong / Lantapan",
        category: "Mountain Ridges",
        summary:
          "Knife-edge green ridge hikes overlooking layered Bukidnon valleys and protected rainforest habitats.",
        tip: "Hire a local guide in Impasug-ong for an early sunrise ridge trek.",
      },
    ],
    activities: [
      {
        title: "Scenic Highland Road Trip (Dahilayan to Impasug-ong)",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Share a local driver/van from Cagayan de Oro to link pineapple viewpoints, Dahilayan pines, and Communal Ranch.",
      },
      {
        title: "Sunrise Hike up Panimahawa Ridge",
        format: "Better with a Crew",
        duration: "4 – 5 hours",
        description:
          "Guided ridge walk through tall cogon grass rewarding you with sweeping 360-degree sunrise views over Bukidnon.",
      },
      {
        title: "Highland Coffee Farms & Monastery Visit",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Tour Mt. Kitanglad specialty Arabica cafés around Malaybalay and enjoy quiet grounds at the Monastery of the Transfiguration.",
      },
      {
        title: "Zipline & Pine-Forest Afternoon at Dahilayan",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Soar across misty mountain canopies on the 840m dual zipline or stroll pine gardens with hot chocolate.",
      },
    ],
    whereToStay: [
      {
        name: "Dahilayan / Manolo Fortich",
        vibe: "Pine-scented & alpine-cool",
        bestFor: "Cool nights & misty mornings",
        description:
          "Timber lodges and mountain cabins right beside Dahilayan Forest Park—ideal if coming from Cagayan de Oro.",
      },
      {
        name: "Impasug-ong / Malaybalay",
        vibe: "Pastoral & central",
        bestFor: "Ranch sunrise & ridge hikes",
        description:
          "Closer to Communal Ranch, Panimahawa Ridge, CEDAR waterfalls, and the Monastery of the Transfiguration.",
      },
    ],
    localFood: [
      {
        dish: "Fresh Del Monte Pineapple & Grilled Highland Steak",
        note: "Sweet locally grown pineapples along Camp Phillips, plus hearty grilled beef from Bukidnon's ranchlands.",
      },
      {
        dish: "Bukidnon Specialty Arabica & Monks' Blend",
        note: "High-altitude Mt. Kitanglad beans are prized across Manila's top cafés—taste them right at the source.",
      },
      {
        dish: "Binaki (Sweet Steamed Corn Tamales)",
        note: "Warm, mildly sweet grated corn cakes steamed in husks—a beloved Bukidnon road-trip snack.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Cagayan de Oro to Dahilayan Pines",
        plan: "Drive up through Camp Phillips pineapple fields, check into a pine lodge in Dahilayan, and try the zipline.",
      },
      {
        day: "Day 2",
        title: "Impasug-ong Ranch & CEDAR Falls",
        plan: "Morning visit to Communal Ranch, afternoon shaded trail hike to CEDAR waterfalls, and coffee in Impasug-ong.",
      },
      {
        day: "Day 3",
        title: "Malaybalay Monastery & Highland Coffee",
        plan: "Quiet morning at the Monastery of the Transfiguration and local coffee farms before returning to CGY or continuing south to Davao.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly into Laguindingan Airport near Cagayan de Oro (CGY)—about 1.5–2 hrs drive into northern Bukidnon (Manolo Fortich / Dahilayan). Rural Transit buses also link Cagayan de Oro and Davao via Sayre Highway.",
      gettingAround:
        "Public buses run along the main Sayre Highway, while habal-habal (motorbike taxis) reach viewpoints like Communal Ranch. Splitting a private car/van with a small crew is the most comfortable way to connect spread-out stops.",
      bestTime:
        "February to May brings clearer mountain skies and dry ridge trails; afternoons can still bring brief misty showers year-round.",
      connectivity:
        "4G works along Sayre Highway, Malaybalay, and Dahilayan; expect patchy signal on mountain ridges and inside CEDAR forest.",
      cashAndAtms:
        "ATMs are available in Manolo Fortich, Malaybalay, and Valencia, but smaller ranch entrances, local guides, and roadside stalls are strictly cash-only.",
      medicalAndSafety:
        "Calm agricultural highlands with hospitals in Malaybalay and full tertiary hospitals in Cagayan de Oro (~1.5–2 hrs away). Pack warm layers and rain gear—mountain weather shifts quickly.",
      localTip:
        "Pair Bukidnon with Camiguin Island via Cagayan de Oro for an unforgettable mountains-plus-volcanic-island Mindanao loop.",
    },
    soloFitSummary:
      "Refreshing, off-the-radar highland contrast—best explored by sharing a driver for a day or two between Cagayan de Oro and Malaybalay.",
    budgetNote:
      "Very affordable mountain lodges and local eateries at £25–£48/day.",
  },
};

export function getDestinationFieldGuide(id: string): DestinationFieldGuide | undefined {
  return DESTINATION_GUIDES[id];
}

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

export function getDestinationSpendTier(
  id: string,
  budgetNote?: string
): SpendTier {
  const note = budgetNote ?? DESTINATION_GUIDES[id]?.budgetNote ?? "";
  const matches = Array.from(note.matchAll(/£(\d+)/g)).map((m) => Number(m[1]));
  if (matches.length === 0) return "Moderate";
  if (matches.length === 1) {
    return matches[0] > 58 ? "Higher-end" : "Moderate";
  }
  const mid = (matches[0] + matches[1]) / 2;
  if (mid <= 42) return "Budget-friendly";
  if (mid <= 58) return "Moderate";
  return "Higher-end";
}

