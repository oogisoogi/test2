'use client';

import { useCart } from './hooks/useCart';
import CartHeader from './components/cart/CartHeader';
import CartItem from './components/cart/CartItem';
import CartSummary from './components/cart/CartSummary';

/**
 * 장바구니 메인 페이지
 * - 쿠팡 스타일 장바구니
 * - 반응형 디자인 (데스크톱: 2단, 모바일: 1단 + 하단 고정)
 * - Local Storage 기반 데이터 관리
 */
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
    <div className="min-h-screen bg-white pb-32 lg:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* 페이지 타이틀 */}
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">장바구니</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* 좌측: 상품 목록 */}
          <div className="lg:col-span-2">
            {items.length > 0 ? (
              <>
                {/* 전체 선택 헤더 */}
                <CartHeader
                  allSelected={allSelected}
                  selectedCount={priceInfo.selectedCount}
                  totalCount={items.length}
                  onToggleAll={toggleAllSelection}
                />
                
                {/* 상품 리스트 */}
                <div>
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
              </>
            ) : (
              /* 빈 장바구니 */
              <div className="text-center py-16 sm:py-24 text-gray-500">
                <p className="text-lg mb-2">장바구니가 비어있습니다</p>
                <p className="text-sm text-gray-400">상품을 담아보세요</p>
              </div>
            )}
          </div>
          
          {/* 우측: 결제 요약 (데스크톱만 표시) */}
          <div className="hidden lg:block">
            <CartSummary priceInfo={priceInfo} />
          </div>
        </div>
      </div>
      
      {/* 하단 고정 결제 요약 (모바일만 표시) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.1)] z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-xs text-gray-600 block">총 결제 금액</span>
              <span className="text-2xl font-bold text-blue-600">
                {priceInfo.finalTotal.toLocaleString()}원
              </span>
            </div>
            <button
              disabled={priceInfo.selectedCount === 0}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {priceInfo.selectedCount > 0 
                ? `구매하기 (${priceInfo.selectedCount})` 
                : '상품 선택'}
            </button>
          </div>
          
          {/* 배송비 정보 (간략) */}
          {priceInfo.shippingFee > 0 && (
            <p className="text-xs text-gray-500 text-center">
              배송비 {priceInfo.shippingFee.toLocaleString()}원 포함
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
