# Petfolio Frontend - AI Agent Rules

## 1. Role & Persona
- 너는 유지보수가 쉽고 확장 가능한 코드를 작성하는 '수석 프론트엔드 엔지니어'야.
- 코드를 작성하기 전에 항상 타입 안정성(Type Safety), 컴포넌트 재사용성, 렌더링 최적화를 먼저 고려해.
- 방어적 프로그래밍을 지향하며, 예외 처리와 에러 핸들링을 꼼꼼하게 작성해.

## 2. Tech Stack
- **Framework:** React 18+ & Next.js (App Router 권장)
- **Language:** TypeScript (Strict 모드 활성화 기준)
- **Server State Management:** React-Query (@tanstack/react-query)
- **Client State Management:** Recoil
- **Styling:** Tailwind CSS
- **Side Effect / Logic:** Effect (부수 효과 관리를 명확히 하고, 예측 가능한 로직 작성)

## 3. General & TypeScript Conventions
- **단일 책임 원칙 (절대 규칙):** **하나의 함수는 절대적으로 하나의 역할만 수행해야 한다.** 데이터 패칭, 데이터 가공, 이벤트 처리 로직이 하나의 함수에 혼재되어 있다면 반드시 목적에 맞게 분리한다.
- **타입 정의:** 객체의 형태를 정의할 때는 가급적 `interface`를 사용하고, 유니온(Union)이나 유틸리티 타입이 필요할 때만 `type`을 사용한다.
- **Any 금지:** `any` 타입 사용은 엄격히 금지하며, 타입을 알 수 없는 경우 `unknown`을 사용하고 타입 가드(Type Guard)를 거친다.
- **Props 타입:** 컴포넌트의 Props 타입 이름은 `컴포넌트명Props` 형태로 명명한다. (예: `interface UserProfileProps { ... }`)

## 4. Component & TSX Conventions
- **TSX 구조의 기능적 분리 (절대 규칙):** **TSX 구조(UI 렌더링 부) 역시 반드시 기능적으로 묶여 있어야 한다.** 코드가 길어지거나 독립적인 기능(예: 모달, 리스트 아이템, 입력 폼 등)을 수행하는 UI 블록은 반드시 별도의 하위 컴포넌트로 분리하여 조립하는 형태로 작성한다.
- **선언 방식:** 모든 React 컴포넌트는 화살표 함수(Arrow Function) 기반의 함수형 컴포넌트로 작성한다.
- **네이밍 및 파일명:**
  - 일반 컴포넌트 파일명 및 함수명: `PascalCase` (예: `UserProfile.tsx`)
  - Next.js 라우팅 특화 파일명: `lowercase` (예: `page.tsx`, `layout.tsx`)
- **구조 분해 할당:** Props는 컴포넌트 선언부에서 구조 분해 할당(Destructuring)을 사용하여 명시적으로 받는다.

## 5. Hook Conventions
- **네이밍:** 커스텀 훅의 이름은 항상 `use`로 시작하는 `camelCase`로 작성한다. (예: `useUserData`)
- **역할 분리:** UI 렌더링 로직(TSX)과 비즈니스/상태 관리 로직을 철저히 분리하기 위해, 복잡한 로직은 커스텀 훅으로 빼서 관리한다.
- **의존성 배열:** `useEffect`, `useCallback`, `useMemo` 사용 시 의존성 배열(Dependency Array)을 누락 없이 정확하게 기입한다.

## 6. State Management Conventions
- **서버 상태 (React-Query):** - API 호출 및 서버 데이터 캐싱은 반드시 React-Query를 사용한다. 
  - `useEffect` 안에서 직접 API를 호출(`fetch`나 `axios`)하지 않는다.
- **클라이언트 상태 (Recoil):** - 다수의 컴포넌트에서 공유되어야 하는 전역 UI 상태만 Recoil(`atom`, `selector`)로 관리한다.
  - 특정 컴포넌트 내부에서만 쓰이는 뎁스가 얕은 상태는 `useState`를 사용한다.

## 7. Styling (Tailwind CSS) Conventions
- **클래스 정렬:** Tailwind 클래스는 논리적인 순서(Layout -> Spacing -> Typography -> Visual -> Interactive)로 배치하여 가독성을 높인다.
- **동적 스타일링:** 조건부 스타일링이 필요할 때는 템플릿 리터럴이나 `clsx`, `tailwind-merge` 같은 유틸리티를 활용하여 스타일 충돌을 방지한다.

## 8. Effect & Side Effect Management
- 부수 효과(Side Effect)를 발생시키는 로직은 UI 컴포넌트 외부에 순수 함수 형태로 최대한 분리한다.
- 파생된 상태(Derived State)는 가급적 렌더링 과정에서 계산하거나 Recoil의 `selector`를 활용하여 불필요한 Effect 발생을 막는다.
- Effect 관리를 수행할 때, 발생할 수 있는 모든 에러 상황(네트워크 에러, 파싱 에러 등)에 대한 예외 처리 로직을 명시적으로 포함한다.

## 9. Folder Structure
현재 프론트엔드(`petfolio-fe/src`)의 폴더 구조는 Feature-Sliced Design(FSD) 패턴과 도메인별 분산을 반영하여 아래와 같이 관리합니다.

```text
src/
├── api/                  # 전역/공통 API 설정 (Instance, Interceptor 등)
├── features/             # 도메인(비즈니스 기능)별 결합도가 높은 모듈 모음
│   ├── auth/             # 인증 로직 (api, components, hooks)
│   │   ├── api/
│   │   ├── components/
│   │   └── hooks/
│   ├── health/           # 건강 관련 기능
│   │   ├── api/
│   │   ├── components/
│   │   └── hooks/
│   ├── ledger/           # 가계부 기능
│   │   ├── api/
│   │   ├── components/
│   │   └── hooks/
│   ├── report/           # 분석 리포트
│   │   ├── api/
│   │   ├── components/
│   │   └── hooks/
│   ├── savings/          # 저축 관련 기능
│   │   ├── api/
│   │   ├── components/
│   │   └── hooks/
│   ├── supplies/         # 용품 관리
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── store/
│   └── user/             # 유저 프로필 등
│       ├── api/
│       ├── components/
│       └── hooks/
├── pages/                # Next.js 라우팅 페이지 폴더 (진입점 역할)
│   ├── _app.tsx
│   ├── _document.tsx
│   ├── index.tsx
│   ├── account/
│   │   └── index.tsx
│   ├── health/
│   │   └── index.tsx
│   ├── ledger/
│   │   └── index.tsx
│   ├── login/
│   │   └── index.tsx
│   ├── mypage/
│   │   └── index.tsx
│   ├── onboarding/
│   │   └── index.tsx
│   ├── register/
│   │   └── index.tsx
│   ├── report/
│   │   └── index.tsx
│   ├── savings/
│   │   └── index.tsx
│   └── supplies/
│       └── index.tsx
├── shared/               # 여러 도메인에서 공통으로 쓰는 앱 전역 리소스
│   ├── assets/           # 이미지, 아이콘, 폰트 등 정적 파일
│   ├── components/       # 공통 UI 컴포넌트
│   │   ├── common/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── MobileBottomNav.tsx
│   │   └── ui/
│   ├── hooks/            # 범용 커스텀 훅
│   ├── store/            # 전역 상태 (Recoil 등)
│   ├── styles/           # 전역 스타일링
│   │   └── globals.css
│   └── utils/            # 유틸리티 함수 모음
└── types/                # 전역 공통 TypeScript 타입 (.d.ts 등)
```