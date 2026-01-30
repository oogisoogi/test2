# 장바구니 페이지 구현 설계

## 1. 요구사항 분석

### User Flow
1. **초기 진입**
   - 사용자가 루트 페이지(/)에 접속
   - Local Storage에서 장바구니 데이터 확인
   - 데이터가 없으면 신혼 가전 5개의 더미 데이터 생성
   - 데이터가 있으면 기존 데이터 로드

2. **상품 선택/해제**
   - 개별 상품의 체크박스 클릭 → 해당 상품 선택/해제
   - 전체 선택 체크박스 클릭 → 모든 상품 선택/해제
   - 선택된 상품 수량 실시간 표시

3. **수량 조절**
   - 상품별 +/- 버튼으로 수량 조절
   - 최소 수량: 1
   - 수량 변경 시 금액 자동 재계산

4. **금액 확인**
   - 선택된 상품 금액 합계 표시
   - 배송비 계산 (5만원 미만 시 3천원)
   - 최종 결제 금액 표시

5. **반응형 대응**
   - 데스크톱: 2단 레이아웃 (상품 목록 + 결제 요약)
   - 모바일: 1단 레이아웃 (상품 목록, 하단 고정 결제 요약)

### Data Flow

```
[Initial Load]
Browser → Local Storage → useCart Hook → CartPage Component
                ↓ (if undefined)
         Dummy Data Insertion → Local Storage

[User Interaction]
User Action → Event Handler → useCart Hook → State Update → Local Storage
                                                    ↓
                                            Price Calculator
                                                    ↓
                                            UI Re-render

[Price Calculation]
Selected Items → cartCalculator.ts
   ↓
   - 상품 금액 합계
   - 배송비 (5만원 미만: 3,000원, 이상: 0원)
   - 총 결제 금액
   ↓
CartSummary Component
```

## 2. 코드베이스 컨벤션

### 기술 스택
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Runtime**: React 19

### 컨벤션
- Path alias: `@/*` → 프로젝트 루트
- 함수형 컴포넌트 사용
- TypeScript strict mode
- Server Component 기본, Client Component는 'use client' 명시
- Tailwind CSS utility-first 방식

## 3. 모듈 설계

### 개요

| 모듈 분류 | 모듈 이름 | 위치 | 설명 |
|----------|----------|------|------|
| **Presentation** | CartPage | `app/page.tsx` | 장바구니 메인 페이지 (루트 페이지) |
| | CartHeader | `app/components/cart/CartHeader.tsx` | 전체 선택 체크박스 및 선택 수량 표시 |
| | CartItem | `app/components/cart/CartItem.tsx` | 개별 상품 카드 컴포넌트 |
| | CartSummary | `app/components/cart/CartSummary.tsx` | 결제 금액 요약 (데스크톱: 사이드바, 모바일: 하단 고정) |
| | QuantityControl | `app/components/cart/QuantityControl.tsx` | 수량 증감 버튼 |
| **Business Logic** | useCart | `app/hooks/useCart.ts` | 장바구니 상태 관리 및 비즈니스 로직 |
| | cartCalculator | `app/lib/cart/cartCalculator.ts` | 가격 계산 로직 (상품 합계, 배송비, 총액) |
| | localStorage | `app/lib/cart/localStorage.ts` | Local Storage CRUD 유틸리티 |
| **Types** | cart | `app/types/cart.ts` | 장바구니 관련 타입 정의 |
| **Constants** | dummyData | `app/constants/dummyData.ts` | 초기 더미 데이터 (신혼 가전 5개) |

## 4. Diagram

```mermaid
graph TB
    subgraph "Presentation Layer"
        A[CartPage<br/>app/page.tsx]
        B[CartHeader<br/>전체 선택/수량 표시]
        C[CartItem<br/>개별 상품 카드]
        D[CartSummary<br/>결제 요약]
        E[QuantityControl<br/>수량 조절]
    end
    
    subgraph "Business Logic Layer"
        F[useCart Hook<br/>상태 관리]
        G[cartCalculator<br/>가격 계산]
        H[localStorage<br/>데이터 저장]
    end
    
    subgraph "Data Layer"
        I[Types<br/>cart.ts]
        J[Constants<br/>dummyData.ts]
        K[(Local Storage)]
    end
    
    A --> B
    A --> C
    A --> D
    C --> E
    
    A --> F
    F --> G
    F --> H
    H --> K
    
    F -.사용.-> I
    F -.초기화.-> J
    G -.사용.-> I
    
    style A fill:#e1f5ff
    style B fill:#e1f5ff
    style C fill:#e1f5ff
    style D fill:#e1f5ff
    style E fill:#e1f5ff
    style F fill:#fff4e1
    style G fill:#fff4e1
    style H fill:#fff4e1
    style I fill:#f0f0f0
    style J fill:#f0f0f0
    style K fill:#d4edda
```

