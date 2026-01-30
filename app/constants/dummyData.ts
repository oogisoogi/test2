import { CartItem } from '@/app/types/cart';

// 신혼 가전 더미 데이터 (쿠팡 추천 가격 기준)
export const DUMMY_CART_ITEMS: CartItem[] = [
  {
    id: 'item-1',
    name: '코웨이 공기청정기 AIRMEGA 200',
    price: 298000,
    quantity: 1,
    isSelected: true,
    imageUrl: '/products/air-purifier.jpg',
    category: '신혼가전'
  },
  {
    id: 'item-2',
    name: '샤오미 로봇청소기 S10',
    price: 399000,
    quantity: 1,
    isSelected: true,
    imageUrl: '/products/robot-vacuum.jpg',
    category: '신혼가전'
  },
  {
    id: 'item-3',
    name: 'LG 전자레인지 23L',
    price: 89000,
    quantity: 1,
    isSelected: true,
    imageUrl: '/products/microwave.jpg',
    category: '신혼가전'
  },
  {
    id: 'item-4',
    name: '위닉스 제습기 16L',
    price: 178000,
    quantity: 1,
    isSelected: true,
    imageUrl: '/products/dehumidifier.jpg',
    category: '신혼가전'
  },
  {
    id: 'item-5',
    name: '필립스 LED 스탠드 DL-500',
    price: 45000,
    quantity: 1,
    isSelected: true,
    imageUrl: '/products/led-stand.jpg',
    category: '신혼가전'
  }
];

// Local Storage 키
export const STORAGE_KEY = 'shopping_cart';

// 배송비 관련 상수
export const FREE_SHIPPING_THRESHOLD = 50000; // 무료배송 기준 금액
export const SHIPPING_FEE = 3000;              // 배송비
