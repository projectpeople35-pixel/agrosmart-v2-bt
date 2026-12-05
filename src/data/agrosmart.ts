import type { LanguageOption, PlantCategory, PlantProfile, WaterSourceKey } from '../types/agrosmart';

export const INITIAL_PLANTS: PlantProfile[] = [
  {
    id: 'tomato',
    name: 'Tomato',
    scientific: 'Solanum lycopersicum',
    category: 'Vegetable',
    moisture: [55, 75],
    temp: [20, 28],
    humidity: [50, 75],
    lux: [25000, 50000],
    ph: [6.0, 6.8],
    ec: [1.5, 2.5],
    fact: 'Tomatoes originated in the Andes and are botanically classified as berries.',
  },
  {
    id: 'rose',
    name: 'Rose',
    scientific: 'Rosa indica',
    category: 'Flowering',
    moisture: [45, 65],
    temp: [16, 26],
    humidity: [45, 70],
    lux: [25000, 55000],
    ph: [6.0, 6.8],
    ec: [1.2, 2.0],
    fact: 'Rose petals contain natural vitamin C and aromatic oils that peak in morning sunlight.',
  },
  {
    id: 'money-plant',
    name: 'Money Plant',
    scientific: 'Epipremnum aureum',
    category: 'Indoor Foliage',
    moisture: [40, 60],
    temp: [18, 30],
    humidity: [50, 80],
    lux: [5000, 18000],
    ph: [6.0, 7.0],
    ec: [0.8, 1.5],
    fact: 'Money Plant absorbs indoor volatile organic compounds through leaf stomata.',
  },
  {
    id: 'tulsi',
    name: 'Tulsi',
    scientific: 'Ocimum tenuiflorum',
    category: 'Medicinal',
    moisture: [50, 70],
    temp: [20, 32],
    humidity: [45, 75],
    lux: [20000, 45000],
    ph: [6.0, 7.5],
    ec: [1.0, 1.8],
    fact: 'Holy Basil releases eugenol-rich essential oils that naturally deter common garden pests.',
  },
  {
    id: 'aloe-vera',
    name: 'Aloe Vera',
    scientific: 'Aloe barbadensis miller',
    category: 'Succulent',
    moisture: [20, 40],
    temp: [18, 32],
    humidity: [30, 55],
    lux: [20000, 45000],
    ph: [6.0, 7.5],
    ec: [0.6, 1.2],
    fact: 'Aloe uses CAM photosynthesis, opening its stomata at night to minimize water loss.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    scientific: 'Helianthus annuus',
    category: 'Flowering',
    moisture: [45, 65],
    temp: [20, 30],
    humidity: [40, 65],
    lux: [35000, 65000],
    ph: [6.0, 7.2],
    ec: [1.2, 2.2],
    fact: 'Young sunflowers exhibit heliotropism, tracking the sun east to west via auxin hormones.',
  },
  {
    id: 'mint',
    name: 'Mint (Pudina)',
    scientific: 'Mentha spicata',
    category: 'Herb',
    moisture: [60, 80],
    temp: [16, 26],
    humidity: [55, 80],
    lux: [12000, 30000],
    ph: [6.0, 7.0],
    ec: [1.2, 2.0],
    fact: 'Mint spreads rapidly through underground horizontal stems called stolons.',
  },
  {
    id: 'spinach',
    name: 'Spinach (Palak)',
    scientific: 'Spinacia oleracea',
    category: 'Vegetable',
    moisture: [55, 75],
    temp: [12, 24],
    humidity: [50, 75],
    lux: [15000, 35000],
    ph: [6.2, 7.2],
    ec: [1.5, 2.4],
    fact: 'Spinach leaves pack chlorophyll-rich chloroplasts that thrive in cool bright mornings.',
  },
  {
    id: 'coriander',
    name: 'Coriander (Dhania)',
    scientific: 'Coriandrum sativum',
    category: 'Herb',
    moisture: [45, 65],
    temp: [15, 25],
    humidity: [45, 70],
    lux: [18000, 36000],
    ph: [6.2, 7.0],
    ec: [1.0, 1.8],
    fact: 'Every part of coriander—roots, stems, leaves, and seeds—is edible and aromatic.',
  },
  {
    id: 'snake-plant',
    name: 'Snake Plant',
    scientific: 'Dracaena trifasciata',
    category: 'Indoor Foliage',
    moisture: [20, 40],
    temp: [18, 30],
    humidity: [30, 60],
    lux: [4000, 20000],
    ph: [5.5, 7.5],
    ec: [0.6, 1.3],
    fact: 'Snake plants release oxygen at night via CAM respiration, making them suited for bedrooms.',
  },
  {
    id: 'ashwagandha',
    name: 'Ashwagandha',
    scientific: 'Withania somnifera',
    category: 'Medicinal',
    moisture: [30, 50],
    temp: [20, 35],
    humidity: [35, 60],
    lux: [25000, 50000],
    ph: [7.0, 8.0],
    ec: [0.8, 1.5],
    fact: 'An arid-adapted Ayurvedic shrub whose roots thrive in well-drained alkaline sandy soil.',
  },
  {
    id: 'jade-plant',
    name: 'Jade Plant',
    scientific: 'Crassula ovata',
    category: 'Succulent',
    moisture: [20, 38],
    temp: [16, 28],
    humidity: [30, 55],
    lux: [15000, 40000],
    ph: [6.0, 7.0],
    ec: [0.5, 1.1],
    fact: 'Thick fleshy jade leaves store water in specialized parenchyma cells for weeks.',
  },
];