## 5. Implementation Plan

### 5.1 Types Definition (`app/types/cart.ts`)

#### 구현 내용
```typescript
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
```

#### Unit Tests
```typescript
describe('Cart Types', () => {
  test('CartItem 타입이 올바르게 정의되어야 함', () => {
    const item: CartItem = {
      id: '1',
      name: '테스트 상품',
      price: 10000,
      quantity: 1,
      isSelected: true,
      imageUrl: '/test.jpg',
      category: '가전'
    };
    expect(item).toBeDefined();
  });
  
  test('PriceInfo 타입이 올바르게 정의되어야 함', () => {
    const priceInfo: PriceInfo = {
      productTotal: 50000,
      shippingFee: 0,
      finalTotal: 50000,
      selectedCount: 2
    };
    expect(priceInfo).toBeDefined();
  });
});
```

---

### 5.2 Constants (`app/constants/dummyData.ts`)

#### 구현 내용
- 신혼 가전 콘셉트 5개 상품
- 쿠팡 추천 가격 참고
- 상품 예시: 공기청정기, 로봇청소기, 전자레인지, 제습기, 스탠드

```typescript
import { CartItem } from '@/app/types/cart';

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

export const STORAGE_KEY = 'shopping_cart';
export const FREE_SHIPPING_THRESHOLD = 50000;
export const SHIPPING_FEE = 3000;
```

#### Unit Tests
```typescript
describe('Dummy Data', () => {
  test('더미 데이터가 5개여야 함', () => {
    expect(DUMMY_CART_ITEMS).toHaveLength(5);
  });
  
  test('모든 상품이 필수 필드를 가져야 함', () => {
    DUMMY_CART_ITEMS.forEach(item => {
      expect(item.id).toBeTruthy();
      expect(item.name).toBeTruthy();
      expect(item.price).toBeGreaterThan(0);
      expect(item.category).toBe('신혼가전');
    });
  });
  
  test('배송비 임계값이 50000원이어야 함', () => {
    expect(FREE_SHIPPING_THRESHOLD).toBe(50000);
  });
  
  test('배송비가 3000원이어야 함', () => {
    expect(SHIPPING_FEE).toBe(3000);
  });
});
```

---

### 5.3 Local Storage Utility (`app/lib/cart/localStorage.ts`)

#### 구현 내용
```typescript
import { Cart, CartItem } from '@/app/types/cart';
import { STORAGE_KEY, DUMMY_CART_ITEMS } from '@/app/constants/dummyData';

export const loadCart = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    // 초기 더미 데이터 삽입
    saveCart(DUMMY_CART_ITEMS);
    return DUMMY_CART_ITEMS;
  }
  
  const cart: Cart = JSON.parse(stored);
  return cart.items;
};

export const saveCart = (items: CartItem[]): void => {
  if (typeof window === 'undefined') return;
  
  const cart: Cart = {
    items,
    lastUpdated: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
};

export const clearCart = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
};
```

#### Unit Tests
```typescript
describe('localStorage Utility', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  
  test('loadCart는 데이터가 없으면 더미 데이터를 반환해야 함', () => {
    const items = loadCart();
    expect(items).toHaveLength(5);
    expect(items).toEqual(DUMMY_CART_ITEMS);
  });
  
  test('saveCart는 데이터를 localStorage에 저장해야 함', () => {
    const testItems = [DUMMY_CART_ITEMS[0]];
    saveCart(testItems);
    const stored = localStorage.getItem(STORAGE_KEY);
    expect(stored).toBeTruthy();
    const parsed = JSON.parse(stored!);
    expect(parsed.items).toEqual(testItems);
  });
  
  test('clearCart는 localStorage 데이터를 삭제해야 함', () => {
    saveCart(DUMMY_CART_ITEMS);
    clearCart();
    const stored = localStorage.getItem(STORAGE_KEY);
    expect(stored).toBeNull();
  });
});
```

