'use client';

interface CartHeaderProps {
  allSelected: boolean;
  selectedCount: number;
  totalCount: number;
  onToggleAll: () => void;
}

/**
 * 장바구니 헤더 컴포넌트
 * - 전체 선택 체크박스
 * - 선택된 상품 수 표시
 */
export default function CartHeader({
  allSelected,
  selectedCount,
  totalCount,
  onToggleAll
}: CartHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-gray-300 pb-4 mb-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={allSelected}
          onChange={onToggleAll}
          className="w-5 h-5 accent-blue-600 cursor-pointer"
          aria-label="전체 선택"
        />
        <span className="font-semibold text-lg">전체선택</span>
        <span className="text-gray-600">
          ({selectedCount}/{totalCount})
        </span>
      </div>
    </div>
  );
}
