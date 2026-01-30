import { CartItem, PriceInfo } from '@/app/types/cart';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/app/constants/dummyData';

/**
 * 장바구니 가격 계산
 * - 선택된 상품 금액 합계
 * - 배송비 (5만원 미만 시 3,000원)
 * - 최종 결제 금액
 * - 선택된 상품 수
 */
export const calculatePrice = (items: CartItem[]): PriceInfo => {
  // 선택된 상품만 필터링
  const selectedItems = items.filter(item => item.isSelected);
  
  // 상품 금액 합계 계산
  const productTotal = selectedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  
  // 배송비 계산 (5만원 미만 시 3,000원)
  const shippingFee = productTotal > 0 && productTotal < FREE_SHIPPING_THRESHOLD 
    ? SHIPPING_FEE 
    : 0;
  
  // 최종 결제 금액
  const finalTotal = productTotal + shippingFee;
  
  // 선택된 상품 수
  const selectedCount = selectedItems.length;
  
  return {
    productTotal,
    shippingFee,
    finalTotal,
    selectedCount
  };
};