export const PLANT_CATEGORIES: PlantCategory[] = [
  'All',
  'Vegetable',
  'Herb',
  'Flowering',
  'Indoor Foliage',
  'Medicinal',
  'Succulent',
];

// English + All 22 Scheduled Languages of India (8th Schedule)
export const LANGUAGES: LanguageOption[] = [
  { code: 'en-IN', name: 'English', native: 'English', welcome: 'Welcome to AGROSMART', monitoring: 'MONITORING', normal: 'NORMAL', attention: 'NEEDS ATTENTION' },
  { code: 'hi-IN', name: 'Hindi', native: 'हिन्दी', welcome: 'AGROSMART में आपका स्वागत है', monitoring: 'निगरानी', normal: 'सामान्य', attention: 'ध्यान आवश्यक' },
  { code: 'bn-IN', name: 'Bengali', native: 'বাংলা', welcome: 'AGROSMART-এ স্বাগতম', monitoring: 'পর্যবেক্ষণ', normal: 'স্বাভাবিক', attention: 'মনোযোগ প্রয়োজন' },
  { code: 'te-IN', name: 'Telugu', native: 'తెలుగు', welcome: 'AGROSMART కు స్వాగతం', monitoring: 'పర్యవేక్షణ', normal: 'సాధారణం', attention: 'శ్రద్ధ అవసరం' },
  { code: 'mr-IN', name: 'Marathi', native: 'मराठी', welcome: 'AGROSMART मध्ये आपले स्वागत आहे', monitoring: 'निरीक्षण', normal: 'सामान्य', attention: 'लक्ष आवश्यक' },
  { code: 'ta-IN', name: 'Tamil', native: 'தமிழ்', welcome: 'AGROSMART-க்கு வரவேற்கிறோம்', monitoring: 'கண்காணிப்பு', normal: 'சாதாரணம்', attention: 'கவனம் தேவை' },
  { code: 'ur-IN', name: 'Urdu', native: 'اردو', welcome: 'AGROSMART میں خوش آمدید', monitoring: 'نگرانی', normal: 'معمول', attention: 'توجہ درکار' },
  { code: 'gu-IN', name: 'Gujarati', native: 'ગુજરાતી', welcome: 'AGROSMART માં આપનું સ્વાગત છે', monitoring: 'નિરીક્ષણ', normal: 'સામાન્ય', attention: 'ધ્યાન જરૂરી' },
  { code: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ', welcome: 'AGROSMART ಗೆ ಸ್ವಾಗತ', monitoring: 'ಮೇಲ್ವಿಚಾರಣೆ', normal: 'ಸಾಮಾನ್ಯ', attention: 'ಗಮನ ಅಗತ್ಯ' },
  { code: 'ml-IN', name: 'Malayalam', native: 'മലയാളം', welcome: 'AGROSMART-ലേക്ക് സ്വാഗതം', monitoring: 'നിരീക്ഷണം', normal: 'സാധാരണ', attention: 'ശ്രദ്ധ ആവശ്യമാണ്' },
  { code: 'or-IN', name: 'Odia', native: 'ଓଡ଼ିଆ', welcome: 'AGROSMART କୁ ସ୍ୱାଗତ', monitoring: 'ତଦାରଖ', normal: 'ସାଧାରଣ', attention: 'ଧ୍ୟାନ ଆବଶ୍ୟକ' },
  { code: 'pa-IN', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', welcome: 'AGROSMART ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ', monitoring: 'ਨਿਗਰਾਨੀ', normal: 'ਆਮ', attention: 'ਧਿਆਨ ਲੋੜੀਂਦਾ' },
  { code: 'as-IN', name: 'Assamese', native: 'অসমীয়া', welcome: 'AGROSMART লৈ স্বাগতম', monitoring: 'নিৰীক্ষণ', normal: 'স্বাভাৱিক', attention: 'মনোযোগৰ প্ৰয়োজন' },
  { code: 'mai-IN', name: 'Maithili', native: 'मैथिली', welcome: 'AGROSMART मे अहाँक स्वागत अछि', monitoring: 'निगरानी', normal: 'सामान्य', attention: 'ध्यान चाही' },
  { code: 'sat-IN', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', welcome: 'AGROSMART ᱨᱮ ᱥᱟᱹᱜᱩᱱ ᱫᱟᱨᱟᱢ', monitoring: 'ᱧᱮᱞ ᱛᱚᱫᱟᱨᱚᱛ', normal: 'ᱥᱟᱫᱷᱟᱨᱚᱱ', attention: 'ᱱᱚᱡᱚᱨ ᱞᱟᱹᱠᱛᱤ' },
  { code: 'ks-IN', name: 'Kashmiri', native: 'कॉशुर / کٲشُر', welcome: 'AGROSMART منٛز خوش آمدید', monitoring: 'نگرانی', normal: 'عام', attention: 'توجہ ضروری' },
  { code: 'ne-IN', name: 'Nepali', native: 'नेपाली', welcome: 'AGROSMART मा स्वागत छ', monitoring: 'निगरानी', normal: 'सामान्य', attention: 'ध्यान आवश्यक' },
  { code: 'kok-IN', name: 'Konkani', native: 'कोंकणी', welcome: 'AGROSMART मदें येवकार', monitoring: 'निरीक्षण', normal: 'सामान्य', attention: 'लक्ष जाय' },
  { code: 'sd-IN', name: 'Sindhi', native: 'سنڌي', welcome: 'AGROSMART ۾ ڀليڪار', monitoring: 'نگراني', normal: 'عام', attention: 'توجهه گهربل' },
  { code: 'doi-IN', name: 'Dogri', native: 'डोगरी', welcome: 'AGROSMART च सुआगत ऐ', monitoring: 'निगरानी', normal: 'सामान्य', attention: 'ध्यान दी लोड़' },
  { code: 'mni-IN', name: 'Manipuri', native: 'মৈতৈলোন্', welcome: 'AGROSMART দা তরাম্না ওকচরি', monitoring: 'য়েংশিনবা', normal: 'মরী লেংবা', attention: 'মিৎয়েং চঙবা' },
  { code: 'brx-IN', name: 'Bodo', native: 'बड़ो', welcome: 'AGROSMART आव बरायनाय जाबाय', monitoring: 'नायबिजिरनाय', normal: 'सरासनस्रा', attention: 'नोजोर नांगौ' },
  { code: 'sa-IN', name: 'Sanskrit', native: 'संस्कृतम्', welcome: 'AGROSMART मध्ये स्वागतम्', monitoring: 'निरीक्षणम्', normal: 'सामान्यम्', attention: 'अवधानम् आवश्यकम्' },
];

export const WATER_SOURCES: Record<WaterSourceKey, { ppm: number; label: string; note: string }> = {
  Rainwater: {
    ppm: 45,
    label: 'Rainwater (Harvested)',
    note: 'Ultra-low dissolved salts; ideal for sensitive roots and flushing.',
  },
  Municipal: {
    ppm: 210,
    label: 'Municipal Supply',
    note: 'Balanced mineral profile; let stand if heavily chlorinated.',
  },
  Borewell: {
    ppm: 480,
    label: 'Borewell Groundwater',
    note: 'Higher mineral hardness; monitor Soil EC closely over time.',
  },
};

export const SCIENCE_LESSONS = [
  {
    title: '01. Photosynthesis & Light Intensity (Lux)',
    subtitle: 'How chloroplasts convert photons into chemical energy',
    summary:
      'Inside leaf palisade cells, chlorophyll absorbs blue and red wavelengths to split water and fix CO2 into glucose (6CO2 + 6H2O -> C6H12O6 + 6O2). Low Lux slows carbon fixation; excessive Lux causes photo-inhibition and leaf scorch.',
  },
  {
    title: '02. Turgor Pressure & Transpiration',
    subtitle: 'How Soil Moisture and Air Humidity balance water flow',
    summary:
      'Root hairs draw soil water by osmosis, generating positive turgor pressure inside plant cell vacuoles so stems stay upright. Guard cells open stomata to pull water upward; low air humidity accelerates transpiration loss.',
  },
  {
    title: '03. Liebig’s Law of the Minimum',
    subtitle: 'Plant growth is capped by the scarcest limiting factor',
    summary:
      'Formulated by Carl Sprengel and Justus von Liebig: total growth is controlled not by the sum of all available resources, but by whichever essential factor (moisture, light, temperature, pH, or nutrients) is most scarce.',
  },
  {
    title: '04. Soil pH & Electrical Conductivity (EC)',
    subtitle: 'Nutrient ion availability in the root zone',
    summary:
      'Soil pH (typically 6.0–6.8) governs whether nitrogen, phosphorus, and iron remain soluble for root uptake. Soil EC (mS/cm) measures dissolved mineral salts—too low means deficiency, too high causes osmotic root burn.',
  },
];

export const QUIZ_QUESTIONS = [
  {
    q: 'Which plant cell organelle traps sunlight for photosynthesis?',
    options: ['Mitochondria', 'Chloroplast', 'Ribosome', 'Golgi apparatus'],
    answer: 1,
    explain: 'Chloroplasts house chlorophyll molecules that capture light photons.',
  },
  {
    q: 'What happens to herbaceous stems when cell turgor pressure drops sharply?',
    options: ['Leaves wilt', 'Flowers double', 'Soil pH rises', 'EC drops to zero'],
    answer: 0,
    explain: 'Water loss lowers vacuole pressure against the cell wall, causing wilting.',
  },
  {
    q: 'According to Liebig’s Law of the Minimum, yield is limited by:',
    options: ['The most abundant nutrient', 'The scarcest essential factor', 'Only air humidity', 'Leaf surface area alone'],
    answer: 1,
    explain: 'Even when every other factor is ideal, the single scarcest factor limits growth.',
  },
  {
    q: 'A Soil EC reading of 4.5 mS/cm for Aloe Vera most likely indicates:',
    options: ['Pure distilled water', 'Excess fertilizer or salt buildup', 'Optimal low-salt soil', 'High Lux levels'],
    answer: 1,
    explain: 'Elevated EC signals high dissolved salts that draw water away from roots.',
  },
];

export const WIRING_CONNECTIONS = [
  { module: 'Soil Moisture Sensor (Capacitive v1.2)', esp32: 'GPIO 34 (ADC1)', arduino: 'A0', power: '3.3V / 5V + GND' },
  { module: 'DHT22 (Air Temp & Humidity)', esp32: 'GPIO 4', arduino: 'D2', power: '3.3V + GND (10kΩ pull-up)' },
  { module: 'BH1750 Lux Light Sensor (I2C)', esp32: 'SDA 21 / SCL 22', arduino: 'SDA A4 / SCL A5', power: '3.3V + GND' },
  { module: 'Analog Soil pH + EC Module', esp32: 'GPIO 35 / GPIO 32', arduino: 'A1 / A2', power: '5V + GND' },
  { module: '5V Single-Channel Relay + Water Pump', esp32: 'GPIO 26 (IN)', arduino: 'D7 (IN)', power: '5V External + GND' },
  { module: 'Bluetooth (ESP32 BLE / HC-05 / HM-10)', esp32: 'Internal BLE GATT', arduino: 'TX->D10 / RX->D11 (Divider)', power: '3.3V–5V + GND' },
];

export function scoreParameter(val: number, [min, max]: [number, number]): number {
  if (val >= min && val <= max) return 100;
  const span = Math.max(max - min, 1);
  const diff = val < min ? min - val : val - max;
  return Math.max(0, Math.round(100 - (diff / span) * 120));
}

export function getGrade(score: number): { label: string; color: string } {
  if (score >= 90) return { label: 'EXCELLENT', color: 'text-emerald-600 dark:text-emerald-400' };
  if (score >= 75) return { label: 'GOOD', color: 'text-teal-600 dark:text-teal-400' };
  if (score >= 55) return { label: 'FAIR', color: 'text-amber-600 dark:text-amber-400' };
  return { label: 'CRITICAL', color: 'text-rose-600 dark:text-rose-400' };
}

export const STUDENT_TEAM = ['Rishabh', 'Sushanth', 'Ayush.G', 'Ranvijay', 'Jagrav'];

export const INSPIRATIONAL_MENTORS = {
  principal: 'Mukesh Kumar Singh Sir',
  teachers: ['Kshma Mam', 'Kanaklata Mam', 'Anita Mam'],
};

export function shuffleTeamMembers(members: string[] = STUDENT_TEAM): string[] {
  const copy = [...members];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatTime(date = new Date()): string {
  return date.toLocaleTimeString('en-GB', { hour12: false });
}
