# 공통 컴포넌트 스타일 가이드

`petfolio-fe/src/shared/components/common` 하위 공통 컴포넌트 사용법입니다.

---

## 1. Icon (Assets + ui/icon)

### 개요
SVG 아이콘 시스템. `SvgFrame`(공통 래퍼)이 프로젝트 스타일(size, stroke)을 통일합니다.

### Import
```tsx
// 개별 아이콘 사용
import { Mic, Joystick, PopcornIcon, CheckCircle } from '@/shared/components/ui/icon';

// 새 아이콘 만들 때 SvgFrame 직접 사용
import { SvgFrame, IconProps } from '@/shared/components/common/Assets';
```

### 사용 예시
```tsx
<Mic size="small" />
<Joystick size="large" className="text-blue-500" />
```

### Props (`IconProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | 아이콘 크기 (16/24/32px) |
| `className` | `string` | `''` | 추가 CSS 클래스 |
| `...props` | `React.SVGProps<SVGSVGElement>` | — | 모든 SVG 속성 전달 가능 |

### 새 아이콘 추가 방법
1. `shared/components/ui/icon/` 에 파일 생성
2. `SvgFrame`을 import하여 감싸기
3. `index.ts`에 export 추가

```tsx
// ui/icon/Heart.tsx
import { SvgFrame, IconProps } from '@/shared/components/common/Assets';

export const Heart = (props: IconProps) => (
  <SvgFrame {...props}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
  </SvgFrame>
);
```

---

## 2. Badge

### 개요
짧은 텍스트를 색상/형태별로 표시하는 라벨 컴포넌트.

### Import
```tsx
import { Badge } from '@/shared/components/common/Badge';
```

### 사용 예시
```tsx
<Badge color="blue" variant="fill" size="medium">승인</Badge>
<Badge color="red" variant="outline" size="small">거절</Badge>
<Badge color="green" fullWidth maxLength={10}>긴텍스트도처리가능</Badge>
```

### Props

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `size` | `'xsmall' \| 'small' \| 'medium' \| 'large'` | `'medium'` | 뱃지 크기 |
| `color` | `'blue' \| 'red' \| 'grey' \| 'green'` | `'blue'` | 뱃지 색상 |
| `variant` | `'fill' \| 'outline'` | `'fill'` | 채움 / 외곽선 |
| `fullWidth` | `boolean` | `false` | `true`면 부모 너비 100% 차지 |
| `maxLength` | `number` | `5` | 텍스트 최대 길이. 초과 시 말줄임(`...`) 처리 |
| `className` | `string` | `''` | 추가 CSS 클래스 |
| `children` | `ReactNode` | — | 뱃지 내용 |

---

## 3. Border

### 개요
구분선 컴포넌트. 섹션 간 시각적 분리에 사용합니다.

### Import
```tsx
import { Border } from '@/shared/components/common/Border';
```

### 사용 예시
```tsx
{/* 전체 너비 얇은 선 */}
<Border />

{/* 양쪽 24px 여백이 있는 얇은 선 */}
<Border variant="padding24" />

{/* 구간 나누기용 굵은 여백 (기본 16px 높이) */}
<Border variant="height16" />

{/* 커스텀 높이 */}
<Border variant="height16" height="2em" />
```

### Props

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `variant` | `'full' \| 'padding24' \| 'height16'` | `'full'` | 구분선 형태 |
| `height` | `string` | `'1em'` | `height16` variant일 때 커스텀 높이 |

---

## 4. Button

### 개요
다양한 크기·색상·형태를 지원하는 범용 버튼. `<button>` 또는 `<a>` 태그로 전환 가능.

### Import
```tsx
import { Button } from '@/shared/components/common/Button';
```

### 사용 예시
```tsx
{/* 기본 primary 버튼 */}
<Button onClick={handleClick}>확인</Button>

{/* 작은 danger 버튼 */}
<Button color="danger" size="small" variant="fill">삭제</Button>

{/* 전체 너비 반투명 버튼 */}
<Button color="primary" variant="weak" display="block">더 보기</Button>

{/* 링크 버튼 */}
<Button as="a" href="/home" color="light">홈으로</Button>

{/* 로딩 상태 */}
<Button loading>처리 중...</Button>

{/* 비활성 상태 */}
<Button disabled>사용 불가</Button>
```

