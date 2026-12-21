import { getFestivalsForDestination, type FestivalEvent } from "./festivals";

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
  festivals?: FestivalEvent[];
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
      {
        name: "Taktak Falls",
        area: "Santa Monica (North Siargao)",
        category: "Waterfall & Swimming",
        summary:
          "Siargao's only waterfall—a 15-metre rainforest cascade tumbling into a cool freshwater basin with concrete jump ledges, ideal after a hot northern drive.",
        tip: "Pair Taktak Falls with Pacifico Beach and Alegria on a full northern island loop; visit after recent rain for the strongest flow.",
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
        title: "North Island Loop to Magpupungko & Taktak Falls",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Ride (or hire a shared bao-bao tuk-tuk if you don't ride a scooter) through Maasin, Magpupungko, Pacifico Beach, and northern Taktak Falls.",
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
        "March to October offers the sunniest skies and calmer island-hopping seas. Peak surf swell runs August to November, highlighted by the Siargao International Surfing Cup (Oct–Nov); December–February brings heavier rains.",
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
      {
        name: "Kuyawyaw Falls",
        area: "Barangay Cataban, Taytay (~45 mins south)",
        category: "Tiered Waterfall",
        summary:
          "A lush three-tiered rainforest waterfall with deep emerald plunge pools and vine-framed boulders—a refreshing freshwater break between island-hopping days.",
        tip: "Hire a local guide at the trailhead and wear grip sandals for the short shaded jungle trek to the second tier.",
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
        title: "Kuyawyaw Falls Overland Swim",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Split a tricycle or scooter ride south toward Taytay for a cool freshwater swim beneath three jungle waterfall tiers.",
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
      {
        name: "Concepcion Falls",
        area: "Busuanga Island (~45 mins west of Coron Town)",
        category: "Rainforest Waterfall",
        summary:
          "A tranquil freshwater jungle cascade with a cool emerald plunge pool tucked just off the scenic coastal highway—ideal on a rest day away from boat tours.",
        tip: "Easy flat 10-minute walk from the highway; pair it with Ocam-Ocam Beach or an inland scooter loop.",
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
        title: "Concepcion Falls & Inland Busuanga Loop",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Split a van or ride west to swim beneath shaded Concepcion Falls and explore Busuanga's quiet northern coast.",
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
    bestMonths: "Dec – May (Jan for Sinulog)",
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
        "December to May is driest; the 3rd Sunday of January hosts the massive Sinulog Festival in Cebu City (book 3–4 months early). Canyoneering and the Sardine Run run year-round unless storms temporarily close Badian River.",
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

  banaue: {
    idealStay: "2 – 4 days",
    bestMonths: "Feb – May (bright green terraces)",
    entryHub: "Manila (MNL) overnight bus or Baguio / Sagada",
    pace: "Active · Mountain trekking",
    overviewHeadline:
      "Walk centuries-old stone walls carved into steep Ifugao valleys.",
    overviewParagraphs: [
      "Often paired with Sagada on a Cordillera loop, Banaue is the gateway to the UNESCO-listed rice terraces of Batad, Bangaan, and Hapao. Unlike bus-window viewpoints, staying overnight inside Batad village lets you watch mist lift off the amphitheatre at dawn with almost no crowds.",
      "Solo travellers find Banaue straightforward when using accredited local guides from the tourism office. Trails involve steep stone steps and narrow ridge paths, so joining a small group at your guesthouse helps split jeepney charters out to Batad Saddle.",
    ],
    landmarks: [
      {
        name: "Batad Rice Terraces Amphitheatre",
        area: "Batad Village",
        category: "UNESCO Heritage",
        summary:
          "Dramatic bowl-shaped stone terraces rising steeply around a traditional Ifugao village with no vehicle roads inside.",
        tip: "Stay at least one night overlooking the terraces instead of rushing a 3-hour round-trip from Banaue town.",
      },
      {
        name: "Tappiya Falls",
        area: "Below Batad Village",
        category: "Waterfall",
        summary:
          "A powerful cascade tucked in a deep green gorge roughly 45–60 minutes downhill from Batad.",
        tip: "Start before 9:00 AM so you can enjoy cool water and climb back up before midday heat.",
      },
      {
        name: "Banaue Main Viewpoint",
        area: "Poblacion Ridge",
        category: "Scenic Viewpoint",
        summary:
          "Classic roadside terrace vista framed by pine ridges and local weaving stalls.",
        tip: "Best light hits shortly after sunrise; clouds often roll in by early afternoon.",
      },
      {
        name: "Hapao & Bangaan Terraces",
        area: "Hungduan & Banaue",
        category: "Quiet Trail",
        summary:
          "Gentler guided walks through working farming villages and natural warm riverside pools.",
        tip: "Great alternative if you want a less strenuous hike than Batad's stone stairs.",
      },
    ],
    activities: [
      {
        title: "Overnight Batad Terrace Hike",
        format: "Great Solo",
        duration: "2 days",
        description:
          "Trek from the saddle into the amphitheatre with a local Ifugao guide, watch sunset from the ridge, and hike to Tappiya Falls next morning.",
      },
      {
        title: "Shared Jeepney Charter to Batad Saddle",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Split a private jeepney or van from Banaue town with other hostel guests to avoid waiting for limited afternoon public trips.",
      },
      {
        title: "Cordillera Loop Transfer (Sagada – Banaue)",
        format: "Better with a Crew",
        duration: "3 – 4 hours",
        description:
          "Scenic mountain road connecting Banaue's terraces with Sagada's pine valleys and caves.",
      },
      {
        title: "Ifugao Woodcarving & Weaving Visit",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Meet local artisans in Poblacion or Tam-an Village and support cooperative crafts directly.",
      },
    ],
    whereToStay: [
      {
        name: "Batad Village Ridge",
        vibe: "Quiet & immersive",
        bestFor: "Sunrise views & trekkers",
        description:
          "Simple family-run homestays perched directly above the terraces—pack light because you walk 20–30 minutes in from the road.",
      },
      {
        name: "Banaue Town Proper",
        vibe: "Practical & connected",
        bestFor: "Night-bus arrivals & easy logistics",
        description:
          "Closest to the tourism desk, bus drop-offs, small eateries, and the only reliable ATMs in the immediate area.",
      },
      {
        name: "Tam-an / Viewpoint Road",
        vibe: "Breezy & local",
        bestFor: "Quieter inns outside town",
        description:
          "Scattered hillside lodges offering cool valley views a short tricycle ride from Poblacion.",
      },
    ],
    localFood: [
      {
        dish: "Ifugao Tinawon Rice",
        note: "Fragrant heirloom mountain rice harvested straight from the surrounding terraces.",
      },
      {
        dish: "Pinikpikan",
        note: "Traditional smoky Cordillera chicken broth simmered with ginger and local herbs.",
      },
      {
        dish: "Locally Roasted Highland Coffee",
        note: "Dark, warming mugs served at nearly every homestay terrace at sunrise.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive & Viewpoints",
        plan: "Step off the overnight bus from Manila, register at the tourism office, grab coffee at the viewpoint, and head to Batad by midday.",
      },
      {
        day: "Day 2",
        title: "Batad Terraces & Tappiya Falls",
        plan: "Sunrise over the amphitheatre, guided stone-wall walk down to Tappiya Falls, and relaxed evening at your ridge homestay.",
      },
      {
        day: "Day 3",
        title: "Bangaan or Sagada Connection",
        plan: "Morning stop at Bangaan Viewpoint or continue onward along the scenic road to Sagada.",
      },
    ],
    logistics: {
      gettingThere:
        "Ohayami Trans and Coda Lines run overnight sleeper/deluxe buses from Manila (Cubao/Sampaloc, ~9–10 hrs). Direct vans and buses also connect Banaue with Sagada (~3 hrs) and Baguio (~7 hrs).",
      gettingAround:
        "Tricycles cover short town hops, while public jeepneys or shared vans connect Banaue to Batad Saddle. Batad itself is strictly foot-only.",
      bestTime:
        "March to May shows lush emerald rice paddies before harvest; January to February offers cooler weather and mirror-watered flooded terraces.",
      connectivity:
        "4G works intermittently in Banaue town; inside Batad village expect weak or zero signal—download offline maps and message family before descending.",
      cashAndAtms:
        "Cash-essential. There are limited ATMs in Banaue town and none in Batad—bring enough PHP for homestays, guide fees, and meals.",
      medicalAndSafety:
        "Basic health clinic in Banaue town; nearest full hospitals are in Lagawe or Solano. Hire registered local guides at the tourism office and carry a headlamp and grip shoes.",
      localTip:
        "Check your luggage at your Banaue guesthouse and hike into Batad with just a light overnight daypack.",
    },
    soloFitSummary:
      "Deeply rewarding cultural trek—very welcoming Ifugao hosts, straightforward guide registration, and easy to meet fellow hikers on the overnight bus.",
    budgetNote:
      "Simple homestays, local meals, and shared guide/jeepney costs average £28–£48/day.",
  },

  baguio: {
    idealStay: "2 – 4 days",
    bestMonths: "Nov – May",
    entryHub: "Manila (MNL) or Clark (CRK) express bus",
    pace: "Easy · Cool city & cafés",
    overviewHeadline:
      "Trade tropical heat for pine ridges, indie art, and crisp evening walks.",
    overviewParagraphs: [
      "Sitting around 1,500 metres in the Benguet mountains, Baguio has been the Philippines' favorite cool-weather escape for generations. Beyond classic parks, the city has blossomed into a creative hub packed with specialty coffee roasters, thrift shops, galleries, and Cordillera cuisine.",
      "For solo travellers, Baguio is remarkably easy to navigate by foot, jeepney, or metered taxi. It also doubles as the cleanest staging point for northern Luzon trips to La Union, Sagada, Banaue, and Mount Pulag.",
    ],
    landmarks: [
      {
        name: "BenCab Museum",
        area: "Tuba (15 min from town)",
        category: "Art & Culture",
        summary:
          "Acclaimed contemporary art museum and eco-garden overlooking a quiet green valley with a hillside café.",
        tip: "Pair with morning fog and allow 2 hours to explore the galleries and garden farm.",
      },
      {
        name: "Camp John Hay",
        area: "South Baguio",
        category: "Pine Forest",
        summary:
          "Sprawling forested former hill station with shaded yellow-trail walks, coffee spots, and historic cottages.",
        tip: "The Yellow Trail is a safe, peaceful solo morning walk right inside the city.",
      },
      {
        name: "Session Road & Burnham Park",
        area: "City Centre",
        category: "Urban Heart",
        summary:
          "Walkable downtown spine lined with indie bookshops, bakeries, cafés, and evening park strolls.",
        tip: "On Sundays, upper Session Road opens as a lively pedestrian promenade for buskers and local crafts.",
      },
      {
        name: "Baguio Public Market & Night Market",
        area: "Harrison Road / Magsaysay",
        category: "Food & Finds",
        summary:
          "Daytime produce halls brimming with fresh strawberries and coffee beans; Harrison Road turns into a famous ukay-ukay (thrift) and street-food market at night.",
        tip: "Bring small PHP bills and a warm jacket—temperatures often drop below 15°C after dark.",
      },
    ],
    activities: [
      {
        title: "Specialty Café & Art Gallery Crawl",
        format: "Great Solo",
        duration: "Full day",
        description:
          "Combine Ili-Likha Artists Village, Mt. Cloud Bookshop, and independent Benguet coffee bars at your own pace.",
      },
      {
        title: "Yellow Trail Forest Walk",
        format: "Great Solo",
        duration: "1.5 hours",
        description:
          "Gentle looped hike beneath towering Benguet pines inside Camp John Hay.",
      },
      {
        title: "La Trinidad Strawberry Farm & Bell Church",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Short jeepney or taxi north to browse fresh highland produce and vibrant terraced flower hills.",
      },
      {
        title: "Shared Transfer to Mount Pulag or Sagada",
        format: "Better with a Crew",
        duration: "Day / Overnight",
        description:
          "Most sunrise treks to Mount Pulag's sea of clouds depart from Baguio in the late evening.",
      },
    ],
    whereToStay: [
      {
        name: "Session Road / Burnham",
        vibe: "Walkable & lively",
        bestFor: "First-timers without a car",
        description:
          "Steps from cafes, markets, bus-terminal taxis, and restaurants—great for short solo stays.",
      },
      {
        name: "Camp John Hay / Loakan",
        vibe: "Quiet & leafy",
        bestFor: "Restful mornings in the pines",
        description:
          "Boutique lodges and forest views away from downtown traffic noise.",
      },
      {
        name: "Leonard Wood / Teacher's Camp",
        vibe: "Heritage & calm",
        bestFor: "Remote workers & cafés",
        description:
          "Easy access to Botanical Garden, Wright Park, and relaxed neighbourhood bakeries.",
      },
    ],
    localFood: [
      {
        dish: "Cordillera Coffee & Ube Jam",
        note: "Locally grown Benguet arabica paired with Good Shepherd's beloved purple yam jam.",
      },
      {
        dish: "Strawberry Taho",
        note: "Warm silken tofu topped with sago pearls and sweet Baguio strawberry syrup.",
      },
      {
        dish: "Tapuy & Smoked Mountain Meats",
        note: "Artisanal rice wine and heritage dishes like etag featured at contemporary Cordillera kitchens.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Downtown, Session Road & Night Market",
        plan: "Check in, grab Benguet coffee, wander Ili-Likha and Burnham Park, and browse Harrison Road Night Market.",
      },
      {
        day: "Day 2",
        title: "Pine Trails & BenCab Museum",
        plan: "Morning walk on the Yellow Trail, hearty highland lunch, and afternoon galleries at BenCab Museum.",
      },
      {
        day: "Day 3",
        title: "Public Market & Onward Route",
        plan: "Pick up fresh beans or strawberry treats before heading down to La Union's coast or deeper north to Sagada.",
      },
    ],
    logistics: {
      gettingThere:
        "Victory Liner and Genesis JoyBus run frequent express buses from Manila (Cubao/Pasay, ~4.5–5.5 hrs) and Clark Airport (~3.5 hrs). Direct buses also link Baguio with La Union (~2 hrs) and Sagada (~6 hrs).",
      gettingAround:
        "White metered taxis are honest and affordable; GrabTaxi also operates. Downtown is best explored on foot during off-peak hours to skip hill traffic.",
      bestTime:
        "November to February is crisp and chilly (12–21°C); February hosts the vibrant Panagbenga Flower Festival. Avoid peak holiday weekends if you dislike heavy traffic.",
      connectivity:
        "Reliable 4G/5G across the city and strong Wi-Fi inside indie cafés and boutique hotels—great for remote-working solo travellers.",
      cashAndAtms:
        "Widespread ATMs, GCash, and card terminals in malls and cafés; carry small cash for taxis, jeepneys, and the public market.",
      medicalAndSafety:
        "Well-equipped hospitals including Baguio General Hospital and Notre Dame de Chartres. Stay aware in dense night-market crowds and wear a jacket against sudden mountain fog.",
      localTip:
        "Pair Baguio with La Union (just 2 hours down the mountain road) for a effortless pines-to-surf solo weekend.",
    },
    soloFitSummary:
      "One of the safest, most walkable urban escapes in the Philippines—great for solo café hopping, remote work, and northern transit.",
    budgetNote:
      "Comfortable stays, great cafés, and metered taxis typically run £28–£52/day.",
  },

  "la-union": {
    idealStay: "2 – 4 days",
    bestMonths: "Oct – Mar (peak surf) · Apr – May (calm beach)",
    entryHub: "Manila (MNL) or Clark (CRK) bus to San Juan",
    pace: "Social · Surf & sunsets",
    overviewHeadline:
      "Easy longboard waves, specialty coffee, and effortless solo sunsets.",
    overviewParagraphs: [
      "Affectionately called 'Elyu', the stretch around San Juan in La Union is Northern Luzon's liveliest surf and creative beach town. A compact coastal strip connects beginner-friendly waves with hostel rooftops, vinyl bars, ceramic studios, and Manila-calibre brunch cafés.",
      "Because everything lines a single walkable highway along Urbiztondo Beach, meeting fellow travellers happens naturally—whether in a morning surf lesson or sharing sunset drinks along the sand.",
    ],
    landmarks: [
      {
        name: "Urbiztondo Beach (The Point)",
        area: "San Juan",
        category: "Surf Break",
        summary:
          "Consistent sandy-bottom waves right in front of local cafés and surf schools, ideal for first-timers and longboarders.",
        tip: "Book your first lesson early morning before onshore winds and weekend crowds build.",
      },
      {
        name: "Tangadan Falls",
        area: "San Gabriel (35 min inland)",
        category: "Waterfall",
        summary:
          "Two-tiered emerald swimming basin framed by limestone cliffs and jungle trails.",
        tip: "Go with a registered local guide from the municipal jump-off; early weekdays are peaceful.",
      },
      {
        name: "Luna Pebble Beach & Watchtower",
        area: "Luna (45 min north)",
        category: "Heritage Coast",
        summary:
          "Calm shoreline of smooth rounded pebbles backed by a centuries-old Spanish coastal watchtower and Bahay na Bato.",
        tip: "Lovely slow-afternoon road trip if you want a quieter change of scenery from San Juan.",
      },
      {
        name: "Immuki Island Tidal Pools",
        area: "Balaoan (45 min north)",
        category: "Tidal Lagoons",
        summary:
          "Small cluster of clear coral lagoons just off a mangrove shore—best at low-to-mid tide.",
        tip: "Bring aqua shoes and pair with Luna Watchtower in a single half-day trip.",
      },
    ],
    activities: [
      {
        title: "Beginner Longboard Surf Session",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Local surf instructors pair solo learners one-on-one at Urbiztondo or Monaliza Point.",
      },
      {
        title: "Café, Pottery & Vinyl Bar Hop",
        format: "Great Solo",
        duration: "Afternoon – Evening",
        description:
          "Walk straight along the San Juan strip between indie roasters, handmade ceramics, and sunset decks.",
      },
      {
        title: "Tangadan Falls Day Hike",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Share a tricycle or jeepney inland for cliff-side swims and lunch at the lower basin.",
      },
      {
        title: "North Coast Scooter Loop",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Cruise north to Balaoan's Immuki pools, Luna's pebble beach, and Namacpacan Church.",
      },
    ],
    whereToStay: [
      {
        name: "Urbiztondo Surf Strip",
        vibe: "Walkable & social",
        bestFor: "First-time solo surfers",
        description:
          "Hostels, boutique surf inns, and cafés right across from the waves—zero transport needed.",
      },
      {
        name: "Monaliza / South San Juan",
        vibe: "Breezy & calmer",
        bestFor: "Light sleepers who still walk to town",
        description:
          "Slightly quieter stretch just south of the busiest nightlife cluster.",
      },
      {
        name: "San Fernando / Bauang Coast",
        vibe: "Local & spacious",
        bestFor: "Mid-week workations",
        description:
          "Calm resorts and wider beachfront stays 15–20 minutes south of San Juan.",
      },
    ],
    localFood: [
      {
        dish: "Bagnet & Ilocos Empanada",
        note: "Crispy pork belly and bright orange rice-dough turnovers found throughout the coastal strip.",
      },
      {
        dish: "Halo-Halo & Local Coffee",
        note: "Refreshing shaved ice bowls by day and single-origin espresso bars around every corner.",
      },
      {
        dish: "Grilled Seafood & Sinigang",
        note: "Casual carinderias and beachfront grills serving fresh daily catch at sunset.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Check In, Sunset Surf & Strip Dinner",
        plan: "Drop your bag in Urbiztondo, catch golden-hour light on the beach, and join communal dinner or live music.",
      },
      {
        day: "Day 2",
        title: "Dawn Waves & Tangadan Falls",
        plan: "Morning surf lesson, brunch at a local roaster, and afternoon swim inland at Tangadan Falls.",
      },
      {
        day: "Day 3",
        title: "North Coast Side Trip",
        plan: "Quiet morning at Immuki Island and Luna Watchtower before catching an afternoon bus back to Manila or up to Baguio.",
      },
    ],
    logistics: {
      gettingThere:
        "Partas, Victory Liner, and Genesis run direct air-conditioned buses from Manila (Cubao/Pasay, ~5–6 hrs) straight past Urbiztondo Beach in San Juan. Also 2 hrs downhill from Baguio.",
      gettingAround:
        "Walkable along the San Juan beach strip. Tricycles handle nearby hops; scooters can be rented with a valid license.",
      bestTime:
        "October to March brings the best surf swell and cooler evenings. Weekdays are noticeably calmer and cheaper than Friday–Sunday Manila rushes.",
      connectivity:
        "Strong 4G/5G along the main highway and fibre Wi-Fi at most surf hostels and cafés.",
      cashAndAtms:
        "ATMs sit in San Juan town proper and San Fernando; many trendy cafés accept GCash/cards, while surf instructors and tricycles are cash-only.",
      medicalAndSafety:
        "Well-lit main strip; note the highway gets busy with fast buses—look both ways crossing to the beach. Main hospital is in nearby San Fernando (~20 min).",
      localTip:
        "Visit Sunday night to Wednesday for the exact same surf and cafés at half the weekend crowd.",
    },
    soloFitSummary:
      "Possibly the easiest weekend solo trip from Manila—high social energy, friendly local surf community, and everything within walking distance.",
    budgetNote:
      "Hostels and mid-range beach inns plus surf lessons average £30–£58/day.",
  },

  legazpi: {
    idealStay: "3 – 4 days",
    bestMonths: "Feb – May (clearest Mayon views)",
    entryHub: "Bicol International Airport (DRP)",
    pace: "Active · Volcanoes & food",
    overviewHeadline:
      "Chase clear sunrise views of the world's most symmetrical volcano.",
    overviewParagraphs: [
      "Dominated by Mayon Volcano's breathtaking cone, Legazpi City is a friendly, relaxed gateway to the Bicol Peninsula. Mornings frequently reveal the peak in dramatic clarity before clouds wrap around the summit by late morning.",
      "Beyond volcano ATV trails and Cagsawa Ruins, solo travellers love Legazpi for fiery coconut-milk cuisine, warm coastal parks, and easy land links to Donsol's eco-friendly whale shark sanctuary or Sorsogon's southern beaches.",
    ],
    landmarks: [
      {
        name: "Mayon Volcano & Cagsawa Ruins",
        area: "Daraga (20 min from Legazpi)",
        category: "Iconic Landmark",
        summary:
          "18th-century stone bell tower framed directly against Mayon's towering volcanic cone.",
        tip: "Arrive between 6:00 and 7:30 AM for the highest chance of a completely cloud-free peak.",
      },
      {
        name: "Daraga Church (Nuestra Señora de la Porteria)",
        area: "Daraga Hill",
        category: "Heritage Church",
        summary:
          "Ornate volcanic-stone Baroque church perched above the town with sweeping Mayon views.",
        tip: "Combine with Cagsawa Ruins on a single cool morning tricycle or jeepney loop.",
      },
      {
        name: "Sumlang Lake & Quitinday Green Hills",
        area: "Camalig",
        category: "Scenic Views",
        summary:
          "Bamboo-raft lake reflections of Mayon and rolling emerald cone hills reminiscent of Bohol.",
        tip: "Easy half-day combo with spicy pinangat lunch in Camalig town.",
      },
      {
        name: "Legazpi Boulevard & Embarcadero",
        area: "Albay Gulf",
        category: "Waterfront Walk",
        summary:
          "Breezy seaside promenade with local street snacks, sunrise joggers, and a sweeping silhouette of Mayon behind the bay.",
        tip: "Safe, well-lit spot for an evening solo stroll with bay views.",
      },
    ],
    activities: [
      {
        title: "Mayon Lava Trail ATV Ride",
        format: "Better with a Crew",
        duration: "2 – 3 hours",
        description:
          "Guided off-road buggy ride across dry gullies and old solidified lava boulders at the foot of Mayon.",
      },
      {
        title: "Bicol Heritage & Food Crawl",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Sample Bicol Express, laing, pinangat, and famous sili (chilli) ice cream across Legazpi and Daraga.",
      },
      {
        title: "Donsol Whale Shark Day Trip",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Travel 1.5 hrs west to Donsol (Nov–Jun peak) for eco-regulated snorkelling with gentle butanding whale sharks.",
      },
      {
        title: "Sunrise Walk at Legazpi Boulevard",
        format: "Great Solo",
        duration: "1 hour",
        description:
          "Watch dawn light ignite Mayon's east slope directly from the waterfront park.",
      },
    ],
    whereToStay: [
      {
        name: "Legazpi City Centre / Boulevard",
        vibe: "Walkable & breezy",
        bestFor: "First-timers & restaurants",
        description:
          "Close to malls, Grab pickups, coffee shops, and sunrise walks along the bay.",
      },
      {
        name: "Daraga Ridge",
        vibe: "Scenic & historic",
        bestFor: "Close access to Cagsawa & airport",
        description:
          "Convenient to Bicol International Airport (DRP) with great views toward the volcano slopes.",
      },
      {
        name: "Camalig Foothills",
        vibe: "Quiet & rural",
        bestFor: "Slow countryside mornings",
        description:
          "Laid-back base right beside Sumlang Lake and traditional Bicolano kitchens.",
      },
    ],
    localFood: [
      {
        dish: "Bicol Express & Laing",
        note: "Rich, creamy coconut-milk stews simmered with green/red chillies, taro leaves, and savoury shrimp paste.",
      },
      {
        dish: "Sili Ice Cream",
        note: "Signature Legazpi dessert combining creamy ice cream with a gentle (or fiery) chilli kick.",
      },
      {
        dish: "Pinangat",
        note: "Camalig specialty—spiced taro parcels steamed gently in rich coconut cream.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Boulevard & Sili Ice Cream",
        plan: "Land at DRP, settle in near the boulevard, enjoy evening bay strolls and classic Bicolano dinner.",
      },
      {
        day: "Day 2",
        title: "Cagsawa, Daraga & Mayon ATV",
        plan: "Early sunrise at Cagsawa Ruins, Daraga Church, guided lava-trail ATV, and Sumlang Lake raft views.",
      },
      {
        day: "Day 3",
        title: "Donsol or Quitinday Hills",
        plan: "Head to Donsol in season for whale sharks, or explore Camalig's green hills and Hoyop-Hoyopan Cave.",
      },
    ],
    logistics: {
      gettingThere:
        "Daily direct flights from Manila and Cebu land at Bicol International Airport (DRP), ~25–30 minutes from Legazpi City. Overnight buses also run from Manila (~11–13 hrs).",
      gettingAround:
        "GrabCar works reliably around Legazpi/Daraga alongside tricycles and modern jeepneys. For Camalig or Donsol, split a private car/van or take public UV Express vans.",
      bestTime:
        "March to May offers the driest weather and clearest volcano sightings. Always monitor PHIVOLCS volcanic alerts before heading near permanent danger zones.",
      connectivity:
        "Strong 4G/5G across Legazpi and Daraga; patchier signal deeper in Camalig caves or rural Sorsogon roads.",
      cashAndAtms:
        "Plentiful ATMs and card terminals in city malls; bring PHP cash for ATV guides, tricycles, and ruin entry fees.",
      medicalAndSafety:
        "Safe, friendly city with full regional hospitals (Bicol Regional Hospital). Respect PHIVOLCS exclusion zones—never attempt unguided summit climbs.",
      localTip:
        "Set a 5:30 AM alarm on your clearest morning—Mayon often hides completely behind afternoon clouds.",
    },
    soloFitSummary:
      "Affordable, calm, and richly distinctive—a standout non-beach contrast stop with one of Asia's most iconic views.",
    budgetNote:
      "City stays, local food, and transit average £26–£48/day (ATV tours extra).",
  },

  tagaytay: {
    idealStay: "1 – 2 days",
    bestMonths: "Nov – Apr",
    entryHub: "Manila (MNL) road transfer (2 hrs)",
    pace: "Slow · Cool ridge views",
    overviewHeadline:
      "Breezy caldera mornings just two hours south of Manila.",
    overviewParagraphs: [
      "Perched along the cool rim of the ancient Taal caldera, Tagaytay is the quickest reset from Manila's urban buzz. Misty mornings reveal sweeping views of Taal Lake and the active volcano island rising in the centre.",
      "Solo travellers come here to slow down—sipping kapeng barako coffee, enjoying steaming bowls of bulalo, browsing weekend art gardens, and pairing a night on the ridge with nearby historic towns or Batangas beaches.",
    ],
    landmarks: [
      {
        name: "Taal Ridge Viewpoints",
        area: "Aguinaldo Highway / Mahogany Ridge",
        category: "Scenic Viewpoint",
        summary:
          "Panoramic vistas directly across Taal Lake to the volcanic crater island below.",
        tip: "Choose a quieter weekday morning café terrace rather than crowded weekend roadside parks.",
      },
      {
        name: "People's Park in the Sky",
        area: "Sungay East",
        category: "Lookout",
        summary:
          "Highest point along the Tagaytay ridge offering 360-degree views of Taal Lake, Laguna de Bay, and Mount Makiling.",
        tip: "Bring a light windbreaker—morning breezes are brisk up top.",
      },
      {
        name: "Puzzle Mansion & Museo Orlina",
        area: "Tagaytay City",
        category: "Art & Culture",
        summary:
          "Sculptural glass-art museum by Ramon Orlina alongside quirky indoor collections perfect for rainy afternoons.",
        tip: "Museo Orlina's rooftop deck also delivers one of the calmest views of Taal Lake.",
      },
      {
        name: "Caleruega & Sonya's Garden",
        area: "Nasugbu / Alfonso Border",
        category: "Gardens & Architecture",
        summary:
          "Hilltop brick chapel and lush botanical dining garden surrounded by quiet countryside roads.",
        tip: "Ideal half-day detour west if you want to skip highway traffic.",
      },
    ],
    activities: [
      {
        title: "Kapeng Barako Café Morning",
        format: "Great Solo",
        duration: "2 – 3 hours",
        description:
          "Settle into a ridge-side terrace with bold Batangas coffee and a book overlooking the lake.",
      },
      {
        title: "Museo Orlina & Local Art Stop",
        format: "Great Solo",
        duration: "1.5 hours",
        description:
          "Browse world-class glass sculptures and take in calm views without rush.",
      },
      {
        title: "Mahogany Market Bulalo Lunch",
        format: "Great Solo",
        duration: "1 hour",
        description:
          "Try Tagaytay's signature bone-marrow beef soup at the bustling upstairs market eateries.",
      },
      {
        title: "Day Loop to Nasugbu or Taal Heritage Town",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Descend past the ridge to explore historic Spanish-era houses in Taal town or swim along Batangas' coast.",
      },
    ],
    whereToStay: [
      {
        name: "Mahogany / Kaybagal Ridge",
        vibe: "Classic & panoramic",
        bestFor: "Direct Taal views & markets",
        description:
          "Central stretch close to bulalo eateries, ridge cafés, and public bus drop-offs.",
      },
      {
        name: "Alfonso / Mendez Hills",
        vibe: "Leafy & tranquil",
        bestFor: "Quiet garden retreats",
        description:
          "Cool countryside villas and coffee farms just west of busy highway traffic.",
      },
      {
        name: "Silang / Tagaytay-Sta. Rosa Edge",
        vibe: "Modern & airy",
        bestFor: "Easy expressway access from Manila",
        description:
          "Boutique hotels and farm-to-table cafés minutes off the highway.",
      },
    ],
    localFood: [
      {
        dish: "Bulalo",
        note: "Rich slow-simmered beef shank and marrow soup packed with corn and sweet cabbage—built for cool ridge weather.",
      },
      {
        dish: "Kapeng Barako",
        note: "Bold, aromatic Liberica coffee grown across neighbouring Batangas highlands.",
      },
      {
        dish: "Fresh Buko Pie & Tarts",
        note: "Warm young-coconut custard pies famous along the southern road home to Manila.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Ridge Coffee, Bulalo & Sunset",
        plan: "Morning bus from Manila, settle near the ridge, slow bulalo lunch, Museo Orlina, and sunset coffee over Taal Lake.",
      },
      {
        day: "Day 2",
        title: "Cool Morning & Countryside Detour",
        plan: "Sunrise viewpoint walk, detour to Caleruega or Taal Heritage Town, and afternoon ride back to Manila before rush hour.",
      },
    ],
    logistics: {
      gettingThere:
        "Frequent buses depart Manila (PITX / Pasay) directly to Tagaytay Olivarez (~2 hrs). Private car or Grab rides from southern Metro Manila take ~1.5–2 hrs off-peak.",
      gettingAround:
        "Public jeepneys and tricycles run along Aguinaldo Highway. For spread-out garden stops like Caleruega, a hired tricycle/car is simplest.",
      bestTime:
        "November to April offers cool air and clear lake visibility; avoid Saturday–Sunday peak afternoon highway traffic if possible.",
      connectivity:
        "Strong 4G/5G and dependable café Wi-Fi throughout Tagaytay proper.",
      cashAndAtms:
        "Cards and GCash widely accepted at ridge cafés and hotels; bring PHP cash for Mahogany Market, jeepneys, and tricycles.",
      medicalAndSafety:
        "Calm, safe highland town with clinics and Tagaytay Medical Center. Note that boat trips onto Taal Volcano Island itself remain restricted when PHIVOLCS alerts are active—enjoy the views safely from the ridge.",
      localTip:
        "Go mid-week if you can: Tuesday through Thursday feels serene and cuts travel time from Manila in half.",
    },
    soloFitSummary:
      "Effortless first-stop reset right after landing in Manila—cool weather, easy buses, and zero logistical stress.",
    budgetNote:
      "Day trips or cosy ridge stays typically sit around £26–£50/day.",
  },

  "port-barton": {
    idealStay: "3 – 5 days",
    bestMonths: "Dec – May",
    entryHub: "Puerto Princesa (PPS) or El Nido (ENI) van",
    pace: "Slow · Calm bay & reefs",
    overviewHeadline:
      "Palawan's quieter soul—calm turquoise bays, turtles, and barefoot sunsets.",
    overviewParagraphs: [
      "Tucked between Puerto Princesa and El Nido, Port Barton feels like El Nido a decade ago: a gentle curve of palm-lined sand, wooden bangkas resting in glassy water, and evenings lit softly by beachfront lanterns rather than late-night clubs.",
      "Solo travellers routinely stay longer than planned. Small shared boat trips visit vibrant reefs and sea-turtle feeding grounds, while inland scooters reach shaded waterfalls and quiet nearby coves like Coconut and White Beach.",
    ],
    landmarks: [
      {
        name: "Port Barton Bay & Sunset Shore",
        area: "Village Front",
        category: "Main Beach",
        summary:
          "Calm, swimmable golden bay framed by green headlands and fiery west-facing sunsets.",
        tip: "Stay near the southern end of the bay for slightly quieter evenings.",
      },
      {
        name: "German Island (Inaladelan)",
        area: "Island-Hopping Route",
        category: "Reef & Sandbar",
        summary:
          "White-sand islet surrounded by clear snorkelling reefs frequented by green sea turtles.",
        tip: "Part of the standard shared boat tour—pack reef-safe sunscreen and water shoes.",
      },
      {
        name: "White Beach & Coconut Beach",
        area: "South Coast Peninsula",
        category: "Hidden Beach",
        summary:
          "Two tranquil palm-fringed coves reachable by short boat hop, scooter, or scenic forest walk.",
        tip: "Head to White Beach mid-afternoon with snacks and a book; bring small entrance cash.",
      },
      {
        name: "Pamuayan Falls",
        area: "Inland Forest",
        category: "Waterfall",
        summary:
          "Peaceful jungle waterfall reached by a shaded walk through local farmland.",
        tip: "Easy morning outing paired with a chilled afternoon swim back in the bay.",
      },
    ],
    activities: [
      {
        title: "Full-Day Reef & Turtle Island Hopping",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Visit Twin Reef, Exotic Island, Starfish Sandbar, and German Island with freshly grilled beachfront lunch.",
      },
      {
        title: "Kayak Across to Coconut & White Beach",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Calm morning waters make paddling south along the headland relaxing and rewarding.",
      },
      {
        title: "Pamuayan Falls Forest Walk",
        format: "Great Solo",
        duration: "3 hours",
        description:
          "Cool shaded jungle trail leading straight to a freshwater plunge pool.",
      },
      {
        title: "Beachfront Bonfire & Sunset Dinner",
        format: "Great Solo",
        duration: "Evening",
        description:
          "Small village cafés and hostels make it effortless to chat with fellow solo travellers right after sunset.",
      },
    ],
    whereToStay: [
      {
        name: "Central Bayfront",
        vibe: "Walkable & social",
        bestFor: "Easy boat pickups & cafés",
        description:
          "Everything within a 5-minute sandy walk—hostels, dive shops, and sunset bars.",
      },
      {
        name: "South End / Itaytay Beach",
        vibe: "Relaxed & serene",
        bestFor: "Quieter boutique bungalows",
        description:
          "Soft sand and swaying palms a short stroll south of the main eateries.",
      },
      {
        name: "White Beach Area",
        vibe: "Remote & unplugged",
        bestFor: "Total digital detox",
        description:
          "Basic beachfront cottages reached by boat or motorbike—bring cash and offline playlists.",
      },
    ],
    localFood: [
      {
        dish: "Grilled Catch & Kinilaw",
        note: "Freshly caught reef fish seared over coconut husks with lime, ginger, and rice.",
      },
      {
        dish: "Mango Shakes & Smoothie Bowls",
        note: "Small breezy village cafés blend sweet ripe mangoes right on the sand.",
      },
      {
        dish: "Homemade Curry & Carinderia Plates",
        note: "Generous, comforting meals at family-run roadside eateries tucked behind the beach.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive & Barefoot Sunset",
        plan: "Shared van from Puerto Princesa or El Nido, check in, rent a snorkel mask, and catch sunset on Itaytay Beach.",
      },
      {
        day: "Day 2",
        title: "Turtle Reefs & Island Hopping",
        plan: "Classic full-day shared bangka hitting Twin Reef, Starfish Sandbar, and German Island.",
      },
      {
        day: "Day 3",
        title: "Pamuayan Falls & White Beach",
        plan: "Cool morning walk to the waterfall followed by a slow afternoon swim at Coconut and White Beach.",
      },
    ],
    logistics: {
      gettingThere:
        "Shared air-conditioned vans run daily from Puerto Princesa (~3 hrs) and El Nido (~3.5–4 hrs). San Vicente Airport (SWL) is also nearby.",
      gettingAround:
        "The village itself is flat and completely walkable. Scooters and local tricycles handle trips to waterfalls and neighbouring coves.",
      bestTime:
        "December to May brings calm glassy seas for boat tours and snorkelling. Note: occasional village power outages still happen, though most stays have solar/backup generators.",
      connectivity:
        "Smart generally outperforms Globe around the bay; several cafés now run Starlink Wi-Fi, though signal fades quickly outside the village.",
      cashAndAtms:
        "Bring enough PHP cash from Puerto Princesa or El Nido—ATMs are scarce/often empty, and only select cafés accept cards.",
      medicalAndSafety:
        "Small barangay clinic handles minor issues; major hospitals are ~3 hrs away in Puerto Princesa. Carry mosquito repellent and travel insurance.",
      localTip:
        "Slot Port Barton right between Puerto Princesa and El Nido to break up the long overland van ride with three peaceful days.",
    },
    soloFitSummary:
      "A top-tier solo haven—warm village scale, easy social dinners, gentle waters, and zero big-resort overwhelm.",
    budgetNote:
      "Relaxed beachfront stays, carinderia meals, and shared tours average £28–£48/day.",
  },

  dumaguete: {
    idealStay: "3 – 5 days",
    bestMonths: "Nov – Jun",
    entryHub: "Sibulan Airport (DGT) or Cebu ferry",
    pace: "Easy · Town & reef sanctuary",
    overviewHeadline:
      "A gentle coastal university town opening onto world-class coral reefs.",
    overviewParagraphs: [
      "Nicknamed the 'City of Gentle People', Dumaguete is relaxed, walkable, and unusually welcoming for solo travellers. Shade-lined Rizal Boulevard hums gently at dusk with students, street food, and sea breezes looking straight out toward Siquijor.",
      "Its superpower is proximity: within 45 minutes you can snorkel beside wild sea turtles at Apo Island, hike to misty mountain waterfalls in Valencia, explore twin crater lakes, or hop a 45-minute fast ferry across to Siquijor.",
    ],
    landmarks: [
      {
        name: "Apo Island Marine Sanctuary",
        area: "Off Dauin Coast (45 min boat)",
        category: "Marine Sanctuary",
        summary:
          "Globally celebrated community-protected coral reef famous for effortless shallow-water encounters with green sea turtles.",
        tip: "Hire a licensed local guide at the sanctuary desk and keep a respectful distance from turtles without touching.",
      },
      {
        name: "Rizal Boulevard",
        area: "Dumaguete Waterfront",
        category: "Promenade",
        summary:
          "Historic seafront avenue anchored by Silliman University, heritage cafés, and sunset street stalls.",
        tip: "Drop by around 5:00 PM for tempura snacks, cool breezes, and golden light over the strait.",
      },
      {
        name: "Casaroro Falls & Valencia Hot Springs",
        area: "Valencia Highlands (30 min inland)",
        category: "Nature & Waterfalls",
        summary:
          "Dramatic 30-metre narrow canyon waterfall paired with volcanic sulphur pools and cool mountain cafés—or venture further southwest to wide curtain-like Niludhan Falls.",
        tip: "Note the steep stairs at Casaroro—wear sturdy sandals or trainers.",
      },
      {
        name: "Balinsasayao Twin Lakes",
        area: "Sibulan Mountains",
        category: "Crater Lakes",
        summary:
          "Misty emerald highland lakes surrounded by protected forest—quiet, cool, and ideal for kayaking.",
        tip: "Best paired with a morning scooter ride or shared driver before midday clouds thicken.",
      },
    ],
    activities: [
      {
        title: "Apo Island Sea-Turtle Snorkel or Dive",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a boat transfer from Malatapay or book through a Dauin dive shop for crystal reefs and turtle sightings.",
      },
      {
        title: "Rizal Boulevard Café & Silvanas Walk",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Tour historic Silliman campus, pick up Sans Rival's famous frozen silvanas, and stroll the seawall.",
      },
      {
        title: "Valencia Sunday Market & Waterfalls",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Cool mountain morning combining local brunch stalls, Pulangbato Falls, and steaming hot springs.",
      },
      {
        title: "Fast-Ferry Jump to Siquijor",
        format: "Great Solo",
        duration: "45 min ferry",
        description:
          "Multiple daily ferries make pairing Dumaguete and Siquijor effortless without flying.",
      },
    ],
    whereToStay: [
      {
        name: "Rizal Boulevard / Downtown",
        vibe: "Walkable & social",
        bestFor: "Solo foodies & ferry hops",
        description:
          "Cafés, bakeries, banks, and the port all within a breezy 10-minute radius.",
      },
      {
        name: "Dauin Coast (South)",
        vibe: "Quiet & dive-focused",
        bestFor: "Divers & direct Apo Island boats",
        description:
          "Black-sand marine-reserve coast lined with boutique dive resorts and calm sea views.",
      },
      {
        name: "Valencia Foothills",
        vibe: "Cool & leafy",
        bestFor: "Slow highland stays",
        description:
          "Refreshing inland breeze just 20–25 minutes uphill from downtown.",
      },
    ],
    localFood: [
      {
        dish: "Silvanas & Sans Rival",
        note: "Dumaguete's iconic buttery cashew-meringue cookies from Sans Rival Bistro—buy a chilled box to share.",
      },
      {
        dish: "Boulevard Tempura & Balut",
        note: "Beloved late-afternoon street snacks sold along Rizal Boulevard at sunset.",
      },
      {
        dish: "Budbud Kabog",
        note: "Sweet millet-rice parcels wrapped in banana leaf, perfect alongside morning hot chocolate.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Silliman & Sunset Boulevard",
        plan: "Land at DGT, stroll Rizal Boulevard, taste silvanas, and explore relaxed evening dining spots.",
      },
      {
        day: "Day 2",
        title: "Apo Island Marine Sanctuary",
        plan: "Early trip south to Malatapay/Dauin for a full reef day snorkelling or diving alongside sea turtles.",
      },
      {
        day: "Day 3",
        title: "Valencia Waterfalls & Hot Springs",
        plan: "Head inland to Casaroro Falls, Pulangbato, and steaming sulphuric pools before catching the ferry to Siquijor.",
      },
    ],
    logistics: {
      gettingThere:
        "Daily flights from Manila and Cebu land at Sibulan Airport (DGT), 10 min from town. Fast ferries also connect directly from Siquijor (~45–50 min) and Bohol (~2 hrs).",
      gettingAround:
        "Easy-to-hail tricycles (pedicabs) run everywhere downtown for modest fixed fares; buses go south to Malatapay/Dauin for Apo Island boats.",
      bestTime:
        "November to June gives the calmest sea crossings to Apo Island and clearest visibility underwater.",
      connectivity:
        "Reliable 4G/5G across Dumaguete and Dauin; weaker signal up at Twin Lakes and parts of Apo Island.",
      cashAndAtms:
        "Abundant ATMs and modern supermarkets in town; carry PHP cash for tricycles, Apo Island environmental fees, and boat transfers.",
      medicalAndSafety:
        "Reputable hospitals (Silliman Medical Center) right in town and one of the safest, friendliest everyday atmospheres in the Visayas.",
      localTip:
        "Combine Dumaguete + Siquijor + Bohol into a single seamless Visayas ferry triangle.",
    },
    soloFitSummary:
      "Unbeatable value, warm community atmosphere, great medical access, and effortless day-trip variety.",
    budgetNote:
      "Comfortable stays, great cafés, and local meals average £25–£45/day.",
  },

  malapascua: {
    idealStay: "3 – 4 days",
    bestMonths: "Dec – May",
    entryHub: "Mactan-Cebu Airport (CEB) → Maya Port",
    pace: "Slow · Car-free dive island",
    overviewHeadline:
      "No cars, powdery coves, and dawn dives with thresher sharks.",
    overviewParagraphs: [
      "Floating quietly off Cebu's northern tip, Malapascua is small enough to walk across in an hour and has zero cars. It earned global fame as the only place where scuba divers can reliably see graceful pelagic thresher sharks at dawn—almost every single morning of the year.",
      "Even if you aren't certified yet, Malapascua rewards solo travellers with uncrowded sandy coves, friendly sunset bars along Bounty Beach, and easy boat trips out to Kalanggaman Island's sweeping white sandbar.",
    ],
    landmarks: [
      {
        name: "Kimud Shoal & Monad Shoal",
        area: "Offshore Dive Sites",
        category: "World-Class Diving",
        summary:
          "Shallow seamounts where oceanic thresher sharks glide up at sunrise to visit cleaner wrasse stations.",
        tip: "Book the 4:30–5:00 AM boat launch with a reputable PADI/SSI shop the evening before.",
      },
      {
        name: "Bounty Beach",
        area: "South Coast",
        category: "Main Beach",
        summary:
          "Long powdery white-sand arc lined with dive centres, breezy cafés, and wooden bangkas.",
        tip: "Walk to the quieter western curve for peaceful morning swims.",
      },
      {
        name: "Langob Beach",
        area: "North Tip",
        category: "Quiet Cove",
        summary:
          "Wide, calm, largely undeveloped white beach backed by palms—great for lazy afternoons.",
        tip: "Easy 30-minute walk from Bounty Beach through friendly island barangays.",
      },
      {
        name: "Kalanggaman Island Day Trip",
        area: "Leyte Strait (2 hrs by boat)",
        category: "Iconic Sandbar",
        summary:
          "Picture-perfect emerald islet stretching into a razor-thin white sandbar in open turquoise water.",
        tip: "Most dive shops run shared full-day boats including grilled lunch when seas are calm.",
      },
    ],
    activities: [
      {
        title: "Dawn Thresher Shark Dive",
        format: "Better with a Crew",
        duration: "Early morning",
        description:
          "Join a certified dive boat before sunrise for unforgettable close-range sightings of pelagic thresher sharks.",
      },
      {
        title: "Open-Water or Freedive Course",
        format: "Great Solo",
        duration: "2 – 3 days",
        description:
          "Small class sizes and warm reef shallows make Malapascua an ideal place to get certified and bond with dive buddies.",
      },
      {
        title: "Kalanggaman Sandbar Boat Trip",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Relaxed shared island crossing for swimming, reef snorkelling, and lunch beneath swaying palms.",
      },
      {
        title: "Island Perimeter Sunset Walk",
        format: "Great Solo",
        duration: "1.5 hours",
        description:
          "Follow sandy foot trails past the lighthouse, hidden cliffs, and quiet fishing villages to Logon's sunset shore.",
      },
    ],
    whereToStay: [
      {
        name: "Bounty Beach",
        vibe: "Social & convenient",
        bestFor: "Divers & solo travellers",
        description:
          "Walk straight from your room onto your morning dive boat; plenty of casual cafés and evening hangouts.",
      },
      {
        name: "Logon Village / Sunset Side",
        vibe: "Local & budget-friendly",
        bestFor: "Longer quiet stays",
        description:
          "Authentic island lanes, low-cost eateries, and uninterrupted west-facing sunset views.",
      },
      {
        name: "North / Langob End",
        vibe: "Peaceful & secluded",
        bestFor: "Unplugging completely",
        description:
          "Tiny boutique stays beside the island's calmest white-sand stretch.",
      },
    ],
    localFood: [
      {
        dish: "Fresh Grilled Tuna & Squid",
        note: "Simple seaside grills serve the morning catch alongside garlic rice and calamansi.",
      },
      {
        dish: "Visayan Pork Humba & Carinderia Fare",
        note: "Affordable, home-cooked dishes tucked inside Logon village lanes behind the beach.",
      },
      {
        dish: "Wood-Fired Pizza & Sunset Bowls",
        note: "Cosy dive-run cafés along Bounty Beach cater nicely to international solo travellers.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Bus, Boat & Island Orientation",
        plan: "Morning Ceres bus from Cebu City to Maya Port, 30-min boat to Malapascua, confirm your morning dive, and sunset drink.",
      },
      {
        day: "Day 2",
        title: "Dawn Thresher Sharks & Langob Beach",
        plan: "Early sunrise dive, hearty post-dive brunch, afternoon walk to Langob Beach and the northern lighthouse.",
      },
      {
        day: "Day 3",
        title: "Kalanggaman Island or House Reef",
        plan: "Full-day sandbar trip to Kalanggaman, or afternoon snorkelling/mandarin-fish dive along the south reef.",
      },
    ],
    logistics: {
      gettingThere:
        "From Cebu North Bus Terminal, catch a Ceres bus (or shared van) to Maya Port (~4–4.5 hrs), then a 30-minute public passenger boat straight across to Malapascua. Boats pause after dark and in rough seas.",
      gettingAround:
        "Zero cars on the island—explore on foot or by cheap habal-habal motorbike along sandy paths.",
      bestTime:
        "December to May brings calmest crossings and best underwater visibility; thresher sharks remain year-round.",
      connectivity:
        "Smart/Globe 4G works around Bounty Beach and Logon; many dive resorts provide reliable Starlink Wi-Fi.",
      cashAndAtms:
        "Bring enough PHP cash from Cebu City—island ATMs are limited/occasionally offline, though larger dive shops accept cards with a small surcharge.",
      medicalAndSafety:
        "Basic barangay health station; closest full hospital is back on Cebu mainland (Bogo City / Cebu City). Verify DAN or scuba-specific travel insurance before diving.",
      localTip:
        "Take the first bus out of Cebu City before 6:00 AM so you arrive at Maya Port with calm morning water and daylight to spare.",
    },
    soloFitSummary:
      "Intimate, friendly, car-free island where solo divers and beach-lovers blend immediately into welcoming sunset crews.",
    budgetNote:
      "Affordable village stays and eateries at £26–£48/day (add extra for scuba dives).",
  },

  bantayan: {
    idealStay: "3 – 4 days",
    bestMonths: "Feb – Jun",
    entryHub: "Cebu City → Hagnaya Port ferry",
    pace: "Slow · Beaches & scooters",
    overviewHeadline:
      "Bright white sandbars, flat coastal roads, and zero high-rise rush.",
    overviewParagraphs: [
      "Sitting just west of Malapascua across the northern tip of Cebu, Bantayan moves at half speed. Powdery white beaches, clear turquoise shallows, and warm local hospitality make it one of the Philippines' best islands for doing very little—or cruising coastal roads by scooter with nowhere urgent to be.",
      "Solo travellers love Santa Fe's walkable café strip, affordable beachfront guesthouses, and shared day boats out to Virgin Island's crystalline sandbar.",
    ],
    landmarks: [
      {
        name: "Kota Beach & Sandbar",
        area: "Santa Fe",
        category: "Main Beach",
        summary:
          "Soft powdery white sandbar curving into shallow aquamarine water right beside Santa Fe's chill cafés.",
        tip: "Walk out along the sandbar at sunrise when water is glassy and the cove is nearly empty.",
      },
      {
        name: "Virgin Island (Silion)",
        area: "Off Santa Fe (30 min boat)",
        category: "Islet Day Trip",
        summary:
          "Bright white sandbar, hammock palms, and clear turquoise swimming water ringed by gentle reef.",
        tip: "Visit early morning with a shared boat crew before midday day-trippers arrive.",
      },
      {
        name: "Ogtong Cave & Paradise Beach",
        area: "Santa Fe South",
        category: "Cave & Beach",
        summary:
          "Cool clear underground swimming cave tucked beneath coastal cliffs, minutes from quiet Paradise Beach.",
        tip: "Best enjoyed mid-afternoon when the sun heats the open shore.",
      },
      {
        name: "Omagieca Obo-ob Mangrove Garden",
        area: "Between Santa Fe & Bantayan",
        category: "Eco-Boardwalk",
        summary:
          "Elevated bamboo walkways weaving quietly through dense emerald mangroves.",
        tip: "Lovely breezy photo stop on a relaxed scooter loop toward historic Bantayan town.",
      },
    ],
    activities: [
      {
        title: "Island Scooter Loop (Santa Fe – Madridejos)",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Flat, quiet roads connect Obo-ob mangroves, 16th-century Bantayan Church, and sunset ruins at Kota Park.",
      },
      {
        title: "Virgin Island Shared Boat Day",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Split a bangka from Santa Fe with fellow travellers for sandbar swims and fresh seafood lunch.",
      },
      {
        title: "MJ Square Food Crawl",
        format: "Great Solo",
        duration: "Evening",
        description:
          "Open-air courtyard in Santa Fe lined with grilled seafood, pasta, shakes, and casual live music.",
      },
      {
        title: "Combine with Malapascua",
        format: "Great Solo",
        duration: "Easy transfer",
        description:
          "Easy northern-Cebu land hop lets you pair Bantayan's chill white beaches with Malapascua's reef diving.",
      },
    ],
    whereToStay: [
      {
        name: "Santa Fe Beachfront",
        vibe: "Walkable & breezy",
        bestFor: "First-time solo stays",
        description:
          "Direct access to Kota Beach, ferry pier, scooter rentals, and MJ Square restaurants.",
      },
      {
        name: "Bantayan Town Proper",
        vibe: "Historic & local",
        bestFor: "Markets & quiet local rhythm",
        description:
          "Centuries-old stone church, bustling seafood market, and very low everyday costs.",
      },
      {
        name: "Madridejos (North)",
        vibe: "Unhurried & scenic",
        bestFor: "Sunset seekers",
        description:
          "Quiet fishing coastline anchored by historic Kota Park ruins and wooden sea bridges.",
      },
    ],
    localFood: [
      {
        dish: "Scallops & Fresh Blue Crab",
        note: "Bantayan is famous across Cebu for ultra-fresh seafood—grilled scallops with garlic butter are a must.",
      },
      {
        dish: "Dried Fish (Danggit & Pusit)",
        note: "Island staple sold straight from Bantayan's public market for breakfast with vinegar.",
      },
      {
        dish: "Mango Shakes & Street BBQ",
        note: "Affordable evening barbecue skewers and fresh fruit shakes around MJ Square.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Ferry Arrival & Kota Sunset",
        plan: "Morning bus from Cebu City to Hagnaya Port, 1-hr RoRo ferry to Santa Fe, beach swim, and dinner at MJ Square.",
      },
      {
        day: "Day 2",
        title: "Virgin Island & Paradise Beach",
        plan: "Morning sandbar boat out to Virgin Island, afternoon chill at Paradise Beach and Ogtong Cave.",
      },
      {
        day: "Day 3",
        title: "Mangroves, Old Church & Ruins",
        plan: "Unhurried scooter loop through Obo-ob Mangroves, Bantayan's stone church, and sunset at Kota Park.",
      },
    ],
    logistics: {
      gettingThere:
        "Take a Ceres bus from Cebu North Bus Terminal to Hagnaya Port (~3.5 hrs), then a 1-hour RoRo ferry across to Santa Fe Port. Direct flights also operate seasonally.",
      gettingAround:
        "Rent a scooter or bicycle in Santa Fe, or use cheap local tricycles around town.",
      bestTime:
        "February to June offers bright sunshine and flat turquoise seas. Note: Holy Week fills up weeks in advance—book early if visiting around Easter.",
      connectivity:
        "Good 4G across Santa Fe and Bantayan Town; patchy along quiet northern coastal stretches.",
      cashAndAtms:
        "ATMs sit in Santa Fe and Bantayan Town; carry cash for Virgin Island fees, tricycles, and market seafood.",
      medicalAndSafety:
        "Very safe, relaxed island with district hospital in Bantayan Town and full tertiary care back in Cebu City.",
      localTip:
        "Skip booking a giant package tour—rent a pedal bike or scooter for effortless, low-stress exploring across the flat island.",
    },
    soloFitSummary:
      "Calm, affordable, flat, and effortlessly friendly—ideal when you want pure white beaches without Boracay's crowds.",
    budgetNote:
      "Relaxed island stays, seafood, and rentals run around £24–£44/day.",
  },

  iloilo: {
    idealStay: "3 – 5 days",
    bestMonths: "Dec – May",
    entryHub: "Iloilo International Airport (ILO)",
    pace: "Balanced · Food, heritage & islands",
    overviewHeadline:
      "Walkable heritage boulevards, legendary comfort food, and wild karst islets.",
    overviewParagraphs: [
      "Iloilo City is widely praised as one of the Philippines' most liveable, walkable, and food-loving cities. Tree-lined river esplanades, grand 19th-century mansions, and UNESCO baroque churches blend seamlessly with a warm, unhurried local welcome.",
      "Just three hours north up Panay's coast sit the dramatic Islas de Gigantes—towering limestone formations framing Cabugao Gamay's sweeping white sandbar and famously fresh scallop feasts. Together, they give solo travellers culture, culinary depth, and jaw-dropping islands in one trip.",
    ],
    landmarks: [
      {
        name: "Islas de Gigantes (Cabugao Gamay)",
        area: "Carles (3 hrs north of Iloilo)",
        category: "Karst Islands",
        summary:
          "Dramatic limestone outcrops framing a bright curving sandbar, turquoise saltwater lagoons, and quiet sea caves.",
        tip: "Stay one night near Carles/Estancia or join a full-day shared tour from Iloilo to split boat and van costs.",
      },
      {
        name: "Iloilo River Esplanade",
        area: "Iloilo City",
        category: "Walkable Promenade",
        summary:
          "Longest linear park in the Philippines—lush mangrove-lined riverside walks safe and lively from dawn through evening.",
        tip: "Ideal golden-hour solo jog or walk straight past cafés and bridges.",
      },
      {
        name: "Miagao Church (UNESCO)",
        area: "Miagao (1 hr west)",
        category: "UNESCO Heritage",
        summary:
          "Stunning 18th-century fortress church carved with tropical motifs of coconut, papaya, and guava trees.",
        tip: "Easy morning jeepney or bus ride west, paired with nearby Molo Church on the way back.",
      },
      {
        name: "Calle Real & Molo Mansion",
        area: "City Proper / Molo",
        category: "Heritage Architecture",
        summary:
          "Restored early-1900s shophouses alongside an elegant coral-stone mansion turned café and artisan craft shop.",
        tip: "Stop inside Molo Mansion for local coffee, native woven textiles, and breezy plaza views.",
      },
    ],
    activities: [
      {
        title: "Iloilo Batchoy & Pancit Molo Food Walk",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Explore La Paz Market for steaming original batchoy, visit Netong's or Deco's, and cool off with local iced coffee.",
      },
      {
        title: "Islas de Gigantes Shared Island Hopping",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Climb Cabugao Gamay's lookout, float in Tangke Saltwater Lagoon, and feast on freshly steamed scallops.",
      },
      {
        title: "Guimaras Mango & Beach Hop",
        format: "Great Solo",
        duration: "Half – Full day",
        description:
          "A quick 15-minute ferry from Ortiz Wharf brings you straight to sweet mango orchards and calm coves.",
      },
      {
        title: "Esplanade Sunset Stroll & Heritage Loop",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Walk between Molo Church, Molo Mansion, and the illuminated riverside park.",
      },
    ],
    whereToStay: [
      {
        name: "Iloilo Business Park / Mandurriao",
        vibe: "Modern & walkable",
        bestFor: "Safe evening walks & cafés",
        description:
          "Clean, leafy district with museum, Grab coverage, restaurants, and direct access to the Esplanade.",
      },
      {
        name: "City Proper / Molo",
        vibe: "Historic & authentic",
        bestFor: "Markets & Guimaras ferries",
        description:
          "Steps from heritage plazas, Calle Real, and early morning boats to Guimaras.",
      },
      {
        name: "Carles / Bancal Port",
        vibe: "Coastal gateway",
        bestFor: "Early Islas de Gigantes boats",
        description:
          "Simple inns near the pier so you beat Iloilo City van departures out to the islands.",
      },
    ],
    localFood: [
      {
        dish: "La Paz Batchoy",
        note: "Savory pork-and-noodle comfort soup topped with crisp chicharon, toasted garlic, and rich bone broth.",
      },
      {
        dish: "Pancit Molo & Roberto's Siopao",
        note: "Silky wonton soup born in Molo district alongside Iloilo's cult-favorite oversized steamed buns.",
      },
      {
        dish: "Gigantes Steamed Scallops",
        note: "Served by the platter on island-hopping stops—ultra fresh and astonishingly affordable.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Batchoy, Heritage & River Esplanade",
        plan: "Arrive at ILO, dive into La Paz Market batchoy, visit Molo Mansion & Calle Real, and walk the Esplanade at sunset.",
      },
      {
        day: "Day 2",
        title: "Miagao UNESCO Church or Guimaras",
        plan: "Morning heritage ride to Miagao Church—or quick 15-min ferry over to Guimaras for mangoes and quiet beaches.",
      },
      {
        day: "Day 3",
        title: "Islas de Gigantes Adventure",
        plan: "Early departure north to Carles for Cabugao Gamay sandbar, Tangke Lagoon, and fresh scallop lunch.",
      },
    ],
    logistics: {
      gettingThere:
        "Frequent direct flights from Manila, Cebu, and Davao land at Iloilo International Airport (ILO), ~30 min from downtown. Fast ferries also link Bacolod (~1 hr) and Guimaras (~15 min).",
      gettingAround:
        "GrabCar and metered taxis are safe and reliable around the city; Ceres buses and air-conditioned vans run north to Estancia/Carles for Gigantes (~3–3.5 hrs).",
      bestTime:
        "December to May brings smooth seas for Gigantes and Guimaras. Late January hosts the dazzling Dinagyang Festival—book stays early.",
      connectivity:
        "Fast 4G/5G across Iloilo City and Mandurriao; intermittent cellular signal on outer Gigantes islets.",
      cashAndAtms:
        "Widespread ATMs, cards, and GCash in the city; bring cash for La Paz Market stalls, Guimaras ferries, and Gigantes island fees.",
      medicalAndSafety:
        "Widely regarded as one of the cleanest, safest cities in the Philippines with strong hospitals (The Medical City Iloilo, St. Paul's).",
      localTip:
        "Start your trip with a slow food walk in the city, then save Islas de Gigantes for a clear sunny morning.",
    },
    soloFitSummary:
      "Warm, walkable, safe, and delicious—effortlessly blends a cultural city break with one of the Visayas' best island-hopping days.",
    budgetNote:
      "Exceptional culinary value and clean modern stays average £26–£48/day.",
  },

  "puerto-galera": {
    idealStay: "2 – 4 days",
    bestMonths: "Dec – May",
    entryHub: "Manila (MNL) → Batangas Port ferry",
    pace: "Balanced · Diving & coastal coves",
    overviewHeadline:
      "Biodiverse coral walls and calm coves just a ferry hop from Manila.",
    overviewParagraphs: [
      "Sitting along the Verde Island Passage—widely considered one of the richest marine corridors on earth—Puerto Galera has long welcomed solo divers, weekend beach-goers, and underwater photographers without requiring a domestic flight.",
      "Pick your coast to match your mood: White Beach brings lively sunsets and beachfront eateries, Sabang hubs dozens of PADI/SSI dive centres, and quieter Talipanan or Aninuan offer peaceful hammock afternoons.",
    ],
    landmarks: [
      {
        name: "Sabang & Small La Laguna",
        area: "East Cove",
        category: "Diving Hub",
        summary:
          "Sheltered bays lined with accredited dive schools, boat launches, and casual reef-front terraces.",
        tip: "Walk 10 minutes past Sabang pier to Small La Laguna for calmer evening ambiance.",
      },
      {
        name: "White Beach",
        area: "West Coast",
        category: "Main Beach",
        summary:
          "Wide curve of soft sand popular for clear swimming water, sunset walks, and evening fire shows.",
        tip: "Head to the northern corner during mornings for quiet swims.",
      },
      {
        name: "Tamaraw Falls",
        area: "Inland Highway",
        category: "Waterfall",
        summary:
          "Impressive multi-tiered cascade dropping into cool concrete swimming pools right beside the mountain road.",
        tip: "Easy scooter or tricycle stop along the scenic ridge drive.",
      },
      {
        name: "Verde Island Passage Reef",
        area: "Offshore Crossing",
        category: "Marine Sanctuary",
        summary:
          "Crystal-clear drop-offs swarming with sea turtles, reef sharks, and vibrant hard-coral gardens.",
        tip: "Ask local dive shops about shared boat days out to Verde Island.",
      },
    ],
    activities: [
      {
        title: "Certified Reef Dive or Intro Discover Scuba",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Warm visibility and dozens of beginner-to-advanced sites right off Sabang Beach.",
      },
      {
        title: "Coral Garden Snorkelling Tour",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Shared bangka visiting Underwater Cave, Coral Garden, and Giant Clams without needing scuba gear.",
      },
      {
        title: "White Beach Sunset Walk",
        format: "Great Solo",
        duration: "1 hour",
        description:
          "Stroll end-to-end across the bay with fresh mango shakes and glowing horizon light.",
      },
      {
        title: "Mangyan Village & Tukuran Falls",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Gentle inland excursion exploring lush river pools and local basket-weaving traditions.",
      },
    ],
    whereToStay: [
      {
        name: "Sabang / Small La Laguna",
        vibe: "Dive-first & social",
        bestFor: "Scuba divers & solo travellers",
        description:
          "Walk straight to morning dive boats, cafés, and evening meetups.",
      },
      {
        name: "White Beach",
        vibe: "Lively & sandy",
        bestFor: "Classic beach days",
        description:
          "Bright white shore lined with budget inns, restaurants, and sunset loungers.",
      },
      {
        name: "Talipanan / Aninuan",
        vibe: "Quiet & leafy",
        bestFor: "Rest & slow mornings",
        description:
          "Peaceful coves just west of White Beach with boutique beachfront stays.",
      },
    ],
    localFood: [
      {
        dish: "Grilled Maya-Maya & Kinilaw",
        note: "Fresh catch grilled over charcoal right beside the beach with toyomansi dipping sauce.",
      },
      {
        dish: "Pancit & Bulalo",
        note: "Generous affordable bowls at family-run carinderias along the main road.",
      },
      {
        dish: "Beachfront Seafood Platters",
        note: "Easy to split grilled squid, prawns, and mussels with new friends after a dive.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Ferry Across & Sunset Shore",
        plan: "Morning bus to Batangas Port, fast craft to Balatero or Muelle Pier, check in, and unwind at sunset.",
      },
      {
        day: "Day 2",
        title: "Coral Reefs or Verde Island",
        plan: "Two-tank morning dive or shared snorkelling bangka covering Coral Garden and Giant Clams.",
      },
      {
        day: "Day 3",
        title: "Tamaraw Falls & Quiet Cove",
        plan: "Quick inland waterfall hop followed by slow afternoon swimming at Talipanan before the return ferry.",
      },
    ],
    logistics: {
      gettingThere:
        "Take a JAM, Alps, or Ceres bus from Manila (Buendia/Cubao, ~2.5 hrs) to Batangas Port, then a RoRo/fast craft to Balatero or Muelle Pier (~1–1.5 hrs).",
      gettingAround:
        "Tricycles link piers to White Beach and Sabang; scooters are popular for coastal loops.",
      bestTime:
        "December to May brings calmest Verde Island crossings and clearest underwater visibility.",
      connectivity:
        "Good 4G across White Beach, Poblacion, and Sabang; patchy inside tucked-away hillside coves.",
      cashAndAtms:
        "ATMs sit in Poblacion and near White Beach; keep PHP cash for environmental fees, tricycles, and small eateries.",
      medicalAndSafety:
        "Basic local clinics in town; major hospitals are across the strait in Batangas City. Keep dive insurance active if scuba diving.",
      localTip:
        "Stay mid-week to enjoy calm bays without Manila weekend crowds.",
    },
    soloFitSummary:
      "Fast, affordable, no-flight escape from Manila with effortless scuba socialising and clear bays.",
    budgetNote:
      "Accessible beach inns and meals average £26–£48/day (add extra for scuba dives).",
  },

  bacolod: {
    idealStay: "2 – 4 days",
    bestMonths: "Nov – May (Oct for MassKara Festival)",
    entryHub: "Bacolod-Silay Airport (BCD) or Iloilo ferry",
    pace: "Easy · Food & heritage",
    overviewHeadline:
      "Smoky street grills, grand sugar-baron mansions, and the warmest smiles.",
    overviewParagraphs: [
      "Bacolod earns its nickname, the 'City of Smiles', effortlessly. Wide relaxed streets, unbeatable comfort food—especially charcoal-grilled chicken inasal—and lush nearby mountain resorts make it a wonderfully low-stress solo stop.",
      "Pair Bacolod with neighbouring Silay City to walk among dozens of restored Spanish- and American-era ancestral houses, watch golden hour wash over The Ruins in Talisay, or cool off up in Mambukal's forest hot springs.",
    ],
    landmarks: [
      {
        name: "The Ruins (Talisay)",
        area: "Talisay (20 min north)",
        category: "Iconic Landmark",
        summary:
          "Romantic skeletal Italianate mansion framed by manicured lawns and warm reflecting pools.",
        tip: "Arrive around 4:30 PM to see it in daylight, golden hour, and softly illuminated after dusk.",
      },
      {
        name: "Silay Heritage Ancestral Houses",
        area: "Silay City (30 min north)",
        category: "Heritage Town",
        summary:
          "Walkable historic town boasting over 30 preserved heritage homes including Balay Negrense.",
        tip: "Grab classic piaya and guapple pie from El Ideal Bakery right along the main street.",
      },
      {
        name: "Manokan Country",
        area: "Reclamation Area",
        category: "Culinary Landmark",
        summary:
          "Open-air row of legendary stalls grilling marinated chicken inasal over glowing charcoal.",
        tip: "Order pecho or paa with garlic rice and unlimited calamansi-soy dipping sauce.",
      },
      {
        name: "Mambukal Mountain Resort",
        area: "Murcia (45 min east)",
        category: "Hot Springs & Falls",
        summary:
          "Cool forest park tucked at the foot of Mount Kanlaon with sulphur dipping pools and seven waterfalls.",
        tip: "Go early weekday mornings for quiet shaded trails.",
      },
    ],
    activities: [
      {
        title: "Bacolod Café, Cake & Inasal Food Crawl",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Combine Manokan Country, Calea's famous dessert counter, and specialty coffee along Lacson Street.",
      },
      {
        title: "Silay Heritage & The Ruins Sunset Tour",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Ride north through heritage streets before catching golden-hour reflections at The Ruins.",
      },
      {
        title: "Campuestohan or Mambukal Day Trip",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Cool inland mountain day swimming beneath waterfalls and soaking in natural sulphur springs.",
      },
      {
        title: "1-Hour Fast Ferry to Iloilo",
        format: "Great Solo",
        duration: "1 hr ferry",
        description:
          "Easily turn Bacolod and Iloilo into one seamless Western Visayas food-and-culture pairing.",
      },
    ],
    whereToStay: [
      {
        name: "Lacson Street District",
        vibe: "Walkable & vibrant",
        bestFor: "Cafés, restaurants & safe evenings",
        description:
          "Bacolod's lively food-and-coffee spine with quick Grab access everywhere.",
      },
      {
        name: "Capitol Lagoon Area",
        vibe: "Leafy & central",
        bestFor: "Morning walks & transit",
        description:
          "Calm park-centred neighbourhood close to Negros Museum and Manokan Country.",
      },
      {
        name: "Silay Heritage Town",
        vibe: "Quiet & vintage",
        bestFor: "Early airport departures",
        description:
          "Boutique heritage inns just 15 minutes from Bacolod-Silay Airport (BCD).",
      },
    ],
    localFood: [
      {
        dish: "Chicken Inasal",
        note: "Lemongrass, ginger, and annatto-glazed charcoal chicken—unbeatable with hot sinamak vinegar.",
      },
      {
        dish: "Calea Cakes & Napoleones",
        note: "Bacolod's sweet obsession—flaky custard pastries and rich chocolate-pecan slices.",
      },
      {
        dish: "Fresh Piaya & KBL",
        note: "Warm muscovado flatbread alongside hearty kadyos-baboy-langka (pigeon pea, pork & jackfruit) soup.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Inasal & Calea",
        plan: "Check in near Lacson Street, explore Negros Museum, feast at Manokan Country, and grab dessert at Calea.",
      },
      {
        day: "Day 2",
        title: "Silay Heritage & The Ruins Sunset",
        plan: "Morning ancestral-house stroll in Silay, El Ideal Bakery lunch, and sunset reflections at The Ruins.",
      },
      {
        day: "Day 3",
        title: "Mambukal Springs or Iloilo Ferry",
        plan: "Cool morning soak in Murcia or quick fast-ferry jump across Guimaras Strait to Iloilo City.",
      },
    ],
    logistics: {
      gettingThere:
        "Frequent direct flights from Manila and Cebu land at Bacolod-Silay Airport (BCD), ~30 min north of downtown. Fast ferries connect directly to Iloilo (~1 hr).",
      gettingAround:
        "GrabCar and metered taxis work reliably across Bacolod, Talisay, and Silay; modern jeepneys cover major boulevards.",
      bestTime:
        "November to May is dry and breezy. October explodes with colour during the world-famous MassKara Festival—book early if visiting.",
      connectivity:
        "Fast 4G/5G and dependable café Wi-Fi throughout Bacolod and Silay.",
      cashAndAtms:
        "Cards and GCash accepted widely in restaurants and malls; carry cash for Manokan Country, jeepneys, and entrance fees.",
      medicalAndSafety:
        "Very friendly, relaxed city with strong hospitals (Riverside Medical Center, Bacolod Adventist).",
      localTip:
        "Always check ferry departures to Iloilo—you can easily eat lunch in Bacolod and sunset batchoy in Iloilo the same day.",
    },
    soloFitSummary:
      "Warmest culinary hospitality in the Visayas—safe, affordable, zero-stress urban charm with standout heritage architecture.",
    budgetNote:
      "Clean modern stays, desserts, and inasal feasts average £24–£44/day.",
  },

  balabac: {
    idealStay: "3 – 5 days",
    bestMonths: "Feb – May",
    entryHub: "Puerto Princesa (PPS) → Buliluyan Port",
    pace: "Expedition · Remote raw islands",
    overviewHeadline:
      "The Philippines' clearest neon-blue water—far off the tourist grid.",
    overviewParagraphs: [
      "Sitting at the very southern tip of Palawan near Borneo, Balabac is genuinely wild: zero big resorts, minimal phone signal, and sandbars so bright they look painted against glowing aquamarine reefs. It is easily one of the most jaw-dropping seascapes left in Southeast Asia.",
      "Because boat logistics are remote, solo travellers almost always join an organized 3-to-4 day small-group island expedition leaving from Puerto Princesa—making it an instant bonding adventure with fellow explorers.",
    ],
    landmarks: [
      {
        name: "Onok Island",
        area: "Southern Balabac",
        category: "Signature Reef & Sandbar",
        summary:
          "Tiny coral islet framed by giant clams, sea turtles, shallow turquoise flats, and a bright low-tide sandbar.",
        tip: "Often the headline stop of 3D2N/4D3N island expeditions.",
      },
      {
        name: "Punta Sebaring (Bugsuk)",
        area: "Bugsuk Island",
        category: "White-Sand Beach",
        summary:
          "Sweeping kilometre-long arc of powdery white sand edged with calm shallow water and swaying coconuts.",
        tip: "Bring reef-safe sunscreen and plenty of water—little natural shade mid-day.",
      },
      {
        name: "Candaraman & Mansalangan Sandbars",
        area: "Central Balabac",
        category: "Tidal Sandbars",
        summary:
          "Ever-shifting ribbons of bright sand appearing across glassy open sea at low tide.",
        tip: "Always listen to local boatmen regarding tide timings and brief afternoon wind shifts.",
      },
      {
        name: "Patawan Island",
        area: "Balabac Strait",
        category: "Camping Islet",
        summary:
          "Quiet palm-covered island known for starry skies, clear shallows, and warm local hosts.",
        tip: "Bring a dry bag, headlamp, and power bank for multi-day island stays.",
      },
    ],
    activities: [
      {
        title: "3D2N or 4D3N Guided Island Expedition",
        format: "Better with a Crew",
        duration: "3 – 4 days",
        description:
          "Join a vetted local operator covering vans from Puerto Princesa, boats, tents/cottages, and fresh grilled meals.",
      },
      {
        title: "Giant Clam & Turtle Reef Snorkelling",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Drift across shallow neon-clear reef gardens around Onok Island with local boat guides.",
      },
      {
        title: "Sandbar Sunrise & Stargazing",
        format: "Great Solo",
        duration: "Dawn / Night",
        description:
          "Minimal light pollution turns quiet islands into some of the brightest night skies in Palawan.",
      },
      {
        title: "Siksikan or Cape Melville Lighthouse",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Historic hilltop lighthouse watching over the sweeping Balabac Strait.",
      },
    ],
    whereToStay: [
      {
        name: "Expedition Island Camps",
        vibe: "Rustic & social",
        bestFor: "Solo adventurers joining crews",
        description:
          "Simple nipa cottages or beach tents arranged as part of guided island-hopping packages.",
      },
      {
        name: "Balabac Town Proper",
        vibe: "Basic gateway",
        bestFor: "Independent boat charters",
        description:
          "Small local guesthouses with limited power hours—book ahead.",
      },
      {
        name: "Puerto Princesa Pre/Post Night",
        vibe: "Comfortable staging",
        bestFor: "ATM, packing & hot showers",
        description:
          "Stock up on cash, snacks, dry bags, and motion-sickness tablets before the dawn van south.",
      },
    ],
    localFood: [
      {
        dish: "Fresh Grilled Catch & Crab",
        note: "Expedition crews cook freshly landed fish, squid, and sweet crabs straight on island shores.",
      },
      {
        dish: "Tropical Fruit & Rice Bowls",
        note: "Simple nourishing island lunches—bring extra personal snacks if you have strict dietary needs.",
      },
      {
        dish: "Young Coconut Water",
        note: "Ice-cold buko straight off the tree between sunlit reef swims.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Dawn Transfer & First Sandbars",
        plan: "Early van from Puerto Princesa to Buliluyan Port (~4.5–5 hrs), public/charter boat south, and first reef stop.",
      },
      {
        day: "Day 2",
        title: "Onok Island & Giant Clams",
        plan: "Long glassy morning snorkelling around Onok, afternoon sandbar lounging, and sunset campfire.",
      },
      {
        day: "Day 3",
        title: "Punta Sebaring & Return",
        plan: "Final turquoise swim at Bugsuk's white beach before sailing back toward Buliluyan and returning to PPS.",
      },
    ],
    logistics: {
      gettingThere:
        "From Puerto Princesa (PPS), take a dawn van or bus to Buliluyan Port (~4.5–5 hrs), then a passenger or chartered boat (~2.5–3 hrs depending on island/sea).",
      gettingAround:
        "Strictly boat-based between islands; pre-arranged DOT-registered operators handle all transfers safely.",
      bestTime:
        "February to May gives calmest seas—monsoon months (June–October) frequently cancel crossings.",
      connectivity:
        "Very limited to zero cellular signal on outer islands. Tell trusted contacts your full return window before departing Buliluyan.",
      cashAndAtms:
        "Bring 100% of your PHP cash from Puerto Princesa—there are no reliable ATMs across Balabac islands.",
      medicalAndSafety:
        "Remote frontier with minimal clinic capacity; nearest major hospitals are 6–8 hours away in Puerto Princesa. Pack basic first aid, electrolytes, jellyfish/insect protection, and strong travel insurance.",
      localTip:
        "Respect sandbar habitats and keep a wide berth from estuary mangroves—rely exclusively on local guides for swimming zones.",
    },
    soloFitSummary:
      "Bucket-list raw beauty—unforgettable when booked as a small vetted solo-friendly crew expedition.",
    budgetNote:
      "Multi-day all-in guided expeditions and transfers generally place Balabac at £50–£85/day.",
  },

  donsol: {
    idealStay: "2 – 3 days",
    bestMonths: "Dec – May (whale shark peak)",
    entryHub: "Bicol International Airport (DRP)",
    pace: "Slow · Eco wildlife & river",
    overviewHeadline:
      "Swim beside wild whale sharks in a community-protected bay.",
    overviewParagraphs: [
      "Long before crowded feeding tours existed elsewhere, Donsol pioneered ethical, no-feeding, no-touching marine eco-tourism. Certified local Butanding Interaction Officers (BIOs) spot wild whale sharks migrating naturally into nutrient-rich Donsol Bay.",
      "Outside morning boat launches, Donsol stays wonderfully quiet—palm-fringed black-sand shores, riverside firefly cruises at dusk, and easy overland access straight back to Legazpi's Mayon Volcano.",
    ],
    landmarks: [
      {
        name: "Donsol Bay Whale Shark Sanctuary",
        area: "Donsol Tourism Center",
        category: "Eco-Wildlife",
        summary:
          "Strictly regulated open-water snorkeling sanctuary protecting wild, naturally migrating whale sharks.",
        tip: "Book the 7:30 AM slot when water is calmest and spotters have the clearest surface view.",
      },
      {
        name: "Ogod River Firefly Watching",
        area: "Donsol River",
        category: "Evening Nature",
        summary:
          "Peaceful dusk paddleboat cruise past riverside mangrove trees glowing brightly with thousands of fireflies.",
        tip: "Skip flash photography so the glow stays magical for everyone.",
      },
      {
        name: "Ticao Pass & Manta Bowl",
        area: "Offshore Crossing",
        category: "Advanced Diving",
        summary:
          "Thrilling drift-dive channel famous among experienced divers for manta rays and thresher sharks.",
        tip: "Available as day trips from Donsol dive centres when currents permit.",
      },
      {
        name: "Dancalan Beach",
        area: "West Donsol",
        category: "Sunset Shore",
        summary:
          "Quiet volcanic-sand beach lined with small guesthouses and gentle evening breezes.",
        tip: "Watch wooden boats settle along the glassy tide at dawn.",
      },
    ],
    activities: [
      {
        title: "Ethical Whale Shark Interaction Tour",
        format: "Better with a Crew",
        duration: "3 hours",
        description:
          "Join a shared 6-person boat with a certified spotter and BIO guide directly at the tourism centre.",
      },
      {
        title: "Evening Firefly River Cruise",
        format: "Great Solo",
        duration: "1.5 hours",
        description:
          "Quiet twilight boat ride through dark mangrove channels lit purely by twinkling fireflies.",
      },
      {
        title: "Ticao Island Hopping & Halea Park",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Sail across the pass to white-sand islets, coral lagoons, and dramatic sea caves.",
      },
      {
        title: "Day Pairing with Legazpi & Mayon",
        format: "Great Solo",
        duration: "1.5 hr drive",
        description:
          "Seamless Bicol pairing: morning volcano views in Legazpi, afternoon whale-shark base in Donsol.",
      },
    ],
    whereToStay: [
      {
        name: "Dancalan Beach Strip",
        vibe: "Relaxed & convenient",
        bestFor: "Walking to morning boats",
        description:
          "Small locally run resorts and beach cottages steps from the tourism centre.",
      },
      {
        name: "Donsol Town Proper",
        vibe: "Local & simple",
        bestFor: "Markets & van arrivals",
        description:
          "Short tricycle ride inland with eateries and convenience shops.",
      },
      {
        name: "Legazpi Base (Day Trip)",
        vibe: "Urban convenience",
        bestFor: "Strong Wi-Fi & ATMs",
        description:
          "Stay in Legazpi if you only want a single early-morning Donsol excursion.",
      },
    ],
    localFood: [
      {
        dish: "Kinunot & Bicol Express",
        note: "Flaked local fish simmered gently in creamy coconut milk, malunggay leaves, and chilli.",
      },
      {
        dish: "Grilled Seafood & Rice",
        note: "Simple fresh-catch dinners served along Dancalan beachfront inns.",
      },
      {
        dish: "Pili Nut Sweets",
        note: "Signature Bicolano toasted nuts caramelized into crisp local snacks.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive & Firefly River Cruise",
        plan: "Shared van from DRP/Legazpi (~1.5 hrs), check in along Dancalan, and enjoy twilight fireflies on Ogod River.",
      },
      {
        day: "Day 2",
        title: "Dawn Whale Shark Sanctuary",
        plan: "Register early at the Tourism Center, head out with your BIO spotter, and unwind seaside all afternoon.",
      },
      {
        day: "Day 3",
        title: "Ticao Island or Legazpi Return",
        plan: "Boat across to Ticao's coves or loop back to Legazpi for Cagsawa Ruins and Mayon ATV trails.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly into Bicol International Airport (DRP), then take a UV Express van or shared transfer west to Donsol (~1.5 hrs). Note: direct buses also run from Manila.",
      gettingAround:
        "Tricycles cover short hops between Dancalan and town; official boats launch directly from the Tourism Center.",
      bestTime:
        "February to May gives the highest natural sighting odds; remember wild whale sharks are never guaranteed—never swim where feeding occurs.",
      connectivity:
        "4G works decently around town and Dancalan, though speeds can dip during peak evening hours.",
      cashAndAtms:
        "Limited ATMs in Donsol—withdraw enough PHP in Legazpi before travelling for registration, BIO boat shares, and meals.",
      medicalAndSafety:
        "Quiet small town; closest major hospitals are in Legazpi or Sorsogon City (~1.5 hrs away). Always follow no-touch distance rules.",
      localTip:
        "Visit mid-season (March–April) with a flexible extra morning in case sightings are quiet on day one.",
    },
    soloFitSummary:
      "Meaningful, low-key wildlife stop that pairs naturally with Legazpi & Mayon on a Bicol solo loop.",
    budgetNote:
      "Calm seaside stays and shared BIO boat costs average £30–£54/day.",
  },

  baler: {
    idealStay: "2 – 4 days",
    bestMonths: "Oct – Mar (surf) · Apr – Jun (calm coast)",
    entryHub: "Manila (MNL) overnight bus to Baler",
    pace: "Laid-back · Surf & rainforest",
    overviewHeadline:
      "Where Philippine surfing began—wide waves backed by misty jungle peaks.",
    overviewParagraphs: [
      "Tucked on Luzon's Pacific coast behind the green wall of the Sierra Madre mountains, Baler blends mellow longboard surf with history, rainforest waterfalls, and generous countryside hospitality. It feels slightly more grounded and rustic than La Union, with spacious beaches and strong community surf culture.",
      "Solo travellers can rent a board straight along Sabang Beach, walk between heritage landmarks downtown, and join shared tricycle loops out to giant century-old balete trees and Ditumabo Mother Falls.",
    ],
    landmarks: [
      {
        name: "Sabang Beach",
        area: "Main Bay",
        category: "Surf Break",
        summary:
          "Broad sweeping arc of golden-tan sand offering gentle rolling waves ideal for beginners and longboarders.",
        tip: "Catch sunrise directly over the Pacific—water is glassy before mid-morning breeze picks up.",
      },
      {
        name: "Ditumabo Mother Falls",
        area: "San Luis (40 min inland)",
        category: "Waterfall",
        summary:
          "Towering 40-metre cascade plunging into an icy emerald basin inside dense mountain jungle.",
        tip: "Bring grip sandals for the rocky creek crossing and go early morning.",
      },
      {
        name: "Millennium Balete Tree & Diguisit",
        area: "Maria Aurora / Zabali",
        category: "Nature & Coast",
        summary:
          "Colossal 600-year-old fig tree towering beside rugged coastal rock formations and tide pools at Diguisit.",
        tip: "Easy half-day combo with a shared tricycle driver.",
      },
      {
        name: "Baler Heritage Town (Museo de Baler & Church)",
        area: "Poblacion",
        category: "Historic Core",
        summary:
          "Compact walkable town square celebrating Baler's rich coastal and cinematic history.",
        tip: "Stop inside Baler Church and browse nearby artisanal souvenir shops.",
      },
    ],
    activities: [
      {
        title: "Beginner Surf Lesson at Sabang",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Affordable one-on-one coaching right in front of relaxed beachfront cafés and surf hostels.",
      },
      {
        title: "Mother Falls & Balete Tree Loop",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Split a tricycle tour inland to cool off beneath the towering rainforest cascade.",
      },
      {
        title: "Aniao Islets & Diguisit Rock Formations",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Scenic coastal ride south past dramatic sea stacks and cliff-top views over Baler Bay.",
      },
      {
        title: "Cemento Reef Watching",
        format: "Great Solo",
        duration: "1 hour",
        description:
          "Watch skilled local surfers tackle bigger reef waves along the white sandy headland.",
      },
    ],
    whereToStay: [
      {
        name: "Sabang Beachfront",
        vibe: "Surf-first & social",
        bestFor: "Solo surfers & beginners",
        description:
          "Hostels, surf schools, and breezy cafés right on the waves.",
      },
      {
        name: "Buton / South Sabang",
        vibe: "Quieter & airy",
        bestFor: "Calm mornings",
        description:
          "Boutique inns a short sandy walk away from central beach bars.",
      },
      {
        name: "Poblacion Centre",
        vibe: "Local & convenient",
        bestFor: "Markets & ATMs",
        description:
          "Easy 5-minute tricycle hop down to Sabang with plenty of low-cost carinderias.",
      },
    ],
    localFood: [
      {
        dish: "Suman sa Lihiya & Coco Jam",
        note: "Sticky glutinous rice cakes wrapped in palm leaves paired with sweet local coconut spread.",
      },
      {
        dish: "Fresh Seafood & Pork Binagoongan",
        note: "Hearty hometown buffet plates at beloved local spots like Rolling Store or Gerry Shan's.",
      },
      {
        dish: "Baler Peanut Butter & Coffee",
        note: "Creamy house-roasted peanut jars sold everywhere as classic take-home gifts.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Sabang Surf & Town Walk",
        plan: "Step off the early JoyBus from Manila, take a first surf lesson at Sabang, and stroll Baler Plaza.",
      },
      {
        day: "Day 2",
        title: "Mother Falls & Millennium Tree",
        plan: "Morning jungle trek to Ditumabo Falls, lunch in San Luis, and afternoon coastal loop to Diguisit.",
      },
      {
        day: "Day 3",
        title: "Sunrise Waves & Cemento Coast",
        plan: "Early paddle-out, café breakfast, and quick look at Cemento Beach before the bus home.",
      },
    ],
    logistics: {
      gettingThere:
        "Genesis JoyBus runs deluxe direct buses (with minimal stops) from Manila (Cubao, ~5–6 hrs) straight into Baler. Regular buses take ~6.5–7 hrs through scenic mountain passes.",
      gettingAround:
        "Tricycles are plentiful and affordable with posted municipal zone fares; Sabang itself is completely walkable.",
      bestTime:
        "October to March brings prime surf swell and crisp mornings; April to June offers calm swimming water and sunny blue skies.",
      connectivity:
        "4G works solidly along Sabang and town proper; fades out along mountain passes and Mother Falls trail.",
      cashAndAtms:
        "ATMs sit inside Baler town proper; bring cash for surf coaching, Mother Falls entry, and tricycles.",
      medicalAndSafety:
        "Calm, welcoming surf town with Aurora Memorial Hospital nearby. Strong Pacific rip currents appear during typhoon swells—follow local lifeguards.",
      localTip:
        "Book the overnight JoyBus both ways to skip daytime mountain traffic and wake straight up to sunrise surf.",
    },
    soloFitSummary:
      "Affordable, authentic, warm surf town—less flashy than La Union and rich with waterfall side trips.",
    budgetNote:
      "Surf hostels, carinderias, and lessons average £26–£46/day.",
  },

  pagudpud: {
    idealStay: "2 – 3 days",
    bestMonths: "Nov – May",
    entryHub: "Laoag Airport (LAO) or Manila overnight bus",
    pace: "Easy · Coastal road trip",
    overviewHeadline:
      "Wind-swept coastal cliffs, UNESCO churches, and northernmost white sand.",
    overviewParagraphs: [
      "Stretching across the top corner of Luzon, Ilocos Norte rewards travellers who love wide coastal horizons, quirky historic architecture, and hearty northern food. Pair Laoag's Spanish-era bell towers and Paoay Church with Pagudpud's sweeping white windmills and calm Saud Beach.",
      "Solo travellers can easily stitch everything together via public north-bound buses, shared vans, or an affordable hired tricycle loop straight out of Laoag or Pagudpud.",
    ],
    landmarks: [
      {
        name: "Bangui Windmills",
        area: "Bangui Bay",
        category: "Coastal Landmark",
        summary:
          "Twenty towering white turbines marching in a dramatic arc across dark coastal sands beside rolling hills.",
        tip: "Warmest light hits late afternoon when the bay glows amber.",
      },
      {
        name: "Saud Beach & Blue Lagoon",
        area: "Pagudpud",
        category: "White-Sand Beach",
        summary:
          "Curved white-sand crescent framed by palms and clear northern swimming water.",
        tip: "Saud stays calm for swimming, while Blue Lagoon offers brisker breeze and turquoise cliffs.",
      },
      {
        name: "Paoay Church (UNESCO)",
        area: "Paoay (south of Laoag)",
        category: "UNESCO Heritage",
        summary:
          "Monumental coral-stone Earthquake Baroque church braced by massive pyramidal buttresses.",
        tip: "Visit early morning before tour buses arrive, then eat empanada across the plaza.",
      },
      {
        name: "Kapurpurawan Rock Formation & Cape Bojeador",
        area: "Burgos Coast",
        category: "Rugged Coast",
        summary:
          "Wind-sculpted creamy limestone sea cliffs paired with a classic 19th-century hilltop lighthouse.",
        tip: "Wear sturdy shoes and hold your hat—coastal trade winds blow fiercely.",
      },
    ],
    activities: [
      {
        title: "Ilocos Norte Coastal Tricycle Tour",
        format: "Great Solo",
        duration: "Full day",
        description:
          "Connect Bangui Windmills, Kapurpurawan Rock, Cape Bojeador, and Patapat Viaduct seamlessly.",
      },
      {
        title: "Paoay Sand Dunes 4×4 & Sandboarding",
        format: "Better with a Crew",
        duration: "2 hours",
        description:
          "Split a guided coastal dune ride south of Laoag for exhilarating sunset desert views.",
      },
      {
        title: "Saud Beach Quiet Swim Day",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Slow afternoon lounging beneath leaning palms with fresh coconut water.",
      },
      {
        title: "Combine with Vigan Heritage City",
        format: "Great Solo",
        duration: "2 hr bus",
        description:
          "Public coastal buses run nonstop between Laoag and Vigan for a classic Ilocandia loop.",
      },
    ],
    whereToStay: [
      {
        name: "Saud Beachfront (Pagudpud)",
        vibe: "Quiet & breezy",
        bestFor: "Beach sunsets & calm nights",
        description:
          "Simple family-owned resorts directly along the white-sand curve.",
      },
      {
        name: "Blue Lagoon / Maira-ira",
        vibe: "Scenic & tucked away",
        bestFor: "Dramatic turquoise cliffs",
        description:
          "Further north past Patapat Viaduct with brighter reef water.",
      },
      {
        name: "Laoag City Centre",
        vibe: "Practical & lively",
        bestFor: "Late flights & empanada walks",
        description:
          "Closest to LAO airport, Paoay Church, ATMs, and onward buses to Vigan.",
      },
    ],
    localFood: [
      {
        dish: "Batac & Laoag Empanada",
        note: "Crispy orange rice-flour pocket packed with grated papaya, longganisa sausage, and egg.",
      },
      {
        dish: "Bagnet & Pinakbet",
        note: "Twice-fried crunchy pork belly alongside savoury vegetable stew enriched with bagoong.",
      },
      {
        dish: "Poqui-Poqui & Dudol",
        note: "Smoky roasted-eggplant scramble and sweet sticky rice-coconut treats.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Laoag, Paoay & Sand Dunes",
        plan: "Morning flight or bus into Laoag, UNESCO Paoay Church, spicy empanada lunch, and sunset dune ride.",
      },
      {
        day: "Day 2",
        title: "Lighthouses, Cliffs & Windmills",
        plan: "Drive north past Cape Bojeador, Kapurpurawan Rock, and Bangui Windmills straight to Saud Beach.",
      },
      {
        day: "Day 3",
        title: "Blue Lagoon & Patapat Viaduct",
        plan: "Morning swim at Blue Lagoon and sweeping cliffside bridge photos before looping south toward Vigan.",
      },
    ],
    logistics: {
      gettingThere:
        "Daily flights connect Manila to Laoag International Airport (LAO). Partas, Florida, and Farinas run comfortable overnight sleeper buses directly to Laoag and Pagudpud (~10–12 hrs).",
      gettingAround:
        "Public buses run frequently between Vigan, Laoag, Bangui, and Pagudpud; local tricycles cover coastal landmarks easily.",
      bestTime:
        "November to May offers dry sunshine and brisk trade winds; avoid stormy typhoon season.",
      connectivity:
        "Solid 4G across Laoag, Paoay, and Saud Beach; brief dead zones near remote cliffs.",
      cashAndAtms:
        "ATMs plentiful in Laoag and Bangui; bring PHP cash for Pagudpud beachfront stays, tricycles, and entrance fees.",
      medicalAndSafety:
        "Safe, welcoming northern province with full hospitals in Laoag and Batac. Respect rough surf advisories on windy Blue Lagoon days.",
      localTip:
        "Pair Pagudpud + Laoag + Vigan into one effortless 5-day Ilocos cultural-and-coastal loop.",
    },
    soloFitSummary:
      "Classic northern road-trip rhythm—scenic, historic, friendly, and budget-smart with zero chaos.",
    budgetNote:
      "Local stays, buses, and hearty Ilocano meals average £26–£46/day.",
  },

  "hundred-islands": {
    idealStay: "1 – 2 days",
    bestMonths: "Nov – May",
    entryHub: "Manila (MNL) bus to Alaminos, Pangasinan",
    pace: "Active · Easy island hopping",
    overviewHeadline:
      "Over 120 emerald karst islets gathered inside one calm weekend bay.",
    overviewParagraphs: [
      "Just five hours north of Manila, Hundred Islands National Park is one of the Philippines' easiest, most cheerful island-hopping escapes. Over a hundred wooded mushroom-shaped limestone islets dot the gentle waters of Lingayen Gulf.",
      "Solo travellers can easily hop aboard a shared boat at Lucap Wharf, climb panoramic viewpoints on Governor's and Marcos Island, kayak quiet coves, or zip across the water between coral gardens.",
    ],
    landmarks: [
      {
        name: "Governor's Island Viewdeck",
        area: "Central Park Zone",
        category: "Panorama",
        summary:
          "Iconic elevated lookout framing dozens of scattered emerald islets across clear turquoise channels.",
        tip: "Climb before 9:30 AM for crisp light and cooler steps.",
      },
      {
        name: "Quezon & Children's Island",
        area: "Inner Bay",
        category: "Beach & Swim",
        summary:
          "Calm sandy coves perfect for swimming, snorkelling, kayaking, and relaxed shaded picnics.",
        tip: "Bring reef-safe sunscreen and reusable water bottles—park rules strictly discourage single-use plastics.",
      },
      {
        name: "Marcos Island & Imelda Cave",
        area: "West Cluster",
        category: "Cave Pool",
        summary:
          "Clear underground cavern pool accessed by a short limestone descent inside a wooded islet.",
        tip: "Fun midday cool-down stop between sunlit boat hops.",
      },
      {
        name: "Pilgrimage & Lopez Islands",
        area: "Outer Bay",
        category: "Quiet Viewpoints",
        summary:
          "Less-crowded islets featuring coastal trails and open horizon views back toward Luzon.",
        tip: "Ask your boatman to include quieter outer stops on a full-day loop.",
      },
    ],
    activities: [
      {
        title: "Shared Island-Hopping Boat Loop",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a licensed park boat at Lucap Wharf visiting 4 to 6 top islets, caves, and swim stops.",
      },
      {
        title: "Sea Kayaking & Snorkelling",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Rent a kayak right off Quezon Island to glide peacefully beneath mushroom-shaped karst overhangs.",
      },
      {
        title: "Overnight Tent or Cottage Stay",
        format: "Better with a Crew",
        duration: "1 night",
        description:
          "Sleep on Governor's or Quezon Island after all day-trip boats depart at 5:00 PM.",
      },
      {
        title: "Alaminos Market Food Walk",
        format: "Great Solo",
        duration: "1 hour",
        description:
          "Sample garlicky Alaminos longganisa and fresh local mangoes back in town after your boat day.",
      },
    ],
    whereToStay: [
      {
        name: "Lucap Wharf Strip",
        vibe: "Practical & breezy",
        bestFor: "Early boat departures",
        description:
          "Simple guesthouses and seafood eateries right beside the tourism registration desk.",
      },
      {
        name: "Alaminos Town Proper",
        vibe: "Local & convenient",
        bestFor: "ATMs, buses & eateries",
        description:
          "10-minute tricycle ride inland with full stores and bus drop-offs.",
      },
      {
        name: "Bolinao (Side Trip)",
        vibe: "Quiet & coastal",
        bestFor: "Extra beach day",
        description:
          "Add Patar Beach and Bolinao Falls an hour west if turning your weekend into 3 days.",
      },
    ],
    localFood: [
      {
        dish: "Alaminos Longganisa",
        note: "Tangy, garlic-packed local pork sausages—iconic breakfast with fried egg and vinegar.",
      },
      {
        dish: "Bangus (Milkfish)",
        note: "Pangasinan's pride—grilled boneless bangus stuffed with tomatoes, onions, and ginger.",
      },
      {
        dish: "Pigar-Pigar & Fresh Mangoes",
        note: "Sizzling street-food beef slices paired with sweet ripe northern Luzon mangoes.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Boat Tour & Viewdeck",
        plan: "Early bus from Manila to Alaminos, register at Lucap Wharf, hop between Governor's, Quezon, and Marcos islands.",
      },
      {
        day: "Day 2",
        title: "Longganisa Breakfast & Bolinao or Return",
        plan: "Hearty breakfast in town, quick trip to Patar Beach/Bolinao Lighthouse—or return south to Manila.",
      },
    ],
    logistics: {
      gettingThere:
        "Victory Liner and Five Star run direct buses from Manila (Cubao/Pasay, ~5–6 hrs) to Alaminos, Pangasinan, followed by a 10-minute tricycle to Lucap Wharf.",
      gettingAround:
        "All park boats are standardized and registered through the Lucap Wharf Tourism Desk with posted transparent rates.",
      bestTime:
        "November to May offers calm flat seas and clear blue skies; skip major holiday weekends if you want quieter viewdecks.",
      connectivity:
        "Strong 4G at Lucap Wharf and Alaminos; patchy on outer islets.",
      cashAndAtms:
        "ATMs sit in Alaminos town; bring PHP cash for boat rentals, environmental fees, and island snacks.",
      medicalAndSafety:
        "Calm sheltered bay with life vests mandated on every registered boat. Closest hospital is in Alaminos town proper.",
      localTip:
        "Arrive at Lucap Wharf before 8:00 AM to beat midday queues and split boats easily with other travellers.",
    },
    soloFitSummary:
      "Fast, transparent, beginner-friendly island hopping requiring zero flights or complicated logistics.",
    budgetNote:
      "Guesthouses, local food, and shared boat tours average £25–£44/day.",
  },

  pinatubo: {
    idealStay: "1 – 2 days",
    bestMonths: "Nov – May",
    entryHub: "Manila (MNL) or Clark Airport (CRK)",
    pace: "Active · 4×4 & crater trek",
    overviewHeadline:
      "Bounce through sculpted ash canyons to a surreal aquamarine crater lake.",
    overviewParagraphs: [
      "Born from one of the largest eruptions of the 20th century, Mount Pinatubo's crater lake is a dramatic testament to nature's rebound: vivid turquoise water cradled by jagged ochre-and-ash canyon walls.",
      "Because every hike uses accredited local Aeta guides and 4×4 vehicles from Capas, Tarlac (Santa Juliana jump-off), solo travellers almost always join shared group day-tours leaving Manila or Clark before dawn—effortless, safe, and thrilling.",
    ],
    landmarks: [
      {
        name: "Pinatubo Crater Lake",
        area: "Summit Caldera",
        category: "Volcanic Lake",
        summary:
          "Jewel-like turquoise caldera pool surrounded by towering sculpted ash ridges.",
        tip: "Swimming is prohibited—savour lunch along the panoramic deck and take in the stillness.",
      },
      {
        name: "Crow Valley Lahar Canyon",
        area: "4×4 Approach Trail",
        category: "Off-Road Landscape",
        summary:
          "Otherworldly wide riverbeds flanked by jagged grey-tan ash cliffs carved by wind and rain.",
        tip: "Pack a buff or bandana plus sunglasses to block fine volcanic dust during the 4×4 ride.",
      },
      {
        name: "Aeta Community Village",
        area: "Capas Jump-off",
        category: "Living Heritage",
        summary:
          "Home to the Indigenous Aeta stewards who guide travellers safely across the mountain slopes.",
        tip: "Support local guide associations directly and ask before taking close-up portraits.",
      },
      {
        name: "Angeles / Clark Culinary Stop",
        area: "Pampanga (post-hike)",
        category: "Food Capital",
        summary:
          "The Philippines' undisputed culinary province sits right along the drive back to Manila.",
        tip: "Reward your hike with authentic sizzling sisig in Angeles City.",
      },
    ],
    activities: [
      {
        title: "4×4 Canyon Ride & Crater Lake Hike",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Early-morning 4×4 crossing followed by an easy-to-moderate 1.5–2 hr walk along gentle rocky trails.",
      },
      {
        title: "Post-Hike Pampanga Sisig Dinner",
        format: "Great Solo",
        duration: "Evening",
        description:
          "Stop in Angeles or San Fernando for crispy Kapampangan sisig, tocino, and halo-halo.",
      },
      {
        title: "Clark Heritage & Café Morning",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Relaxed tree-lined parks and specialty coffee spots if basing yourself near Clark Airport (CRK).",
      },
      {
        title: "Pair with Zambales Coves",
        format: "Better with a Crew",
        duration: "1 – 2 days",
        description:
          "Swing west toward Anawangin or Liwliwa surf town after the hike for beach sunset winds.",
      },
    ],
    whereToStay: [
      {
        name: "Clark / Angeles City",
        vibe: "Modern & convenient",
        bestFor: "Easy dawn pickups & dining",
        description:
          "Close to CRK airport, strong hotels, great restaurants, and quick highway access to Capas.",
      },
      {
        name: "Santa Juliana / Capas",
        vibe: "Rustic & closest",
        bestFor: "Early registration",
        description:
          "Simple countryside homestays minutes from the 4×4 basecamp.",
      },
      {
        name: "Manila (Joiner Day Trip)",
        vibe: "Zero hotel move",
        bestFor: "Short stopovers",
        description:
          "Shared joiner vans pick up solo travellers in Makati, Cubao, or BGC around 2:00–3:00 AM.",
      },
    ],
    localFood: [
      {
        dish: "Kapampangan Sisig",
        note: "Crispy, tangy sizzling pork with calamansi and chilli—iconic reward on the drive back through Pampanga.",
      },
      {
        dish: "Trail Adobo & Rice Packs",
        note: "Bring a packed lunch and at least 2L of water—there are no restaurants up at the crater.",
      },
      {
        dish: "Halo-Halo & Sweet Buko Juice",
        note: "Ice-cold refreshments back at Santa Juliana basecamp after the dusty ride out.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Dawn 4×4, Crater Lake & Sisig",
        plan: "Early drive to Santa Juliana, register by 6:00 AM, 4×4 across the canyon, crater lake trek, shower back at base, and sisig dinner in Clark.",
      },
      {
        day: "Day 2",
        title: "Optional Zambales Recovery",
        plan: "Head west to Liwliwa or return smoothly to Manila / onward CRK flight.",
      },
    ],
    logistics: {
      gettingThere:
        "Join a DOT-accredited shared tour from Manila (~2.5 hrs drive to Capas) or Clark (~1 hr), or take a bus north to Capas Junction and tricycle in to Santa Juliana.",
      gettingAround:
        "Mandatory accredited 4×4 vehicle + local guide from Santa Juliana Tourism Center.",
      bestTime:
        "November to May offers dry creek beds and bright lake colours; trails close temporarily during heavy monsoon rains or military exercises.",
      connectivity:
        "No cellular signal inside the canyon or at the crater—inform contacts before entering the 4×4 trail.",
      cashAndAtms:
        "Bring PHP cash for tourism registration, environmental fees, and optional tip for your local Aeta guide.",
      medicalAndSafety:
        "Minimal shade along the trail—pack sun protection, dust mask, electrolyte water, and closed-toe grip shoes. Check booking cut-offs (many require advance passport/ID registration).",
      localTip:
        "Wear lightweight breathable long sleeves and a cheap bandana—the volcanic dust makes every grin memorable.",
    },
    soloFitSummary:
      "One of the easiest epic crater hikes in Asia—shared joiner 4×4 groups mean solo travellers slot right in.",
    budgetNote:
      "Shared 4×4 day tour + guide fees typically average £32–£56 for the day trip.",
  },

  hinatuan: {
    idealStay: "2 – 3 days",
    bestMonths: "Mar – Oct (calmer rainfall)",
    entryHub: "Butuan (BXU), Surigao, or Siargao ferry",
    pace: "Slow · Rainforest springs & islets",
    overviewHeadline:
      "Surreal sapphire jungle waters tucked deep in northeastern Mindanao.",
    overviewParagraphs: [
      "Surrounded by mossy limestone banks and towering rainforest, the Hinatuan Enchanted River shimmers with an unreal glassy sapphire hue so clear you can watch schools of fish drift metres below. Just up the highway, you can pair it with the wide roaring tiers of Tinuy-an Falls and the quiet white-sand Britania islets.",
      "Solo travellers coming south from Siargao or east from Butuan find Surigao del Sur remarkably warm, safe, and unhurried—a refreshing off-the-radar slice of Mindanao.",
    ],
    landmarks: [
      {
        name: "Hinatuan Enchanted River",
        area: "Talisay, Hinatuan",
        category: "Spring Lagoon",
        summary:
          "Deep tidal spring river famous for jewel-like blue clarity, regulated swimming zones, and daily fish-feeding bell.",
        tip: "Arrive right at opening (around 8:00 AM) for peaceful sunlit clarity before tour vans arrive.",
      },
      {
        name: "Tinuy-an Falls",
        area: "Bislig City (1 hr south)",
        category: "Waterfall",
        summary:
          "Broad multi-tiered curtain waterfall dubbed the 'Niagara Falls of the Philippines' with bamboo raft dips.",
        tip: "Morning rainbows frequently stretch across the spray from 9:00 to 11:00 AM.",
      },
      {
        name: "Britania Group of Islands",
        area: "San Agustin (1.5 hrs north)",
        category: "Islet Hopping",
        summary:
          "24 tranquil white-sand islets and shallow sandbars scattered across clear Lianga Bay.",
        tip: "Stay one night near San Agustin for sunrise calm across Boslon and Naked islands.",
      },
      {
        name: "Cagdianao & Talisay River Mouth",
        area: "Coastal Hinatuan",
        category: "Island Hopping",
        summary:
          "Calm estuary trips connecting the main spring directly to quiet coastal sandbars and floating huts.",
        tip: "Great optional add-on right from the river park pier.",
      },
    ],
    activities: [
      {
        title: "Early-Morning Enchanted River Swim",
        format: "Great Solo",
        duration: "2 – 3 hours",
        description:
          "Float in the designated crystal swimming zone wearing required life vests and enjoy peaceful forest acoustics.",
      },
      {
        title: "Tinuy-an Falls Bamboo Raft Ride",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Share a local raft glide right beneath the cooling curtain mist in Bislig.",
      },
      {
        title: "Britania Islands Shared Boat Tour",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Hop across powdery white sandbars and calm reef flats north of Hinatuan.",
      },
      {
        title: "Pair with Siargao Island",
        format: "Great Solo",
        duration: "Half-day overland",
        description:
          "Combine northeastern Mindanao's surf capital with serene jungle springs and waterfalls.",
      },
    ],
    whereToStay: [
      {
        name: "Hinatuan Town / River Road",
        vibe: "Simple & local",
        bestFor: "First-in-the-water morning access",
        description:
          "Modest family inns and clean guesthouses 20 min from the river gate.",
      },
      {
        name: "San Agustin (Britania)",
        vibe: "Coastal & airy",
        bestFor: "Beachfront island-hopping base",
        description:
          "Relaxed seaside cottages overlooking Lianga Bay.",
      },
      {
        name: "Bislig City",
        vibe: "Practical gateway",
        bestFor: "ATMs & Tinuy-an Falls",
        description:
          "Full small-city services, eateries, and direct buses to Butuan and Davao.",
      },
    ],
    localFood: [
      {
        dish: "Grilled Bariles & Seafood Kinilaw",
        note: "Freshly caught Mindanao yellowfin tuna grilled simply over charcoal or cured in cane vinegar.",
      },
      {
        dish: "Sizzling Pusit & Garlic Rice",
        note: "Casual lakeside and riverside eateries serve fresh squid and fish right after your swim.",
      },
      {
        dish: "Sweet Local Coconut Treats",
        note: "Roadside stalls sell fresh buko juice and warm rice cakes along the Surigao highway.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Enchanted River Morning & Estuary",
        plan: "Arrive at opening, swim in the designated blue pool, watch the fish-feeding bell, and relax over fresh grilled lunch.",
      },
      {
        day: "Day 2",
        title: "Tinuy-an Falls",
        plan: "Head south to Bislig for morning mist rainbows, raft ride beneath the falls, and cool forest trails.",
      },
      {
        day: "Day 3",
        title: "Britania Islands & Onward Loop",
        plan: "Sail across Lianga Bay's white islets before catching buses north to Butuan/Surigao or south to Davao.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly into Butuan Airport (BXU) or Davao (DVO), or ferry down from Siargao to Surigao City; public Bachelor Express buses and shared vans link all three to Hinatuan (~3.5–5 hrs).",
      gettingAround:
        "Habal-habal (motorbike taxis) and tricycles connect town centres to river and waterfall gates; split a van for multi-stop loops.",
      bestTime:
        "March to October generally sees clearer sunshine and lower river runoff so the water gleams deepest sapphire.",
      connectivity:
        "Patchy cellular signal inside the jungle park; reliable 4G in Hinatuan, Bislig, and San Agustin towns.",
      cashAndAtms:
        "Withdraw PHP cash in Butuan, Surigao, or Bislig—river entrances, life-vest rentals, and local drivers are strictly cash-only.",
      medicalAndSafety:
        "Very welcoming Caraga corridor with local hospitals in Bislig and Tandag. Follow all lifeguard boundaries at the deep main spring.",
      localTip:
        "Go the morning after dry weather—heavy overnight rain temporarily softens the spring's iconic deep-blue clarity.",
    },
    soloFitSummary:
      "Serene, friendly, nature-packed Mindanao corridor that pairs magically with Siargao or Davao.",
    budgetNote:
      "Very affordable regional guesthouses, buses, and local seafood average £22–£40/day.",
  },

  "cagayan-de-oro": {
    idealStay: "2 – 3 days",
    bestMonths: "Dec – May (dry) · Jun – Nov (big rapids)",
    entryHub: "Laguindingan Airport (CGY)",
    pace: "Active · Rafting & gateway city",
    overviewHeadline:
      "Thrilling jungle river rapids and the friendly crossroads of northern Mindanao.",
    overviewParagraphs: [
      "Known nationwide as the 'City of Golden Friendship', Cagayan de Oro (CDO) is equal parts energetic transit hub and outdoor playground. Most solo travellers arrive for the famous Cagayan de Oro River white-water rafting—gliding through lush emerald canyon walls with welcoming local river guides.",
      "Its real secret is how effortlessly it links two of Mindanao's crown jewels: cool pine highlands in Bukidnon (1.5 hrs inland) and volcanic Camiguin Island (via Balingoan ferry port).",
    ],
    landmarks: [
      {
        name: "Cagayan de Oro River Canyon",
        area: "Lower / Upper Rapids",
        category: "White-Water Rafting",
        summary:
          "Dramatic limestone gorge packed with 14 to 21 splashy rapids across lush tropical jungle.",
        tip: "Lower course suits beginners; Upper/Advance course delivers bigger drops when water levels rise.",
      },
      {
        name: "Mapawa Nature Park",
        area: "Cugman Hills",
        category: "Eco-Adventure",
        summary:
          "Quiet forested estate offering waterfall hikes, canyoneering, and scenic views overlooking Macajalar Bay.",
        tip: "Great half-day nature escape just 35 minutes from downtown.",
      },
      {
        name: "Macahambus Adventure Park & Gorge",
        area: "Lumbia",
        category: "Caves & Canopy",
        summary:
          "Historic limestone cave opening dramatically onto a deep jungle gorge skybridge.",
        tip: "Easy morning side-trip right on the road toward Dahilayan/Bukidnon.",
      },
      {
        name: "Divisoria & Gaston Park",
        area: "City Centre",
        category: "Urban Heart",
        summary:
          "Leafy central plaza, cathedral, and lively evening food markets where locals gather after work.",
        tip: "Try the classic weekend street-food stroll along Divisoria with fresh barbecue.",
      },
    ],
    activities: [
      {
        title: "Half-Day White-Water Rafting",
        format: "Better with a Crew",
        duration: "4 – 5 hours",
        description:
          "All-in accredited outfitters handle helmets, guides, safety briefing, and riverside transfers—solo joiners slot into boats easily.",
      },
      {
        title: "Mapawa Canyoneering & Falls Hike",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Guided jungle scramble, cliff jumps, and cool forest pools just outside the city.",
      },
      {
        title: "Bukidnon Highlands Day Hop",
        format: "Great Solo",
        duration: "1.5 hr drive",
        description:
          "Seamless morning bus or van up to Dahilayan Forest Park and Manolo Fortich pineapple plateaus.",
      },
      {
        title: "Evening Café & Food Market Crawl",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Explore modern specialty coffee shops along Corrales Avenue and classic Cagayan barbecue stalls.",
      },
    ],
    whereToStay: [
      {
        name: "Divisoria / Corrales District",
        vibe: "Walkable & social",
        bestFor: "Cafés, malls & rafting pickups",
        description:
          "Central access to restaurants, banks, and tour operator meetup points.",
      },
      {
        name: "Limketkai / Lapasan",
        vibe: "Modern & convenient",
        bestFor: "Bus terminal to Camiguin/Bukidnon",
        description:
          "Steps from Agora Bus Terminal for early morning departures north or inland.",
      },
      {
        name: "Uptown / Pueblo de Oro",
        vibe: "Quiet & leafy",
        bestFor: "Restful stays & views",
        description:
          "Breezy hilltop neighbourhood closer to Mapawa and Lumbia.",
      },
    ],
    localFood: [
      {
        dish: "Sinuglaw",
        note: "Northern Mindanao signature—smoky grilled pork belly tossed with fresh tangy fish kinilaw.",
      },
      {
        dish: "Kagay-anon Binaki & Pastel",
        note: "Steamed sweet corn cakes alongside Camiguin's famous soft yema-filled pastel buns.",
      },
      {
        dish: "Grilled Chicken & Barbeque",
        note: "Casual open-air barbecue strips across Corrales and Divisoria packed every evening.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive, Divisoria & Sinuglaw",
        plan: "Land at CGY, airport shuttle into downtown, unwind in Corrales cafés, and dinner of fresh sinuglaw.",
      },
      {
        day: "Day 2",
        title: "White-Water Rafting Adventure",
        plan: "Morning river run through the canyon rapids, riverside lunch, and relaxed evening by Gaston Park.",
      },
      {
        day: "Day 3",
        title: "Onward to Camiguin or Bukidnon",
        plan: "Catch an early bus east to Balingoan Port for Camiguin Island—or head south up into cool Bukidnon highlands.",
      },
    ],
    logistics: {
      gettingThere:
        "Frequent direct flights from Manila, Cebu, Clark, and Davao land at Laguindingan Airport (CGY), ~45–60 min west of downtown via airport shuttle vans.",
      gettingAround:
        "GrabCar, metered taxis, and modern jeepneys run reliably citywide. Agora Terminal handles onward buses to Camiguin (via Balingoan) and Bukidnon/Davao.",
      bestTime:
        "Rafting runs year-round—December to May gives sunny skies and gentler playful rapids; June to November raises river volume for bigger thrills.",
      connectivity:
        "Strong 4G/5G and dependable café Wi-Fi throughout CDO.",
      cashAndAtms:
        "Widespread ATMs, card terminals, and GCash; carry PHP cash for rafting tips, shuttles, and night-market stalls.",
      medicalAndSafety:
        "Major urban hospitals (Northern Mindanao Medical Center, Polymedic) and very friendly hospitality. Stick with DOT-accredited rafting outfitters.",
      localTip:
        "Build a golden northern Mindanao triangle: CDO (rafting) → Bukidnon (pine highlands) → Camiguin (volcanic island).",
    },
    soloFitSummary:
      "Friendly, affordable adventure base—makes solo white-water rafting and onward Mindanao loops completely effortless.",
    budgetNote:
      "Comfortable city stays, cafés, and local meals average £24–£44/day (rafting tour extra).",
  },

  iligan: {
    idealStay: "2 – 3 days",
    bestMonths: "Dec – May (Sep for Diyandi Festival)",
    entryHub: "Laguindingan Airport (CGY) + 1.5 hr bus",
    pace: "Active · Waterfalls & canyon pools",
    overviewHeadline:
      "The City of Majestic Waterfalls—over 20 roaring cascades tucked minutes outside town.",
    overviewParagraphs: [
      "Sitting just 90 minutes west of Cagayan de Oro's airport along Northern Mindanao's coast, Iligan is home to more than twenty waterfalls ranging from towering hydroelectric drops to turquoise jungle amphitheatres.",
      "Because mainstream international tourists rarely detour off the Visayas trail, Iligan feels refreshingly unhurried and affordable. Solo travellers easily team up with a licensed driver or small crew to hop between Tinago, Maria Cristina, and Mimbalut Falls in a single epic day.",
    ],
    landmarks: [
      {
        name: "Tinago Falls",
        area: "Barangay Ditucalan (30 mins from centre)",
        category: "Canyon Waterfall",
        summary:
          "A dramatic 73-metre curtain waterfall hidden inside a deep tropical ravine, reached via ~500 shaded steps into a glowing turquoise swimming lagoon.",
        tip: "Rent a lifejacket and ride the bamboo raft right beneath the waterfall curtain—arrive before 9:30am for calm light.",
      },
      {
        name: "Maria Cristina Falls",
        area: "Agus River (20 mins from centre)",
        category: "Iconic Twin Falls",
        summary:
          "The Philippines' legendary 98-metre twin cascade powering Mindanao's hydro grid, framed by a lush botanical nature park.",
        tip: "Check Nature Park viewing-deck release schedules locally—Saturday mornings often feature fuller spillway flow.",
      },
      {
        name: "Mimbalut Falls",
        area: "Barangay Buru-un",
        category: "Multi-Tier Waterfall",
        summary:
          "Easily accessible terraced waterfall with wide shallow rock ledges and cool jungle shade right beside the road.",
        tip: "Great final rinse-off stop after climbing back up the steps at Tinago Falls.",
      },
      {
        name: "Timoga Cold Springs",
        area: "Buru-un Highway",
        category: "Natural Spring Pools",
        summary:
          "Free-flowing, crystal-clear mountain spring pools fed directly by subterranean aquifers—ice-cold and locally beloved on hot afternoons.",
        tip: "Pair Timoga with freshly roasted lechon from the famous roadside stalls lining Buru-un.",
      },
    ],
    activities: [
      {
        title: "Three-Waterfall Circuit (Tinago, Maria Cristina & Mimbalut)",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a local car or habal-habal drivers to connect Iligan's signature cascades without rushing public jeepney transfers.",
      },
      {
        title: "Bamboo Raft Swim at Tinago Lagoon",
        format: "Great Solo",
        duration: "2 – 3 hours",
        description:
          "Descend the ravine stairs, float across the mineral-blue basin, and feel the thunderous mist beneath the falls.",
      },
      {
        title: "Timoga Spring Dip & Buru-un Lechon Feast",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Unwind in natural spring-fed pools and sample crispy Iligan lechon along the coastal strip.",
      },
    ],
    whereToStay: [
      {
        name: "Iligan City Proper / Tibanga",
        vibe: "Practical & friendly",
        bestFor: "Cafés, ATMs & easy transit",
        description:
          "Clean budget hotels and local cafés near MSU-IIT university district with quick transport links south to the waterfalls.",
      },
      {
        name: "Buru-un Coastal Strip",
        vibe: "Relaxed & closer to falls",
        bestFor: "Early starts to Tinago & Timoga",
        description:
          "Sits right along the waterfall corridor west of downtown, cutting morning travel time in half.",
      },
    ],
    localFood: [
      {
        dish: "Iligan Lechon (Buru-un)",
        note: "Crispy, lemongrass-stuffed roasted pork sold by weight along the highway near Timoga Springs.",
      },
      {
        dish: "Cheding's Toasted Peanuts",
        note: "Iligan's iconic garlic-roasted local snack—an institution since 1966.",
      },
      {
        dish: "Halang-Halang & Pater",
        note: "Spicy coconut chicken stew and Maranao-inspired spiced rice wrapped in banana leaves.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive from CGY & Maria Cristina",
        plan: "Catch the Rural Transit bus west from Laguindingan Airport, check into Tibanga, and visit Maria Cristina Nature Park.",
      },
      {
        day: "Day 2",
        title: "Tinago Falls, Mimbalut & Timoga Springs",
        plan: "Early start down into Tinago ravine for bamboo rafting, swing by Mimbalut Falls, and end with cold springs and Buru-un lechon.",
      },
      {
        day: "Day 3",
        title: "Onward to Cagayan de Oro or Camiguin",
        plan: "Morning coffee in town before hopping back east to CDO for white-water rafting or the ferry to Camiguin.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly into Laguindingan Airport (CGY), take a short shuttle to the national highway, and board a frequent air-con Rural Transit bus west to Iligan (~1.5 hrs).",
      gettingAround:
        "Jeepneys and tricycles cover town cheaply; for Tinago and Maria Cristina Falls, hiring a vetted local driver or split car (~PHP 1,800–2,500/day) is far smoother.",
      bestTime:
        "December to May brings clear turquoise water at Tinago; late September brings Iligan's vibrant Diyandi Festival.",
      connectivity:
        "Reliable 4G in Iligan City proper; signal drops inside the deep Tinago ravine.",
      cashAndAtms:
        "Plenty of ATMs downtown; carry PHP cash in small notes for environmental fees, lifejackets, and bamboo raft tips.",
      medicalAndSafety:
        "Iligan has modern city hospitals (Adventist Medical Center, Mercy Community Hospital). Stick to main tourist waterfall areas during daylight hours and check current regional guidance before heading further southwest.",
      localTip:
        "Pace yourself climbing the ~500 steps back out of Tinago Falls—bring water and a dry bag for phones.",
    },
    soloFitSummary:
      "Unbeatable waterfall density and low daily costs—easiest paired with Cagayan de Oro and Camiguin.",
    budgetNote:
      "Very budget-friendly: comfortable stays, local meals, and shared waterfall transport average £22–£38/day.",
  },

  biliran: {
    idealStay: "3 – 4 days",
    bestMonths: "Mar – Aug (Jun for Pintados via Tacloban)",
    entryHub: "Tacloban Airport (TAC) + 2.5 hr van",
    pace: "Slow · Hidden waterfalls & volcanic islands",
    overviewHeadline:
      "Eastern Visayas' secret island of volcanic waterfalls, emerald rice terraces, and zero mass tourism.",
    overviewParagraphs: [
      "Connected to Leyte by a scenic sea bridge just 2.5 hours north of Tacloban Airport, Biliran packs an astonishing concentration of multi-tiered jungle waterfalls, hot springs, and clear offshore islets into a compact loop you can circle in a single day.",
      "Because it remains largely off the international backpacker map, solo travellers are met with genuine small-island warmth, empty swimming basins beneath towering cascades, and easy independent scooter or habal-habal exploration.",
    ],
    landmarks: [
      {
        name: "Ulan-Ulan Falls",
        area: "Almeria (West Biliran)",
        category: "Canyon Waterfall",
        summary:
          "A dramatic 25-metre cascade framed by mossy volcanic canyon walls and giant ferns—named 'rain-rain' for the constant mist filling the emerald basin.",
        tip: "Wear grippy water shoes for the scenic 15-minute river-stone walk from the trailhead.",
      },
      {
        name: "Tinago Falls (Caibiran)",
        area: "Caibiran (East Biliran)",
        category: "Jungle Waterfall",
        summary:
          "A roaring twin-stream waterfall crashing into a deep jade pool beside a shaded riverside park—effortless access right off the coastal road.",
        tip: "Go mid-morning when sunbeams slice straight down into the plunge pool.",
      },
      {
        name: "Sambawan Island",
        area: "Off Maripipi Island (Northwest)",
        category: "Islet & Marine Sanctuary",
        summary:
          "A curved volcanic islet with grassy hill viewpoints, powdery coral sand, and vibrant reef drop-offs.",
        tip: "Best visited as a calm-sea day trip or overnight cottage stay from Naval or Kawayan port.",
      },
      {
        name: "Tomalistis Falls & Mainit Hot Springs",
        area: "Caibiran",
        category: "Coastal Falls & Springs",
        summary:
          "Pure spring water tumbling directly toward the sea at Tomalistis, paired with steaming volcanic sulphur pools inland at Mainit.",
        tip: "Combine Ulan-Ulan, Tinago, Tomalistis, and Mainit into one unforgettable island-wide waterfall loop.",
      },
    ],
    activities: [
      {
        title: "Full-Island Waterfall Scooter or Habal-Habal Loop",
        format: "Great Solo",
        duration: "Full day",
        description:
          "Circle Biliran's coastal and highland roads stopping at Ulan-Ulan Falls, Recoletos Falls, Tinago Falls, and Iyusan Rice Terraces.",
      },
      {
        title: "Sambawan Island Boat & Reef Day",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Splitting a licensed outrigger boat from Kawayan port drops costs sharply and gives you an uncrowded reef sanctuary all afternoon.",
      },
      {
        title: "Higatangan Island Shifting Sandbar Hop",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Short 45-minute boat hop from Naval Pier to a dramatic 200-metre curving white sandbar.",
      },
    ],
    whereToStay: [
      {
        name: "Naval Town Proper",
        vibe: "Friendly & practical",
        bestFor: "Solo base, ATMs & Higatangan boats",
        description:
          "Biliran's walkable capital hub with boutique inns, cafés, scooter rentals, and direct vans from Tacloban.",
      },
      {
        name: "Almeria Coast",
        vibe: "Quiet & sunset-facing",
        bestFor: "Proximity to Ulan-Ulan Falls & sea breezes",
        description:
          "Just 15 minutes north of Naval with calm beachfront resorts overlooking the Biliran Strait.",
      },
    ],
    localFood: [
      {
        dish: "Fresh Kinilaw & Grilled Reef Fish",
        note: "Caught daily around Higatangan and Maripipi and served simply with calamansi and chilli along Naval baywalk.",
      },
      {
        dish: "Suman Latik & Binagol",
        note: "Eastern Visayas sweet sticky-rice cakes and creamy taro-coconut pudding steamed in coconut shells.",
      },
      {
        dish: "Naval Night-Market BBQ",
        note: "Affordable waterfront skewers and garlic rice ideal for relaxed solo dinners.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive via Tacloban & Naval Sunset",
        plan: "Land at TAC, catch a van across San Juanico and Biliran bridges into Naval, and grab waterfront dinner.",
      },
      {
        day: "Day 2",
        title: "The Grand Waterfall Loop",
        plan: "Spend the day chasing Ulan-Ulan Falls, Iyusan Rice Terraces, Tinago Falls, and Mainit Hot Springs.",
      },
      {
        day: "Day 3",
        title: "Sambawan or Higatangan Island",
        plan: "Join a shared morning boat out to Sambawan Island's reef sanctuary or Higatangan's shifting sandbar.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly from Manila or Cebu to Tacloban Airport (TAC), then take a frequent air-con van from Tacloban Grand Tours terminal straight to Naval, Biliran (~2.5 hrs).",
      gettingAround:
        "Scooters (~PHP 400–500/day) and local habal-habal drivers who double as waterfall guides are the easiest way around the island's smooth paved loop.",
      bestTime:
        "March to August gives the calmest seas for Sambawan Island; late June pairs easily with Tacloban's Pintados-Kasadyaan Festival.",
      connectivity:
        "4G works reliably in Naval and Almeria; patchy inside mountain waterfall canyons.",
      cashAndAtms:
        "ATMs sit in Naval town proper—withdraw cash before heading to outer waterfalls or offshore islands.",
      medicalAndSafety:
        "Biliran Provincial Hospital is located right in Naval. Exceptionally safe, low-crime island—watch for wet moss on waterfall rocks and sudden mountain showers.",
      localTip:
        "Stay an extra night in Eastern Visayas to pair Biliran's waterfalls with Samar's caves and Tarangban Falls.",
    },
    soloFitSummary:
      "A dream for solo waterfall chasers seeking raw nature, welcoming locals, and effortless scooter loops without crowds.",
    budgetNote:
      "One of the best-value islands in the country—plan £20–£36/day (boat trips split with a crew).",
  },

  samar: {
    idealStay: "3 – 4 days",
    bestMonths: "Mar – Aug",
    entryHub: "Tacloban Airport (TAC) or Calbayog (CYP)",
    pace: "Adventurous · Caves, rapids & jungle cascades",
    overviewHeadline:
      "The Philippines' wild caving and waterfall frontier—subterranean cathedrals, curtain cascades, and river rapids.",
    overviewParagraphs: [
      "Samar Island Natural Park shelters one of the largest remaining tracts of lowland rainforest in the Philippines. Just across the iconic San Juanico Bridge from Tacloban, limestone highlands hide massive cave chambers, multi-tiered waterfalls, and turquoise jungle rivers.",
      "Samar shines brightest for adventurous solo travellers who want genuine expedition energy: every major cave and river run is managed by trained community guides, making it safe to join small groups while directly supporting rural villages.",
    ],
    landmarks: [
      {
        name: "Tarangban Falls",
        area: "Calbiga, Western Samar",
        category: "Multi-Tier Waterfall",
        summary:
          "A sweeping, multi-tiered limestone curtain waterfall roaring into an emerald jungle basin—one of the most photogenic cascades in the Visayas.",
        tip: "Pair Tarangban with nearby Bangon Falls on a guided half-day trek from Calbiga.",
      },
      {
        name: "Langun-Gobingob Caves",
        area: "Calbiga, Western Samar",
        category: "Mega Cave System",
        summary:
          "The largest cave system in the Philippines—soaring cathedral-sized chambers, crystalline stalagmites, and subterranean rivers explored with accredited caving guides.",
        tip: "Choose the beginner-friendly 3-hour day circuit if you don't want an overnight spelunking camp; bring a headlamp and sturdy shoes.",
      },
      {
        name: "Ulot River Torpedo Boat Run",
        area: "Paranas, Samar Island Natural Park",
        category: "River Adventure",
        summary:
          "Board a slim wooden motorized 'torpedo boat' steered by community boatmen through 10 kilometres of rushing jungle rapids and shaded canyon pools.",
        tip: "Put everything in a dry bag—you will get happily soaked shooting the rapids.",
      },
      {
        name: "Sohoton Natural Bridge National Park",
        area: "Basey, Western Samar",
        category: "Karst River & Caves",
        summary:
          "Quiet emerald river paddling beneath a towering limestone bridge, crystal caves, and overhanging forest cliffs—just 1.5 hours from Tacloban.",
        tip: "An effortless half-day warm-up before heading deeper north to Calbiga and Paranas.",
      },
    ],
    activities: [
      {
        title: "Tarangban & Bangon Falls Rainforest Trek",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Hire a local Calbiga guide and habal-habal to reach Samar's twin rainforest waterfall giants.",
      },
      {
        title: "Ulot River Torpedo Boat Expedition",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Boats carry up to 5 passengers—splitting one with a small crew keeps per-person cost low and doubles the adrenaline.",
      },
      {
        title: "Guided Langun-Gobingob Cave Exploration",
        format: "Better with a Crew",
        duration: "Half to full day",
        description:
          "Accredited Samar caving guides supply helmets and safety briefings for exploring vast illuminated karst chambers.",
      },
    ],
    whereToStay: [
      {
        name: "Catbalogan or Calbiga Town",
        vibe: "Grounded & convenient",
        bestFor: "Direct access to Tarangban Falls & caves",
        description:
          "Simple family-run guesthouses and eco-lodges putting you right beside the Calbiga and Paranas trailheads.",
      },
      {
        name: "Tacloban City (Leyte Side)",
        vibe: "Urban & comfortable",
        bestFor: "Hotels, dining & day trips across San Juanico Bridge",
        description:
          "Stronger café and hotel options while keeping Basey, Paranas, and Calbiga within 1–2 hours by van.",
      },
    ],
    localFood: [
      {
        dish: "Samar Tamalos & Binagol",
        note: "Savory spiced rice-and-pork tamales steamed in banana leaves alongside sweet taro binagol.",
      },
      {
        dish: "Freshwater Prawns & Tinola",
        note: "Simple village lunches prepared by community cooperatives at Ulot River and Basey.",
      },
      {
        dish: "Moron (Chocolate Suman)",
        note: "Marbled cacao-and-coconut sticky rice rolls—perfect trail energy for cave and waterfall days.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "San Juanico Bridge & Sohoton Natural Bridge",
        plan: "Cross from Tacloban into Samar for a peaceful emerald river cruise and cave walk in Basey.",
      },
      {
        day: "Day 2",
        title: "Ulot River Torpedo Boat & Paranas",
        plan: "Ride the community-run torpedo boats through Samar Island Natural Park rapids and swim in canyon pools.",
      },
      {
        day: "Day 3",
        title: "Tarangban Falls & Calbiga Caves",
        plan: "Morning trek to roaring Tarangban Falls followed by a guided afternoon circuit inside Langun-Gobingob Caves.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly into Tacloban Airport (TAC) from Manila or Cebu; frequent vans and buses cross San Juanico Bridge into Basey, Paranas, and Calbiga (1–2 hrs).",
      gettingAround:
        "Inter-town vans connect the main highway cheaply; community tourism desks at Paranas and Calbiga arrange accredited guides and habal-habal transfers.",
      bestTime:
        "March to August brings safer river levels for caving and torpedo boating; heavy monsoon rains (Nov–Jan) can close caves and swell rivers.",
      connectivity:
        "4G works along highway towns; expect zero signal inside Samar Island Natural Park and cave interiors.",
      cashAndAtms:
        "Withdraw PHP cash in Tacloban or Catbalogan—community tourism sites are strictly cash-only.",
      medicalAndSafety:
        "Always register at municipal tourism offices and use accredited local caving/river guides—never enter caves solo or during heavy rainfall.",
      localTip:
        "Pack quick-dry clothes, sturdy water shoes, and a 20L dry bag—Samar is pure wet-and-wild adventure.",
    },
    soloFitSummary:
      "Incredible off-the-beaten-path adventure hub—best enjoyed by teaming up with 2–4 fellow travellers to share boats and guides.",
    budgetNote:
      "Affordable stays and community tours average £25–£45/day when sharing river boats and caving guides.",
  },

  romblon: {
    idealStay: "4 – 5 days",
    bestMonths: "Dec – May",
    entryHub: "Tugdan Airport (TBH) or Batangas Overnight Ferry",
    pace: "Slow · Empty sandbars, rivers & rainforest",
    overviewHeadline:
      "Marble heritage, blinding white sandbars, and Sibuyan Island—the untouched 'Galápagos of Asia.'",
    overviewParagraphs: [
      "Tucked peacefully in the Sibuyan Sea between Luzon and the Visayas, Romblon province is made up of three main islands—Tablas, Romblon Island, and wildly forested Sibuyan. While known locally as the Marble Capital of the Philippines, travellers fall in love with its near-empty beaches and impossibly clear rivers.",
      "Solo travellers come to Romblon to breathe: walk out along Bonbon Beach's curving white sandbar at low tide, watch artisans hand-carve marble in heritage town, or cross to Sibuyan Island for glass-clear Cantingas River, jungle waterfalls, and uninhabited Cresta de Gallo.",
    ],
    landmarks: [
      {
        name: "Cresta de Gallo",
        area: "Off Sibuyan Island",
        category: "Remote Sandbar",
        summary:
          "A sweeping crescent of powdery white coral sand surrounded by translucent turquoise reefs—often with just a handful of visitors.",
        tip: "Bring reef-safe sunscreen, water, and shade gear—there are no commercial resorts on the sandbar.",
      },
      {
        name: "Bonbon Beach & Fort San Andres",
        area: "Romblon Island",
        category: "Sandbar & Heritage",
        summary:
          "A graceful tidal sandbar connecting Romblon Island to Bang-ug islet, overlooked by a 17th-century coral-stone hilltop fortress.",
        tip: "Walk Bonbon at low tide for sunset, then catch sunrise views from Fort San Andres.",
      },
      {
        name: "Cantingas River & Cataja / Dagubdob Falls",
        area: "San Fernando, Sibuyan Island",
        category: "Cleanest River & Waterfalls",
        summary:
          "Mineral-clear turquoise spring river fed by Mount Guiting-Guiting, paired with serene rainforest cascades like Cataja and Dagubdob Falls.",
        tip: "Visit Cantingas River mid-morning for cool cliff-platform swims beneath overhanging emerald jungle.",
      },
      {
        name: "Romblon Marble Workshops",
        area: "Romblon Town",
        category: "Living Craft",
        summary:
          "Family-run studios turning local veined marble into mortars, chess sets, and sculptures—friendly to wander solo on foot.",
        tip: "Support small family carvers directly near the pier and town plaza.",
      },
    ],
    activities: [
      {
        title: "Boat Day to Cresta de Gallo Sandbar",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a licensed bangka from San Fernando (Sibuyan) to swim, snorkel, and picnic on one of the country's cleanest sandbars.",
      },
      {
        title: "Sibuyan Rainforest Waterfalls & Cantingas River Loop",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Rent a scooter or tricycle on Sibuyan to dip in Cantingas River and hike shaded trails to Dagubdob and Cataja Falls.",
      },
      {
        title: "Romblon Island Cove & Heritage Scooter Ride",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Cruise quiet coastal roads past Bonbon Beach, Tiamban Beach, Fort San Andres, and St. Joseph Cathedral.",
      },
    ],
    whereToStay: [
      {
        name: "Romblon Town & Lonos Coast",
        vibe: "Peaceful & walkable",
        bestFor: "Bonbon Beach, heritage & easy ferry access",
        description:
          "Charming bayfront inns and dive lodges minutes from Bonbon sandbar and local eateries.",
      },
      {
        name: "San Fernando / Cajidiocan (Sibuyan)",
        vibe: "Raw eco-frontier",
        bestFor: "Cresta de Gallo & Mount Guiting-Guiting foothills",
        description:
          "Simple family homestays surrounded by dense rainforest and crystal-clear rivers.",
      },
    ],
    localFood: [
      {
        dish: "Sarsa (Romblon Coconut-Chilli Shrimp Paste)",
        note: "Fresh freshwater shrimp pounded with young coconut and chilli wrapped in leaves—Romblon's proudest regional dish.",
      },
      {
        dish: "Fresh Sibuyan Sea Seafood",
        note: "Grilled lapu-lapu, squid, and sea grapes bought fresh at Romblon morning market.",
      },
      {
        dish: "Boknoy & Local Kakanin",
        note: "Warm cassava and coconut rice cakes sold around the town plaza each afternoon.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive in Romblon Town & Bonbon Sunset",
        plan: "Dock in Romblon Town, wander marble workshops and Fort San Andres, and walk out along Bonbon sandbar at golden hour.",
      },
      {
        day: "Day 2",
        title: "Cross to Sibuyan Island & Cantingas River",
        plan: "Morning ferry to Sibuyan, afternoon swim in glassy Cantingas River and shaded Dagubdob Falls.",
      },
      {
        day: "Day 3",
        title: "Cresta de Gallo Island Day",
        plan: "Early shared boat out to Cresta de Gallo for untouched coral reefs and blinding white sand.",
      },
      {
        day: "Day 4",
        title: "Slow Morning & Return Connection",
        plan: "Unhurried island breakfast before catching the ferry back to Tablas/Batangas or onward toward Boracay/Panay.",
      },
    ],
    logistics: {
      gettingThere:
        "Take an overnight 2GO / Starlite RoRo ferry from Batangas Port directly to Romblon Island or Sibuyan (~8–10 hrs), or fly Manila → Tugdan Airport (TBH) on Tablas Island and hop a short ferry east.",
      gettingAround:
        "Tricycles, scooters (~PHP 400–500/day), and scheduled inter-island passenger boats connect Tablas, Romblon, and Sibuyan.",
      bestTime:
        "December to May brings calm Sibuyan Sea crossings; June–October swells can delay inter-island boats.",
      connectivity:
        "4G works in town centres (Romblon, Odiongan, Cajidiocan); expect offline peace on Cresta de Gallo and Sibuyan trails.",
      cashAndAtms:
        "ATMs operate in Romblon Town and Odiongan, but Sibuyan has limited ATMs—bring ample PHP cash before crossing.",
      medicalAndSafety:
        "Romblon Provincial Hospital is in Odiongan with district hospitals on Romblon and Sibuyan. Extremely safe, low-crime province; respect sea-weather advisories before crossing between islands.",
      localTip:
        "Check inter-island ferry schedules one day ahead at the port—boats between Romblon Island and Sibuyan usually run once daily.",
    },
    soloFitSummary:
      "Idyllic for slow solo travellers craving crowd-free sandbars, safe rural towns, and wild biodiversity.",
    budgetNote:
      "Very reasonable island prices—expect £24–£44/day (Cresta de Gallo boat best split with a crew).",
  },

  catanduanes: {
    idealStay: "3 – 4 days",
    bestMonths: "Mar – Aug (calm cliffs) · Sep – Nov (surf)",
    entryHub: "Virac Airport (VRC) or Tabaco Ferry from Legazpi",
    pace: "Rugged · Green cliffs, waterfalls & Pacific surf",
    overviewHeadline:
      "The 'Batanes of the East'—emerald Pacific headlands, cascading falls, and mellow barrel surf.",
    overviewParagraphs: [
      "Sitting off Bicol's eastern shoulder facing the open Pacific Ocean, Catanduanes rewards travellers who go one step past Mayon Volcano. Sweeping green clifftops at Binurong Point plunge straight into cobalt surf, while inland hills hide turquoise cascades like Maribina Falls.",
      "Known locally as the Happy Island, Catanduanes has an easygoing surf-and-road-trip culture centred around Virac and Puraran Beach—far quieter than Siargao, dramatically scenic, and warmly welcoming to independent travellers.",
    ],
    landmarks: [
      {
        name: "Binurong Point",
        area: "Baras (East Coast)",
        category: "Coastal Cliff Trail",
        summary:
          "Dramatic grassy headlands jutting into roaring Pacific swells—a short 20-minute scenic ridge walk with views rivalling Batanes.",
        tip: "Arrive for sunrise (5:30am) when golden light hits the green cliffs and sea spray glows orange.",
      },
      {
        name: "Maribina Falls",
        area: "Bato (~20 mins from Virac)",
        category: "Tiered Waterfall",
        summary:
          "Broad, crystalline multi-tiered waterfall flowing over smooth turquoise-tinted rock ledges into an inviting natural swimming pool.",
        tip: "Easy roadside stop right on the way between Virac and Baras—great midday cool-down.",
      },
      {
        name: "Puraran Beach (Majestic Wave)",
        area: "Baras",
        category: "Surf Beach & Cove",
        summary:
          "A crescent white-sand cove famous among surfers for its fast hollow Pacific right-hander, with calm inside corners for swimming.",
        tip: "Stay overnight at a beachfront nipa cottage so you can walk to Binurong Point at dawn.",
      },
      {
        name: "Tuwad-Tuwadan Blue Lagoon & Balacay Point",
        area: "Pandan & Baras",
        category: "Coastal Lagoon & Viewpoint",
        summary:
          "Natural rock-rimmed sapphire tidal lagoon and sweeping northern coastal panoramas untouched by big resorts.",
        tip: "Best explored with a local guide or scooter along the northern loop.",
      },
    ],
    activities: [
      {
        title: "Sunrise Hike at Binurong Point + Puraran Surf",
        format: "Great Solo",
        duration: "Half day",
        description:
          "Watch dawn break over the Pacific cliffs, then drop down to Puraran Beach for coffee and a morning surf or swim.",
      },
      {
        title: "East Coast Waterfall & Viewpoint Road Loop",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Pair Maribina Falls, Bato Church, Balacay Point, and Puraran on a relaxed shared tricycle or scooter loop.",
      },
      {
        title: "Carorian & Hidden Lagoon Boat Trip",
        format: "Better with a Crew",
        duration: "Half day",
        description:
          "Split a local boat along Baras' rugged coastline to reach secluded coves and quiet jungle waterfalls.",
      },
    ],
    whereToStay: [
      {
        name: "Virac Town",
        vibe: "Easy & practical",
        bestFor: "Airport access, cafés & ATMs",
        description:
          "Clean, walkable provincial capital with boutique hotels and scooter rentals.",
      },
      {
        name: "Puraran Beach (Baras)",
        vibe: "Laid-back surf cove",
        bestFor: "Binurong sunrise & oceanfront hammocks",
        description:
          "45 minutes northeast of Virac—rustic, social surf cottages steps from the sand.",
      },
    ],
    localFood: [
      {
        dish: "Bicol Express & Laing",
        note: "Rich coconut-milk dishes simmered with taro leaves, smoked fish, and Bicolano chillies.",
      },
      {
        dish: "Fresh Pacific Lobster & Mud Crabs",
        note: "Catanduanes is famous for abundant, surprisingly affordable coastal seafood cooked in garlic butter or coconut.",
      },
      {
        dish: "Pili Nut Tarts & Mazapan",
        note: "Buttery Bicolano pili-nut sweets ideal for ferry rides and trail snacks.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Arrive in Virac & Maribina Falls",
        plan: "Fly into Virac (or ferry from Tabaco/Legazpi), cool off at Maribina Falls, and drive out to Puraran Beach for sunset.",
      },
      {
        day: "Day 2",
        title: "Binurong Point Sunrise & Surf Day",
        plan: "Early cliff walk at Binurong Point, beachfront breakfast, and mellow surf or cove hopping along Baras.",
      },
      {
        day: "Day 3",
        title: "Coastal Heritage & Return to Legazpi",
        plan: "Visit centuries-old Bato Church and Virac boulevard before catching your flight or ferry back to Bicol mainland.",
      },
    ],
    logistics: {
      gettingThere:
        "Direct 1-hour flights from Manila to Virac (VRC), or a scenic 3.5-hour RoRo ferry from Tabaco Port (1 hr north of Legazpi City).",
      gettingAround:
        "Rent a scooter in Virac (~PHP 450/day) or charter a friendly local tricycle for the scenic Virac–Bato–Baras coastal loop.",
      bestTime:
        "March to August brings sunny skies and emerald cliff walks; September–November brings stronger Pacific surf swells—always monitor PAGASA typhoon updates.",
      connectivity:
        "Good 4G in Virac and Bato; light signal at Puraran Beach and Binurong Point.",
      cashAndAtms:
        "ATMs are concentrated in Virac—bring PHP cash out to Puraran and Maribina Falls.",
      medicalAndSafety:
        "Eastern Bicol Medical Center is in Virac. Cliff paths at Binurong can get slippery in wind or rain—stay back from sheer ledges and hire the required local barangay guide.",
      localTip:
        "Pair Catanduanes with Legazpi's Mayon Volcano (or August's Ibalong Festival) for a complete Bicol overland-and-island loop.",
    },
    soloFitSummary:
      "Dramatic scenery with zero pretension—fantastic for solo road-trippers, surfers, and waterfall lovers.",
    budgetNote:
      "Affordable island living—comfortable stays, fresh seafood, and scooter loops average £24–£42/day.",
  },

  caramoan: {
    idealStay: "3 – 4 days",
    bestMonths: "Dec – May (Sep for Peñafrancia via Naga)",
    entryHub: "Naga Airport (WNP) + Sabang Port Ferry",
    pace: "Scenic · Raw karst islands & quiet lagoons",
    overviewHeadline:
      "Jagged dark limestone cliffs and hidden white-sand coves—El Nido drama with a fraction of the crowds.",
    overviewParagraphs: [
      "Perched at the eastern tip of Camarines Sur in Bicol, the Caramoan Peninsula hides dozens of towering karst islands, secret tide-dependent beaches, and clear emerald lagoons made famous by international Survivor seasons.",
      "Getting here takes an extra ferry or overland leg from Naga City, which keeps mass tour groups away. For solo travellers, teaming up with 3–5 fellow guests at Paniman Beach lets you split private island-hopping boats across Matukad, Lahos, and Cotivas Islands for a fraction of Palawan prices.",
    ],
    landmarks: [
      {
        name: "Matukad Island",
        area: "Short Loop (Off Paniman)",
        category: "Karst Beach & Hidden Lagoon",
        summary:
          "Powdery white sand walled in by razor-sharp limestone peaks, concealing an emerald inland lagoon visible from a short guided rock climb.",
        tip: "Wear water shoes for the quick cliff scramble overlooking the secret lagoon.",
      },
      {
        name: "Lahos Island",
        area: "Short Loop",
        category: "Vanishing Sand Beach",
        summary:
          "A dramatic strip of white sand squeezed tightly between two dark vertical rock clusters that disappears completely at high tide.",
        tip: "Ask your boatman to time Lahos around low-to-mid tide so you can walk across the full sandbar.",
      },
      {
        name: "Cotivas & Manlawi Sandbars",
        area: "Long Island Loop",
        category: "Sandbar & Floating Cottages",
        summary:
          "Long ribbons of luminous sand surrounded by knee-deep turquoise water and floating bamboo lunch huts.",
        tip: "Add Cotivas and Sabitang Laya on Day 2 when sea conditions are calm.",
      },
      {
        name: "Cagbalinad & Tayak Lagoon",
        area: "Outer Caramoan",
        category: "Reefs & Karst Lagoon",
        summary:
          "Quiet snorkelling reefs and a secluded mountain-ringed lagoon on Caramoan's dramatic Pacific edge.",
        tip: "Bring your own mask and snorkel if you prefer a snug fit—rental gear at Paniman is basic.",
      },
    ],
    activities: [
      {
        title: "Short Island Loop (Matukad, Lahos & Cagbalinad)",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Split a licensed bangka boat (~PHP 1,800–2,500 total) directly from Paniman Beach to explore Caramoan's most dramatic karst coves.",
      },
      {
        title: "Long Island Loop (Cotivas, Manlawi & Sabitang Laya)",
        format: "Better with a Crew",
        duration: "Full day",
        description:
          "Venture further north to open sandbars, clear coral patches, and uncrowded fishing islets.",
      },
      {
        title: "Our Lady of Peace Grotto Sunset & Town Walk",
        format: "Great Solo",
        duration: "2 hours",
        description:
          "Climb 524 shaded steps above Caramoan town for wide views over the peninsula's limestone hills and coastline.",
      },
    ],
    whereToStay: [
      {
        name: "Paniman Beach",
        vibe: "Beachfront & boat-ready",
        bestFor: "Direct island-hopping launches & sunsets",
        description:
          "20 minutes from town proper—step straight out of laid-back beachfront lodges onto morning bangka boats.",
      },
      {
        name: "Caramoan Town Proper",
        vibe: "Local & budget-friendly",
        bestFor: "Eateries, bakeries & market snacks",
        description:
          "Affordable homestays and easy tricycle rides out to Paniman and Guijalo Port.",
      },
    ],
    localFood: [
      {
        dish: "Sinantol & Pinangat",
        note: "Tangy minced santol fruit and spiced taro-leaf parcels cooked slowly in rich Bicolano coconut cream.",
      },
      {
        dish: "Boat-Side Grilled Seafood",
        note: "Pick fresh snapper, squid, and crabs at Caramoan market in the morning for your boat crew to grill over coals on the sandbar.",
      },
      {
        dish: "Kinalas (Naga Transit Stop)",
        note: "Rich slow-simmered beef noodle soup topped with savoury gravy—a must-try passing through Naga City.",
      },
    ],
    sampleFlow: [
      {
        day: "Day 1",
        title: "Naga to Caramoan & Paniman Sunset",
        plan: "Take the van to Sabang Port and ferry to Guijalo (or direct coastal van), settle into Paniman Beach, and arrange tomorrow's shared boat.",
      },
      {
        day: "Day 2",
        title: "Short Island Loop (Matukad & Lahos)",
        plan: "Full day hopping between limestone peaks, secret lagoons, and tide-shifting beaches.",
      },
      {
        day: "Day 3",
        title: "Long Island Loop (Manlawi & Cotivas)",
        plan: "Float over shallow sandbars and snorkel quiet reefs before a sunset seafood dinner back at Paniman.",
      },
    ],
    logistics: {
      gettingThere:
        "Fly Manila → Naga Airport (WNP) (~1 hr), take a van to Sabang Port (~1.5 hrs), and board a 2-hour ferry to Guijalo Port, Caramoan (or take a ~4 hr scenic overland van from Naga).",
      gettingAround:
        "Tricycles shuttle between Guijalo Port, Town Proper, and Paniman Beach; island-hopping boats launch directly from Paniman shoreline.",
      bestTime:
        "December to May brings calm turquoise bays; mid-September pairs cleanly with Naga City's grand Peñafrancia Fluvial Festival.",
      connectivity:
        "4G works in Town Proper and parts of Paniman; offline out among the limestone islands.",
      cashAndAtms:
        "Limited ATMs in Caramoan town—withdraw all needed PHP cash in Naga City before boarding the ferry.",
      medicalAndSafety:
        "Caramoan Municipal Hospital handles basic care; always follow Coast Guard sea advisories and confirm lifejackets are aboard before departing Paniman.",
      localTip:
        "Pack dry bags, reef-safe sunscreen, and snacks before leaving Naga—island stops have minimal shops.",
    },
    soloFitSummary:
      "Unmatched karst beauty for budget-minded solo travellers—especially rewarding when you split boats with 3–5 fellow guests at Paniman.",
    budgetNote:
      "Noticeably cheaper than Palawan—average £25–£45/day when sharing island-hopping boats.",
  },
};

export function getDestinationFieldGuide(id: string): DestinationFieldGuide | undefined {
  const guide = DESTINATION_GUIDES[id];
  if (!guide) return undefined;
  return {
    ...guide,
    festivals: getFestivalsForDestination(id),
  };
}

export function destinationHasWaterfalls(id: string): boolean {
  const guide = DESTINATION_GUIDES[id];
  if (!guide) return false;
  const textParts = [
    ...guide.landmarks.flatMap((l) => [l.name, l.category, l.summary]),
    ...guide.activities.flatMap((a) => [a.title, a.description]),
    ...guide.sampleFlow.flatMap((s) => [s.title, s.plan]),
  ];
  return textParts.some((text) => /waterfall|\bfalls\b/i.test(text));
}

export function getDestinationWaterfallNames(id: string): string[] {
  const guide = DESTINATION_GUIDES[id];
  if (!guide) return [];
  const names: string[] = [];
  const addClean = (raw: string) => {
    const cleaned = raw
      .replace(/^(?:Pair|Visit|Add|See|Near|At|To|From|For|With|And|The|Beneath|Below)\s+/i, "")
      .trim();
    if (!cleaned || /^(?:Niagara|Big|Mother|Iconic Twin|Coastal)\s+Falls$/i.test(cleaned)) {
      return;
    }
    const lower = cleaned.toLowerCase();
    const isDuplicate = names.some(
      (existing) =>
        existing.toLowerCase() === lower ||
        existing.toLowerCase().includes(lower)
    );
    if (!isDuplicate) {
      names.push(cleaned);
    }
  };

  for (const l of guide.landmarks) {
    if (/waterfall|\bfalls\b/i.test(l.name) || /waterfall|\bfalls\b/i.test(l.category)) {
      addClean(l.name);
    }
  }
  const allText = [
    ...guide.landmarks.map((l) => l.summary),
    ...guide.activities.map((a) => `${a.title} ${a.description}`),
    ...guide.sampleFlow.map((s) => `${s.title} ${s.plan}`),
  ].join(" ");
  const regex = /\b([A-Z][a-zA-Z'-]+(?:\s+[A-Z][a-zA-Z'-]+){0,2}\s+Falls)\b/g;
  for (const match of Array.from(allText.matchAll(regex))) {
    addClean(match[1]);
  }
  return names;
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

