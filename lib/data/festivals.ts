export type FestivalCategory =
  | "Cultural Festival"
  | "Surf & Sports"
  | "Music & Arts"
  | "Harvest & Food";

export type FestivalCrowdLevel = "Mega Crowd" | "Lively" | "Intimate & Local";

export interface FestivalEvent {
  id: string;
  name: string;
  destinationId: string;
  location: string;
  region: "Luzon" | "Palawan" | "Visayas" | "Mindanao" | "Nationwide";
  monthNumber: number; // Primary sort month: 1 = Jan .. 12 = Dec
  months: number[]; // All months the event spans (for calendar filtering)
  monthLabel: string;
  typicalTiming: string;
  category: FestivalCategory;
  crowdLevel: FestivalCrowdLevel;
  bookingLeadTime: string;
  summary: string;
  soloSafetyTip: string;
  crewTip: string;
}

export const FESTIVAL_MONTHS = [
  { number: 0, short: "All", label: "All Months" },
  { number: 1, short: "Jan", label: "January" },
  { number: 2, short: "Feb", label: "February" },
  { number: 3, short: "Mar", label: "March" },
  { number: 4, short: "Apr", label: "April" },
  { number: 5, short: "May", label: "May" },
  { number: 6, short: "Jun", label: "June" },
  { number: 7, short: "Jul", label: "July" },
  { number: 8, short: "Aug", label: "August" },
  { number: 9, short: "Sep", label: "September" },
  { number: 10, short: "Oct", label: "October" },
  { number: 11, short: "Nov", label: "November" },
  { number: 12, short: "Dec", label: "December" },
] as const;

export const FESTIVAL_CATEGORIES: readonly ("all" | FestivalCategory)[] = [
  "all",
  "Cultural Festival",
  "Surf & Sports",
  "Music & Arts",
  "Harvest & Food",
];

