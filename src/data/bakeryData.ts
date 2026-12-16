import { GovernorateOption, PaymentMethod, Product } from '../types/bakery';

const CDN_BASE = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

const higgsImage = (file: string, width: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN_BASE + file)}&w=${width}&q=85`;

export const FILM_ASSETS = {
  heroStill: higgsImage('hf_20261216_070327_a440d569-421d-4d66-9f86-f1d23a33a8c0.png', 1920),
  shopStill: higgsImage('hf_20261216_070433_d44be296-bb60-4963-9717-322e9ae9c174.png', 1920),
  roomStill: higgsImage('hf_20261216_070333_b79da4aa-c9e2-4828-8d96-78a5784b8f02.png', 1280),
  macroStill: higgsImage('hf_20261216_070342_04dfb40b-2795-4d22-acd5-f20b4a17b9de.png', 1280),
  clipA: `${CDN_BASE}hf_20261216_070548_3c087914-d487-4108-8b15-658b5e24a856.mp4`,
  clipB: `${CDN_BASE}hf_20261216_070551_0752598b-fc9d-4f76-a667-813e73c2f9f7.mp4`,
};

export const REEL_DURATION = 7.9;
export const TOTAL_FRAMES = 212;

export const FILM_ANCHORS: Array<[number, number]> = [
  [0, 0],
  [0.4, 3],
  [1.3, 34],
  [2.0, 66],
  [4.27, 105.5],
  [5.45, 156],
  [6.8, 184],
  [7.9, 211],
];

export const FREE_DELIVERY_THRESHOLD_EGP = 500;
export const PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  LEVAIN10: { discountRate: 0.1, label: 'خصم ١٠٪ على طلبك الأول' },
  MORNING15: { discountRate: 0.15, label: 'خصم الصباح ١٥٪' },
};

export const CATEGORIES = [
  { id: 'all' as const, label: 'كل المخبوزات' },
  { id: 'viennoiserie' as const, label: 'كرواسون ومورّقات' },
  { id: 'sourdough' as const, label: 'خبز الخميرة الطبيعية' },
  { id: 'pastries' as const, label: 'حلويات فرنسية' },
  { id: 'coffee_boxes' as const, label: 'القهوة وبوكسات الصباح' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'classic-croissant',
    name: 'كرواسون الزبدة الفرنسي',
    subtitle: '٢٧ طبقة مورّقة بزبدة نورماندي',
    category: 'viennoiserie',
    categoryLabel: 'كرواسون ومورّقات',
    priceEgp: 95,
    weight: '٨٥ جم',
    bakeNote: 'يخرج ساخناً ٧:٠٠ ص',
    description: 'توقيع ميزون لوفان الأشهر: مقرمش من الخارج، هشّ وهوائي من الداخل بغنى الزبدة الفرنسية الفاخرة وتخمير ٧٢ ساعة.',
    ingredients: 'دقيق قمح فرنسي T45، زبدة طبيعية ٨٢٪، خميرة طبيعية، حليب كامل الدسم، ملح بحري.',
    image: '/src/assets/images/bakery_croissant_butter_1797439692645.jpg',
    featuredInMenu: true,
    menuColumn: 'left',
    bestseller: true,
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 95 },
      { id: 'box4', label: 'بوكس ٤ قطع', pieces: 4, priceEgp: 360, note: 'وفّر ٢٠ ج.م' },
      { id: 'box8', label: 'بوكس العائلة ٨ قطع', pieces: 8, priceEgp: 690, note: 'وفّر ٧٠ ج.م' },
    ],
  },
  {
    id: 'pain-au-chocolat',
    name: 'بان أو شوكولا داكنة',
    subtitle: 'عجينة مورّقة بقلبي شوكولا ٧٠٪',
    category: 'viennoiserie',
    categoryLabel: 'كرواسون ومورّقات',
    priceEgp: 115,
    weight: '٩٥ جم',
    bakeNote: 'شوكولا بلجيكية داكنة',
    description: 'طبقات ذهبية رقيقة تحتضن عمودين من الشوكولا البلجيكية الداكنة الذائبة، مثالية مع فنجان قهوة صباحي.',
    ingredients: 'دقيق قمح فاخر، زبدة فرنسية، شوكولا داكنة ٧٠٪ كاكاو، خميرة طبيعية، سكر قصب.',
    image: '/src/assets/images/bakery_pain_chocolat_1797439690127.jpg',
    featuredInMenu: true,
    menuColumn: 'left',
    bestseller: true,
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 115 },
      { id: 'box4', label: 'بوكس ٤ قطع', pieces: 4, priceEgp: 435, note: 'وفّر ٢٥ ج.م' },
      { id: 'box8', label: 'بوكس ٨ قطع', pieces: 8, priceEgp: 840, note: 'وفّر ٨٠ ج.م' },
    ],
  },
  {
    id: 'paris-baguette',
    name: 'باجيت باريسي تقليدي',
    subtitle: 'قشرة ذهبية مقرمشة ولبّ كريمي مفتوح',
    category: 'sourdough',
    categoryLabel: 'خبز الخميرة الطبيعية',
    priceEgp: 75,
    weight: '٢٨٠ جم',
    bakeNote: 'تخمير بارد ٣٦ ساعة',
    description: 'باجيت فرنسي تقليدي مخبوز على الحجر الساخن، بقشرة ذهبية متشققة ولبّ طري عطري بمسام واسعة.',
    ingredients: 'دقيق T65 فرنسي، ماء مفلتر، خميرة طبيعية حية، ملح بحري غير مكرر.',
    image: '/src/assets/images/bakery_sourdough_baguette_1797439689669.jpg',
    featuredInMenu: true,
    menuColumn: 'left',
    variants: [
      { id: 'single', label: 'رغيف واحد', pieces: 1, priceEgp: 75 },
      { id: 'duo', label: 'رغيفان', pieces: 2, priceEgp: 140, note: 'وفّر ١٠ ج.م' },
      { id: 'quartet', label: '٤ أرغفة للتجمعات', pieces: 4, priceEgp: 265, note: 'وفّر ٣٥ ج.م' },
    ],
  },
  {
    id: 'kouign-amann',
    name: 'كوين أمان بالكراميل وملح البحر',
    subtitle: 'حلوى بريتاني المكرملة بالزبدة المملحة',
    category: 'pastries',
    categoryLabel: 'حلويات فرنسية',
    priceEgp: 130,
    weight: '١٠٠ جم',
    bakeNote: 'كرملة ذهبية مقرمشة',
    description: 'طبقات غنية بالزبدة والسكر المكرمل تتوازن مع رشة خفيفة من بلورات ملح البحر الفرنسي لقرمشة لا تُقاوم.',
    ingredients: 'دقيق قمح، زبدة مملحة من بريتاني، سكر قصب ذهبي، ملح فلور دي سيل.',
    image: '/src/assets/images/bakery_kouign_amann_1797439689546.jpg',
    featuredInMenu: true,
    menuColumn: 'right',
    bestseller: true,
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 130 },
      { id: 'box4', label: 'بوكس ٤ قطع', pieces: 4, priceEgp: 495, note: 'وفّر ٢٥ ج.م' },
    ],
  },
  {
    id: 'canele-bordeaux',
    name: 'كانوليه بوردو بالفانيليا',
    subtitle: 'قشرة كراميل لامعة وقلب كاسترد ناعم',
    category: 'pastries',
    categoryLabel: 'حلويات فرنسية',
    priceEgp: 90,
    weight: '٦٥ جم',
    bakeNote: 'مخبوز بقوالب نحاسية',
    description: 'كلاسيكية مدينة بوردو الأصيلة: قشرة خارجية مكرملة بلون الماهوجني مع قلب ناعم معطّر بفانيليا مدغشقر الطبيعية.',
    ingredients: 'حليب طازج، صفار بيض عضوي، قرون فانيليا مدغشقر، زبدة، سكر، دقيق.',
    image: '/src/assets/images/bakery_kouign_amann_1797439689546.jpg',
    featuredInMenu: true,
    menuColumn: 'right',
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 90 },
      { id: 'box4', label: 'علبة ٤ قطع', pieces: 4, priceEgp: 340, note: 'وفّر ٢٠ ج.م' },
      { id: 'box6', label: 'علبة هدايا ٦ قطع', pieces: 6, priceEgp: 495, note: 'وفّر ٤٥ ج.م' },
    ],
  },
  {
    id: 'cafe-creme',
    name: 'كافيه كريم باريسي',
    subtitle: 'إسبريسو محمّص مع حليب مبخّر مخملي',
    category: 'coffee_boxes',
    categoryLabel: 'القهوة وبوكسات الصباح',
    priceEgp: 95,
    weight: '٢٤٠ مل',
    bakeNote: 'بن أرابيكا محمّص طازجاً',
    description: 'إسبريسو غني بقوام كريمي متوازن ممزوج بحليب مبخّر ناعم ورغوة مخملية خفيفة تناسب الكرواسون الساخن.',
    ingredients: 'بن أرابيكا مختص ١٠٠٪، حليب طازج كامل الدسم (يتوفر حليب شوفان عند الطلب).',
    image: '/src/assets/images/bakery_cafe_creme_1797439693878.jpg',
    featuredInMenu: true,
    menuColumn: 'right',
    variants: [
      { id: 'regular', label: 'كوب وسط ٢٤٠ مل', pieces: 1, priceEgp: 95 },
      { id: 'large', label: 'كوب كبير ٣٥٠ مل', pieces: 1, priceEgp: 120 },
      { id: 'oat', label: 'بحليب الشوفان', pieces: 1, priceEgp: 135 },
    ],
  },
  {
    id: 'almond-croissant',
    name: 'كرواسون اللوز المحمّص',
    subtitle: 'محشو بكريمة اللوز ومغطى برقائق محمّصة',
    category: 'viennoiserie',
    categoryLabel: 'كرواسون ومورّقات',
    priceEgp: 135,
    weight: '١١٥ جم',
    bakeNote: 'كريمة فرانجيبان منزلية',
    description: 'كرواسوننا الكلاسيكي محشو بكريمة اللوز الغنية، يُعاد خبزه برقائق اللوز المحمّص ورشة سكر بودرة ناعمة.',
    ingredients: 'كرواسون زبدة، لوز محمّص مطحون، زبدة طبيعية، بيض، سكر، خلاصة فانيليا.',
    image: '/src/assets/images/bakery_croissant_butter_1797439692645.jpg',
    bestseller: true,
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 135 },
      { id: 'box4', label: 'بوكس ٤ قطع', pieces: 4, priceEgp: 515, note: 'وفّر ٢٥ ج.م' },
    ],
  },
  {
    id: 'pistachio-roll',
    name: 'رول الفستق الحلبي المورّق',
    subtitle: 'لفافة مورّقة بكريمة الفستق المحمّص',
    category: 'viennoiserie',
    categoryLabel: 'كرواسون ومورّقات',
    priceEgp: 155,
    weight: '١٢٠ جم',
    bakeNote: 'فستق حلبي فاخر',
    description: 'لفافة حلزونية من عجينة الكرواسون المورّقة، محشوة بكريمة الفستق المخملية ومزينة بالفستق المجروش الطازج.',
    ingredients: 'عجينة مورّقة بالزبدة، كريمة فستق حلبي طبيعي، فستق محمّص، سكر ناعم.',
    image: '/src/assets/images/bakery_pistachio_danish_1797439692061.jpg',
    bestseller: true,
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 155 },
      { id: 'box4', label: 'بوكس ٤ قطع', pieces: 4, priceEgp: 590, note: 'وفّر ٣٠ ج.م' },
    ],
  },
  {
    id: 'country-sourdough',
    name: 'خبز الريف المخمّر ٧٢ ساعة',
    subtitle: 'رغيف ساور دو بالخميرة الحية والدقيق الكامل',
    category: 'sourdough',
    categoryLabel: 'خبز الخميرة الطبيعية',
    priceEgp: 165,
    weight: '٧٥٠ جم',
    bakeNote: 'سهل الهضم · خميرة طبيعية ١٠٠٪',
    description: 'رغيف دائري ريفي مخمّر ببطء لمدة ٧٢ ساعة كاملة، بنكهة عميقة متوازنة وقشرة مقرمشة تحفظ طراوته لأيام.',
    ingredients: 'دقيق قمح حجري، دقيق جاودار عضوي، خميرة لوفان طبيعية، ماء، ملح بحري.',
    image: '/src/assets/images/bakery_sourdough_baguette_1797439689669.jpg',
    variants: [
      { id: 'whole', label: 'رغيف كامل ٧٥٠ جم', pieces: 1, priceEgp: 165 },
      { id: 'sliced', label: 'رغيف مقطّع شرائح', pieces: 1, priceEgp: 175 },
    ],
  },
  {
    id: 'butter-brioche',
    name: 'بريوش الزبدة الذهبي',
    subtitle: 'قوام قطني غني بالزبدة والبيض العضوي',
    category: 'sourdough',
    categoryLabel: 'خبز الخميرة الطبيعية',
    priceEgp: 185,
    weight: '٤٥٠ جم',
    bakeNote: 'مثالي للإفطار والفرنش توست',
    description: 'رغيف بريوش فرنسي فائق النعومة، يتفكك إلى خيوط ذهبية دافئة تفوح بعبق الزبدة الطبيعية.',
    ingredients: 'دقيق بريوش، زبدة فرنسية غنية، بيض بلدي عضوي، حليب، سكر، رشة ملح.',
    image: FILM_ASSETS.macroStill,
    variants: [
      { id: 'loaf', label: 'رغيف كامل ٤٥٠ جم', pieces: 1, priceEgp: 185 },
      { id: 'duo', label: 'رغيفان', pieces: 2, priceEgp: 350, note: 'وفّر ٢٠ ج.م' },
    ],
  },
  {
    id: 'hazelnut-danish',
    name: 'دانيش اللوز والفانيليا',
    subtitle: 'مورّقة بحشوة كاسترد الفانيليا واللوز',
    category: 'pastries',
    categoryLabel: 'حلويات فرنسية',
    priceEgp: 140,
    weight: '١١٠ جم',
    bakeNote: 'دفعات محدودة يومياً',
    description: 'عجينة دانيش ذهبية مقرمشة تتوسطها كريمة باتيسيير ناعمة بالفانيليا وشرائح اللوز المكرمل.',
    ingredients: 'عجينة دانيش بالزبدة، كريمة باتيسيير فانيليا، لوز شرائح، سكر قصب.',
    image: '/src/assets/images/bakery_pistachio_danish_1797439692061.jpg',
    variants: [
      { id: 'single', label: 'قطعة واحدة', pieces: 1, priceEgp: 140 },
      { id: 'box4', label: 'بوكس ٤ قطع', pieces: 4, priceEgp: 530, note: 'وفّر ٣٠ ج.م' },
    ],
  },
  {
    id: 'morning-gathering-box',
    name: 'بوكس صباح ميزون لوفان',
    subtitle: 'تشكيلة ٦ مخبوزات دافئة للتجمعات والعمل',
    category: 'coffee_boxes',
    categoryLabel: 'القهوة وبوكسات الصباح',
    priceEgp: 540,
    weight: '٦ قطع فاخرة',
    bakeNote: 'توصيل مجاني فوري داخل القاهرة',
    description: 'يضم: ٢ كرواسون زبدة، ٢ بان أو شوكولا، ١ كرواسون لوز، ١ رول فستق حلبي — مُغلّف في علبة فاخرة تحفظ الدفء والقرمشة.',
    ingredients: 'تشكيلة مخبوزات الصباح الطازجة من فرن ميزون لوفان.',
    image: FILM_ASSETS.roomStill,
    bestseller: true,
    variants: [
      { id: 'box6', label: 'بوكس ٦ قطع متنوعة', pieces: 6, priceEgp: 540, note: 'شحن مجاني' },
      { id: 'box12', label: 'بوكس الضيافة ١٢ قطعة', pieces: 12, priceEgp: 1020, note: 'وفّر ١٤٠ ج.م' },
    ],
  },
];

export const GOVERNORATES: GovernorateOption[] = [
  { id: 'cairo', name: 'القاهرة (الزمالك، المعادي، التجمع، مصر الجديدة)', shippingEgp: 45, etaText: 'خلال ٤٥ – ٦٠ دقيقة' },
  { id: 'giza', name: 'الجيزة (المهندسين، الدقي، الشيخ زايد، أكتوبر)', shippingEgp: 50, etaText: 'خلال ٥٠ – ٧٠ دقيقة' },
  { id: 'alexandria', name: 'الإسكندرية', shippingEgp: 75, etaText: 'صباح اليوم التالي (مبرد حرارياً)' },
  { id: 'delta', name: 'الدلتا والقناة (المنصورة، طنطا، الإسماعيلية)', shippingEgp: 85, etaText: 'خلال ٢٤ ساعة' },
];

export const DELIVERY_SLOTS = [
  'توصيل فوري (أقرب دفعة ساخنة)',
  'صباحاً · ٨:٠٠ ص – ١١:٠٠ ص',
  'ظهراً · ١٢:٠٠ م – ٣:٠٠ م',
  'مساءً · ٤:٠٠ م – ٧:٠٠ م',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'vodafone_cash',
    name: 'فودافون كاش / المحافظ الإلكترونية',
    shortDesc: 'ادفع فوراً عبر فودافون كاش، أورنج كاش، اتصالات كاش أو WE Pay',
    feeEgp: 0,
    badgeText: 'بدون رسوم إضافية',
  },
  {
    id: 'instapay',
    name: 'إنستاباي (InstaPay)',
    shortDesc: 'تحويل لحظي آمن بالجنيه المصري إلى حساب ميزون لوفان',
    feeEgp: 0,
    badgeText: 'تأكيد فوري',
  },
  {
    id: 'fawry',
    name: 'فوري باي (Fawry Pay)',
    shortDesc: 'احصل على كود دفع مرجعي وادفع في أي منفذ فوري أو تطبيق myFawry',
    feeEgp: 0,
    badgeText: 'صالح ٢٤ ساعة',
  },
  {
    id: 'card',
    name: 'بطاقة بنكية (ميزة / فيزا / ماستركارد)',
    shortDesc: 'دفع إلكتروني مشفّر بالعملة المحلية لكل البنوك المصرية',
    feeEgp: 0,
    badgeText: 'دفع آمن',
  },
  {
    id: 'cod',
    name: 'الدفع عند الاستلام',
    shortDesc: 'ادفع نقداً أو ببطاقتك للمندوب عند استلام مخبوزاتك دافئة',
    feeEgp: 0,
    badgeText: 'نقداً عند الباب',
  },
];

export function formatEgp(amount: number): string {
  return `${new Intl.NumberFormat('ar-EG').format(Math.round(amount))} ج.م`;
}
