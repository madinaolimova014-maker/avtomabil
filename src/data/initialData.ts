import { Car, CarColor, ExtraService, Order, User } from '../types/rental';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_luxury_sedan_1797396898243.jpg';

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Mercedes-Benz S-Class (Qora)',
    url: '/src/assets/images/hero_luxury_sedan_1797396898243.jpg',
  },
  {
    label: 'Audi S8 Quattro (Grafit)',
    url: '/src/assets/images/car_bmw_sedan_1797396898708.jpg',
  },
  {
    label: 'Genesis GV70 (Oq marvarid)',
    url: '/src/assets/images/car_mercedes_suv_1797396899089.jpg',
  },
  {
    label: 'Peugeot 508 GT (Kumush)',
    url: '/src/assets/images/car_business_fastback_1797396899753.jpg',
  },
  {
    label: 'Cadillac Escalade (Qora SUV)',
    url: '/src/assets/images/car_black_suv_1797396900856.jpg',
  },
  {
    label: 'Lucid Air (Ko‘k elektr)',
    url: '/src/assets/images/car_electric_sedan_1797396900461.jpg',
  },
];

export const COLOR_PALETTE: CarColor[] = [
  { id: 'obsidian', name: 'Qora obsidian', hex: '#14171C' },
  { id: 'graphite', name: 'Grafit metallik', hex: '#4B525C' },
  { id: 'pearl', name: 'Oq marvarid', hex: '#F2F4F7' },
  { id: 'silver', name: 'Kumushrang', hex: '#B8C0CC' },
  { id: 'sapphire', name: 'Ko‘k safir', hex: '#1B3B73' },
  { id: 'crimson', name: 'To‘q qizil', hex: '#8F1D24' },
];

export const EXTRA_SERVICES: ExtraService[] = [
  {
    id: 'kasko',
    name: 'To‘liq KASKO sug‘urtasi',
    pricePerDay: 95000,
    description: 'Yo‘l-transport hodisalaridan 100% moliyaviy himoya',
  },
  {
    id: 'driver',
    name: 'Shaxsiy haydovchi xizmati',
    pricePerDay: 280000,
    description: 'Tajribali haydovchi kuniga 10 soatgacha xizmatingizda',
  },
  {
    id: 'child_seat',
    name: 'Bolalar xavfsizlik o‘rindig‘i',
    pricePerDay: 45000,
    description: 'ISOFIX tizimli sertifikatlangan bolalar o‘rindig‘i',
  },
  {
    id: 'delivery',
    name: 'Manzilga yetkazib berish',
    pricePerDay: 60000,
    description: 'Toshkent bo‘ylab aeroport yoki manzilingizga yetkazish',
  },
];