### Props (`BaseButtonProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `as` | `'button' \| 'a'` | `'button'` | 렌더링 태그 |
| `color` | `'primary' \| 'danger' \| 'light' \| 'dark'` | `'primary'` | 버튼 색상 테마 |
| `variant` | `'fill' \| 'weak'` | `'fill'` | 채움 / 반투명 |
| `display` | `'inline' \| 'block' \| 'full'` | `'inline'` | 표시 방식 |
| `size` | `'small' \| 'medium' \| 'large' \| 'xlarge'` | `'xlarge'` | 버튼 크기 |
| `loading` | `boolean` | `false` | 로딩 스피너 표시 |
| `disabled` | `boolean` | `false` | 비활성화 |
| `htmlStyle` | `React.CSSProperties` | — | 인라인 스타일 오버라이드 |
| `className` | `string` | — | 추가 CSS 클래스 |

### 색상 조합 참고

| color × variant | fill 배경 | weak 배경 |
|---|---|---|
| `primary` | #3182F6 (파랑) | #E8F3FF (연파랑) |
| `danger` | #F04452 (빨강) | #FCECEE (연빨강) |
| `dark` | #333D4B (어두운 회색) | #F2F4F6 (밝은 회색) |
| `light` | #FFFFFF (흰색) | rgba(255,255,255,0.15) |

---

## 5. ListHeader

### 개요
리스트 섹션 상단에 제목·설명·악세사리를 배치하는 헤더. **Compound Component 패턴**으로 구성.

### Import
```tsx
import { ListHeader } from '@/shared/components/common/ListHeader';
```

### 사용 예시

#### 기본 (텍스트 제목 + 보조설명)
```tsx
<ListHeader
  title={
    <ListHeader.TitleParagraph typography="t5" fontWeight="bold">
      타이틀 내용
    </ListHeader.TitleParagraph>
  }
  description={
    <ListHeader.DescriptionParagraph>
      보조설명 내용
    </ListHeader.DescriptionParagraph>
  }
  right={
    <ListHeader.RightText typography="t7" color="#6B7684">
      악세사리
    </ListHeader.RightText>
  }
  rightAlignment="center"
/>
```

#### 텍스트 버튼 제목 (화살표 variant)
```tsx
<ListHeader
  title={
    <ListHeader.TitleTextButton
      size="large"
      fontWeight="bold"
      variant="arrow"
      onClick={() => navigate('/detail')}
    >
      더 보기
    </ListHeader.TitleTextButton>
  }
/>
```

#### 셀렉터 제목 (드롭다운)
```tsx
<ListHeader
  title={
    <ListHeader.TitleSelector
      typography="t4"
      fontWeight="bold"
      onClick={openDropdown}
    >
      카테고리 선택
    </ListHeader.TitleSelector>
  }
/>
```

#### 우측 화살표
```tsx
<ListHeader
  title={<ListHeader.TitleParagraph>거래 내역</ListHeader.TitleParagraph>}
  right={
    <ListHeader.RightArrow typography="t6" onClick={() => navigate('/history')}>
      전체보기
    </ListHeader.RightArrow>
  }
/>
```

#### 보조설명 위치 변경
```tsx
<ListHeader
  descriptionPosition="bottom"
  title={<ListHeader.TitleParagraph>제목</ListHeader.TitleParagraph>}
  description={<ListHeader.DescriptionParagraph>아래에 표시</ListHeader.DescriptionParagraph>}
/>
```

### 메인 Props (`ListHeaderProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` | `ReactNode` | — | 제목 영역 (필수) |
| `description` | `ReactNode` | — | 보조 설명 |
| `descriptionPosition` | `'top' \| 'bottom'` | `'top'` | 보조 설명 위치 |
| `right` | `ReactNode` | — | 우측 악세사리 영역 |
| `rightAlignment` | `'center' \| 'bottom'` | `'center'` | 우측 수직 정렬 |

### 서브 컴포넌트

| 서브 컴포넌트 | 주요 Props | 용도 |
|---|---|---|
| `TitleParagraph` | `typography`, `fontWeight`, `color` | 텍스트 제목 |
| `TitleTextButton` | `size`, `fontWeight`, `variant`, `color` | 클릭 가능 제목 |
| `TitleSelector` | `typography`, `fontWeight`, `color` | 셀렉터 제목 |
| `DescriptionParagraph` | — | 보조 설명 텍스트 |
| `RightText` | `typography`, `color` | 우측 텍스트 |
| `RightArrow` | `typography`, `color`, `arrowColor`, `onClick` | 우측 화살표+텍스트 |

