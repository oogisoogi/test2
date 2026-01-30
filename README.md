# 장바구니 페이지 (Shopping Cart)

Next.js 16 + React 19 + TypeScript + Tailwind CSS로 구현한 쿠팡 스타일 장바구니 페이지입니다.

## 주요 기능

- ✅ 상품 선택/전체 선택
- ✅ 수량 조절 (최소 1개)
- ✅ 실시간 가격 계산
- ✅ 배송비 자동 계산 (5만원 미만 3,000원)
- ✅ Local Storage 자동 관리
- ✅ 반응형 디자인 (데스크톱/모바일)
- ✅ 신혼 가전 더미 데이터 (5개 상품)

## 기술 스택

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: React Hooks (useCart)
- **Storage**: Local Storage

## 시작하기

### 개발 서버 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 빌드

```bash
npm run build
npm start
```

## 프로젝트 구조

```
app/
├── types/              # TypeScript 타입 정의
├── constants/          # 더미 데이터 & 상수
├── lib/cart/           # Business Logic
│   ├── localStorage.ts
│   └── cartCalculator.ts
├── hooks/              # Custom Hooks
│   └── useCart.ts
├── components/cart/    # Presentation Components
│   ├── CartHeader.tsx
│   ├── CartItem.tsx
│   ├── CartSummary.tsx
│   └── QuantityControl.tsx
└── page.tsx            # 메인 페이지
```

## 설계 문서

자세한 설계 내용은 [`docs/plan.md`](./docs/plan.md)를 참고하세요.

## 더미 데이터

1. 코웨이 공기청정기 AIRMEGA 200 - 298,000원
2. 샤오미 로봇청소기 S10 - 399,000원
3. LG 전자레인지 23L - 89,000원
4. 위닉스 제습기 16L - 178,000원
5. 필립스 LED 스탠드 DL-500 - 45,000원
