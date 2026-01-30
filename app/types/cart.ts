// 상품 인터페이스
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  isSelected: boolean;
  imageUrl: string;
  category: string;
}

// 장바구니 상태 인터페이스
export interface Cart {
  items: CartItem[];
  lastUpdated: string;
}

// 가격 정보 인터페이스
export interface PriceInfo {
  productTotal: number;    // 선택된 상품 금액 합계
  shippingFee: number;      // 배송비
  finalTotal: number;       // 최종 결제 금액
  selectedCount: number;    // 선택된 상품 수
}
