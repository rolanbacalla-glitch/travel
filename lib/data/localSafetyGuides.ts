export interface LocalEmergencyNumber {
  label: string;
  number: string;
  note?: string;
}

export interface LocalPhrase {
  english: string;
  local: string;
  pronunciation: string;
}

export interface LocalSafetyGuide {
  id: string;
  country: string;
  regionExample: string;
  currency: string;
  emergencyNumbers: LocalEmergencyNumber[];
  embassyNote: string;
  commonScams: { title: string; tip: string }[];
  etiquette: string[];
  phrases: LocalPhrase[];
}

export const LOCAL_SAFETY_GUIDES: LocalSafetyGuide[] = [
  {
    id: "ph",
    country: "Philippines",
    regionExample: "Siargao, El Nido, Cebu",
    currency: "PHP (₱)",
    emergencyNumbers: [
      { label: "National Emergency", number: "911", note: "Police, fire, ambulance" },
      { label: "Coast Guard", number: "8527", note: "Boat & sea incidents" },
      { label: "Tourist Police", number: "524-1660", note: "Manila DOT desk" },
    ],
    embassyNote: "Save your home embassy's Manila emergency line offline before heading to islands with weak signal.",
    commonScams: [
      {
        title: "Overpriced tricycle or van rides",
        tip: "Ask the fare before getting in, and confirm whether the price is per person or for the whole ride.",
      },
      {
        title: "Unlicensed boat tours",
        tip: "Check for life vests on board and book through registered pier offices or verified local operators.",
      },
      {
        title: "Scooter damage claims",
        tip: "Take a quick video of all existing scratches on the scooter before riding off.",
      },
    ],
    etiquette: [
      "Small cash (₱20, ₱50, ₱100 bills) is essential on islands — many places do not take cards.",
      "Tipping 5–10% is appreciated for helpful boat crews and guides, though not required at small eateries.",
      "Dress modestly when visiting churches or rural barangays (cover shoulders and knees).",
    ],
    phrases: [
      { english: "Thank you", local: "Salamat", pronunciation: "sah-LAH-maht" },
      { english: "How much is this?", local: "Magkano ito?", pronunciation: "mahg-KAH-noh ee-TOH" },
      { english: "Please help me", local: "Tulungan po ninyo ako", pronunciation: "too-LOO-ngahn poh neen-YOH ah-KOH" },
    ],
  },
  {
    id: "th",
    country: "Thailand",
    regionExample: "Chiang Mai, Krabi, Bangkok",
    currency: "THB (฿)",
    emergencyNumbers: [
      { label: "Tourist Police", number: "1155", note: "English-speaking 24/7" },
      { label: "Police", number: "191", note: "National police" },
      { label: "Ambulance", number: "1669", note: "Medical emergencies" },
    ],
    embassyNote: "Tourist Police (1155) speak English and are usually the fastest first call for lost items or disputes.",
    commonScams: [
      {
        title: "\"The temple is closed today\"",
        tip: "Strangers offering a \"better\" tuk-tuk tour often lead to commission shops. Walk to the official entrance yourself.",
      },
      {
        title: "Meter off in taxis",
        tip: "Ask \"meter please\" before starting the trip, or use Grab/Bolt for upfront pricing.",
      },
      {
        title: "Jet ski or motorbike deposits",
        tip: "Avoid leaving your original passport as a deposit — offer a cash deposit and keep your passport with you.",
      },
    ],
    etiquette: [
      "Remove shoes before entering temples, homes, and some small shops.",
      "Cover shoulders and knees inside temples; light scarves are easy to carry in your day bag.",
      "Keep your voice calm in public — raising your voice can make disagreements harder to resolve.",
    ],
    phrases: [
      { english: "Thank you", local: "Khob khun", pronunciation: "kop-koon (+ ka/krap)" },
      { english: "How much?", local: "Tao rai?", pronunciation: "tow-rye" },
      { english: "Please help", local: "Chuay duay", pronunciation: "choo-ay doo-ay" },
    ],
  },
  {
    id: "vn",
    country: "Vietnam",
    regionExample: "Hanoi, Hoi An, Da Nang",
    currency: "VND (₫)",
    emergencyNumbers: [
      { label: "Police", number: "113", note: "Emergency police" },
      { label: "Ambulance", number: "115", note: "Medical emergencies" },
      { label: "Fire", number: "114", note: "Fire & rescue" },
    ],
    embassyNote: "Keep your hostel or hotel card handy with the exact Vietnamese address — drivers often prefer reading it directly.",
    commonScams: [
      {
        title: "Similar-looking banknotes",
        tip: "The 20,000₫ and 500,000₫ notes are both blue. Check the zeros carefully before paying.",
      },
      {
        title: "Fake taxi meters",
        tip: "Stick to well-known apps like Grab, or official Mai Linh / Vinasun taxis.",
      },
      {
        title: "Unsolicited shoe shines or fruit photos",
        tip: "Politely decline with a firm \"No thank you\" before handing over shoes or holding baskets.",
      },
    ],
    etiquette: [
      "Bargaining is normal in tourist markets, always with a smile — never haggle at restaurants with printed menus.",
      "Cross busy roads slowly and steadily so scooter drivers can predict your path.",
      "Ask before taking close-up photos of local vendors or people in rural areas.",
    ],
    phrases: [
      { english: "Thank you", local: "Cảm ơn", pronunciation: "gahm-urn" },
      { english: "How much?", local: "Bao nhiêu?", pronunciation: "bow-nyoo" },
      { english: "Please help", local: "Giúp tôi với", pronunciation: "zoop toy voy" },
    ],
  },
  {
    id: "id",
    country: "Indonesia",
    regionExample: "Bali, Lombok, Yogyakarta",
    currency: "IDR (Rp)",
    emergencyNumbers: [
      { label: "Emergency", number: "112", note: "Major cities & Bali" },
      { label: "Police", number: "110", note: "National police" },
      { label: "Ambulance", number: "118", note: "Medical emergencies" },
    ],
    embassyNote: "Make sure your travel insurance explicitly covers scooter rides and that you carry an International Driving Permit.",
    commonScams: [
      {
        title: "Street money changers with rigged counts",
        tip: "Use bank-run money changers or ATMs attached directly to a bank branch.",
      },
      {
        title: "Overcharged airport taxis",
        tip: "Use the official airport taxi desk, Bluebird taxis, or Grab/Gojek pickups.",
      },
      {
        title: "Unofficial parking or entry fees",
        tip: "Pay only at staffed booths that give you a printed ticket.",
      },
    ],
    etiquette: [
      "Use your right hand when handing over money, gifts, or food.",
      "Do not step on the small daily flower offerings (canang sari) placed on pavements.",
      "Wear a sarong and sash when entering Balinese temples — most provide rentals at the gate.",
    ],
    phrases: [
      { english: "Thank you", local: "Terima kasih", pronunciation: "teh-REE-mah KAH-see" },
      { english: "How much?", local: "Berapa harganya?", pronunciation: "beh-RAH-pah har-GAH-nyah" },
      { english: "Please help", local: "Tolong saya", pronunciation: "TOH-long SAH-yah" },
    ],
  },
];