---

### 5.4 Cart Calculator (`app/lib/cart/cartCalculator.ts`)

#### 구현 내용
```typescript
import { CartItem, PriceInfo } from '@/app/types/cart';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/app/constants/dummyData';

export const calculatePrice = (items: CartItem[]): PriceInfo => {
  const selectedItems = items.filter(item => item.isSelected);
  
  const productTotal = selectedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  
  const shippingFee = productTotal > 0 && productTotal < FREE_SHIPPING_THRESHOLD 
    ? SHIPPING_FEE 
    : 0;
  
  const finalTotal = productTotal + shippingFee;
  const selectedCount = selectedItems.length;
  
  return {
    productTotal,
    shippingFee,
    finalTotal,
    selectedCount
  };
};
```

#### Unit Tests
```typescript
describe('cartCalculator', () => {
  const mockItems: CartItem[] = [
    {
      id: '1',
      name: '상품1',
      price: 30000,
      quantity: 1,
      isSelected: true,
      imageUrl: '',
      category: ''
    },
    {
      id: '2',
      name: '상품2',
      price: 25000,
      quantity: 2,
      isSelected: true,
      imageUrl: '',
      category: ''
    },
    {
      id: '3',
      name: '상품3',
      price: 10000,
      quantity: 1,
      isSelected: false,
      imageUrl: '',
      category: ''
    }
  ];
  
  test('선택된 상품 금액 합계를 정확히 계산해야 함', () => {
    const result = calculatePrice(mockItems);
    expect(result.productTotal).toBe(80000); // 30000 + 25000*2
  });
  
  test('5만원 미만일 때 배송비 3000원 부과', () => {
    const items = [{ ...mockItems[0], price: 40000 }];
    const result = calculatePrice(items);
    expect(result.shippingFee).toBe(3000);
    expect(result.finalTotal).toBe(43000);
  });
  
  test('5만원 이상일 때 배송비 0원', () => {
    const result = calculatePrice(mockItems);
    expect(result.shippingFee).toBe(0);
    expect(result.finalTotal).toBe(80000);
  });
  
  test('선택된 상품 수를 정확히 계산해야 함', () => {
    const result = calculatePrice(mockItems);
    expect(result.selectedCount).toBe(2);
  });
  
  test('선택된 상품이 없으면 모두 0', () => {
    const items = mockItems.map(item => ({ ...item, isSelected: false }));
    const result = calculatePrice(items);
    expect(result.productTotal).toBe(0);
    expect(result.shippingFee).toBe(0);
    expect(result.finalTotal).toBe(0);
    expect(result.selectedCount).toBe(0);
  });
});
```

---

### 5.5 useCart Hook (`app/hooks/useCart.ts`)

#### 구현 내용
```typescript
'use client';

import { useState, useEffect, useCallback } from 'react';
import { CartItem, PriceInfo } from '@/app/types/cart';
import { loadCart, saveCart } from '@/app/lib/cart/localStorage';
import { calculatePrice } from '@/app/lib/cart/cartCalculator';

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [priceInfo, setPriceInfo] = useState<PriceInfo>({
    productTotal: 0,
    shippingFee: 0,
    finalTotal: 0,
    selectedCount: 0
  });
  
  // 초기 로드
  useEffect(() => {
    const loadedItems = loadCart();
    setItems(loadedItems);
  }, []);
  
  // 가격 계산
  useEffect(() => {
    const newPriceInfo = calculatePrice(items);
    setPriceInfo(newPriceInfo);
  }, [items]);
  
  // 상태 변경 시 저장
  useEffect(() => {
    if (items.length > 0) {
      saveCart(items);
    }
  }, [items]);
  
  // 개별 선택/해제
  const toggleItemSelection = useCallback((id: string) => {
    setItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, isSelected: !item.isSelected } : item
      )
    );
  }, []);
  
  // 전체 선택/해제
  const toggleAllSelection = useCallback(() => {
    const allSelected = items.every(item => item.isSelected);
    setItems(prev => 
      prev.map(item => ({ ...item, isSelected: !allSelected }))
    );
  }, [items]);
  
  // 수량 변경
  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, quantity } : item
      )
    );
  }, []);
  
  // 상품 삭제
  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);
  
  const allSelected = items.length > 0 && items.every(item => item.isSelected);
  
  return {
    items,
    priceInfo,
    allSelected,
    toggleItemSelection,
    toggleAllSelection,
    updateQuantity,
    removeItem
  };
};
```

