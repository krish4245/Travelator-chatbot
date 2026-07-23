// Dynamic trip generator — builds realistic day-by-day itineraries
// for any destination using curated landmark + activity libraries

export interface Activity {
  time: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  lat?: number;
  lng?: number;
  type?: 'landmark' | 'food' | 'transport' | 'hotel' | 'adventure' | 'culture' | 'shopping';
  rating?: number;
}

export interface DayTheme {
  day: number;
  title: string;
  theme: string;
  weather: { temp_c: number; condition: string; icon: string };
  activities: Activity[];
}

// ─────────────────────────────────────────────
// DESTINATION LIBRARY — curated real data
// ─────────────────────────────────────────────
const DESTINATIONS_DB: Record<string, {
  coords: { lat: number; lng: number };
  country_code: string;
  budget_usd: number;
  hero_image: string;
  gallery: string[];
  weather_summer: { temp_c: number; condition: string; icon: string };
  weather_winter: { temp_c: number; condition: string; icon: string };
  hotel: { name: string; area: string; rating: number; price_per_night: number };
  flights_from_delhi: { airline: string; flight_no: string; duration: string; from_code: string; to_code: string; depart_time: string; arrive_time: string; return_no: string };
  arrival_activities: Activity[];
  culture_activities: Activity[];
  adventure_activities: Activity[];
  local_activities: Activity[];
  departure_activities: Activity[];
  tips: string[];
  budget_breakdown_5d: { flights: number; hotel: number; food: number; activities: number; misc: number };
}> = {

  // ══════════════════════════════════════════
  // TOKYO, JAPAN
  // ══════════════════════════════════════════
  tokyo: {
    coords: { lat: 35.6762, lng: 139.6503 },
    country_code: 'japan',
    budget_usd: 2000,
    hero_image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=800&q=80',
      'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=800&q=80',
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80',
      'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=800&q=80',
    ],
    weather_summer: { temp_c: 30, condition: 'Hot & Humid', icon: '🌤️' },
    weather_winter: { temp_c: 8, condition: 'Cold & Clear', icon: '❄️' },
    hotel: { name: 'Shinjuku Granbell Hotel', area: 'Shinjuku', rating: 4.5, price_per_night: 120 },
    flights_from_delhi: { airline: 'ANA', flight_no: 'NH 847', duration: '8h 35m', from_code: 'DEL', to_code: 'NRT', depart_time: '23:45', arrive_time: '10:20', return_no: 'NH 848' },
    arrival_activities: [
      { time: '12:00', name: 'Land at Narita (NRT)', description: 'Clear immigration, grab a Suica IC card at the airport — works on every train, bus, and convenience store.', cost: 5, icon: '✈️', lat: 35.7720, lng: 140.3929, type: 'transport' },
      { time: '14:00', name: 'Narita Express → Shinjuku', description: 'The N\'EX bullet-smooth express. 90 minutes of countryside → cityscape transition.', cost: 30, icon: '🚄', lat: 35.6938, lng: 139.7034, type: 'transport' },
      { time: '16:00', name: 'Check-in: Shinjuku Granbell', description: 'Drop bags, freshen up. The hotel sits 2 min walk from Kabukicho — ground zero for Tokyo nightlife.', cost: 0, icon: '🏨', lat: 35.6944, lng: 139.7035, type: 'hotel' },
      { time: '18:00', name: 'Shinjuku Golden Gai', description: '200+ tiny bars, each seating 6–8 people. Order whatever they\'re making. No menus needed.', cost: 20, icon: '🍻', lat: 35.6938, lng: 139.7003, type: 'food' },
      { time: '20:30', name: 'Omoide Yokocho (Memory Lane)', description: 'Smoky yakitori alley under the train tracks. Skewers of chicken hearts, tsukune, and cold Sapporo.', cost: 25, icon: '🍢', lat: 35.6918, lng: 139.6999, type: 'food' },
    ],
    culture_activities: [
      { time: '07:30', name: 'Senso-ji Temple at Dawn', description: 'Tokyo\'s oldest Buddhist temple, founded 628 AD. Arrive before 9am to beat tour groups — golden hour light is unreal.', cost: 0, icon: '⛩️', lat: 35.7148, lng: 139.7967, type: 'culture', rating: 4.9 },
      { time: '09:30', name: 'Nakamise Shopping Street', description: 'Oldest shopping street in Japan (1685). Traditional snacks, fans, tenugui cloth, and ningyo dolls.', cost: 15, icon: '🛍️', lat: 35.7128, lng: 139.7965, type: 'shopping' },
      { time: '11:30', name: 'Tsukiji Outer Market', description: 'Even post-relocation, this market slaps. Fresh uni on rice, tamago nigiri from Tamagoya, wagyu beef sticks.', cost: 30, icon: '🍣', lat: 35.6655, lng: 139.7706, type: 'food' },
      { time: '14:00', name: 'TeamLab Planets Toyosu', description: 'Walk barefoot through water floors, infinite flower mirrors, and a room of 10,000 gold spheres. Pure sensory overload.', cost: 32, icon: '🎨', lat: 35.6458, lng: 139.7936, type: 'landmark', rating: 4.8 },
      { time: '17:00', name: 'Akihabara Electric Town', description: 'Multi-floor arcades, rare vinyl figures, retro Famicom carts, and maid cafes that play J-pop between course changes.', cost: 40, icon: '🕹️', lat: 35.7022, lng: 139.7740, type: 'culture' },
      { time: '20:00', name: 'Izakaya dinner, Ueno area', description: 'Sit at the counter. Order edamame, karaage, gyoza, and a highball. The chef will figure out the rest.', cost: 25, icon: '🍶', lat: 35.7090, lng: 139.7742, type: 'food' },
    ],
    adventure_activities: [
      { time: '06:30', name: 'Shinkansen to Odawara', description: 'The Romancecar limited express from Shinjuku — 85 minutes. Fuji appears out the window if the clouds cooperate.', cost: 45, icon: '🚄', lat: 35.2558, lng: 139.1526, type: 'transport' },
      { time: '09:00', name: 'Mt Fuji 5th Station (2,305m)', description: 'The volcanic cone looms. Take the Subashiri trail or just stand at the rim and let the altitude hit you.', cost: 35, icon: '🗻', lat: 35.3606, lng: 138.7274, type: 'adventure', rating: 4.9 },
      { time: '13:00', name: 'Hakone Ropeway', description: 'Gondola over sulfurous Owakudani valley. Buy black eggs (boiled in volcanic spring, supposedly adds 7 years to your life).', cost: 22, icon: '🚠', lat: 35.2459, lng: 139.0214, type: 'adventure' },
      { time: '15:00', name: 'Lake Ashi Cruise', description: 'Pirate ship replica (seriously) across the glassy lake with Fuji reflected. Best clear-day shot in Hakone.', cost: 15, icon: '⛵', lat: 35.1996, lng: 139.0213, type: 'landmark' },
      { time: '18:00', name: 'Hakone Onsen', description: 'Natural geothermal hot spring bath. Rotemburo outdoor pools, tatami changing rooms, and yukata robes provided.', cost: 20, icon: '♨️', lat: 35.2329, lng: 139.1069, type: 'culture' },
    ],
    local_activities: [
      { time: '08:30', name: 'Meiji Shrine Morning Walk', description: '70 hectares of old-growth cedar and cypress forest in Harajuku. Serene. Watch a traditional Shinto ceremony if timing is right.', cost: 0, icon: '🌲', lat: 35.6763, lng: 139.6993, type: 'culture', rating: 4.7 },
      { time: '10:30', name: 'Harajuku Takeshita Street', description: 'Wild fashion, cotton candy burritos, crepe shops, and Lolita boutiques. The chaos is the point.', cost: 20, icon: '🎀', lat: 35.6708, lng: 139.7044, type: 'shopping' },
      { time: '12:30', name: 'Omotesando Lunch', description: 'Tree-lined boulevard of luxury brands. Eat at one of the basement food halls — every depachika in Japan is peak.', cost: 25, icon: '🥗', lat: 35.6652, lng: 139.7120, type: 'food' },
      { time: '14:30', name: 'Shibuya Sky Observatory', description: 'Open-air rooftop at 229m. On a clear day you see Fuji, Tokyo Bay, and the entire Kanto plain sprawling out.', cost: 22, icon: '🏙️', lat: 35.6592, lng: 139.7024, type: 'landmark', rating: 4.8 },
      { time: '17:00', name: 'Shibuya Crossing (rush hour)', description: 'Stand at the statue of Hachiko and wait for the signal. 3,000 pedestrians cross simultaneously from all directions.', cost: 0, icon: '🚦', lat: 35.6595, lng: 139.7004, type: 'culture', rating: 4.8 },
      { time: '19:30', name: 'Ramen at Ichiran Shibuya', description: 'Solo booth dining, a tonkotsu broth 8 hours in the making, and a little paper form for exactly how spicy you want it.', cost: 15, icon: '🍜', lat: 35.6605, lng: 139.7003, type: 'food' },
    ],
    departure_activities: [
      { time: '09:00', name: 'Odaiba Seafront Walk', description: 'Full-scale Gundam Statue, Freedom replica, and the bay views of Rainbow Bridge. Best kept for a clear morning.', cost: 0, icon: '🗽', lat: 35.6248, lng: 139.7742, type: 'landmark' },
      { time: '11:00', name: 'Souvenir Run — Tokyu Hands Shibuya', description: 'Best souvenir shop in Japan. Matcha KitKat variety packs, Samurai chopstick sets, and design stationery.', cost: 50, icon: '🎁', lat: 35.6600, lng: 139.7010, type: 'shopping' },
      { time: '14:00', name: 'Last meal — Conveyor belt sushi', description: 'A final run of tuna, salmon, and uni. The bill comes by the plate color.', cost: 20, icon: '🍱', lat: 35.6596, lng: 139.7003, type: 'food' },
      { time: '16:30', name: 'Narita Express from Shinjuku', description: 'Allow 90 minutes including security and immigration. The N\'EX runs every 30 minutes.', cost: 30, icon: '🚄', lat: 35.6938, lng: 139.7003, type: 'transport' },
    ],
    tips: [
      'Buy a Suica IC card at the airport — works on all trains, buses, taxis, and 7-Elevens.',
      '7-Eleven and Lawson convenience stores serve restaurant-quality food at ¥300–600.',
      'Avoid rush hour trains 08:00–09:30 and 18:00–20:00 — they are dangerously packed.',
      'Most restaurants have plastic food displays or picture menus — pointing works fine.',
      'Cash is still preferred at shrines, temples, small ramen shops, and many izakayas.',
      'Download Google Translate offline Japanese pack — camera translate is a lifesaver at menus.',
      'IC card trains are always cheaper than buying single tickets from the machine.',
    ],
    budget_breakdown_5d: { flights: 700, hotel: 600, food: 350, activities: 250, misc: 100 },
  },

  // ══════════════════════════════════════════
  // GOA, INDIA
  // ══════════════════════════════════════════
  goa: {
    coords: { lat: 15.2993, lng: 74.1240 },
    country_code: 'india',
    budget_usd: 500,
    hero_image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1582972236019-ea4af5ffe587?w=800&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
      'https://images.unsplash.com/photo-1504019347908-b45f9b0b8dd5?w=800&q=80',
    ],
    weather_summer: { temp_c: 33, condition: 'Hot & Sunny', icon: '☀️' },
    weather_winter: { temp_c: 28, condition: 'Perfect Beach Weather', icon: '🌊' },
    hotel: { name: 'Lazylagoon Sarovar Portico', area: 'Candolim', rating: 4.3, price_per_night: 45 },
    flights_from_delhi: { airline: 'IndiGo', flight_no: '6E 391', duration: '2h 30m', from_code: 'DEL', to_code: 'GOI', depart_time: '07:00', arrive_time: '09:30', return_no: '6E 392' },
    arrival_activities: [
      { time: '10:00', name: 'Land at Dabolim (GOI)', description: 'Pre-book a taxi or OLA — airport prepaid counters are reliable. 30–40 min to North Goa beaches.', cost: 10, icon: '✈️', lat: 15.3808, lng: 73.8314, type: 'transport' },
      { time: '11:30', name: 'Check-in & Beach Arrival', description: 'Drop bags. The hotel is 5 min from Candolim beach. You\'ll smell the sea before you see it.', cost: 0, icon: '🏨', lat: 15.5160, lng: 73.7633, type: 'hotel' },
      { time: '13:00', name: 'Lunch at Fisherman\'s Wharf', description: 'River-facing. Order the clam soup, crab xec-xec, and prawn rechado. The Goan fish thali is ₹350 and infinite.', cost: 12, icon: '🦀', lat: 15.4300, lng: 73.9800, type: 'food' },
      { time: '16:00', name: 'Candolim Beach Evening', description: 'The quieter alternative to Calangute. Rent a sun lounger, order a bucket of Kingfisher, and watch the sun sink.', cost: 5, icon: '🏖️', lat: 15.5105, lng: 73.7627, type: 'landmark' },
      { time: '19:30', name: 'Sunset cocktails at Baga River', description: 'Tito\'s or Britto\'s — tables right on the sand, live music starting at 8pm, Goa tourism in peak form.', cost: 15, icon: '🍹', lat: 15.5584, lng: 73.7560, type: 'food' },
    ],
    culture_activities: [
      { time: '08:30', name: 'Old Goa Basilica of Bom Jesus', description: 'UNESCO site housing the incorrupt remains of St. Francis Xavier since 1524. Baroque architecture at full colonial excess.', cost: 0, icon: '⛪', lat: 15.5009, lng: 73.9116, type: 'culture', rating: 4.7 },
      { time: '10:30', name: 'Fontainhas Latin Quarter', description: 'Panaji\'s heritage district — tiled Portuguese houses painted in ochre, lime green, and cobalt blue. Every corner is a photo.', cost: 0, icon: '🏘️', lat: 15.4977, lng: 73.8301, type: 'culture' },
      { time: '12:30', name: 'Panaji Cafe Bhonsle', description: 'The oldest Goan bakery. Bebinca (layered coconut cake), poi bread warm from the oven, and filter coffee that\'s actually good.', cost: 5, icon: '☕', lat: 15.4990, lng: 73.8278, type: 'food' },
      { time: '14:30', name: 'Fort Aguada Lighthouse', description: 'Built 1612 by the Portuguese. 360° views of the Arabian Sea. A former jail — the dungeons are still accessible.', cost: 2, icon: '🏰', lat: 15.4975, lng: 73.7720, type: 'culture', rating: 4.5 },
      { time: '17:00', name: 'Chapora Fort Sunset', description: 'Made famous by Dil Chahta Hai. Ruins on a hilltop over the Chapora river mouth — dramatic sunset guaranteed.', cost: 0, icon: '🌅', lat: 15.6094, lng: 73.7330, type: 'landmark', rating: 4.6 },
    ],
    adventure_activities: [
      { time: '07:00', name: 'Dudhsagar Waterfall Jeep Safari', description: '60km into the Bhagwan Mahaveer Wildlife Sanctuary. The four-tier falls drop 310m — you swim at the bottom pool.', cost: 30, icon: '🌊', lat: 15.3146, lng: 74.3145, type: 'adventure', rating: 4.8 },
      { time: '13:00', name: 'River Kayaking, Mandovi', description: 'Mangrove channels and estuaries. Spot kingfishers, herons, and river otters on a 2-hour guided paddle.', cost: 15, icon: '🛶', lat: 15.5004, lng: 73.8285, type: 'adventure' },
      { time: '15:00', name: 'Parasailing at Calangute', description: '600ft above the Arabian Sea. 10 minutes of silence and blue horizon in every direction.', cost: 20, icon: '🪂', lat: 15.5435, lng: 73.7522, type: 'adventure' },
      { time: '18:00', name: 'ATV / Quad Bike ride', description: 'Red dirt trails through cashew plantations near Anjuna. The locals will lend helmets if you ask nicely.', cost: 15, icon: '🏍️', lat: 15.5763, lng: 73.7407, type: 'adventure' },
    ],
    local_activities: [
      { time: '07:00', name: 'Anjuna Flea Market (Wed only)', description: 'Since 1970. Hippy-era traders next to Kashmiri jewellers next to Rajasthani textile stalls. The energy is chaotic and brilliant.', cost: 20, icon: '🛒', lat: 15.5763, lng: 73.7407, type: 'shopping' },
      { time: '10:00', name: 'Arambol Beach & Sweet Lake', description: 'North Goa\'s most hippie beach. The lagoon behind the cliffs is warm and sulphuric — natural skin treatment, apparently.', cost: 0, icon: '🏊', lat: 15.6877, lng: 73.7048, type: 'landmark' },
      { time: '13:00', name: 'Shack lunch, Arambol', description: 'Any beach shack here. Fish curry rice at ₹200, prawn butter garlic at ₹350. Eat with your feet in the sand.', cost: 8, icon: '🍛', lat: 15.6877, lng: 73.7048, type: 'food' },
      { time: '16:00', name: 'Vagator Cliff Sunset', description: 'The best vantage point in North Goa. Pink-to-purple sky over the Arabian Sea, with Little Vagator beach below.', cost: 0, icon: '🌄', lat: 15.5991, lng: 73.7380, type: 'landmark', rating: 4.8 },
      { time: '20:00', name: 'Thalassa Greek restaurant', description: 'Overlooking the sea. Order the whole grilled seabass, saganaki flambé, and the white Assyrtiko wine. Unique in Goa.', cost: 25, icon: '🐟', lat: 15.6094, lng: 73.7300, type: 'food' },
    ],
    departure_activities: [
      { time: '08:00', name: 'Last swim at Calangute', description: 'Goa\'s most famous beach, best at sunrise before the crowds. Rent a board if the swell is up.', cost: 0, icon: '🌊', lat: 15.5435, lng: 73.7522, type: 'landmark' },
      { time: '10:00', name: 'Mapusa Friday Market', description: 'The real Goa — vegetables, local cashew feni, dried fish, fresh coconut oil, and Konkani gossip.', cost: 10, icon: '🛍️', lat: 15.5939, lng: 73.8145, type: 'shopping' },
      { time: '12:00', name: 'Prawn Recheado lunch, Souza Lobo', description: 'Calangute\'s most iconic restaurant since 1932. Order the recheado prawns and the whole crab masala.', cost: 15, icon: '🦐', lat: 15.5435, lng: 73.7522, type: 'food' },
      { time: '15:00', name: 'Transfer to Dabolim Airport', description: 'Prepaid taxi. Budget 45 minutes — traffic near the bridge can stack up.', cost: 10, icon: '✈️', lat: 15.3808, lng: 73.8314, type: 'transport' },
    ],
    tips: [
      'November to February is peak season — book hotels 3 weeks early, everything doubles in price.',
      'Rent a scooter (₹300/day) — it\'s the only real way to explore North vs South Goa in a day.',
      'Carry cash — beach shacks and local taxis rarely accept UPI or cards.',
      'Seafood is freshest at lunch. By dinner the catch is from the morning.',
      'Avoid Calangute on weekends — domestic tourist crowds are intense. Head to Morjim or Arambol.',
    ],
    budget_breakdown_5d: { flights: 150, hotel: 225, food: 100, activities: 80, misc: 45 },
  },

  // ══════════════════════════════════════════
  // PARIS, FRANCE
  // ══════════════════════════════════════════
  paris: {
    coords: { lat: 48.8566, lng: 2.3522 },
    country_code: 'france',
    budget_usd: 2500,
    hero_image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&q=80',
      'https://images.unsplash.com/photo-1522093007474-d86e9bf7ba6f?w=800&q=80',
      'https://images.unsplash.com/photo-1431274172761-fcdab704a0ef?w=800&q=80',
    ],
    weather_summer: { temp_c: 24, condition: 'Sunny & Pleasant', icon: '☀️' },
    weather_winter: { temp_c: 5, condition: 'Cold & Overcast', icon: '🌧️' },
    hotel: { name: 'Hôtel Beaumarchais', area: 'Le Marais, 11th', rating: 4.4, price_per_night: 160 },
    flights_from_delhi: { airline: 'Air France', flight_no: 'AF 191', duration: '9h 15m', from_code: 'DEL', to_code: 'CDG', depart_time: '01:30', arrive_time: '07:45', return_no: 'AF 192' },
    arrival_activities: [
      { time: '09:00', name: 'CDG Airport → City', description: 'RER B train to Châtelet-Les Halles — 40 minutes, €11. Avoid airport taxis (€50+) unless sharing.', cost: 11, icon: '🚆', lat: 48.8588, lng: 2.3469, type: 'transport' },
      { time: '11:00', name: 'Check-in: Le Marais hotel', description: 'The 11th arrondissement is the soul of modern Paris — bookshops, coffee bars, and the Place des Vosges around the corner.', cost: 0, icon: '🏨', lat: 48.8579, lng: 2.3615, type: 'hotel' },
      { time: '13:00', name: 'Rue de Bretagne Market lunch', description: 'The freshest market street in Paris. Buy jambon-beurre from the boulangerie, Comté from the fromagerie, and eat on the pavement.', cost: 15, icon: '🥐', lat: 48.8637, lng: 2.3601, type: 'food' },
      { time: '15:00', name: 'First Eiffel Tower sighting', description: 'Walk the Champ de Mars. Buy a crêpe from a street cart. Stand in front of the tower and accept that every photo you take will look basic and perfect.', cost: 0, icon: '🗼', lat: 48.8584, lng: 2.2945, type: 'landmark', rating: 4.9 },
      { time: '19:00', name: 'Seine stroll at dusk', description: 'Walk from Pont de l\'Alma to Pont des Arts. The river lights up gold at sunset. Buy wine from a Monoprix (€6) and drink on the quai.', cost: 6, icon: '🌉', lat: 48.8543, lng: 2.3334, type: 'landmark' },
    ],
    culture_activities: [
      { time: '08:00', name: 'Musée du Louvre (open 9am)', description: 'Arrive when it opens. Skip the main pyramid entrance — use the Passage Richelieu or Carrousel du Louvre to beat the line.', cost: 17, icon: '🏛️', lat: 48.8606, lng: 2.3376, type: 'culture', rating: 4.9 },
      { time: '12:00', name: 'Café Marly lunch', description: 'Directly facing the Louvre pyramid. The nicoise salad and steak frites are expensive and absolutely worth it.', cost: 35, icon: '🥗', lat: 48.8610, lng: 2.3369, type: 'food' },
      { time: '14:00', name: 'Musée d\'Orsay', description: 'Impressionism capital of the world. The Monet, Renoir, and Van Gogh rooms will ruin every other gallery for you. Housed in a 1900 railway station.', cost: 16, icon: '🎨', lat: 48.8600, lng: 2.3266, type: 'culture', rating: 4.9 },
      { time: '17:00', name: 'Saint-Germain-des-Prés', description: 'Sartre, Beauvoir, and Camus used to argue philosophy here. Now it\'s wine bars and concept stores. Still good.', cost: 10, icon: '🍷', lat: 48.8539, lng: 2.3326, type: 'culture' },
      { time: '20:00', name: 'Dinner: L\'As du Fallafel (Marais)', description: 'The best falafel in Paris. €7. Cash only. The queue moves in 8 minutes flat. Order the special.', cost: 7, icon: '🧆', lat: 48.8575, lng: 2.3548, type: 'food' },
    ],
    adventure_activities: [
      { time: '08:30', name: 'Vélib bike to Bois de Boulogne', description: '2,090 acres of forest in the middle of Paris. Rent bikes at the park entrance and do the full lake circuit.', cost: 8, icon: '🚲', lat: 48.8601, lng: 2.2432, type: 'adventure' },
      { time: '11:00', name: 'Climbing at Fontainebleau Forest', description: '45 min from Gare de Lyon by train. The best outdoor bouldering in Europe — thousands of sandstone blocks in pine forest.', cost: 20, icon: '🧗', lat: 48.4033, lng: 2.7020, type: 'adventure', rating: 4.8 },
      { time: '15:00', name: 'Seine River Cruise (Bateaux Mouches)', description: 'The classic 70-minute loop under every iconic bridge. Croissant optional, champagne recommended.', cost: 17, icon: '⛵', lat: 48.8631, lng: 2.2991, type: 'landmark' },
      { time: '20:00', name: 'Moulin Rouge area, Pigalle', description: 'Not the show (€200+), just the neighbourhood — sex shops next to jazz bars next to best cocktail bars in the city. Genuinely interesting.', cost: 20, icon: '🎭', lat: 48.8841, lng: 2.3323, type: 'culture' },
    ],
    local_activities: [
      { time: '07:30', name: 'Morning at Marché d\'Aligre', description: 'The most Parisian market experience. Locals only, Arabic music, €1 wine tastings at 9am. No judgment.', cost: 10, icon: '🫒', lat: 48.8497, lng: 2.3744, type: 'culture' },
      { time: '10:00', name: 'Père Lachaise Cemetery walk', description: 'Oscar Wilde, Jim Morrison, Edith Piaf, Chopin. More art per square metre than most museums. Buy the map at the gate.', cost: 0, icon: '🌿', lat: 48.8612, lng: 2.3933, type: 'culture', rating: 4.7 },
      { time: '13:00', name: 'Canal Saint-Martin lunch', description: 'One of the most underrated parts of Paris. Get a tartine and a beer at any of the terrasse restaurants along the canal.', cost: 18, icon: '🥖', lat: 48.8704, lng: 2.3626, type: 'food' },
      { time: '15:30', name: 'Le Marais art galleries', description: 'Gallery row on Rue de Bretagne and surrounding streets. All free. Concentrated contemporary French and international work.', cost: 0, icon: '🖼️', lat: 48.8637, lng: 2.3601, type: 'culture' },
      { time: '19:00', name: 'Apéro at Café de Flore', description: 'The most famous café in Paris. Sit on the terrace, order a Kir Royale, watch the 6th arrondissement stroll past.', cost: 18, icon: '🫧', lat: 48.8540, lng: 2.3330, type: 'food' },
    ],
    departure_activities: [
      { time: '09:00', name: 'Sacré-Cœur, Montmartre', description: 'The hill, the dome, the view over all of Paris. Go early — the steps get crowded by 10. Street artists set up by 8.', cost: 0, icon: '⛪', lat: 48.8867, lng: 2.3431, type: 'culture', rating: 4.8 },
      { time: '11:00', name: 'Place du Tertre', description: 'Portrait artists have worked this square since 1900. Commission a quick charcoal sketch — €15, takes 8 minutes, frames perfectly.', cost: 15, icon: '🎨', lat: 48.8865, lng: 2.3411, type: 'culture' },
      { time: '13:00', name: 'Last lunch: Brasserie Lipp', description: 'Since 1880, across from Café de Flore. Choucroute garnie and a demi of Kronenbourg. Very French, very right.', cost: 30, icon: '🥩', lat: 48.8536, lng: 2.3329, type: 'food' },
      { time: '15:00', name: 'RER B to CDG', description: 'Leave 3+ hours for CDG — it is genuinely enormous and the security queues are biblical on weekends.', cost: 11, icon: '✈️', lat: 49.0097, lng: 2.5479, type: 'transport' },
    ],
    tips: [
      'Metro tickets: buy a carnet of 10 (€16.90) or a Navigo weekly pass (€30) — do not buy single tickets.',
      'Most museums are free on the first Sunday of every month — plan around this.',
      'Restaurants serve lunch 12–2pm and dinner 7:30–10pm only. Outside these hours, brasseries only.',
      'Always greet with "Bonjour" before asking anything. It opens every door.',
      'The best baguette in Paris changes every year (Prix de la Meilleure Baguette) — Google this year\'s winner.',
    ],
    budget_breakdown_5d: { flights: 900, hotel: 800, food: 450, activities: 200, misc: 150 },
  },

  // ══════════════════════════════════════════
  // BALI, INDONESIA
  // ══════════════════════════════════════════
  bali: {
    coords: { lat: -8.3405, lng: 115.0920 },
    country_code: 'indonesia',
    budget_usd: 1200,
    hero_image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800&q=80',
    ],
    weather_summer: { temp_c: 29, condition: 'Tropical & Humid', icon: '🌴' },
    weather_winter: { temp_c: 27, condition: 'Warm & Dry', icon: '☀️' },
    hotel: { name: 'Alaya Resort Ubud', area: 'Ubud', rating: 4.7, price_per_night: 95 },
    flights_from_delhi: { airline: 'Singapore Airlines', flight_no: 'SQ 523', duration: '12h (1 stop)', from_code: 'DEL', to_code: 'DPS', depart_time: '08:30', arrive_time: '22:45', return_no: 'SQ 524' },
    arrival_activities: [
      { time: '23:00', name: 'Land at Ngurah Rai (DPS)', description: 'Grab a Blue Bird taxi (metered, trustworthy). Avoid the unlicensed touts. 45 min to Ubud on good traffic.', cost: 15, icon: '✈️', lat: -8.7482, lng: 115.1671, type: 'transport' },
      { time: '08:00', name: 'Morning in Ubud', description: 'Rest up. Walk the rice field path behind the hotel at dawn before the heat sets in — the Campuhan Ridge Walk starts 5 min away.', cost: 0, icon: '🏨', lat: -8.5069, lng: 115.2625, type: 'hotel' },
      { time: '10:00', name: 'Ubud Sacred Monkey Forest', description: '115+ macaques roaming a 10-hectare forest temple complex. Don\'t bring food in your hands. They will take it.', cost: 5, icon: '🐒', lat: -8.5181, lng: 115.2586, type: 'landmark', rating: 4.7 },
      { time: '13:00', name: 'Locavore lunch, Ubud', description: 'Best Indonesian-influenced fine dining on the island. Book ahead — they sell out daily. The 5-course set is €35 and extraordinary.', cost: 35, icon: '🍽️', lat: -8.5069, lng: 115.2625, type: 'food' },
      { time: '17:00', name: 'Campuhan Ridge Walk (sunset)', description: 'Narrow path above the gorge with rice terraces and jungle below. Bring water. The walk is 3km each way.', cost: 0, icon: '🌅', lat: -8.4958, lng: 115.2529, type: 'adventure', rating: 4.8 },
    ],
    culture_activities: [
      { time: '06:00', name: 'Mount Batur Sunrise Trek', description: '3-hour ascent in the dark, arriving at the rim (1,717m) as the sun crests over Lake Batur. Active volcano. Eggs cooked in volcanic steam at the top.', cost: 40, icon: '🌋', lat: -8.2422, lng: 115.3751, type: 'adventure', rating: 4.9 },
      { time: '11:00', name: 'Tirta Empul Holy Spring', description: 'Participate in the melukat purification ritual. Wade through the pools of cold spring water beneath Balinese shrines while prayers are chanted.', cost: 2, icon: '🏊', lat: -8.4151, lng: 115.3152, type: 'culture', rating: 4.8 },
      { time: '13:30', name: 'Tegallalang Rice Terraces', description: '800-year-old subak irrigation system, UNESCO listed. Best viewed from the coffee plantation above, where you can watch the terraces step down to the valley.', cost: 2, icon: '🌾', lat: -8.4315, lng: 115.2772, type: 'landmark', rating: 4.7 },
      { time: '18:00', name: 'Kecak Fire Dance, Uluwatu', description: 'At clifftop Uluwatu Temple, 100 performers chant "cak" in interlocking rhythms around a fire. Sunset behind the Indian Ocean. Utterly unlike anything else.', cost: 10, icon: '🔥', lat: -8.8291, lng: 115.0851, type: 'culture', rating: 4.9 },
    ],
    adventure_activities: [
      { time: '08:00', name: 'White Water Rafting, Ayung River', description: '9km of Grade 2–3 rapids through jungle gorge with waterfalls overhead. 2 hours. Life jacket provided, sunscreen not.', cost: 30, icon: '🌊', lat: -8.5069, lng: 115.2625, type: 'adventure' },
      { time: '11:30', name: 'ATV through Rice Paddies', description: 'Quad bikes along narrow paths between villages and through river crossings. Local kids wave from doorways. Wild.', cost: 35, icon: '🏍️', lat: -8.5069, lng: 115.2625, type: 'adventure' },
      { time: '15:00', name: 'Surfing at Kuta Beach', description: 'Kuta has consistent 1–1.5m waves and 50 surf schools on the beach. ₹800 for 2-hour lesson + board. Most beginners stand up within 40 minutes.', cost: 20, icon: '🏄', lat: -8.7215, lng: 115.1696, type: 'adventure', rating: 4.5 },
    ],
    local_activities: [
      { time: '09:00', name: 'Ubud Traditional Market', description: 'The morning market (before 9am) is for locals only — fish, vegetables, offerings. After 9am it becomes the tourist batik and woodcarving market.', cost: 20, icon: '🛒', lat: -8.5069, lng: 115.2625, type: 'shopping' },
      { time: '11:00', name: 'Cooking class, Casa Luna', description: 'Shop at Pasar Ubud, learn to make bumbu gede (spice paste), black rice pudding, and nasi campur from scratch. 4 hours. Eat everything you make.', cost: 35, icon: '👨‍🍳', lat: -8.5069, lng: 115.2625, type: 'culture' },
      { time: '15:00', name: 'Balinese massage, Karsa Spa', description: '90 minutes of full-body Balinese massage with frangipani oil in an open-air pavilion above the jungle canopy.', cost: 25, icon: '💆', lat: -8.5069, lng: 115.2625, type: 'culture' },
      { time: '19:00', name: 'Dinner: Naughty Nuri\'s Warung', description: 'An institution since 1995. The pork ribs are glazed in a secret Balinese marinade and fall off the bone. The dirty martinis are legendary.', cost: 20, icon: '🍖', lat: -8.5069, lng: 115.2625, type: 'food' },
    ],
    departure_activities: [
      { time: '07:00', name: 'Final sunrise, Campuhan Ridge', description: 'One last walk before the heat arrives. The fog sits in the valley below — you\'re above the clouds for about 30 minutes.', cost: 0, icon: '🌄', lat: -8.4958, lng: 115.2529, type: 'landmark' },
      { time: '09:00', name: 'Souvenir shopping, Sukawati Market', description: 'Best prices on Balinese crafts, sarongs, carvings, and silver jewellery. Bargaining is expected and joyful.', cost: 30, icon: '🛍️', lat: -8.5936, lng: 115.2925, type: 'shopping' },
      { time: '12:00', name: 'Final nasi campur', description: 'Order nasi campur at any warung by pointing at everything you want. Rice + 6 small dishes, ₹40,000.', cost: 3, icon: '🍛', lat: -8.5069, lng: 115.2625, type: 'food' },
      { time: '15:00', name: 'Transfer to Ngurah Rai Airport', description: 'Traffic south toward DPS is brutal after 3pm. Leave at 3 even for a 7pm flight.', cost: 15, icon: '✈️', lat: -8.7482, lng: 115.1671, type: 'transport' },
    ],
    tips: [
      'Learn two words: "Suksma" (thank you) and "Tiang saking India" (I am from India) — doors open.',
      'Temple dress code: sarong required at all temples. Most lend them for free at the gate.',
      'Eat at warungs (family-owned stalls), not tourist restaurants — same food, 1/4 the price.',
      'Traffic in South Bali (Kuta, Seminyak) is gridlocked 5–8pm. Schedule around it.',
      'Book Mount Batur trek 2 days ahead — guides sell out during peak season.',
    ],
    budget_breakdown_5d: { flights: 500, hotel: 475, food: 100, activities: 175, misc: 75 },
  },

  // ══════════════════════════════════════════
  // MANALI, INDIA
  // ══════════════════════════════════════════
  manali: {
    coords: { lat: 32.2396, lng: 77.1887 },
    country_code: 'india',
    budget_usd: 300,
    hero_image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1605540436563-5bca919ae766?w=800&q=80',
      'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80',
    ],
    weather_summer: { temp_c: 15, condition: 'Cool & Pleasant', icon: '🏔️' },
    weather_winter: { temp_c: -5, condition: 'Snowy', icon: '❄️' },
    hotel: { name: 'The Himalayan Village Resort', area: 'Old Manali', rating: 4.3, price_per_night: 55 },
    flights_from_delhi: { airline: 'IndiGo', flight_no: '6E 2175', duration: '1h 10m', from_code: 'DEL', to_code: 'KUU', depart_time: '06:15', arrive_time: '07:25', return_no: '6E 2176' },
    arrival_activities: [
      { time: '09:00', name: 'Land at Bhuntar (KUU)', description: 'Taxi to Manali (₹800, ~90 min). The Beas River runs beside the highway the entire way — a beautiful drive.', cost: 10, icon: '✈️', lat: 31.8761, lng: 77.1548, type: 'transport' },
      { time: '11:30', name: 'Check-in, Old Manali', description: 'Old Manali is separated from the main town by the Manalsu River. Much more atmospheric — cobblestone lanes, wooden houses.', cost: 0, icon: '🏨', lat: 32.2508, lng: 77.1875, type: 'hotel' },
      { time: '13:00', name: 'Hadimba Devi Temple', description: '1553 pagoda-style Hindu temple built inside a cedar grove. The wooden facade is carved with intricate animals and deities. No camera flash inside.', cost: 0, icon: '🛕', lat: 32.2345, lng: 77.1755, type: 'culture', rating: 4.6 },
      { time: '15:30', name: 'Manu Temple & Old Manali lanes', description: 'Trek 20 minutes uphill to the only temple dedicated to Manu (father of humanity in Hindu mythology). Views of the valley from the top.', cost: 0, icon: '⛰️', lat: 32.2537, lng: 77.1845, type: 'culture' },
      { time: '19:00', name: 'Riverside dinner, Café 1947', description: 'Overlooking the Beas River in Old Manali. Order the lemon ginger chicken, the yak cheese pasta, and apple chai. Best view in town.', cost: 8, icon: '🍽️', lat: 32.2508, lng: 77.1875, type: 'food' },
    ],
    culture_activities: [
      { time: '07:00', name: 'Rohtang Pass (3,978m)', description: 'Book the permit the night before (HP Tourism, ₹550). Drive to the top of the world — snow in June, full ice in winter. The road is one of the highest motorable roads in the world.', cost: 30, icon: '🏔️', lat: 32.3718, lng: 77.2517, type: 'adventure', rating: 4.8 },
      { time: '11:00', name: 'Snow Activities at Solang Valley', description: 'Skiing (seasonal), snow tubes, zorbing, and yak rides. The backdrop is a full Himalayan panorama — Kullu, Rohtang, and Beas Kund peaks visible simultaneously.', cost: 25, icon: '⛷️', lat: 32.3141, lng: 77.1557, type: 'adventure' },
      { time: '15:00', name: 'Atal Tunnel walk-through', description: 'World\'s longest high-altitude tunnel (8.2km, 3,060m elevation). Walk from the South Portal to feel the scale — a mountain was literally removed.', cost: 0, icon: '🚇', lat: 32.3600, lng: 77.1800, type: 'landmark' },
      { time: '17:30', name: 'Sissu village, Lahaul', description: 'On the other side of the tunnel, Lahaul Valley is completely different — arid, moonlike, Buddhist. The Sissu waterfall drops 300m directly into the Chenab.', cost: 0, icon: '🌊', lat: 32.4900, lng: 77.1500, type: 'landmark', rating: 4.7 },
    ],
    adventure_activities: [
      { time: '06:30', name: 'Beas Kund Trek', description: 'The glacial source of the Beas River at 3,540m. 12km round trip through alpine meadows, birch forests, and the Dhundi glacier. See the peaks of Shitidhar and Hanuman Tibba.', cost: 0, icon: '🥾', lat: 32.3397, lng: 77.1200, type: 'adventure', rating: 4.8 },
      { time: '14:00', name: 'Paragliding from Solang Valley', description: '15-minute tandem flight above the valley. The Himalayan peaks scroll past at eye level on a clear day. Terrifying and transcendent.', cost: 40, icon: '🪂', lat: 32.3141, lng: 77.1557, type: 'adventure' },
      { time: '16:30', name: 'River crossing, Beas River', description: 'Wire rope suspension bridge crossing used by locals to access villages. More fun than it sounds. Grade 2 rapids visible below.', cost: 0, icon: '🌉', lat: 32.2400, lng: 77.1890, type: 'adventure' },
    ],
    local_activities: [
      { time: '08:00', name: 'Old Manali morning chai walk', description: 'Walk the lanes. Every house sells apple juice, dried apricots, or homestay rooms. The wood smoke smell is unforgettable.', cost: 1, icon: '☕', lat: 32.2508, lng: 77.1875, type: 'culture' },
      { time: '10:00', name: 'Jagatsukh village & Shiva Temple', description: '6km south of Manali. Ancient stone temple, actual mountain village life unaffected by tourism. Apple orchards in season.', cost: 0, icon: '🍎', lat: 32.1912, lng: 77.1694, type: 'culture' },
      { time: '13:00', name: 'Local thali, Drifter\'s Inn', description: 'Himachali thali — rajma, sepu badi (black lentil dumplings), sidu (steamed bread), madra (chickpea yogurt curry). ₹250.', cost: 4, icon: '🍛', lat: 32.2508, lng: 77.1875, type: 'food' },
      { time: '16:00', name: 'Vashisht Hot Springs', description: 'Natural sulphuric spring pools used for millennia. Separate men\'s and women\'s pools. The temple here dates to 8th century CE.', cost: 0, icon: '♨️', lat: 32.2621, lng: 77.2022, type: 'culture', rating: 4.4 },
    ],
    departure_activities: [
      { time: '07:00', name: 'Sunrise from the hotel terrace', description: 'In Old Manali, the first light hits the snow peaks opposite at 6:15am in summer. Every single guest wakes up for this.', cost: 0, icon: '🌄', lat: 32.2508, lng: 77.1875, type: 'landmark' },
      { time: '09:00', name: 'Mall Road souvenir shops', description: 'Pashmina shawls (₹800–2,500 real ones, ₹200 fake), Himachali caps, tulas herb sachets, and dried fruit bags.', cost: 20, icon: '🛍️', lat: 32.2391, lng: 77.1882, type: 'shopping' },
      { time: '11:00', name: 'Last meal: Khyber restaurant', description: 'Best Mughlai in Manali. Rogan josh, naan from the tandoor, and kehwa (saffron tea). ₹350 per head.', cost: 6, icon: '🍖', lat: 32.2400, lng: 77.1880, type: 'food' },
      { time: '14:00', name: 'Transfer to Bhuntar Airport', description: 'Return taxi. 2 hours in summer, longer if traffic backs up near Kullu.', cost: 10, icon: '✈️', lat: 31.8761, lng: 77.1548, type: 'transport' },
    ],
    tips: [
      'Book Rohtang Pass e-permit online at hp.gov.in/himvahan — they sell out fast on weekends.',
      'Carry cash at all times — ATMs in Manali work, but there are none at Rohtang or Beas Kund.',
      'Start any high-altitude activity (Rohtang, Beas Kund) before 10am — clouds close in by noon.',
      'Altitude sickness is real above 3,000m — drink 4L of water per day, no alcohol on Day 1.',
      'Rent a Royal Enfield (₹700/day) — the only way to reach the smaller valleys at your own pace.',
    ],
    budget_breakdown_5d: { flights: 100, hotel: 165, food: 60, activities: 115, misc: 60 },
  },

  // ══════════════════════════════════════════
  // DUBAI, UAE
  // ══════════════════════════════════════════
  dubai: {
    coords: { lat: 25.2048, lng: 55.2708 },
    country_code: 'united arab emirates',
    budget_usd: 2000,
    hero_image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80',
      'https://images.unsplash.com/photo-1526495124232-a04e1849168c?w=800&q=80',
    ],
    weather_summer: { temp_c: 42, condition: 'Extremely Hot', icon: '🔥' },
    weather_winter: { temp_c: 24, condition: 'Perfect Weather', icon: '☀️' },
    hotel: { name: 'Jumeirah Beach Hotel', area: 'Jumeirah Beach', rating: 4.8, price_per_night: 250 },
    flights_from_delhi: { airline: 'Emirates', flight_no: 'EK 509', duration: '3h 25m', from_code: 'DEL', to_code: 'DXB', depart_time: '09:35', arrive_time: '11:05', return_no: 'EK 510' },
    arrival_activities: [
      { time: '12:00', name: 'Land at Dubai Intl (DXB)', description: 'Terminal 3 for Emirates. Metro Red Line directly from the airport to city. Al Rigga or Union station for Deira. AED 7.5, 30 minutes.', cost: 2, icon: '✈️', lat: 25.2532, lng: 55.3657, type: 'transport' },
      { time: '14:00', name: 'Check-in, Jumeirah Beach Hotel', description: 'The Burj Al Arab is visible from your balcony. Let that land.', cost: 0, icon: '🏨', lat: 25.1404, lng: 55.1853, type: 'hotel' },
      { time: '16:00', name: 'JBR Walk, The Beach', description: 'The 1.5km open-air mall along Jumeirah Beach. At sunset, the Ain Dubai (world\'s largest ferris wheel) lights up. Shawarma from Al Mallah: AED 5.', cost: 5, icon: '🏖️', lat: 25.0719, lng: 55.1302, type: 'landmark' },
      { time: '19:30', name: 'Dubai Marina Walk dinner', description: 'Yachts. Skyscrapers. The blue glow of infinity pools 50 floors up. Eat at Mythos (Greek) for the chargrilled octopus.', cost: 35, icon: '🌃', lat: 25.0757, lng: 55.1339, type: 'food' },
    ],
    culture_activities: [
      { time: '08:00', name: 'Burj Khalifa At the Top (124th fl)', description: 'The world\'s tallest building at 828m. Book the 124th floor "At the Top" experience — go at sunrise to beat haze and crowds. The view is absurd.', cost: 35, icon: '🏢', lat: 25.1972, lng: 55.2744, type: 'landmark', rating: 4.8 },
      { time: '10:30', name: 'Dubai Mall — Aquarium & Dinosaur', description: 'The 10-million litre aquarium with whale sharks. And a real diplodocus skeleton in the ground floor atrium. Worth the mall.', cost: 20, icon: '🦈', lat: 25.1972, lng: 55.2799, type: 'landmark' },
      { time: '13:00', name: 'Al Fahidi Historical Neighbourhood', description: 'The original Dubai — 1830s wind-tower houses, narrow alley souks, and dhow boats on the Creek. Walking distance from the Gold Souk.', cost: 0, icon: '🕌', lat: 25.2631, lng: 55.2970, type: 'culture', rating: 4.7 },
      { time: '15:00', name: 'Gold Souk & Spice Souk, Deira', description: '10 tonnes of gold on display in 350 shops. Walk through both souks — the spice perfumes hit you before you see the stalls.', cost: 0, icon: '🪙', lat: 25.2697, lng: 55.3047, type: 'shopping' },
      { time: '20:00', name: 'Dubai Fountain Show', description: 'Every 30 minutes after sunset, the 275m fountain dances to classical, Arabic, and pop. Free. Watch from the boardwalk not the viewing platform.', cost: 0, icon: '⛲', lat: 25.1948, lng: 55.2736, type: 'landmark', rating: 4.9 },
    ],
    adventure_activities: [
      { time: '07:00', name: 'Desert Safari, Lahbab Dunes', description: 'Dune bashing in 4x4 Land Cruisers up the "Big Red" 110m dune. Then a Bedouin camp dinner — camel rides, falconry, henna, and shisha under the stars.', cost: 50, icon: '🐪', lat: 24.9040, lng: 55.7420, type: 'adventure', rating: 4.8 },
      { time: '12:00', name: 'Ski Dubai, Mall of the Emirates', description: 'Indoor ski slope at -4°C inside a shopping mall in a desert city. The cognitive dissonance alone is worth the ticket. Penguins live here.', cost: 40, icon: '⛷️', lat: 25.1181, lng: 55.2007, type: 'adventure' },
      { time: '16:00', name: 'Flyboard / Jet Ski, Dubai Marina', description: 'Flyboard above Dubai Marina with the skyline behind you. 15 minutes. Most people stand up in 5.', cost: 50, icon: '🚀', lat: 25.0757, lng: 55.1339, type: 'adventure' },
    ],
    local_activities: [
      { time: '07:00', name: 'Abra water taxi across the Creek', description: 'AED 1. The oldest form of transport in Dubai. Sit on a wooden dhow and cross the Creek between Deira and Bur Dubai.', cost: 0.27, icon: '⛵', lat: 25.2631, lng: 55.2970, type: 'culture' },
      { time: '09:00', name: 'Friday Brunch: Atlantis The Palm', description: 'Dubai\'s legendary institution — unlimited Wagyu, lobster, sushi, and champagne from 12:30–4pm for AED 450. The dining room is a coral reef aquarium.', cost: 120, icon: '🦞', lat: 25.1304, lng: 55.1172, type: 'food' },
      { time: '16:00', name: 'Sunset at Global Village', description: '90+ countries, cuisine from every continent, street performances, and fireworks. Oct–April only.', cost: 4, icon: '🌍', lat: 25.0706, lng: 55.3008, type: 'culture' },
    ],
    departure_activities: [
      { time: '09:00', name: 'Last sunrise on JBR Beach', description: 'Empty beach, pink sky reflecting off the Gulf, a shawarma from the early-morning cart. Perfect.', cost: 2, icon: '🌅', lat: 25.0719, lng: 55.1302, type: 'landmark' },
      { time: '11:00', name: 'Duty-free at DXB', description: 'Dubai International has arguably the best airport duty-free in the world. Oud perfumes, gold, electronics.', cost: 30, icon: '🛍️', lat: 25.2532, lng: 55.3657, type: 'shopping' },
      { time: '14:00', name: 'Board Emirates flight', description: 'Terminal 3 is enormous. Give yourself 90 minutes from entry to gate.', cost: 0, icon: '✈️', lat: 25.2532, lng: 55.3657, type: 'transport' },
    ],
    tips: [
      'During Ramadan: no eating, drinking, or smoking in public from sunrise to sunset. Restaurants open at Iftar.',
      'Dress conservatively outside malls and hotels — covered shoulders and knees as a baseline.',
      'The Metro is spotlessly clean, air-conditioned, and often faster than a taxi in rush hour.',
      'Bargain at the Gold Souk and Spice Souk — start at 40% of the asking price.',
      'Tap water is desalinated and safe to drink. Bottled water is a tourist tax.',
    ],
    budget_breakdown_5d: { flights: 350, hotel: 1250, food: 250, activities: 200, misc: 150 },
  },

  // ══════════════════════════════════════════
  // SINGAPORE
  // ══════════════════════════════════════════
  singapore: {
    coords: { lat: 1.3521, lng: 103.8198 },
    country_code: 'singapore',
    budget_usd: 1800,
    hero_image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1920&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1508964942454-1a56651d54ac?w=800&q=80',
      'https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?w=800&q=80',
    ],
    weather_summer: { temp_c: 32, condition: 'Hot & Humid', icon: '🌦️' },
    weather_winter: { temp_c: 28, condition: 'Warm with afternoon showers', icon: '🌤️' },
    hotel: { name: 'Marina Bay Sands', area: 'Marina Bay', rating: 4.8, price_per_night: 350 },
    flights_from_delhi: { airline: 'Singapore Airlines', flight_no: 'SQ 403', duration: '5h 50m', from_code: 'DEL', to_code: 'SIN', depart_time: '10:30', arrive_time: '20:45', return_no: 'SQ 404' },
    arrival_activities: [
      { time: '21:30', name: 'Land at Changi Airport (SIN)', description: 'The world\'s best airport. The Jewel waterfall is visible from your gate. MRT Blue Line directly to the city — SGD 2, 30 minutes to Marina Bay.', cost: 1.5, icon: '✈️', lat: 1.3644, lng: 103.9915, type: 'transport' },
      { time: '23:00', name: 'Late check-in, Marina Bay Sands', description: 'The infinity pool is open 24 hours. Put on a bathrobe, look at the city from 57 floors up, and accept that life is good.', cost: 0, icon: '🏊', lat: 1.2833, lng: 103.8607, type: 'hotel' },
      { time: '08:00', name: 'Breakfast, Lau Pa Sat hawker centre', description: 'The 1894 cast-iron market. Kaya toast (coconut jam) + soft-boiled eggs + kopi O. SGD 3.50. The entire world is here at 8am.', cost: 2.5, icon: '🍳', lat: 1.2804, lng: 103.8501, type: 'food' },
      { time: '10:00', name: 'Gardens by the Bay, Supertrees', description: '18 vertical gardens 25–50m tall, with a 130m elevated walkway between them. Go in the morning before the heat peaks. Free from outside.', cost: 0, icon: '🌿', lat: 1.2816, lng: 103.8636, type: 'landmark', rating: 4.8 },
    ],
    culture_activities: [
      { time: '09:00', name: 'Chinatown Heritage Centre', description: 'The real story of how 19th-century Chinese migrants built Singapore — three floors of recreated shophouse life, opium dens, and pre-independence history.', cost: 10, icon: '🏮', lat: 1.2836, lng: 103.8434, type: 'culture', rating: 4.6 },
      { time: '11:30', name: 'Little India, Mustafa Centre', description: 'The most intense shopping experience in Southeast Asia — 24 hours, 6 floors, everything from saris to electronics. Enter, give up on a plan, wander.', cost: 20, icon: '🛕', lat: 1.3066, lng: 103.8540, type: 'shopping' },
      { time: '14:00', name: 'Kampong Glam, Arab Street', description: 'The Sultan Mosque quarter. Haji Lane is the coolest street in Singapore — independent boutiques, cocktail bars, and street art hidden in a heritage precinct.', cost: 10, icon: '🕌', lat: 1.3027, lng: 103.8579, type: 'culture' },
      { time: '19:00', name: 'Singapore Sling, Raffles Hotel Long Bar', description: 'The original cocktail invented in 1915 at Raffles. SGD 37. Yes it\'s expensive. Yes it\'s absolutely worth it for the colonial ceiling fans and the peanut shells.', cost: 37, icon: '🍸', lat: 1.2948, lng: 103.8521, type: 'food' },
    ],
    adventure_activities: [
      { time: '10:00', name: 'Sentosa Island — Universal Studios', description: 'Battlestar Galactica coaster, Jurassic World, and the Transformers ride. Full day needed. Book tickets online for 30% off.', cost: 65, icon: '🎢', lat: 1.2540, lng: 103.8239, type: 'adventure' },
      { time: '15:00', name: 'iFly Singapore Indoor Skydiving', description: 'The world\'s largest vertical wind tunnel. 2 flights of simulated freefall at 180km/h. Beginners welcome. Children from age 7.', cost: 80, icon: '🪂', lat: 1.2540, lng: 103.8239, type: 'adventure' },
    ],
    local_activities: [
      { time: '07:00', name: 'East Coast Park cycling', description: 'Rent a bike at the beach park and cycle the 15km coastal path. Stop for coconut at the hawker stalls. The sunrise over the Strait of Singapore is quiet and beautiful.', cost: 8, icon: '🚲', lat: 1.2994, lng: 103.9129, type: 'adventure' },
      { time: '12:00', name: 'Maxwell Food Centre hawker lunch', description: 'Tian Tian Hainanese Chicken Rice (SGD 5). The best plate of food you\'ll eat in Southeast Asia. The queue moves in 4 minutes.', cost: 3.5, icon: '🍗', lat: 1.2804, lng: 103.8449, type: 'food' },
      { time: '20:00', name: 'Night Safari, Singapore Zoo', description: 'The world\'s first nocturnal zoo. Tram ride through 8 geographic zones at night — Malayan tigers, Asian elephants, fishing cats, and flying squirrels.', cost: 47, icon: '🦁', lat: 1.4043, lng: 103.7930, type: 'landmark', rating: 4.8 },
    ],
    departure_activities: [
      { time: '09:00', name: 'Jewel Changi — HSBC Rain Vortex', description: 'The indoor waterfall drops 40m from the glass dome ceiling. The Garden of Eden on floors 1–5 is free. The best airport in the world.', cost: 0, icon: '🌊', lat: 1.3644, lng: 103.9915, type: 'landmark' },
      { time: '11:00', name: 'Last kaya toast at Terminal 3', description: 'Ya Kun Kaya Toast is in every terminal. Order Set A — toast, eggs, kopi. SGD 5.60. The perfect airport breakfast.', cost: 4, icon: '🍞', lat: 1.3644, lng: 103.9915, type: 'food' },
      { time: '13:00', name: 'Board SQ flight, gate D', description: 'Singapore Airlines — the only airline where economy feels like a privilege.', cost: 0, icon: '✈️', lat: 1.3644, lng: 103.9915, type: 'transport' },
    ],
    tips: [
      'EZ-Link card: top up at any 7-Eleven, works on all MRT, LRT, and buses. SGD 5 minimum top-up.',
      'Chewing gum is illegal. So is smoking in most public areas. Both fines are SGD 500+.',
      'Hawker centres are always better than restaurants — same food, 1/3 the price, more atmosphere.',
      'Grab (the regional Uber) is how locals travel. Never take a metered taxi from a queue.',
      'Free WiFi across the city (Wireless@SG) — works in all MRT stations and hawker centres.',
    ],
    budget_breakdown_5d: { flights: 600, hotel: 750, food: 200, activities: 200, misc: 100 },
  },
};

