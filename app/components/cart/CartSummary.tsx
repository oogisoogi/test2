'use client';

import { PriceInfo } from '@/app/types/cart';
import { FREE_SHIPPING_THRESHOLD } from '@/app/constants/dummyData';

interface CartSummaryProps {
  priceInfo: PriceInfo;
}

/**
 * 결제 금액 요약 컴포넌트
 * - 상품 금액 합계
 * - 배송비 (5만원 미만 시 3,000원)
 * - 총 결제 금액
 * - 구매 버튼
 */
export default function CartSummary({ priceInfo }: CartSummaryProps) {
  const { productTotal, shippingFee, finalTotal, selectedCount } = priceInfo;
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - productTotal;
  
  return (
    <div className="bg-gray-50 rounded-lg p-6 lg:sticky lg:top-4">
      <h2 className="text-xl font-bold mb-6">결제 예상 금액</h2>
      
      <div className="space-y-3 mb-4">
        {/* 상품 금액 */}
        <div className="flex justify-between text-gray-700">
          <span>상품 금액</span>
          <span className="font-medium">{productTotal.toLocaleString()}원</span>
        </div>
        
        {/* 배송비 */}
        <div className="flex justify-between text-gray-700">
          <span>배송비</span>
          <span className={shippingFee === 0 ? 'text-blue-600 font-semibold' : 'font-medium'}>
            {shippingFee === 0 ? '무료' : `${shippingFee.toLocaleString()}원`}
          </span>
        </div>
        
        {/* 무료배송 안내 */}
        {productTotal > 0 && remainingForFreeShipping > 0 && (
          <p className="text-xs text-gray-500 pt-2">
            💡 {remainingForFreeShipping.toLocaleString()}원 더 담으면 무료배송
          </p>
        )}
      </div>
      
      {/* 구분선 */}
      <div className="border-t border-gray-300 pt-4 mt-4">
        {/* 총 결제 금액 */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-bold">총 결제 금액</span>
          <span className="text-2xl font-bold text-blue-600">
            {finalTotal.toLocaleString()}원
          </span>
        </div>
        
        {/* 구매 버튼 */}
        <button
          disabled={selectedCount === 0}
          className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-base sm:text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {selectedCount > 0 
            ? `${selectedCount}개 상품 구매하기` 
            : '상품을 선택해주세요'}
        </button>
      </div>
    </div>
  );
}