---

## 6. ListRow

### 개요
리스트 형태 UI에서 하나의 행을 표현. `left` · `contents` · `right` 슬롯 구조. **Compound Component 패턴** (`ListRow.Loader`).

### Import
```tsx
import { ListRow } from '@/shared/components/common/ListRow';
```

### 사용 예시

#### 기본 행
```tsx
<ListRow
  left={<img src={profileImg} alt="프로필" width={40} height={40} />}
  contents={
    <div>
      <p style={{ fontWeight: 600 }}>홍길동</p>
      <p style={{ color: '#8B95A1', fontSize: '0.875em' }}>2024.01.15</p>
    </div>
  }
  right={<span style={{ fontWeight: 600 }}>10,000원</span>}
  withArrow
  onClick={() => navigate('/detail')}
/>
```

#### 화살표 + 터치 효과
```tsx
<ListRow
  contents={<span>설정</span>}
  withArrow
  withTouchEffect
  onClick={handleClick}
/>
```

#### 비활성 상태
```tsx
<ListRow
  contents={<span>비활성 항목</span>}
  disabled
  disabledStyle="type2"
/>
```

#### 스켈레톤 로더
```tsx
{/* 기본 사각형 로더 */}
<ListRow.Loader type="square" />

{/* 원형 프로필 로더 */}
<ListRow.Loader type="circle" />

{/* 텍스트 바 로더 */}
<ListRow.Loader type="bar" />
```

#### 외부에서 애니메이션 제어 (ref)
```tsx
const rowRef = useRef<ListRowRef>(null);

<ListRow ref={rowRef} contents={<span>번쩍!</span>} />
<button onClick={() => rowRef.current?.shine(2)}>Shine 효과</button>
<button onClick={() => rowRef.current?.blink(1.5)}>Blink 효과</button>
```

### 메인 Props (`ListRowProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `border` | `'indented' \| 'none'` | `'indented'` | 상단 구분선 스타일 |
| `disabled` | `boolean` | `false` | 비활성 여부 |
| `disabledStyle` | `'type1' \| 'type2'` | `'type1'` | 비활성 배경 스타일 |
| `verticalPadding` | `'small' \| 'medium' \| 'large' \| 'xlarge'` | `'medium'` | 상하 패딩 |
| `horizontalPadding` | `'small' \| 'medium'` | `'medium'` | 좌우 패딩 |
| `left` | `ReactNode` | — | 좌측 영역 (아이콘, 아바타) |
| `leftAlignment` | `'top' \| 'center'` | `'center'` | 좌측 수직 정렬 |
| `contents` | `ReactNode` | — | 메인 콘텐츠 |
| `right` | `ReactNode` | — | 우측 영역 |
| `rightAlignment` | `'top' \| 'center'` | `'center'` | 우측 수직 정렬 |
| `withArrow` | `boolean` | `false` | 우측 화살표 표시 |
| `withTouchEffect` | `boolean` | `false` | 터치(클릭) 효과 |
| `onClick` | `MouseEventHandler` | — | 클릭 이벤트 |
| `className` | `string` | `''` | 추가 CSS 클래스 |

### Ref 메서드 (`ListRowRef`)

| 메서드 | 시그니처 | 설명 |
|---|---|---|
| `shine` | `(duration?: number) => void` | 반짝임 효과 (기본 2초) |
| `blink` | `(duration?: number) => void` | 깜빡임 효과 (기본 1.5초) |

### Loader Props (`ListRowLoaderProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` | `'square' \| 'circle' \| 'bar'` | `'square'` | 스켈레톤 모양 |
| `verticalPadding` | `'extraSmall' \| 'small' \| 'medium' \| 'large'` | `'medium'` | 상하 패딩 |

---

## 7. NavigationBar

### 개요
페이지 상단 내비게이션 바. 뒤로가기·홈·제목·커스텀 악세사리 버튼을 제공합니다.

### Import
```tsx
import NavigationBar from '@/shared/components/common/NavigationBar';
```

### 사용 예시

#### 기본 (제목 + 뒤로가기)
```tsx
<NavigationBar
  title="결제 내역"
  withBackButton
  onBackClick={() => navigate(-1)}
/>
```

