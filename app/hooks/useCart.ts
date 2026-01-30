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
  
  // 가격 계산 (items 변경 시)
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
  
  /**
   * 개별 상품 선택/해제
   */
  const toggleItemSelection = useCallback((id: string) => {
    setItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, isSelected: !item.isSelected } : item
      )
    );
  }, []);
  
  /**
   * 전체 선택/해제
   */
  const toggleAllSelection = useCallback(() => {
    const allSelected = items.every(item => item.isSelected);
    setItems(prev => 
      prev.map(item => ({ ...item, isSelected: !allSelected }))
    );
  }, [items]);
  
  /**
   * 상품 수량 변경
   */
  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, quantity } : item
      )
    );
  }, []);
  
  /**
   * 상품 삭제
   */
  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);
  
  // 전체 선택 여부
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