#### Unit Tests
```typescript
describe('useCart Hook', () => {
  test('초기 로드 시 더미 데이터를 불러와야 함', () => {
    const { result } = renderHook(() => useCart());
    
    waitFor(() => {
      expect(result.current.items).toHaveLength(5);
    });
  });
  
  test('toggleItemSelection은 개별 상품 선택을 토글해야 함', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.toggleItemSelection('item-1');
    });
    
    const item = result.current.items.find(i => i.id === 'item-1');
    expect(item?.isSelected).toBe(false);
  });
  
  test('toggleAllSelection은 전체 선택을 토글해야 함', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.toggleAllSelection();
    });
    
    expect(result.current.items.every(item => !item.isSelected)).toBe(true);
  });
  
  test('updateQuantity는 수량을 업데이트해야 함', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.updateQuantity('item-1', 3);
    });
    
    const item = result.current.items.find(i => i.id === 'item-1');
    expect(item?.quantity).toBe(3);
  });
  
  test('updateQuantity는 1 미만의 수량을 허용하지 않아야 함', () => {
    const { result } = renderHook(() => useCart());
    const initialQuantity = result.current.items[0].quantity;
    
    act(() => {
      result.current.updateQuantity('item-1', 0);
    });
    
    expect(result.current.items[0].quantity).toBe(initialQuantity);
  });
  
  test('removeItem은 상품을 삭제해야 함', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.removeItem('item-1');
    });
    
    expect(result.current.items.find(i => i.id === 'item-1')).toBeUndefined();
  });
});
```

---

### 5.6 CartHeader Component (`app/components/cart/CartHeader.tsx`)

#### 구현 내용
- 전체 선택 체크박스
- 선택된 상품 수 표시
- 쿠팡 스타일 헤더

```typescript
'use client';

interface CartHeaderProps {
  allSelected: boolean;
  selectedCount: number;
  totalCount: number;
  onToggleAll: () => void;
}

export default function CartHeader({
  allSelected,
  selectedCount,
  totalCount,
  onToggleAll
}: CartHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-gray-300 pb-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={allSelected}
          onChange={onToggleAll}
          className="w-5 h-5 accent-blue-600 cursor-pointer"
        />
        <span className="font-semibold text-lg">전체선택</span>
        <span className="text-gray-600">
          ({selectedCount}/{totalCount})
        </span>
      </div>
    </div>
  );
}
```

#### QA Sheet
| 항목 | 테스트 케이스 | 예상 결과 |
|-----|------------|----------|
| 체크박스 표시 | 페이지 로드 시 | 모든 상품 선택 시 체크됨 |
| 전체 선택 | 체크박스 클릭 | 모든 상품 선택 상태 변경 |
| 선택 카운트 | 개별 상품 선택 변경 | 카운트 실시간 업데이트 |
| 반응형 | 모바일 뷰 | 레이아웃 유지, 가독성 확보 |

---

### 5.7 QuantityControl Component (`app/components/cart/QuantityControl.tsx`)

#### 구현 내용
```typescript
'use client';

interface QuantityControlProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
}

export default function QuantityControl({
  quantity,
  onIncrease,
  onDecrease
}: QuantityControlProps) {
  return (
    <div className="flex items-center border border-gray-300 rounded">
      <button
        onClick={onDecrease}
        disabled={quantity <= 1}
        className="px-3 py-1 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        -
      </button>
      <span className="px-4 py-1 border-x border-gray-300 min-w-[50px] text-center">
        {quantity}
      </span>
      <button
        onClick={onIncrease}
        className="px-3 py-1 hover:bg-gray-100"
      >
        +
      </button>
    </div>
  );
}
```

#### QA Sheet
| 항목 | 테스트 케이스 | 예상 결과 |
|-----|------------|----------|
| 증가 버튼 | + 버튼 클릭 | 수량 1 증가, 금액 재계산 |
| 감소 버튼 | - 버튼 클릭 | 수량 1 감소, 금액 재계산 |
| 최소값 제한 | 수량 1일 때 - 클릭 | 버튼 비활성화, 수량 유지 |
| 접근성 | 키보드 포커스 | 버튼 포커스 표시 명확 |