#### 뒤로가기 + 홈
```tsx
<NavigationBar
  title="상세 페이지"
  withBackButton
  withHomeButton
  onBackClick={() => navigate(-1)}
  onHomeClick={() => navigate('/')}
/>
```

#### 우측 악세사리 버튼
```tsx
<NavigationBar
  title="상품 상세"
  withBackButton
  onBackClick={() => navigate(-1)}
  initialAccessoryButton={{
    id: 'share',
    title: '공유하기',
    icon: { name: 'share' },
  }}
  onAccessoryClick={(id) => {
    if (id === 'share') openShareModal();
  }}
/>
```

### Props (`NavigationBarOptions`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `withBackButton` | `boolean` | `false` | 뒤로가기 버튼 표시 |
| `withHomeButton` | `boolean` | `false` | 홈 버튼 표시 |
| `title` | `string` | `''` | 가운데 제목 |
| `onBackClick` | `() => void` | — | 뒤로가기 클릭 핸들러 |
| `onHomeClick` | `() => void` | — | 홈 클릭 핸들러 |
| `initialAccessoryButton` | `InitialAccessoryButton` | — | 우측 커스텀 버튼 |
| `onAccessoryClick` | `(id: string) => void` | — | 커스텀 버튼 클릭 핸들러 |
| `backIcon` | `ReactNode` | `<` | 뒤로가기 아이콘 (커스텀 가능) |
| `homeIcon` | `ReactNode` | `🏠` | 홈 아이콘 (커스텀 가능) |
| `moreIcon` | `ReactNode` | `···` | 더보기 아이콘 (커스텀 가능) |
| `closeIcon` | `ReactNode` | `✕` | 닫기 아이콘 (커스텀 가능) |

### `InitialAccessoryButton` 타입

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | `string` | 버튼 식별자 (예: `'share'`, `'heart'`) |
| `title` | `string?` | 버튼 접근성 이름 |
| `icon.name` | `string` | 아이콘 이름 |

### 아이콘 커스터마이징

기본적으로 placeholder 텍스트(`<`, `🏠`, `···`, `✕`)가 표시됩니다.
`ui/icon/`에 아이콘을 정의한 뒤 prop으로 전달하면 교체됩니다:

```tsx
import { ChevronLeft, Home } from '@/shared/components/ui/icon';

<NavigationBar
  title="결제 내역"
  withBackButton
  withHomeButton
  backIcon={<ChevronLeft size="medium" />}
  homeIcon={<Home size="medium" />}
  onBackClick={() => navigate(-1)}
  onHomeClick={() => navigate('/')}
/>
```

### 이벤트 리스너 연동 가이드

현재 닫기(✕)·더보기(···) 버튼은 onClick이 연결되어 있지 않습니다. 이후 이벤트를 연결하려면:

#### Step 1: 인터페이스에 핸들러 추가
```tsx
// NavigationBarOptions에 추가
onCloseClick?: () => void;
onMoreClick?: () => void;
showDefaultControls?: boolean;  // 닫기/더보기 표시 여부 (기본 true)
```

#### Step 2: 페이지에서 사용
```tsx
<NavigationBar
  title="설정"
  onCloseClick={() => closeWebView()}
  onMoreClick={() => openActionSheet()}
  closeIcon={<CloseIcon size="medium" />}
  moreIcon={<MoreIcon size="medium" />}
/>
```

---

## 8. Paragraph

### 개요
텍스트 블록을 구성하는 컴포넌트. **Compound Component + Context API** 패턴으로, 부모에 설정한 typography/color/fontWeight가 자식에게 자동 상속됩니다.

### Import
```tsx
import { Paragraph } from '@/shared/components/common/Paragraph';
```

### 사용 예시

#### 기본 텍스트
```tsx
<Paragraph typography="t5" fontWeight="medium" color="#191F28">
  <Paragraph.Text>안녕하세요, 반갑습니다.</Paragraph.Text>
</Paragraph>
```

#### 텍스트 + 뱃지 조합
```tsx
<Paragraph typography="t5" fontWeight="bold">
  <Paragraph.Text>계좌 잔액</Paragraph.Text>
  <Paragraph.Badge variant="fill" color="blue">신규</Paragraph.Badge>
</Paragraph>
```

#### 텍스트 + 아이콘
```tsx
<Paragraph typography="t6">
  <Paragraph.Icon name="heart-line" />
  <Paragraph.Text>좋아요</Paragraph.Text>
</Paragraph>
```