export const INITIAL_CARS: Car[] = [
  {
    id: 'car-mercedes-s500',
    brand: 'Mercedes-Benz',
    model: 'S 500 4MATIC',
    year: 2025,
    category: 'Biznes',
    pricePerDay: 1850000,
    transmission: 'Avtomat',
    fuel: 'Benzin',
    seats: 5,
    power: '435 ot kuchi',
    image: '/src/assets/images/hero_luxury_sedan_1797396898243.jpg',
    description:
      'Ishbilarmonlik uchrashuvlari va tantanali tadbirlar uchun eng yuqori darajadagi qulaylik, pnevmatik osma va Burmester akustika tizimi.',
    available: true,
    colors: [COLOR_PALETTE[0], COLOR_PALETTE[1], COLOR_PALETTE[2]],
    trims: [
      { id: 'std', name: 'Standart Long', dailyExtra: 0, summary: 'Nappa charm salon va 360° kamera' },
      { id: 'amg', name: 'AMG Line', dailyExtra: 220000, summary: 'Sport kuzov va 20" disklar' },
      { id: 'exec', name: 'Executive VIP', dailyExtra: 420000, summary: 'Orqa massaj o‘rindiqlari va stolcha' },
    ],
  },
  {
    id: 'car-audi-s8',
    brand: 'Audi',
    model: 'S8 Quattro',
    year: 2024,
    category: 'Sport',
    pricePerDay: 1550000,
    transmission: 'Avtomat',
    fuel: 'Benzin',
    seats: 5,
    power: '571 ot kuchi',
    image: '/src/assets/images/car_bmw_sedan_1797396898708.jpg',
    description:
      'V8 bi-turbo dvigatel va to‘liq tortuvchi Quattro tizimi uyg‘unligi. Shahar va trassada tezlik hamda barqarorlikni qadrlovchilar uchun.',
    available: true,
    colors: [COLOR_PALETTE[1], COLOR_PALETTE[0], COLOR_PALETTE[3], COLOR_PALETTE[5]],
    trims: [
      { id: 'std', name: 'Quattro Base', dailyExtra: 0, summary: 'Adaptiv pnevmoosma va Matrix LED' },
      { id: 'black', name: 'Black Edition', dailyExtra: 180000, summary: 'Qora optika va karbon bezaklar' },
      { id: 'perf', name: 'Dynamic Sport', dailyExtra: 320000, summary: 'Keramik tormozlar va sport egzoz' },
    ],
  },
  {
    id: 'car-genesis-gv70',
    brand: 'Genesis',
    model: 'GV70 Prestige',
    year: 2025,
    category: 'Krossover',
    pricePerDay: 1120000,
    transmission: 'Avtomat',
    fuel: 'Benzin',
    seats: 5,
    power: '304 ot kuchi',
    image: '/src/assets/images/car_mercedes_suv_1797396899089.jpg',
    description:
      'Oilaviy safarlar va shahar ichida erkin harakatlanish uchun keng salon, panoramali tom va zamonaviy xavfsizlik tizimlariga ega krossover.',
    available: true,
    colors: [COLOR_PALETTE[2], COLOR_PALETTE[0], COLOR_PALETTE[3]],
    trims: [
      { id: 'std', name: 'Comfort AWD', dailyExtra: 0, summary: 'To‘liq uzatma va isitiladigan o‘rindiqlar' },
      { id: 'prestige', name: 'Prestige Plus', dailyExtra: 140000, summary: 'Panoramali tom va Lexicon audio' },
      { id: 'sport', name: 'Sport Prestige', dailyExtra: 240000, summary: '21" disklar va sport rul' },
    ],
  },
  {
    id: 'car-peugeot-508',
    brand: 'Peugeot',
    model: '508 GT Fastback',
    year: 2024,
    category: 'Biznes',
    pricePerDay: 790000,
    transmission: 'Avtomat',
    fuel: 'Gibrid',
    seats: 5,
    power: '225 ot kuchi',
    image: '/src/assets/images/car_business_fastback_1797396899753.jpg',
    description:
      'Tejamkor gibrid tizim, ramkasiz eshiklar va nafis Yevropa dizayni. Kundalik ish safarlari uchun qulay va tejamkor tanlov.',
    available: true,
    colors: [COLOR_PALETTE[3], COLOR_PALETTE[1], COLOR_PALETTE[2], COLOR_PALETTE[4]],
    trims: [
      { id: 'allure', name: 'Allure Pack', dailyExtra: 0, summary: 'i-Cockpit va kruiz-kontrol' },
      { id: 'gt', name: 'GT Line', dailyExtra: 95000, summary: 'Alkantra salon va Focal audio' },
    ],
  },
  {
    id: 'car-cadillac-escalade',
    brand: 'Cadillac',
    model: 'Escalade ESV',
    year: 2025,
    category: 'Yo‘ltanlamas',
    pricePerDay: 2150000,
    transmission: 'Avtomat',
    fuel: 'Benzin',
    seats: 7,
    power: '420 ot kuchi',
    image: '/src/assets/images/car_black_suv_1797396900856.jpg',
    description:
      '7 kishilik hashamatli yo‘ltanlamas, 38 dyuymli egri OLED displey va AKG Studio 36 dinamikli audio tizimi. Tog‘ va uzoq safarlar uchun ideal.',
    available: true,
    colors: [COLOR_PALETTE[0], COLOR_PALETTE[2], COLOR_PALETTE[1]],
    trims: [
      { id: 'lux', name: 'Premium Luxury', dailyExtra: 0, summary: '7 o‘rindiq va 38" OLED panel' },
      { id: 'plat', name: 'Platinum ESV', dailyExtra: 350000, summary: 'Kengaytirilgan yukxona va muzlatkich' },
    ],
  },
  {
    id: 'car-lucid-air',
    brand: 'Lucid',
    model: 'Air Grand Touring',
    year: 2025,
    category: 'Elektromobil',
    pricePerDay: 1680000,
    transmission: 'Avtomat',
    fuel: 'Elektr',
    seats: 5,
    power: '819 ot kuchi',
    image: '/src/assets/images/car_electric_sedan_1797396900461.jpg',
    description:
      'Bir quvvatlashda 750 km masofa bosuvchi sokin va ultra-tezkor premium elektromobil. Shishali panoramik tom va kelajak dizayni.',
    available: true,
    colors: [COLOR_PALETTE[4], COLOR_PALETTE[2], COLOR_PALETTE[0], COLOR_PALETTE[3]],
    trims: [
      { id: 'tour', name: 'Touring', dailyExtra: 0, summary: '620 ot kuchi va tez quvvatlash' },
      { id: 'gt', name: 'Grand Touring', dailyExtra: 260000, summary: '819 ot kuchi va 750 km zaxira' },
    ],
  },
];