---

### 5.8 CartItem Component (`app/components/cart/CartItem.tsx`)

#### 구현 내용
- 상품 이미지, 이름, 가격 표시
- 체크박스, 수량 조절, 삭제 버튼
- 쿠팡 스타일 카드 디자인

```typescript
'use client';

import { CartItem as CartItemType } from '@/app/types/cart';
import QuantityControl from './QuantityControl';

interface CartItemProps {
  item: CartItemType;
  onToggle: () => void;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export default function CartItem({
  item,
  onToggle,
  onUpdateQuantity,
  onRemove
}: CartItemProps) {
  const totalPrice = item.price * item.quantity;
  
  return (
    <div className="flex gap-4 border-b border-gray-200 py-6">
      <input
        type="checkbox"
        checked={item.isSelected}
        onChange={onToggle}
        className="w-5 h-5 mt-1 accent-blue-600 cursor-pointer flex-shrink-0"
      />
      
      <div className="w-28 h-28 bg-gray-100 rounded flex-shrink-0">
        {/* 이미지 플레이스홀더 */}
        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
          상품 이미지
        </div>
      </div>
      
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <p className="text-sm text-gray-500">{item.category}</p>
          <h3 className="font-medium text-base mt-1">{item.name}</h3>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <QuantityControl
            quantity={item.quantity}
            onIncrease={() => onUpdateQuantity(item.quantity + 1)}
            onDecrease={() => onUpdateQuantity(item.quantity - 1)}
          />
          
          <div className="text-right">
            <p className="text-xl font-bold">
              {totalPrice.toLocaleString()}원
            </p>
          </div>
        </div>
      </div>
      
      <button
        onClick={onRemove}
        className="text-gray-400 hover:text-gray-600 self-start"
      >
        ✕
      </button>
    </div>
  );
}
```

#### QA Sheet
| 항목 | 테스트 케이스 | 예상 결과 |
|-----|------------|----------|
| 체크박스 | 클릭 시 | 선택 상태 토글, 금액 재계산 |
| 수량 조절 | +/- 버튼 | 수량 및 총액 변경 |
| 삭제 버튼 | ✕ 버튼 클릭 | 상품 목록에서 제거, 금액 재계산 |
| 가격 표시 | 수량 변경 시 | 개별 상품 총액 = 단가 × 수량 |
| 반응형 | 모바일 뷰 | 이미지 크기 조절, 레이아웃 유지 |
| 접근성 | 스크린 리더 | 상품 정보 올바르게 읽음 |

---

### 5.9 CartSummary Component (`app/components/cart/CartSummary.tsx`)

#### 구현 내용
```typescript
'use client';

import { PriceInfo } from '@/app/types/cart';

interface CartSummaryProps {
  priceInfo: PriceInfo;
}

export default function CartSummary({ priceInfo }: CartSummaryProps) {
  const { productTotal, shippingFee, finalTotal, selectedCount } = priceInfo;
  
  return (
    <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
      <h2 className="text-xl font-bold mb-4">결제 예상 금액</h2>
      
      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-gray-700">
          <span>상품 금액</span>
          <span>{productTotal.toLocaleString()}원</span>
        </div>
        
        <div className="flex justify-between text-gray-700">
          <span>배송비</span>
          <span className={shippingFee === 0 ? 'text-blue-600 font-medium' : ''}>
            {shippingFee === 0 ? '무료' : `${shippingFee.toLocaleString()}원`}
          </span>
        </div>
        
        {productTotal > 0 && productTotal < 50000 && (
          <p className="text-xs text-gray-500">
            {(50000 - productTotal).toLocaleString()}원 더 담으면 무료배송
          </p>
        )}
      </div>
      
      <div className="border-t border-gray-300 pt-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-bold">총 결제 금액</span>
          <span className="text-2xl font-bold text-blue-600">
            {finalTotal.toLocaleString()}원
          </span>
        </div>
        
        <button
          disabled={selectedCount === 0}
          className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {selectedCount}개 상품 구매하기
        </button>
      </div>
    </div>
  );
}
```