// ─────────────────────────────────────────────
// THEME ENGINE — assigns activities to each day
// ─────────────────────────────────────────────
const DAY_THEMES = [
  { title: 'Arrival & First Impressions', key: 'arrival_activities' as const },
  { title: 'Culture & History Deep Dive', key: 'culture_activities' as const },
  { title: 'Adventure & Outdoors', key: 'adventure_activities' as const },
  { title: 'Local Life & Hidden Gems', key: 'local_activities' as const },
  { title: 'Final Hours & Departure', key: 'departure_activities' as const },
];

const WEATHER_BY_MONTH: Record<number, 'summer' | 'winter'> = {
  1: 'winter', 2: 'winter', 3: 'summer', 4: 'summer', 5: 'summer',
  6: 'summer', 7: 'summer', 8: 'summer', 9: 'summer', 10: 'winter',
  11: 'winter', 12: 'winter',
};

export function buildDynamicTrip(destinationKey: string, numDays: number = 5): {
  coords: { lat: number; lng: number };
  country_code: string;
  budget_usd: number;
  hero_image: string;
  gallery: string[];
  hotel: { name: string; area: string; rating: number; price_per_night: number };
  flights: {
    outbound: { airline: string; flight_no: string; duration: string; from: { code: string; city: string; time: string; terminal: string; gate: string }; to: { code: string; city: string; time: string; terminal: string; gate: string }; cabin: string; seat: string; status: string; layovers: any[] };
    return: { airline: string; flight_no: string; duration: string; from: { code: string; city: string; time: string; terminal: string; gate: string }; to: { code: string; city: string; time: string; terminal: string; gate: string }; cabin: string; seat: string; status: string; layovers: any[] };
  };
  itinerary: DayTheme[];
  budget_breakdown: { flights: number; hotel: number; food: number; activities: number; misc: number };
  tips: string[];
} | null {
  const db = DESTINATIONS_DB[destinationKey];
  if (!db) return null;

  const month = new Date().getMonth() + 1;
  const season = WEATHER_BY_MONTH[month];
  const weather = season === 'summer' ? db.weather_summer : db.weather_winter;

  // Scale budget to number of days
  const dayScale = numDays / 5;
  const scaledBudget: any = {};
  Object.entries(db.budget_breakdown_5d).forEach(([k, v]) => {
    scaledBudget[k] = k === 'flights' ? v : Math.round(v * dayScale);
  });

  // Build itinerary days dynamically
  const themes = DAY_THEMES.slice(0, numDays);
  // If fewer than 5 days, skip adventure or culture as needed
  const adjustedThemes = numDays <= 3
    ? [DAY_THEMES[0], DAY_THEMES[2], DAY_THEMES[4]].slice(0, numDays) // Arrival, Adventure, Departure
    : numDays === 4
      ? [DAY_THEMES[0], DAY_THEMES[1], DAY_THEMES[2], DAY_THEMES[4]] // Skip local
      : themes;

  const itinerary: DayTheme[] = adjustedThemes.map((theme, i) => ({
    day: i + 1,
    title: theme.title,
    theme: theme.title,
    weather: { ...weather },
    activities: db[theme.key] || db.arrival_activities,
  }));

  const f = db.flights_from_delhi;
  return {
    coords: db.coords,
    country_code: db.country_code,
    budget_usd: scaledBudget.flights + scaledBudget.hotel + scaledBudget.food + scaledBudget.activities + scaledBudget.misc,
    hero_image: db.hero_image,
    gallery: db.gallery,
    hotel: db.hotel,
    flights: {
      outbound: {
        airline: f.airline, flight_no: f.flight_no, duration: f.duration,
        from: { code: f.from_code, city: 'New Delhi', time: f.depart_time, terminal: 'T3', gate: 'G5' },
        to: { code: f.to_code, city: destinationKey.charAt(0).toUpperCase() + destinationKey.slice(1), time: f.arrive_time, terminal: 'T1', gate: 'A1' },
        cabin: 'Economy', seat: '24A', status: 'Scheduled', layovers: [],
      },
      return: {
        airline: f.airline, flight_no: f.return_no, duration: f.duration,
        from: { code: f.to_code, city: destinationKey.charAt(0).toUpperCase() + destinationKey.slice(1), time: '12:00', terminal: 'T1', gate: 'B2' },
        to: { code: f.from_code, city: 'New Delhi', time: '18:00', terminal: 'T3', gate: 'G2' },
        cabin: 'Economy', seat: '24A', status: 'Scheduled', layovers: [],
      },
    },
    itinerary,
    budget_breakdown: scaledBudget,
    tips: db.tips,
  };
}

export function findDestinationKey(query: string): string | null {
  const q = query.toLowerCase();
  const directKeys = Object.keys(DESTINATIONS_DB);
  for (const key of directKeys) {
    if (q.includes(key)) return key;
  }
  // Aliases
  const aliases: Record<string, string> = {
    japan: 'tokyo', nippon: 'tokyo',
    france: 'paris', eiffel: 'paris',
    indonesia: 'bali', lombok: 'bali',
    uae: 'dubai', 'abu dhabi': 'dubai',
    'new york': 'singapore', // fallback
    india: 'goa',
    himachal: 'manali', 'himachal pradesh': 'manali', spiti: 'manali', kullu: 'manali',
    kerala: 'goa', jaipur: 'goa', rajasthan: 'goa',
    mysore: 'goa',
  };
  for (const [alias, key] of Object.entries(aliases)) {
    if (q.includes(alias)) return key;
  }
  return null;
}

export function parseDaysFromQuery(query: string): number {
  const match = query.match(/(\d+)\s*(?:day|night)/i);
  if (match) return Math.min(Math.max(parseInt(match[1]), 1), 10);
  if (query.toLowerCase().includes('weekend')) return 3;
  if (query.toLowerCase().includes('week')) return 7;
  return 5;
}
