'use client';

interface QuantityControlProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
}

/**
 * 수량 조절 컴포넌트
 * - 최소 수량: 1
 */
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
        className="px-3 py-1 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        aria-label="수량 감소"
      >
        −
      </button>
      <span className="px-4 py-1 border-x border-gray-300 min-w-[50px] text-center font-medium">
        {quantity}
      </span>
      <button
        onClick={onIncrease}
        className="px-3 py-1 hover:bg-gray-100 transition-colors"
        aria-label="수량 증가"
      >
        +
      </button>
    </div>
  );
}
