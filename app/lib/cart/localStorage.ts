import { Cart, CartItem } from '@/app/types/cart';
import { STORAGE_KEY, DUMMY_CART_ITEMS } from '@/app/constants/dummyData';

/**
 * Local Storage에서 장바구니 데이터 로드
 * 데이터가 없으면 초기 더미 데이터 삽입
 */
export const loadCart = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (!stored) {
      // 초기 더미 데이터 삽입
      saveCart(DUMMY_CART_ITEMS);
      return DUMMY_CART_ITEMS;
    }
    
    const cart: Cart = JSON.parse(stored);
    return cart.items;
  } catch (error) {
    console.error('장바구니 데이터 로드 실패:', error);
    return DUMMY_CART_ITEMS;
  }
};

/**
 * Local Storage에 장바구니 데이터 저장
 */
export const saveCart = (items: CartItem[]): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const cart: Cart = {
      items,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error('장바구니 데이터 저장 실패:', error);
  }
};

/**
 * Local Storage에서 장바구니 데이터 삭제
 */
export const clearCart = (): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('장바구니 데이터 삭제 실패:', error);
  }
};