export const PHILIPPINE_FESTIVALS: FestivalEvent[] = [
  {
    id: "sinulog-cebu",
    name: "Sinulog Festival",
    destinationId: "cebu",
    location: "Cebu City, Cebu",
    region: "Visayas",
    monthNumber: 1,
    months: [1],
    monthLabel: "January",
    typicalTiming: "3rd Sunday of January",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book stays & flights 3–4 months ahead",
    summary:
      "The Philippines' largest street festival honouring the Santo Niño, featuring rhythmic two-step street dances, ornate floats, and chants of 'Pit Señor' across central Cebu City.",
    soloSafetyTip:
      "Authorities periodically turn off mobile signals along the main parade route for security. Agree on offline meetup landmarks, wear a front cross-body bag, and leave passports locked at your stay.",
    crewTip:
      "Hotel rates jump 2–3× during Sinulog week—splitting a guesthouse or condo in IT Park or Lahug with a small verified group saves significantly.",
  },
  {
    id: "ati-atihan-kalibo",
    name: "Ati-Atihan Festival",
    destinationId: "boracay",
    location: "Kalibo, Aklan (~1.5 hrs from Boracay)",
    region: "Visayas",
    monthNumber: 1,
    months: [1],
    monthLabel: "January",
    typicalTiming: "3rd Sunday of January",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book Boracay or Kalibo stays 2–3 months ahead",
    summary:
      "Dubbed the 'Mother of all Philippine Festivals,' Ati-Atihan is uniquely participatory—drumming troupes in dark soot and feathered regalia pull spectators straight into the street dancing.",
    soloSafetyTip:
      "Wear clothes you don't mind getting smudged with soot or paint, carry minimal cash in a zip pouch, and pre-arrange your return van to Caticlan/Boracay before evening peak.",
    crewTip:
      "Base yourself in Boracay and split a day van into Kalibo with 3–4 other travellers so you enjoy the street parade without hunting for sold-out Kalibo rooms.",
  },
  {
    id: "dinagyang-iloilo",
    name: "Dinagyang Festival",
    destinationId: "iloilo",
    location: "Iloilo City, Panay",
    region: "Visayas",
    monthNumber: 1,
    months: [1],
    monthLabel: "January",
    typicalTiming: "4th Sunday of January",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book stays 2–3 months ahead",
    summary:
      "Celebrated for disciplined, theatrical warrior choreography, hypnotic drum corps, and vibrant heritage-street food fairs across walkable downtown Iloilo.",
    soloSafetyTip:
      "Parade zones can see brief mobile signal cutoffs and heavy pedestrian congestion—save your hotel address offline and bring sun protection plus refillable water.",
    crewTip:
      "Pair Dinagyang weekend with a post-festival recovery trip north to Islas de Gigantes or across the strait to Guimaras to split boat costs.",
  },
  {
    id: "panagbenga-baguio",
    name: "Panagbenga Flower Festival",
    destinationId: "baguio",
    location: "Baguio City, Benguet",
    region: "Luzon",
    monthNumber: 2,
    months: [2],
    monthLabel: "February",
    typicalTiming: "All February (Grand Parades late Feb)",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book buses & rooms 2–3 months ahead",
    summary:
      "Baguio's month-long highland bloom celebration culminates in giant floats crafted entirely from fresh Cordillera flowers, Session Road pedestrian markets, and crisp 14–20°C air.",
    soloSafetyTip:
      "Session Road and Burnham Park get shoulder-to-shoulder on parade mornings—arrive by 6:30am for safe kerb views and keep warm layers handy for chilly highland evenings.",
    crewTip:
      "Pre-book Victory Liner or JoyBus executive seats from Manila early, then continue onward together to Sagada once parade weekend wraps.",
  },
  {
    id: "kaamulan-bukidnon",
    name: "Kaamulan Festival",
    destinationId: "bukidnon",
    location: "Malaybalay City, Bukidnon",
    region: "Mindanao",
    monthNumber: 3,
    months: [3, 4],
    monthLabel: "March – April",
    typicalTiming: "Late March to April (varies yearly)",
    category: "Cultural Festival",
    crowdLevel: "Lively",
    bookingLeadTime: "Book Malaybalay stays 4–6 weeks ahead",
    summary:
      "An authentic highland gathering of Bukidnon's seven indigenous Lumad tribes featuring traditional music, sacred thanksgiving rituals, beadwork crafts, and colourful street dancing.",
    soloSafetyTip:
      "Ask before taking close-up portraits during ceremonial rituals—locals are deeply welcoming when cultural protocols are respected.",
    crewTip:
      "Split a private car or van from Cagayan de Oro (CGY) to combine Kaamulan cultural days with Impasug-ong Communal Ranch and CEDAR Waterfalls.",
  },
  {
    id: "holy-week-advisory",
    name: "Holy Week & Moriones / Visita Iglesia",
    destinationId: "philippines",
    location: "Nationwide (Peak: Marinduque, Luzon & Visayas)",
    region: "Nationwide",
    monthNumber: 4,
    months: [3, 4],
    monthLabel: "March – April",
    typicalTiming: "Palm Sunday to Easter Sunday (dates shift)",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book flights, ferries & buses 2–3 months ahead",
    summary:
      "The country's biggest domestic travel week—highlighted by the hand-carved Roman mask theatre of the Moriones Festival in Marinduque and traditional Visita Iglesia church walks nationwide.",
    soloSafetyTip:
      "Good Friday sees widespread business closures and reduced public transport. Stock up on PHP cash, water, and snacks on Wednesday and avoid tight same-day ferry/flight connections.",
    crewTip:
      "Lock in shared transfers early or pick a walkable island hub (like Siquijor or Port Barton) where you can stay put without fighting port queues.",
  },
  {
    id: "pahiyas-lucban",
    name: "Pahiyas Harvest Festival",
    destinationId: "tagaytay",
    location: "Lucban, Quezon (~2.5 hrs from Tagaytay / Manila)",
    region: "Luzon",
    monthNumber: 5,
    months: [5],
    monthLabel: "May",
    typicalTiming: "May 15 (annual fixed date)",
    category: "Harvest & Food",
    crowdLevel: "Lively",
    bookingLeadTime: "Arrange day transport 2–3 weeks ahead",
    summary:
      "One of Luzon's most photogenic fiestas: homeowners dress entire wooden house facades in neon kiping rice-wafer leaves, vegetables, and woven hats in thanksgiving for the harvest.",
    soloSafetyTip:
      "Arrive before 8am to walk the decorated lanes before peak midday heat and traffic bottlenecks along the Lucban approach road.",
    crewTip:
      "Easy full-day loop from Manila or Tagaytay—splitting a van with 4–6 travellers makes early arrival and Lucban longganisa lunch effortless.",
  },
  {
    id: "malasimbo-manila",
    name: "Malasimbo Music & Arts Festival",
    destinationId: "manila",
    location: "Puerta Real Gardens, Intramuros, Manila",
    region: "Luzon",
    monthNumber: 5,
    months: [5],
    monthLabel: "May",
    typicalTiming: "Late May (revived Intramuros edition)",
    category: "Music & Arts",
    crowdLevel: "Lively",
    bookingLeadTime: "Grab early-bird tickets 4–8 weeks ahead",
    summary:
      "Revived inside the historic walled gardens of Intramuros, Malasimbo blends international live bands, world & electronic music, visual installations, and eco-cultural showcases.",
    soloSafetyTip:
      "Book GrabCar back to Makati, BGC, or Ermita directly from the designated Intramuros pick-up point rather than walking outer streets late at night.",
    crewTip:
      "A natural solo-social magnet—great way to meet fellow international and Filipino travellers before heading out to the islands.",
  },
  {
    id: "pintados-kasadyaan-leyte",
    name: "Pintados-Kasadyaan Festival",
    destinationId: "biliran",
    location: "Tacloban City, Leyte (Gateway to Biliran & Samar)",
    region: "Visayas",
    monthNumber: 6,
    months: [6],
    monthLabel: "June",
    typicalTiming: "Late June (around June 27–29)",
    category: "Cultural Festival",
    crowdLevel: "Lively",
    bookingLeadTime: "Book Tacloban flights & rooms 4–6 weeks ahead",
    summary:
      "Honours Eastern Visayas' pre-colonial tattooed Pintados warriors through full-body blue tribal paint, rhythmic street parades, and regional heritage showcases—right in the quieter summer window.",
    soloSafetyTip:
      "June sits at the start of the wetter season—pack a light rain poncho and waterproof phone pouch for outdoor parades.",
    crewTip:
      "Tacloban Airport (TAC) is the direct springboard for both Biliran Island's waterfalls and Samar's caves—turn Pintados into an Eastern Visayas crew loop.",
  },
  {
    id: "sandugo-bohol",
    name: "Sandugo Festival",
    destinationId: "bohol",
    location: "Tagbilaran City, Bohol",
    region: "Visayas",
    monthNumber: 7,
    months: [7],
    monthLabel: "July",
    typicalTiming: "Throughout July (highlights late July)",
    category: "Cultural Festival",
    crowdLevel: "Lively",
    bookingLeadTime: "Book Tagbilaran or Panglao stays 3–4 weeks ahead",
    summary:
      "Commemorates the 1565 Treaty of Friendship between Datu Sikatuna and Miguel López de Legazpi with colourful street-dancing competitions, heritage reenactments, and coastal night markets.",
    soloSafetyTip:
      "Base yourself in breezy Panglao (~30 mins away) for calm nights and take a daytime tricycle or shuttle into Tagbilaran for parade highlights.",
    crewTip:
      "Pair Sandugo street nights with shared Bohol countryside loops covering the Chocolate Hills, Loboc River, and Balicasag Reef.",
  },
  {
    id: "ibalong-legazpi",
    name: "Ibalong Festival",
    destinationId: "legazpi",
    location: "Legazpi City, Albay (Bicol)",
    region: "Luzon",
    monthNumber: 8,
    months: [8],
    monthLabel: "August",
    typicalTiming: "2nd to 3rd week of August",
    category: "Cultural Festival",
    crowdLevel: "Lively",
    bookingLeadTime: "Book Legazpi stays 3–4 weeks ahead",
    summary:
      "A non-religious Bicolano epic celebration beneath Mayon Volcano featuring warrior masks, mythical giant creatures, culinary fairs, and spicy regional street food.",
    soloSafetyTip:
      "Watch local PAGASA weather updates in August and keep flexible mornings so you catch clear views of Mayon Volcano before afternoon clouds build.",
    crewTip:
      "Combine Ibalong with an ATV lava-trail group ride around Mayon or a ferry hop east to Catanduanes.",
  },
  {
    id: "kadayawan-davao",
    name: "Kadayawan Festival",
    destinationId: "davao",
    location: "Davao City, Mindanao",
    region: "Mindanao",
    monthNumber: 8,
    months: [8],
    monthLabel: "August",
    typicalTiming: "3rd week of August",
    category: "Harvest & Food",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book Davao hotels 6–8 weeks ahead",
    summary:
      "Mindanao's premier thanksgiving celebration of 11 indigenous and Moro tribes, vibrant Indak-Indak street dances, floral Pamulak floats, and overflowing harvests of durian, pomelo, and mangosteen.",
    soloSafetyTip:
      "Davao enforces strict public-safety rules (no public smoking outside designated areas, liquor curfews) and bag checks at major festival venues—pack light for fast entry.",
    crewTip:
      "Gather a small group for a fruit-tasting walk at Magsaysay Park and Roxas Night Market, then cool off at Samal Island's Hagimit Falls.",
  },
  {
    id: "penafrancia-caramoan",
    name: "Peñafrancia Fluvial Festival",
    destinationId: "caramoan",
    location: "Naga City, Camarines Sur (Gateway to Caramoan)",
    region: "Luzon",
    monthNumber: 9,
    months: [9],
    monthLabel: "September",
    typicalTiming: "3rd Saturday of September",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book Naga stays 2 months ahead",
    summary:
      "One of Asia's largest Marian pilgrimages, culminating in a dramatic twilight candlelight fluvial procession carrying Our Lady of Peñafrancia along the Naga River.",
    soloSafetyTip:
      "Riverbanks become intensely crowded during the Saturday afternoon fluvial procession—choose an elevated viewing bridge early and keep valuables secured in front.",
    crewTip:
      "Naga City is the main transit hub for Caramoan Peninsula—head out to Matukad and Lahos limestone islands right after the weekend.",
  },
  {
    id: "diyandi-iligan",
    name: "Diyandi Festival",
    destinationId: "iligan",
    location: "Iligan City, Northern Mindanao",
    region: "Mindanao",
    monthNumber: 9,
    months: [9],
    monthLabel: "September",
    typicalTiming: "Late September (culminating Sept 29)",
    category: "Cultural Festival",
    crowdLevel: "Lively",
    bookingLeadTime: "Book stays 3–4 weeks ahead",
    summary:
      "Iligan's signature cultural fiesta celebrating the harmony of Higaonon, Maranao, and Christian communities with traditional Komedya street theatre, kasadya dances, and culinary markets.",
    soloSafetyTip:
      "Stick to daytime waterfall visits outside the city centre and travel with accredited local drivers or fellow travellers.",
    crewTip:
      "Pair Diyandi evenings in town with a shared waterfall-chasing day covering Tinago Falls, Maria Cristina Falls, and Mimbalut Falls.",
  },
  {
    id: "lanzones-camiguin",
    name: "Lanzones Festival",
    destinationId: "camiguin",
    location: "Mambajao, Camiguin Island",
    region: "Mindanao",
    monthNumber: 10,
    months: [10],
    monthLabel: "October",
    typicalTiming: "3rd week of October",
    category: "Harvest & Food",
    crowdLevel: "Intimate & Local",
    bookingLeadTime: "Book Camiguin resorts & flights 6–8 weeks ahead",
    summary:
      "A joyful, human-scale island harvest fiesta celebrating the country's sweetest lanzones fruit with bamboo-decorated houses, street dances, and warm village hospitality.",
    soloSafetyTip:
      "Camiguin is compact and famously safe—rent a scooter only if comfortable with gentle coastal curves, and wear a helmet on the circumferential road.",
    crewTip:
      "Easy to split a boat to White Island sandbar in the morning and join the street food stalls in Mambajao by dusk.",
  },
  {
    id: "masskara-bacolod",
    name: "MassKara Festival",
    destinationId: "bacolod",
    location: "Bacolod City, Negros Occidental",
    region: "Visayas",
    monthNumber: 10,
    months: [10],
    monthLabel: "October",
    typicalTiming: "4th Sunday of October (events all month)",
    category: "Cultural Festival",
    crowdLevel: "Mega Crowd",
    bookingLeadTime: "Book hotels & flights 2–3 months ahead",
    summary:
      "The 'City of Smiles' bursts into kaleidoscopic feathered smiling masks, electric street-dance arenas, Lacson Street night parties, and endless smoky chicken inasal.",
    soloSafetyTip:
      "Lacson Street closes to cars for huge evening block parties—watch your drinks, keep your phone tethered, and pre-pin your walk-back route to your hotel.",
    crewTip:
      "MassKara is peak solo-social energy: form a small crew for the Electric MassKara parade and an afternoon heritage side-trip to The Ruins in Talisay.",
  },
  {
    id: "la-union-surfing-break",
    name: "La Union Surfing Break",
    destinationId: "la-union",
    location: "San Juan, La Union",
    region: "Luzon",
    monthNumber: 10,
    months: [10, 11],
    monthLabel: "Late October – Early November",
    typicalTiming: "Last week of October into early November",
    category: "Surf & Sports",
    crowdLevel: "Lively",
    bookingLeadTime: "Book San Juan hostels 4–6 weeks ahead",
    summary:
      "Northern Luzon's premier surf-and-music week featuring surf competitions, beach clean-ups, sunset DJ sets, and indie craft markets along Urbiztondo Beach.",
    soloSafetyTip:
      "Book bus tickets back to Manila in advance for the Sunday afternoon rush—Urbiztondo highway slows down heavily on holiday return evenings.",
    crewTip:
      "Join beginner surf lessons in the morning and split a group tricycle inland to Tangadan Falls for an afternoon cliff-pool swim.",
  },
  {
    id: "siargao-surfing-cup",
    name: "Siargao International Surfing Cup",
    destinationId: "siargao",
    location: "Cloud 9, General Luna, Siargao",
    region: "Mindanao",
    monthNumber: 10,
    months: [10, 11],
    monthLabel: "October – November",
    typicalTiming: "Late October to November (WSL QS window)",
    category: "Surf & Sports",
    crowdLevel: "Lively",
    bookingLeadTime: "Book Sayak flights & General Luna stays 2 months ahead",
    summary:
      "World Surf League Qualifying Series riders descend on Cloud 9's world-famous hollow right-hand barrels—turning General Luna into a buzzing week of pro heats, live music, and island socials.",
    soloSafetyTip:
      "General Luna ATMs empty fast during surf-cup week—bring extra PHP cash from Cebu or Manila and watch for heavy scooter traffic along Tourism Road at dusk.",
    crewTip:
      "Watch morning heats from the boardwalk, then split a north-island tuk-tuk or boat day to Taktak Falls and Sugba Lagoon when the midday tide shifts.",
  },
  {
    id: "giant-lantern-pampanga",
    name: "Giant Lantern Festival (Ligligan Parul)",
    destinationId: "pinatubo",
    location: "San Fernando, Pampanga (~1 hr from Pinatubo / 2 hrs from Manila)",
    region: "Luzon",
    monthNumber: 12,
    months: [12],
    monthLabel: "December",
    typicalTiming: "Saturday before Christmas Eve (displays run to Jan 1)",
    category: "Music & Arts",
    crowdLevel: "Lively",
    bookingLeadTime: "Book Pampanga / Clark stays 4 weeks ahead",
    summary:
      "Six-metre-wide kaleidoscopic Christmas lanterns wired with thousands of bulbs dance in sync with live brass bands in the country's culinary capital.",
    soloSafetyTip:
      "Competition night gets very crowded—if you prefer calmer photography, visit the nightly lantern exhibition grounds on weeknights between Dec 18 and Jan 1.",
    crewTip:
      "Combine Clark/Pampanga food crawling (original sizzling sisig!) with an early-morning shared 4×4 trek into Mount Pinatubo Crater Lake.",
  },
  {
    id: "simbang-gabi-nationwide",
    name: "Simbang Gabi & Christmas Parol Season",
    destinationId: "philippines",
    location: "Nationwide (Manila, Vigan, Cebu & Provincial Plazas)",
    region: "Nationwide",
    monthNumber: 12,
    months: [12],
    monthLabel: "December",
    typicalTiming: "December 16 – 24 (plus festive plazas all month)",
    category: "Harvest & Food",
    crowdLevel: "Lively",
    bookingLeadTime: "Book holiday flights 2–3 months ahead",
    summary:
      "The world's longest Christmas season peaks with nine-day dawn or evening masses outside glowing heritage churches, where street stalls steam fresh bibingka rice cakes and purple puto bumbong.",
    soloSafetyTip:
      "Domestic airports and ferry ports hit annual peak volume from Dec 19 to Jan 3—leave generous buffers between connecting legs.",
    crewTip:
      "Attend a 5am dawn mass in Intramuros or Vigan with fellow travellers followed by hot tsokolate and freshly baked bibingka.",
  },
];

export function getFestivalsForDestination(destinationId: string): FestivalEvent[] {
  return PHILIPPINE_FESTIVALS.filter((f) => f.destinationId === destinationId);
}

export function festivalMatchesMonth(event: FestivalEvent, monthNumber: number): boolean {
  if (monthNumber === 0) return true;
  return event.months.includes(monthNumber);
}