#### 링크
```tsx
<Paragraph typography="t7">
  <Paragraph.Text>자세한 내용은 </Paragraph.Text>
  <Paragraph.Link href="/terms" type="underline">이용약관</Paragraph.Link>
  <Paragraph.Text>을 확인하세요.</Paragraph.Text>
</Paragraph>
```

#### 말줄임 (ellipsis)
```tsx
<Paragraph typography="t5" ellipsisAfterLines={2}>
  <Paragraph.Text>아주 긴 텍스트가 여기에 들어가면 2줄까지만 보이고 나머지는 ...으로 처리됩니다.</Paragraph.Text>
</Paragraph>
```

### 메인 Props (`ParagraphProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `typography` | `TypographyType` | — | 텍스트 크기 (필수) |
| `display` | `'block' \| 'inline'` | `'block'` | 표시 방식 |
| `ellipsisAfterLines` | `number` | — | 말줄임 줄 수 |
| `textAlign` | `TextAlignType` | — | 텍스트 정렬 |
| `fontWeight` | `FontWeightType` | `'regular'` | 굵기 |
| `color` | `string` | — | 텍스트 색상 |

### 서브 컴포넌트

| 서브 컴포넌트 | 주요 Props | 용도 |
|---|---|---|
| `Paragraph.Text` | `typography`, `fontWeight`, `color` | 텍스트 렌더링 |
| `Paragraph.Icon` | `name`, `typography` | 인라인 아이콘 |
| `Paragraph.Badge` | `variant`, `color`, `typography` | 인라인 뱃지 |
| `Paragraph.Link` | `as`, `href`, `type`, `fontWeight`, `color` | 하이퍼링크 |

### Paragraph.Badge Props

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `variant` | `'fill' \| 'weak'` | `'fill'` | 채움 / 반투명 |
| `color` | `'blue' \| 'teal' \| 'green' \| 'red' \| 'yellow' \| 'elephant'` | `'blue'` | 뱃지 색상 |

### Paragraph.Link Props

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `as` | `ElementType` | `'a'` | 렌더링 태그 (react-router `Link` 등) |
| `href` | `string` | — | 링크 URL |
| `type` | `'underline' \| 'clear' \| 'none'` | `'clear'` | 링크 스타일 |

---

## 9. Tab

### 개요
탭 UI 컴포넌트. **Compound Component 패턴**으로 `Tab` + `Tab.Item`으로 구성. 접근성(`role="tablist"`, `aria-selected`) 적용.

### Import
```tsx
import Tab from '@/shared/components/common/Tab';
```

### 사용 예시

#### 기본 탭
```tsx
const [selectedTab, setSelectedTab] = useState(0);

<Tab onChange={(index) => setSelectedTab(index)}>
  <Tab.Item selected={selectedTab === 0}>전체</Tab.Item>
  <Tab.Item selected={selectedTab === 1}>입금</Tab.Item>
  <Tab.Item selected={selectedTab === 2}>출금</Tab.Item>
</Tab>
```

#### 작은 사이즈 + 가로 스크롤
```tsx
<Tab onChange={handleChange} size="small" fluid>
  <Tab.Item selected={selectedTab === 0}>카테고리1</Tab.Item>
  <Tab.Item selected={selectedTab === 1}>카테고리2</Tab.Item>
  <Tab.Item selected={selectedTab === 2}>카테고리3</Tab.Item>
  <Tab.Item selected={selectedTab === 3}>카테고리4</Tab.Item>
</Tab>
```

#### 알림 점(redBean)
```tsx
<Tab onChange={handleChange}>
  <Tab.Item selected={selectedTab === 0}>알림</Tab.Item>
  <Tab.Item selected={selectedTab === 1} redBean>메시지</Tab.Item>
</Tab>
```

### Tab Props

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` | — | `Tab.Item` 컴포넌트들 |
| `onChange` | `(index: number, key?: string \| number) => void` | — | 탭 변경 핸들러 (필수) |
| `size` | `'large' \| 'small'` | `'large'` | 탭 크기 |
| `fluid` | `boolean` | `false` | 가로 스크롤 허용 |
| `itemGap` | `number` | — | 탭 간격 (px, 내부에서 em 변환) |
| `ariaLabel` | `string` | — | 접근성 라벨 |

### Tab.Item Props

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` | `ReactNode` | — | 탭 내용 |
| `selected` | `boolean` | — | 선택 상태 (필수) |
| `redBean` | `boolean` | `false` | 알림 점 표시 |
| `onClick` | `() => void` | — | 부모 Tab에서 자동 주입됨 |

