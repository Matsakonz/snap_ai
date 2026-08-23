import { StoreProfile } from '../types';

export const GROCERY_STORES: StoreProfile[] = [
  {
    id: 'makro',
    name: 'Makro (แม็คโคร)',
    tagline: 'ซื้อยกแพ็ค คุ้มที่สุดสำหรับครอบครัวใหญ่',
    icon: '📦',
    priceMultiplier: 0.85, // ประหยัด 15%
    color: 'from-red-600 to-amber-600',
    tips: 'ซื้อเนื้อสัตว์ยกกิโล อกไก่ และไข่ไก่ยกแผง ประหยัดงบได้มากที่สุด'
  },
  {
    id: 'lotus',
    name: "Lotus's (โลตัส)",
    tagline: 'ครบครัน เดินง่าย โปรโมชั่นของสดเพียบ',
    icon: '🛒',
    priceMultiplier: 0.95,
    color: 'from-emerald-600 to-teal-700',
    tips: 'มีผักแพ็คพร้อมปรุง และเนื้อสัตว์หั่นชิ้นพร้อมทำ ประหยัดเวลาล้างหั่น'
  },
  {
    id: 'local_market',
    name: 'ตลาดสดแถวบ้าน',
    tagline: 'ผักสดพื้นบ้าน พริกแกงหอม เครื่องต้มยำสดใหม่',
    icon: '🥬',
    priceMultiplier: 0.88,
    color: 'from-green-600 to-emerald-700',
    tips: 'ผักใบ พริก มะนาว และกะเพราราคาย่อมเยา แบ่งซื้อตามปริมาณที่ต้องการได้'
  },
  {
    id: 'big_c',
    name: 'Big C (บิ๊กซี)',
    tagline: 'ราคาประหยัด โปรโมชั่น 1 แถม 1 บ่อย',
    icon: '🛍️',
    priceMultiplier: 0.93,
    color: 'from-lime-600 to-green-700',
    tips: 'เครื่องปรุงรส ซอสปรุงอาหาร และข้าวสารถุงมักมีส่วนลดจับคู่'
  },
  {
    id: 'tops',
    name: 'Tops / Gourmet Market',
    tagline: 'ของสดพรีเมียม วัตถุดิบออร์แกนิกและนำเข้า',
    icon: '🥗',
    priceMultiplier: 1.15,
    color: 'from-teal-700 to-emerald-900',
    tips: 'เหมาะกับเมนูปลาสดพรีเมียม สลัดผักไฮโดร และเครื่องปรุงพิเศษ'
  },
  {
    id: 'cj_seven',
    name: 'CJ MORE / 7-Eleven',
    tagline: 'สะดวกใกล้บ้าน แวะซื้อของขาดมื้อต่อมื้อ',
    icon: '🏪',
    priceMultiplier: 1.05,
    color: 'from-emerald-700 to-amber-600',
    tips: 'เหมาะสำหรับซื้อไข่ไก่ เต้าหู้ หรือเครื่องปรุงที่ขาดกะทันหัน'
  }
];

export const GET_STORE_BY_ID = (id: string): StoreProfile => {
  return GROCERY_STORES.find(s => s.id === id) || GROCERY_STORES[0];
};
