import { Recipe } from '../types';

export const RECIPES_DATABASE: Recipe[] = [
  // ========== 🌅 มื้อเช้า (BREAKFAST) ==========
  {
    id: 'bf-jok-moo',
    name: 'โจ๊กหมูสับไข่ลวก & ขิงซอย',
    subtitle: 'อุ่นท้องยามเช้า ย่อยง่าย โภชนาการครบ',
    description: 'โจ๊กข้าวหอมมะลิต้มเนียนนุ่ม ทานคู่หมูสับก้อนปรุงรส ไข่ลวกเยิ้มๆ และขิงซอยขับลม',
    imageEmoji: '🥣',
    imageColor: 'from-amber-50 to-orange-100',
    suitableMeals: ['breakfast'],
    moods: ['อร่อยง่ายสบายท้อง', 'ด่วนทันใจ (<20 นาที)', 'เด็กทานง่าย'],
    requiredAppliances: ['หม้อหุงข้าว / หม้อต้ม'],
    primaryAppliance: 'หม้อหุงข้าว / หม้อต้ม',
    prepTimeMinutes: 5,
    cookTimeMinutes: 10,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 320,
    proteinGrams: 22,
    carbsGrams: 38,
    fatGrams: 9,
    ingredients: [
      { id: 'ing-rice-porridge', name: 'ข้าวสวยหุงสุก', category: 'ข้าวสาร & เส้น', baseQuantity: 150, unit: 'กรัม', unitCostTHB: 10 },
      { id: 'ing-minced-pork-bf', name: 'หมูบดอนามัย', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 150, unit: 'กรัม', unitCostTHB: 28 },
      { id: 'ing-egg-bf', name: 'ไข่ไก่สด', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 2, unit: 'ฟอง', unitCostTHB: 10 },
      { id: 'ing-ginger', name: 'ขิงแก่ซอยฝอย', category: 'ผักสด & สมุนไพร', baseQuantity: 20, unit: 'กรัม', unitCostTHB: 5 },
      { id: 'ing-spring-onion-bf', name: 'ต้นหอมและขึ้นฉ่ายซอย', category: 'ผักสด & สมุนไพร', baseQuantity: 15, unit: 'กรัม', unitCostTHB: 5 },
      { id: 'ing-soy-sauce-bf', name: 'ซีอิ๊วขาวเห็ดหอม', category: 'เครื่องปรุง & ซอส', baseQuantity: 1, unit: 'ช้อนโต๊ะ', unitCostTHB: 2, isPantryStaple: true }
    ],
    instructions: [
      'นำข้าวสวยปั่นหยาบหรือบี้ในหม้อ เติมน้ำซุปหรือน้ำเปล่าต้มจนข้าวนุ่มแตกตัวเป็นเนื้อโจ๊ก',
      'ปั้นหมูบดเป็นก้อนพอดีคำ ใส่ลงในหม้อโจ๊กขณะเดือด ปรุงรสด้วยซีอิ๊วขาว',
      'ตอกไข่ใส่ถ้วยลวกน้ำร้อน หรือตอกใส่หม้อโจ๊กปิดไฟอบ 2 นาที',
      'ตักใส่ชาม โรยขิงซอย ต้นหอม และพริกไทยป่น'
    ],
    chefTips: ['ใช้ข้าวสวยค้างคืนแช่แข็ง จะต้มเป็นโจ๊กได้เนียนนุ่มเร็วกว่าข้าวปกติถึง 2 เท่า']
  },
  {
    id: 'bf-kai-kratha',
    name: 'ไข่กระทะทรงเครื่องหมูสับกุนเชียง',
    subtitle: 'มื้อเช้าสไตล์เวียดนาม-อีสาน ทำไวใน 10 นาที',
    description: 'ไข่ดาว 2 ฟองทอดในเนยหอมๆ หน้าหมูสับผัดพริกไทย กุนเชียงทอด และหมูยอหั่นเต๋า',
    imageEmoji: '🍳',
    imageColor: 'from-amber-100 to-yellow-200',
    suitableMeals: ['breakfast'],
    moods: ['ด่วนทันใจ (<20 นาที)', 'โปรตีนสูง/เน้นกล้าม', 'เด็กทานง่าย'],
    requiredAppliances: ['เตาแก๊ส / กระทะ'],
    primaryAppliance: 'เตาแก๊ส / กระทะ',
    prepTimeMinutes: 5,
    cookTimeMinutes: 6,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 380,
    proteinGrams: 24,
    carbsGrams: 14,
    fatGrams: 26,
    ingredients: [
      { id: 'ing-egg-pan', name: 'ไข่ไก่สด', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 4, unit: 'ฟอง', unitCostTHB: 20 },
      { id: 'ing-pork-pan', name: 'หมูบด', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 100, unit: 'กรัม', unitCostTHB: 18 },
      { id: 'ing-sausage', name: 'กุนเชียงหั่นแว่น', category: 'ของสด & เต้าหู้', baseQuantity: 40, unit: 'กรัม', unitCostTHB: 15 },
      { id: 'ing-butter', name: 'เนยสด', category: 'ของสด & เต้าหู้', baseQuantity: 10, unit: 'กรัม', unitCostTHB: 6 },
      { id: 'ing-spring-onion-pan', name: 'ต้นหอมซอย', category: 'ผักสด & สมุนไพร', baseQuantity: 10, unit: 'กรัม', unitCostTHB: 3 }
    ],
    instructions: [
      'ตั้งกระทะใบเล็ก ใส่เนยให้ละลาย ผัดหมูบดและกุนเชียงให้สุกหอมแล้วพักไว้',
      'ตอกไข่ไก่ 2 ฟองลงในกระทะ ใช้ไฟอ่อนปิดฝา 2-3 นาทีจนไข่ขาวสุกไข่แดงเยิ้ม',
      'ตักหมูสับและกุนเชียงโรยหน้า โรยต้นหอม พริกไทย เหยาะแม็กกี้หรือซอสพริกพร้อมเสิร์ฟ'
    ],
    chefTips: ['ใช้ไฟอ่อนและปิดฝาอบ จะได้ไข่ขาวที่สุกกำลังดีและไข่แดงไม่สุกเกินไป']
  },
  {
    id: 'bf-khao-tom-goong',
    name: 'ข้าวต้มกุ้งสดกระเทียมเจียวหอมกรุ่น',
    subtitle: 'ข้าวต้มกุ้งน้ำใส ซดคล่องคอ สดชื่นรับเช้าวันใหม่',
    description: 'กุ้งขาวสดเนื้อเด้งในน้ำซุปกระดูกเคี่ยวกลมกล่อม โรยกระเทียมเจียวใหม่และขึ้นฉ่าย',
    imageEmoji: '🦐',
    imageColor: 'from-blue-50 to-indigo-100',
    suitableMeals: ['breakfast'],
    moods: ['อร่อยง่ายสบายท้อง', 'คลีนเพื่อสุขภาพ', 'ด่วนทันใจ (<20 นาที)'],
    requiredAppliances: ['หม้อหุงข้าว / หม้อต้ม'],
    primaryAppliance: 'หม้อหุงข้าว / หม้อต้ม',
    prepTimeMinutes: 5,
    cookTimeMinutes: 8,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 290,
    proteinGrams: 26,
    carbsGrams: 36,
    fatGrams: 5,
    ingredients: [
      { id: 'ing-shrimp-bf', name: 'กุ้งขาวสดแกะเปลือก', category: 'อาหารทะเล', baseQuantity: 150, unit: 'กรัม', unitCostTHB: 45 },
      { id: 'ing-rice-bf', name: 'ข้าวสวยหอมมะลิ', category: 'ข้าวสาร & เส้น', baseQuantity: 150, unit: 'กรัม', unitCostTHB: 10 },
      { id: 'ing-celery-bf', name: 'ขึ้นฉ่ายหั่นท่อน', category: 'ผักสด & สมุนไพร', baseQuantity: 20, unit: 'กรัม', unitCostTHB: 5 },
      { id: 'ing-garlic-fried', name: 'กระเทียมเจียวหอมๆ', category: 'เครื่องปรุง & ซอส', baseQuantity: 10, unit: 'กรัม', unitCostTHB: 4, isPantryStaple: true }
    ],
    instructions: [
      'ต้มน้ำซุปให้เดือด ใส่ข้าวสวยลงไปคนให้เมล็ดข้าวบานเล็กน้อย',
      'ใส่กุ้งขาวสดลงไปต้มประมาณ 2 นาทีจนกุ้งเปลี่ยนเป็นสีส้มสุกพอดี',
      'ปรุงรสด้วยซีอิ๊วขาว ตักใส่ชาม โรยขึ้นฉ่ายและกระเทียมเจียว'
    ]
  },

  // ========== ☀️ มื้อกลางวัน (LUNCH) ==========
  {
    id: 'lu-krapow-gai',
    name: 'ข้าวกะเพราไก่สับไข่ดาวกรอบ',
    subtitle: 'เมนูยอดฮิตอันดับ 1 ผัดแห้ง หอมกลิ่นใบกะเพราแท้',
    description: 'อกไก่สับผัดพริกแห้งและกระเทียมไทยคั่วจนหอมฉุน ใบกะเพราบ้านสดกรอบ ทานคู่ไข่ดาวขอบกรอบไข่แดงเยิ้ม',
    imageEmoji: '🍛',
    imageColor: 'from-amber-500 to-red-600',
    suitableMeals: ['lunch', 'dinner'],
    moods: ['อร่อยง่ายสบายท้อง', 'ด่วนทันใจ (<20 นาที)', 'โปรตีนสูง/เน้นกล้าม'],
    requiredAppliances: ['เตาแก๊ส / กระทะ'],
    primaryAppliance: 'เตาแก๊ส / กระทะ',
    prepTimeMinutes: 5,
    cookTimeMinutes: 10,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 540,
    proteinGrams: 38,
    carbsGrams: 52,
    fatGrams: 18,
    ingredients: [
      { id: 'ing-chicken-breast', name: 'เนื้ออกไก่สดสับ', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 300, unit: 'กรัม', unitCostTHB: 45 },
      { id: 'ing-holy-basil', name: 'ใบกะเพราบ้านสด', category: 'ผักสด & สมุนไพร', baseQuantity: 1, unit: 'กำ', unitCostTHB: 10 },
      { id: 'ing-chili-garlic', name: 'พริกจินดาแดง & กระเทียมไทยโขลก', category: 'ผักสด & สมุนไพร', baseQuantity: 30, unit: 'กรัม', unitCostTHB: 10 },
      { id: 'ing-eggs-krapow', name: 'ไข่ไก่สดเบอร์ 2', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 2, unit: 'ฟอง', unitCostTHB: 10 },
      { id: 'ing-jasmine-rice', name: 'ข้าวสวยหอมมะลิ', category: 'ข้าวสาร & เส้น', baseQuantity: 300, unit: 'กรัม', unitCostTHB: 18 }
    ],
    instructions: [
      'ทอดไข่ดาวในน้ำมันร้อนจัด ให้ขอบกรอบฟู ไข่แดงยังเยิ้ม ตักพักไว้',
      'เทน้ำมันออกเหลือ 1 ช้อนโต๊ะ ผัดพริกกระเทียมโขลกจนส่งกลิ่นหอมฉุน',
      'ใส่อกไก่สับ ผัดด้วยไฟแรงจนไก่สุกแห้ง ปรุงรสด้วยน้ำมันหอยและซีอิ๊วขาว',
      'ปิดไฟ ใส่ใบกะเพรา คลุกเคล้า 5 วินาที ตักราดข้าวสวยร้อนๆ วางไข่ดาว'
    ]
  },
  {
    id: 'lu-khao-pad-moo',
    name: 'ข้าวผัดหมูโบราณใส่ไข่ & คะน้ากรอบ',
    subtitle: 'ข้าวผัดเรียงเม็ดสวย หอมกลิ่นคั่วกระทะสไตล์ร้านตามสั่ง',
    description: 'ข้าวสวยค้างคืนผัดกับหมูสันนอกหมักนุ่ม ไข่ไก่ และผักคะน้าต้นกรอบ รสชาติกลมกล่อม ทานแนมพริกน้ำปลาและแตงกวา',
    imageEmoji: '🍚',
    imageColor: 'from-yellow-400 to-amber-500',
    suitableMeals: ['lunch'],
    moods: ['อร่อยง่ายสบายท้อง', 'ประหยัดงบสุดคุ้ม', 'เด็กทานง่าย'],
    requiredAppliances: ['เตาแก๊ส / กระทะ'],
    primaryAppliance: 'เตาแก๊ส / กระทะ',
    prepTimeMinutes: 5,
    cookTimeMinutes: 8,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 490,
    proteinGrams: 28,
    carbsGrams: 62,
    fatGrams: 14,
    ingredients: [
      { id: 'ing-cooked-rice', name: 'ข้าวสวยหุงสุก', category: 'ข้าวสาร & เส้น', baseQuantity: 350, unit: 'กรัม', unitCostTHB: 20 },
      { id: 'ing-pork-slice', name: 'เนื้อหมูสันในสไลซ์', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 180, unit: 'กรัม', unitCostTHB: 35 },
      { id: 'ing-kale', name: 'ผักคะน้าต้นกรอบ', category: 'ผักสด & สมุนไพร', baseQuantity: 100, unit: 'กรัม', unitCostTHB: 12 },
      { id: 'ing-eggs-friedrice', name: 'ไข่ไก่สด', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 2, unit: 'ฟอง', unitCostTHB: 10 },
      { id: 'ing-onion', name: 'หอมใหญ่หั่นเต๋า', category: 'ผักสด & สมุนไพร', baseQuantity: 40, unit: 'กรัม', unitCostTHB: 5 }
    ],
    instructions: [
      'ตั้งกระทะใส่น้ำมัน ผัดกระเทียมและเนื้อหมูจนเริ่มสุก ดันไปข้างกระทะ',
      'ตอกไข่ไก่ลงไป ยีให้กระจาย พอไข่เริ่มเซ็ตตัว ใส่ข้าวสวยลงผัดคลุกเคล้า',
      'ใส่คะน้าและหอมใหญ่ ปรุงรสด้วยซีอิ๊วขาว น้ำตาล และพริกไทยป่น เร่งไฟแรงคั่วจนหอม'
    ]
  },
  {
    id: 'lu-suki-haeng',
    name: 'สุกี้แห้งรวมมิตรทะเลผักกรอบ',
    subtitle: 'วุ้นเส้นเหนียวนุ่ม ผักแน่นๆ คั่วหอมกลิ่นกระทะ',
    description: 'กุ้งสดและปลาหมึกผัดวุ้นเส้น ผักกาดขาว ผักบุ้งจีน ไข่ไก่ เคล้ากับน้ำจิ้มสุกี้รสเด็ด',
    imageEmoji: '🥢',
    imageColor: 'from-emerald-500 to-teal-700',
    suitableMeals: ['lunch', 'dinner'],
    moods: ['คลีนเพื่อสุขภาพ', 'ด่วนทันใจ (<20 นาที)', 'โปรตีนสูง/เน้นกล้าม'],
    requiredAppliances: ['เตาแก๊ส / กระทะ'],
    primaryAppliance: 'เตาแก๊ส / กระทะ',
    prepTimeMinutes: 8,
    cookTimeMinutes: 7,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 380,
    proteinGrams: 32,
    carbsGrams: 42,
    fatGrams: 10,
    ingredients: [
      { id: 'ing-glass-noodles', name: 'วุ้นเส้นสด', category: 'ข้าวสาร & เส้น', baseQuantity: 120, unit: 'กรัม', unitCostTHB: 15 },
      { id: 'ing-shrimp-suki', name: 'กุ้งขาว & ปลาหมึกสด', category: 'อาหารทะเล', baseQuantity: 200, unit: 'กรัม', unitCostTHB: 55 },
      { id: 'ing-napa-cabbage', name: 'ผักกาดขาวและผักบุ้งจีน', category: 'ผักสด & สมุนไพร', baseQuantity: 200, unit: 'กรัม', unitCostTHB: 15 },
      { id: 'ing-egg-suki', name: 'ไข่ไก่สด', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 2, unit: 'ฟอง', unitCostTHB: 10 },
      { id: 'ing-suki-sauce', name: 'น้ำจิ้มสุกี้กวางตุ้ง', category: 'เครื่องปรุง & ซอส', baseQuantity: 3, unit: 'ช้อนโต๊ะ', unitCostTHB: 8 }
    ],
    instructions: [
      'ตั้งกระทะน้ำมันเล็กน้อย ผัดกระเทียมและซีฟู้ดจนสุก 80%',
      'ตอกไข่ไก่ลงไปยีให้เข้ากัน ใส่ผักกาดขาว ผักบุ้ง และวุ้นเส้น',
      'ราดน้ำจิ้มสุกี้ เร่งไฟแรงคั่วเร็วๆ จนผักสลบและน้ำซอสเคลือบเส้นแห้งหอม'
    ]
  },

  // ========== 🌙 มื้อเย็น (DINNER) ==========
  {
    id: 'dn-tomyum-goong',
    name: 'ต้มยำกุ้งน้ำข้น & เห็ดฟางสด',
    subtitle: 'ต้มยำสมุนไพรไทยแท้ เปรี้ยวแซ่บ เข้มข้นถึงใจ',
    description: 'กุ้งแม่น้ำหรือกุ้งขาวตัวโต ต้มในน้ำซุปข่า ตะไคร้ ใบมะกรูด และพริกขี้หนูสวน เติมนมข้นจืดและน้ำพริกเผา',
    imageEmoji: '🍲',
    imageColor: 'from-orange-500 to-red-500',
    suitableMeals: ['dinner'],
    moods: ['รสแซ่บจัดจ้าน', 'โปรตีนสูง/เน้นกล้าม', 'คลีนเพื่อสุขภาพ'],
    requiredAppliances: ['หม้อหุงข้าว / หม้อต้ม'],
    primaryAppliance: 'หม้อหุงข้าว / หม้อต้ม',
    prepTimeMinutes: 10,
    cookTimeMinutes: 10,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 320,
    proteinGrams: 30,
    carbsGrams: 14,
    fatGrams: 16,
    ingredients: [
      { id: 'ing-shrimp', name: 'กุ้งขาวสดแกะเปลือกไว้หาง', category: 'อาหารทะเล', baseQuantity: 250, unit: 'กรัม', unitCostTHB: 65 },
      { id: 'ing-straw-mushrooms', name: 'เห็ดฟางสดผ่าครึ่ง', category: 'ผักสด & สมุนไพร', baseQuantity: 150, unit: 'กรัม', unitCostTHB: 20 },
      { id: 'ing-tomyum-herbs', name: 'ชุดสมุนไพรต้มยำ (ข่า ตะไคร้ ใบมะกรูด ผักชีฝรั่ง)', category: 'ผักสด & สมุนไพร', baseQuantity: 1, unit: 'ชุด', unitCostTHB: 15 },
      { id: 'ing-chili-paste', name: 'น้ำพริกเผาไทย', category: 'เครื่องปรุง & ซอส', baseQuantity: 2, unit: 'ช้อนโต๊ะ', unitCostTHB: 8 },
      { id: 'ing-evap-milk', name: 'นมข้นจืด', category: 'ของแห้ง & อาหารกระป๋อง', baseQuantity: 50, unit: 'มล.', unitCostTHB: 6 },
      { id: 'ing-lime', name: 'มะนาวสด', category: 'ผักสด & สมุนไพร', baseQuantity: 2, unit: 'ลูก', unitCostTHB: 8 }
    ],
    instructions: [
      'ตั้งหม้อต้มน้ำสต็อก ใส่ข่า ตะไคร้ทุบ หอมแดง และใบมะกรูดฉีก ต้มจนเดือดหอม',
      'ใส่น้ำพริกเผาและเห็ดฟาง ต้ม 2 นาทีจนเห็ดสุก',
      'ใส่กุ้งขาวสด ต้มประมาณ 1.5 - 2 นาทีจนกุ้งสุกตัวเปลี่ยนเป็นสีส้มพอดี',
      'เติมนมข้นจืด ปิดไฟ บีบมะนาวสด น้ำปลาแท้ และพริกขี้หนูบุบ โรยผักชีฝรั่ง'
    ]
  },
  {
    id: 'dn-tomjued-tofu-kaijeow',
    name: 'ต้มจืดเต้าหู้หมูสับสาหร่าย & ไข่เจียวฟู',
    subtitle: 'เซ็ตอาหารประจำบ้าน อร่อยคล่องคอ เด็กทานได้ผู้ใหญ่ทานดี',
    description: 'แกงจืดเต้าหู้ไข่หมูสับสาหร่ายวากาเมะ ซดร้อนๆ สบายท้อง ทานคู่ไข่เจียวหมูสับทอดกรอบฟูนุ่ม',
    imageEmoji: '🥣',
    imageColor: 'from-amber-400 to-emerald-500',
    suitableMeals: ['dinner'],
    moods: ['อร่อยง่ายสบายท้อง', 'เด็กทานง่าย', 'ประหยัดงบสุดคุ้ม'],
    requiredAppliances: ['หม้อหุงข้าว / หม้อต้ม', 'เตาแก๊ส / กระทะ'],
    primaryAppliance: 'หม้อหุงข้าว / หม้อต้ม',
    prepTimeMinutes: 10,
    cookTimeMinutes: 12,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 420,
    proteinGrams: 28,
    carbsGrams: 22,
    fatGrams: 24,
    ingredients: [
      { id: 'ing-egg-tofu', name: 'เต้าหู้ไข่ไก่', category: 'ของสด & เต้าหู้', baseQuantity: 2, unit: 'หลอด', unitCostTHB: 20 },
      { id: 'ing-minced-pork', name: 'หมูบดอนามัย', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 200, unit: 'กรัม', unitCostTHB: 35 },
      { id: 'ing-chinese-cabbage', name: 'ผักกาดขาวหั่นท่อน', category: 'ผักสด & สมุนไพร', baseQuantity: 200, unit: 'กรัม', unitCostTHB: 15 },
      { id: 'ing-seaweed', name: 'สาหร่ายวากาเมะแห้ง', category: 'ของแห้ง & อาหารกระป๋อง', baseQuantity: 10, unit: 'กรัม', unitCostTHB: 10 },
      { id: 'ing-eggs', name: 'ไข่ไก่สด', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 3, unit: 'ฟอง', unitCostTHB: 15 }
    ],
    instructions: [
      'หมักหมูบดด้วยซีอิ๊วขาวและพริกไทย ปั้นเป็นก้อนกลมเล็ก',
      'ตั้งหม้อต้มน้ำสต็อก พอเดือดใส่หมูสับปั้นก้อนลงไปต้มจนลอยขึ้นมา',
      'ใส่ผักกาดขาว เต้าหู้ไข่หั่นแว่น และสาหร่ายวากาเมะ ต้ม 2 นาที โรยต้นหอมขึ้นฉ่าย',
      'ตีไข่ไก่ 3 ฟอง ปรุงน้ำปลา ทอดในน้ำมันร้อนจัดจนฟูกรอบสีทอง ตักเสิร์ฟคู่กัน'
    ]
  },
  {
    id: 'dn-steamed-fish-lime',
    name: 'ปลากะพงนึ่งมะนาวพริกกระเทียมสด',
    subtitle: 'เนื้อปลาหวานฉ่ำ ราดน้ำยำมะนาวสดแท้ รสชาติจี๊ดจ๊าด',
    description: 'เนื้อปลากะพงสดนึ่งสมุนไพร ราดน้ำยำกระเทียม พริกขี้หนูสวน และมะนาวแท้',
    imageEmoji: '🐟',
    imageColor: 'from-teal-400 to-cyan-600',
    suitableMeals: ['dinner'],
    moods: ['คลีนเพื่อสุขภาพ', 'โปรตีนสูง/เน้นกล้าม', 'รสแซ่บจัดจ้าน'],
    requiredAppliances: ['หม้อหุงข้าว / หม้อต้ม'],
    primaryAppliance: 'หม้อหุงข้าว / หม้อต้ม',
    prepTimeMinutes: 10,
    cookTimeMinutes: 12,
    difficulty: 'ปานกลาง',
    servingsBaseline: 2,
    caloriesPerServing: 260,
    proteinGrams: 38,
    carbsGrams: 6,
    fatGrams: 5,
    ingredients: [
      { id: 'ing-seabass', name: 'เนื้อปลากะพงสดแล่ชิ้น', category: 'อาหารทะเล', baseQuantity: 300, unit: 'กรัม', unitCostTHB: 85 },
      { id: 'ing-garlic-lime', name: 'กระเทียมไทยสับหยาบ', category: 'ผักสด & สมุนไพร', baseQuantity: 30, unit: 'กรัม', unitCostTHB: 8 },
      { id: 'ing-chili-lime', name: 'พริกขี้หนูสวนซอย', category: 'ผักสด & สมุนไพร', baseQuantity: 20, unit: 'กรัม', unitCostTHB: 8 },
      { id: 'ing-lime-juice', name: 'น้ำมะนาวคั้นสด', category: 'ผักสด & สมุนไพร', baseQuantity: 3, unit: 'ช้อนโต๊ะ', unitCostTHB: 12 }
    ],
    instructions: [
      'วางเนื้อปลากะพงบนจานสำหรับนึ่ง รองด้วยตะไคร้ นำไปนึ่งในน้ำเดือด 8-10 นาที',
      'ผสมน้ำยำ: น้ำมะนาว น้ำปลา น้ำตาลทราย กระเทียมสับ และพริกขี้หนูสวน คนให้ละลาย',
      'ราดน้ำยำลงบนเนื้อปลาที่นึ่งสุก โรยขึ้นฉ่ายและมะนาวฝานแว่น เสิร์ฟร้อนๆ'
    ]
  },
  {
    id: 'dn-airfryer-chicken-garlic',
    name: 'ไก่อบกระเทียมพริกไทยหม้อทอด & ลาบเห็ด',
    subtitle: 'ไก่หนังกรอบเนื้อนุ่มฉ่ำ ทานคู่ลาบเห็ดรวมแคลต่ำรสแซ่บ',
    description: 'สะโพกไก่หมักสามเกลออบใน Air Fryer หนังกรอบสะใจ ทานตัดเลี่ยนด้วยลาบเห็ดรวมรสจัดจ้าน',
    imageEmoji: '🍗',
    imageColor: 'from-amber-600 to-yellow-600',
    suitableMeals: ['dinner'],
    moods: ['โปรตีนสูง/เน้นกล้าม', 'คลีนเพื่อสุขภาพ', 'รสแซ่บจัดจ้าน'],
    requiredAppliances: ['หม้อทอดไร้น้ำมัน (Air Fryer)'],
    primaryAppliance: 'หม้อทอดไร้น้ำมัน (Air Fryer)',
    prepTimeMinutes: 10,
    cookTimeMinutes: 18,
    difficulty: 'ง่ายมาก',
    servingsBaseline: 2,
    caloriesPerServing: 420,
    proteinGrams: 42,
    carbsGrams: 16,
    fatGrams: 18,
    ingredients: [
      { id: 'ing-chicken-thigh', name: 'สะโพกไก่สดเลาะกระดูก', category: 'เนื้อสัตว์ & ไข่ไก่', baseQuantity: 350, unit: 'กรัม', unitCostTHB: 48 },
      { id: 'ing-mixed-mushrooms', name: 'เห็ดนางฟ้า & เห็ดออรินจิ', category: 'ผักสด & สมุนไพร', baseQuantity: 200, unit: 'กรัม', unitCostTHB: 25 },
      { id: 'ing-roasted-rice', name: 'ข้าวคั่วสมุนไพร & พริกป่น', category: 'เครื่องปรุง & ซอส', baseQuantity: 2, unit: 'ช้อนโต๊ะ', unitCostTHB: 6 },
      { id: 'ing-mint-herbs', name: 'ใบสะระแหน่ ผักชีฝรั่ง หอมแดง', category: 'ผักสด & สมุนไพร', baseQuantity: 1, unit: 'ชุด', unitCostTHB: 10 }
    ],
    instructions: [
      'หมักไก่ด้วยสามเกลอ ซีอิ๊วขาว น้ำมันหอย 10 นาที',
      'นำไก่เข้าหม้อทอดไร้น้ำมัน (Air Fryer) ที่ 180°C เป็นเวลา 15 นาที แล้วพลิกด้านต่อที่ 200°C อีก 3 นาที',
      'ลวกเห็ดรวมในน้ำเดือด 1 นาที ตักสะเด็ดน้ำ คลุกเคล้าพริกป่น ข้าวคั่ว น้ำปลา น้ำมะนาว และสะระแหน่'
    ]
  }
];