---

## 10. Top

### 개요
페이지/섹션 상단의 제목·서브타이틀·우측/하단 액션 영역을 구성하는 컴포넌트. **Compound Component 패턴**으로 12개 서브 컴포넌트 제공. 컬러 토큰(`@/shared/styles/colors`)을 사용합니다.

### Import
```tsx
import { Top } from '@/shared/components/common/Top';
```

### 사용 예시

#### 기본 (제목 + 서브타이틀)
```tsx
<Top
  title={<Top.TitleParagraph>페이지 제목</Top.TitleParagraph>}
  subtitleBottom={<Top.SubtitleParagraph>보조 설명</Top.SubtitleParagraph>}
/>
```

#### 제목 + 우측 버튼
```tsx
<Top
  title={<Top.TitleParagraph size={28} fontWeight="bold">잔액</Top.TitleParagraph>}
  right={<Top.RightButton onClick={handleEdit}>수정</Top.RightButton>}
  rightVerticalAlign="center"
/>
```

#### 셀렉터 제목 + 상단 에셋
```tsx
<Top
  upper={<Top.UpperAssetContent content={<img src={logo} alt="로고" />} />}
  title={
    <Top.TitleSelector typography="t4" fontWeight="bold" onClick={openDropdown}>
      카테고리 선택
    </Top.TitleSelector>
  }
/>
```

#### 하단 2개 버튼
```tsx
<Top
  title={<Top.TitleParagraph>결제 확인</Top.TitleParagraph>}
  lower={
    <Top.LowerCTA
      type="2-button"
      leftButton={<Top.LowerCTAButton onClick={cancel}>취소</Top.LowerCTAButton>}
      rightButton={<Top.LowerCTAButton onClick={confirm}>확인</Top.LowerCTAButton>}
    />
  }
/>
```

### 메인 Props (`TopProps`)

| Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` | `ReactNode` | — | 제목 영역 (필수) |
| `upperGap` | `number` | `24` | 상단 여백 (px → em 변환) |
| `lowerGap` | `number` | `24` | 하단 여백 (px → em 변환) |
| `upper` | `ReactNode` | — | 상단 에셋 영역 |
| `lower` | `ReactNode` | — | 하단 액션 영역 |
| `subtitleTop` | `ReactNode` | — | 제목 위 서브타이틀 |
| `subtitleBottom` | `ReactNode` | — | 제목 아래 서브타이틀 |
| `right` | `ReactNode` | — | 우측 영역 |
| `rightVerticalAlign` | `'center' \| 'end'` | `'center'` | 우측 수직 정렬 |

### 서브 컴포넌트

| 서브 컴포넌트 | 주요 Props | 용도 |
|---|---|---|
| `TitleParagraph` | `size`, `typography`, `fontWeight`, `color` | 텍스트 제목 |
| `TitleSelector` | `typography`, `fontWeight`, `color` | 셀렉터 제목 |
| `TitleTextButton` | `size`, `variant`, `color` | 버튼 제목 |
| `SubtitleParagraph` | `size`, `typography`, `fontWeight`, `color` | 서브타이틀 |
| `SubtitleSelector` | `size`, `typography`, `fontWeight`, `color` | 서브타이틀 셀렉터 |
| `SubtitleTextButton` | `size`, `variant`, `color` | 서브타이틀 버튼 |
| `SubtitleBadges` | `badges[]` | 뱃지 그룹 |
| `UpperAssetContent` | `content` | 상단 에셋 |
| `RightAssetContent` | `content` | 우측 에셋 |
| `RightButton` | `size` | 우측 버튼 |
| `LowerButton` | `size` | 하단 버튼 |
| `LowerCTA` | `type`, `leftButton`, `rightButton` | 하단 2버튼 |
| `LowerCTAButton` | `size` | CTA 개별 버튼 |

### 컬러 토큰 사용

`Top` 서브 컴포넌트의 기본 색상은 `@/shared/styles/colors.ts`의 TDS 토큰을 참조합니다:

```tsx
import { adaptive } from '@/shared/styles/colors';

// 기본값이 자동으로 adaptive.grey800 (#191F28) 등으로 설정됨
<Top.TitleParagraph>제목</Top.TitleParagraph>