export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin-1',
    fullName: 'Sardorbek Karimov',
    email: 'admin@gmail.com',
    phone: '+998 90 123 45 67',
    password: '1234567890',
    role: 'admin',
    createdAt: '2026-01-10',
  },
  {
    id: 'user-client-1',
    fullName: 'Madina Olimova',
    email: 'madina@gmail.com',
    phone: '+998 91 555 20 14',
    password: '123',
    role: 'user',
    createdAt: '2026-02-18',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'AL-1041',
    userId: 'user-client-1',
    customerName: 'Madina Olimova',
    customerPhone: '+998 91 555 20 14',
    deliveryAddress: 'Toshkent sh., Amir Temur shoh ko‘chasi 108',
    paymentMethod: 'Plastik karta',
    items: [
      {
        carId: 'car-genesis-gv70',
        brand: 'Genesis',
        model: 'GV70 Prestige',
        image: '/src/assets/images/car_mercedes_suv_1797396899089.jpg',
        colorName: 'Oq marvarid',
        colorHex: '#F2F4F7',
        trimName: 'Prestige Plus',
        days: 3,
        pickupDate: '2026-12-18',
        returnDate: '2026-12-21',
        extras: ['To‘liq KASKO sug‘urtasi'],
        subtotal: 4065000,
      },
    ],
    totalAmount: 4065000,
    status: 'Tasdiqlangan',
    createdAt: '2026-12-15',
  },
  {
    id: 'ord-1002',
    orderNumber: 'AL-1042',
    userId: 'user-admin-1',
    customerName: 'Jasur Toshmatov',
    customerPhone: '+998 93 777 88 12',
    deliveryAddress: 'Toshkent xalqaro aeroporti, 2-terminal',
    paymentMethod: 'Naqd pul',
    items: [
      {
        carId: 'car-mercedes-s500',
        brand: 'Mercedes-Benz',
        model: 'S 500 4MATIC',
        image: '/src/assets/images/hero_luxury_sedan_1797396898243.jpg',
        colorName: 'Qora obsidian',
        colorHex: '#14171C',
        trimName: 'AMG Line',
        days: 2,
        pickupDate: '2026-12-20',
        returnDate: '2026-12-22',
        extras: ['Shaxsiy haydovchi xizmati'],
        subtotal: 4700000,
      },
    ],
    totalAmount: 4700000,
    status: 'Kutilmoqda',
    createdAt: '2026-12-15',
  },
];