#### QA Sheet
| 항목 | 테스트 케이스 | 예상 결과 |
|-----|------------|----------|
| 상품 금액 | 선택 상품 변경 시 | 선택된 상품 금액 합계 표시 |
| 배송비 | 5만원 미만 | 3,000원 표시 |
| 배송비 | 5만원 이상 | "무료" 표시, 파란색 강조 |
| 무료배송 안내 | 5만원 미만 시 | "XX원 더 담으면 무료배송" 표시 |
| 총 결제 금액 | 실시간 | 상품 금액 + 배송비 정확히 표시 |
| 구매 버튼 | 선택 상품 없음 | 버튼 비활성화 |
| 구매 버튼 | 선택 상품 있음 | "N개 상품 구매하기" 활성화 |
| 반응형 - 데스크톱 | 1024px 이상 | 우측 고정 사이드바 |
| 반응형 - 모바일 | 1024px 미만 | 하단 고정 바 |

---

### 5.10 CartPage (`app/page.tsx`)

#### 구현 내용
```typescript
'use client';

import { useCart } from './hooks/useCart';
import CartHeader from './components/cart/CartHeader';
import CartItem from './components/cart/CartItem';
import CartSummary from './components/cart/CartSummary';

export default function CartPage() {
  const {
    items,
    priceInfo,
    allSelected,
    toggleItemSelection,
    toggleAllSelection,
    updateQuantity,
    removeItem
  } = useCart();
  
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">장바구니</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 상품 목록 */}
          <div className="lg:col-span-2">
            <CartHeader
              allSelected={allSelected}
              selectedCount={priceInfo.selectedCount}
              totalCount={items.length}
              onToggleAll={toggleAllSelection}
            />
            
            <div className="mt-4">
              {items.map(item => (
                <CartItem
                  key={item.id}
                  item={item}
                  onToggle={() => toggleItemSelection(item.id)}
                  onUpdateQuantity={(qty) => updateQuantity(item.id, qty)}
                  onRemove={() => removeItem(item.id)}
                />
              ))}
            </div>
            
            {items.length === 0 && (
              <div className="text-center py-16 text-gray-500">
                장바구니가 비어있습니다.
              </div>
            )}
          </div>
          
          {/* 결제 요약 - 데스크톱 */}
          <div className="hidden lg:block">
            <CartSummary priceInfo={priceInfo} />
          </div>
        </div>
      </div>
      
      {/* 결제 요약 - 모바일 하단 고정 */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 p-4 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-600">총 결제 금액</span>
          <span className="text-2xl font-bold text-blue-600">
            {priceInfo.finalTotal.toLocaleString()}원
          </span>
        </div>
        <button
          disabled={priceInfo.selectedCount === 0}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-300"
        >
          {priceInfo.selectedCount}개 상품 구매하기
        </button>
      </div>
    </div>
  );
}
```

#### QA Sheet
| 항목 | 테스트 케이스 | 예상 결과 |
|-----|------------|----------|
| 초기 로드 | 첫 방문 (데이터 없음) | 더미 데이터 5개 표시 |
| 초기 로드 | 재방문 (데이터 있음) | 기존 데이터 표시 |
| 전체 레이아웃 | 데스크톱 (1024px+) | 2단 레이아웃 (상품 + 사이드바) |
| 전체 레이아웃 | 모바일 (~1023px) | 1단 레이아웃 + 하단 고정바 |
| 빈 장바구니 | 모든 상품 삭제 | "장바구니가 비어있습니다" 표시 |
| 상태 동기화 | 상품 변경 후 새로고침 | 변경사항 유지 (localStorage) |
| 쿠팡 스타일 | 디자인 비교 | 색상, 레이아웃 유사성 확인 |
| 접근성 | 키보드 네비게이션 | 모든 요소 접근 가능 |
| 성능 | 상품 선택 변경 | 지연 없이 즉시 반영 |

---

## 6. 추가 고려사항

### 6.1 반응형 브레이크포인트
- 모바일: 0 ~ 1023px
- 데스크톱: 1024px 이상
- Tailwind `lg:` prefix 사용

### 6.2 성능 최적화
- `useCallback` 사용으로 함수 재생성 방지
- 컴포넌트 메모이제이션 고려 (필요시 `React.memo`)
- Local Storage 동기 작업 최소화

### 6.3 에러 처리
- Local Storage 접근 불가 시 fallback
- SSR 환경에서 `window` 체크

### 6.4 확장 가능성
- 서버 API 연동 대비 인터페이스 설계
- 상품 삭제 기능 포함 (요구사항 외)
- 추후 쿠폰, 할인 적용 가능한 구조