// 커스텀 색상 지정도 가능
<Top.TitleParagraph color={adaptive.grey600}>연한 제목</Top.TitleParagraph>
```

---

## 컬러 토큰 시스템

### 개요
모든 공통 컴포넌트는 `shared/styles/colors.ts`에 정의된 컬러 토큰을 사용합니다.
컴포넌트 내부의 기본 색상이 토큰화되어 있어, **colors.ts만 수정하면 전체 컴포넌트에 반영**됩니다.

### Import
```tsx
import { adaptive, ui, colors } from '@/shared/styles/colors';
```

### 토큰 목록

#### adaptive (회색 계열)
| 토큰 | 값 | 사용처 |
|---|---|---|
| `adaptive.grey800` | `#191F28` | ListHeader, Top — 제목 |
| `adaptive.grey700` | `#333D4B` | NavigationBar, Button(dark) |
| `adaptive.grey600` | `#4E5968` | ListHeader, Button(light) |
| `adaptive.grey500` | `#6B7684` | ListHeader — 보조 텍스트 |
| `adaptive.grey400` | `#B0B8C1` | ListHeader — 화살표 |
| `adaptive.grey200` | `#E5E8EB` | Border, NavigationBar, Tab — 구분선 |
| `adaptive.grey100` | `#F2F4F6` | Border, Button(dark-weak) — 배경 |

#### ui (컴포넌트 고유)
| 토큰 | 값 | 사용처 |
|---|---|---|
| `ui.tabText` | `#333` | Tab 선택된 텍스트 |
| `ui.tabInactive` | `#8B95A1` | Tab, NavigationBar 비활성 텍스트 |
| `ui.skeleton` | `#f0f0f0` | ListRow 스켈레톤 로더 |
| `ui.redBean` | `#FF3B30` | Tab 알림 점 |
| `ui.descriptionText` | `#8B95A1` | ListHeader 보조 설명 |

#### colors (브랜드/테마)
| 토큰 | 값 | 사용처 |
|---|---|---|
| `colors.blue500` | `#3182F6` | Button(primary-fill) |
| `colors.blue600` | `#1B64DA` | Button(primary-weak) 텍스트 |
| `colors.blue100` | `#E8F3FF` | Button(primary-weak) 배경 |
| `colors.red500` | `#F04452` | Button(danger-fill) |
| `colors.red600` | `#DE3643` | Button(danger-weak) 텍스트 |
| `colors.red100` | `#FCECEE` | Button(danger-weak) 배경 |
| `colors.white` | `#FFFFFF` | NavigationBar, Button |

---

## 테마 변경 / 다크모드 확장 가이드

현재 구조에서 테마 변경이나 다크모드를 적용하려면 다음 단계로 확장할 수 있습니다.

### Step 1: colors.ts에 테마별 팔레트 추가

```tsx
// shared/styles/colors.ts

const lightTheme = {
  adaptive: {
    grey800: '#191F28',
    grey700: '#333D4B',
    grey200: '#E5E8EB',
    grey100: '#F2F4F6',
    // ...
  },
  ui: {
    tabText: '#333',
    tabInactive: '#8B95A1',
    skeleton: '#f0f0f0',
    // ...
  },
};

const darkTheme = {
  adaptive: {
    grey800: '#E5E8EB',   // 다크모드에서는 밝은 텍스트
    grey700: '#D1D6DB',
    grey200: '#333D4B',   // 다크모드에서는 어두운 구분선
    grey100: '#1E2530',
    // ...
  },
  ui: {
    tabText: '#E5E8EB',
    tabInactive: '#6B7684',
    skeleton: '#2A2F3A',
    // ...
  },
};
```

### Step 2: Context로 현재 테마 주입

```tsx
// shared/styles/ThemeProvider.tsx
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(lightTheme);

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
```

### Step 3: 컴포넌트에서 useTheme 사용

```tsx
// 변경 전 (현재)
import { adaptive } from '@/shared/styles/colors';
color = adaptive.grey800;

// 변경 후 (테마 적용)
const { adaptive } = useTheme();
color = adaptive.grey800;  // 테마에 따라 자동으로 밝거나 어두운 색
```

> **핵심:** 현재 `colors.ts`에서 직접 import하는 구조를 `useTheme()` hook으로 교체하면 됩니다. 컴포넌트 내부의 토큰 사용 코드(`adaptive.grey800` 등)는 **그대로 유지**됩니다.
