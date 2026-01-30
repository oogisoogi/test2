'use client';

import { CartItem as CartItemType } from '@/app/types/cart';
import QuantityControl from './QuantityControl';

interface CartItemProps {
  item: CartItemType;
  onToggle: () => void;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

/**
 * 개별 상품 카드 컴포넌트
 * - 상품 선택 체크박스
 * - 상품 정보 표시
 * - 수량 조절
 * - 삭제 버튼
 */
export default function CartItem({
  item,
  onToggle,
  onUpdateQuantity,
  onRemove
}: CartItemProps) {
  const totalPrice = item.price * item.quantity;
  
  return (
    <div className="flex gap-4 border-b border-gray-200 py-6 last:border-b-0">
      {/* 선택 체크박스 */}
      <input
        type="checkbox"
        checked={item.isSelected}
        onChange={onToggle}
        className="w-5 h-5 mt-1 accent-blue-600 cursor-pointer flex-shrink-0"
        aria-label={`${item.name} 선택`}
      />
      
      {/* 상품 이미지 */}
      <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
          이미지
        </div>
      </div>
      
      {/* 상품 정보 */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <p className="text-xs sm:text-sm text-gray-500 mb-1">{item.category}</p>
          <h3 className="font-medium text-sm sm:text-base leading-tight line-clamp-2">
            {item.name}
          </h3>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-3">
          <QuantityControl
            quantity={item.quantity}
            onIncrease={() => onUpdateQuantity(item.quantity + 1)}
            onDecrease={() => onUpdateQuantity(item.quantity - 1)}
          />
          
          <div className="text-left sm:text-right">
            <p className="text-lg sm:text-xl font-bold">
              {totalPrice.toLocaleString()}원
            </p>
          </div>
        </div>
      </div>
      
      {/* 삭제 버튼 */}
      <button
        onClick={onRemove}
        className="text-gray-400 hover:text-gray-600 self-start flex-shrink-0 w-6 h-6 flex items-center justify-center transition-colors"
        aria-label={`${item.name} 삭제`}
      >
        ✕
      </button>
    </div>
  );
}
