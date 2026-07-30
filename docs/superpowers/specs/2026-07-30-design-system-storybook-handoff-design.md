# 디자인 시스템 → Storybook 핸드오프 (파운데이션)

작성일: 2026-07-30
원본: `untitled.pen` (프로젝트 루트, Pencil)

## 1. 목표

Pencil `.pen` 파일에 정의된 **파운데이션 레이어**를 코드로 이전하고 Storybook에서 문서화한다.
진행 순서: 디자인 토큰 → 컬러 → 타이포그래피 → 아이코노그래피.

성공 기준: 디자이너가 `.pen`에서 쓰는 토큰 이름을 개발자가 코드에서 **같은 이름으로** 찾을 수 있고,
디자인 값이 바뀌면 테스트가 깨져서 알려준다.

### 범위에 포함

- 토큰 126개 (프리미티브 66 · 시맨틱 39 · 타이포 15 · 스페이싱 6)
- `Text` 컴포넌트 (10 variant) — Pencil `Typography/*` reusable 컴포넌트에 1:1 대응
- `Icon` 컴포넌트 (36 이름 × 4 사이즈) — Pencil `Iconography/*` reusable 컴포넌트에 1:1 대응
- Storybook 파운데이션 스토리 4종
- Pretendard Variable 폰트 로딩
- 토큰 드리프트 방지 테스트

### 범위에서 제외

- UI 컴포넌트 (Button, TextField, Checkbox, Select, Modal, Toast, Card 등 Pencil에 있는 나머지 전부).
  사용자가 명시적으로 보류를 요청했다. `Text`/`Icon`은 UI 컴포넌트가 아니라 파운데이션 프리미티브로 분류해 포함한다.
- 다크 테마. Pencil 파일에 라이트 테마 변수만 존재한다.
- `.pen` 원본 파일 수정 (§3의 불일치 포함).
- `src/stories/*` Storybook 보일러플레이트 정리. 파일이 git untracked 상태여서 삭제하면 복구 불가하므로 손대지 않는다.

## 2. 진실 공급원

**`mcp__pencil__get_variables`의 반환값이 유일한 기준이다.** 프레임에 렌더된 텍스트 주석은 기준이 아니다 (§3).

아이콘 이름 매핑은 `mcp__pencil__export_html`이 내보낸 `data-icon-name` 속성으로 확정했다.
Lucide 정식 이름을 추측하지 않고 Pencil이 실제로 해석한 결과를 사용한다.

## 3. 원본 파일의 알려진 불일치

`Design Foundation · Color Palette` 프레임(`fHsip`)의 하드코딩된 텍스트 주석이 실제 변수값과 어긋난다.

| 항목 | 실제 변수값 | 프레임 텍스트 주석 |
|---|---|---|
| `color-brand-50` | `#FFF4EF` (웜 오렌지) | `#F0F2FF` (코발트 블루) |
| `color-brand-600` | `#C83D18` | `#4057C7` |
| 행 이름 | brand = 오렌지 계열 | `Brand / Cobalt` |
| 시맨틱 개수 | 39 | `31 SEMANTICS` |

원인: 브랜드 색을 코발트 블루 → 오렌지로 교체할 때 스와치 `fill`은 `$color-brand-*` 변수를 참조하므로
자동으로 따라갔지만, 옆에 붙은 hex 텍스트와 행 이름은 하드코딩이라 갱신되지 않았다.
프리미티브 개수 `66`은 실제와 일치한다.

**대응**: 스토리의 hex 라벨을 사람이 적지 않고 `tokens.ts` 값에서 계산해 출력한다. 같은 종류의 드리프트가 코드 쪽에서는 구조적으로 발생하지 않는다.
`.pen` 원본의 텍스트 라벨 수정은 후속 작업으로 남긴다 (§9).

## 4. 아키텍처

```
src/design-system/
├─ tokens/
│  ├─ tokens.css          @theme + @font-face — 진실 공급원
│  ├─ tokens.ts           이름→값 미러. 문서 표 렌더링에만 사용
│  └─ tokens.test.ts      드리프트 가드
├─ typography/
│  └─ Text.tsx
├─ icons/
│  ├─ icon-map.ts         디자인 이름 36개 → lucide-react 컴포넌트
│  └─ Icon.tsx
└─ stories/
   ├─ DesignTokens.stories.tsx
   ├─ Color.stories.tsx
   ├─ Typography.stories.tsx
   └─ Iconography.stories.tsx

public/fonts/PretendardVariable.woff2   (루트에서 이동)
```

`src/app/globals.css`가 `tokens.css`를 import한다. Next.js 앱과 Storybook이 같은 CSS를 사용한다
(`.storybook/preview.tsx`가 이미 `globals.css`를 import하고 있음).

### 왜 `tokens.ts`가 따로 필요한가

CSS 변수는 런타임에 이름 목록을 열거할 수 없다. 문서 표에 "토큰 66개"를 렌더하려면 JS 배열이 필요하다.
값이 두 곳에 존재하므로 §8의 테스트로 일치를 강제한다.

## 5. 토큰 레이어

### 5.1 폰트

`next/font/local`이 아니라 `@font-face`를 사용한다. Next.js와 Storybook이 `public/`을 같은 경로로
서빙하므로(`staticDirs: ["../public"]` 기설정) 소스가 하나로 유지된다. `next/font`는 Storybook에 별도
처리가 필요하고, AGENTS.md가 경고한 Next.js 파괴적 변경 영역을 건드린다.

```css
@font-face {
  font-family: "Pretendard Variable";
  src: url("/fonts/PretendardVariable.woff2") format("woff2-variations");
  font-weight: 45 920;
  font-display: swap;
}
```

기존 `layout.tsx`의 Geist 폰트 설정은 제거하고 `--font-sans`를 Pretendard로 지정한다.

### 5.2 Tailwind 기본 팔레트 초기화

```css
@theme {
  --color-*: initial;
  /* 이후 디자인 시스템 색만 선언 */
}
```

디자인에 없는 `bg-orange-500`, `text-zinc-400` 같은 클래스가 아무것도 생성하지 않게 되어 색 이탈이 원천 차단된다.

부수 작업:
- `--color-white` / `--color-black`을 명시적으로 되살린다 (초기화에 함께 지워짐).
  `transparent`와 `currentColor`는 테마 색이 아니라 `index.css`의 유틸리티 내장 키워드이므로
  초기화 영향을 받지 않는다 (확인함). `bg-transparent` / `text-current`는 계속 동작한다.
- `src/app/page.tsx`의 `text-zinc-500` → `text-text-muted`, `text-zinc-600` → `text-text-muted`,
  `dark:text-zinc-400` 제거 (라이트 단일 테마).

**타이포그래피 네임스페이스는 초기화하지 않는다.** `--text-*` / `--font-weight-*` / `--leading-*`을
초기화하면 `text-sm`, `text-4xl`, `font-medium` 등이 전부 사라져 `page.tsx`를 훨씬 크게 고쳐야 한다.
색 이탈은 브랜드 정합성에 직접 영향을 주는 눈에 보이는 위험이라 초기화하고, 폰트 크기 이탈은 위험도가
낮고 초기화 비용이 크므로 이번에는 하지 않는다. 의도된 비대칭이며 §10에 후속 작업으로 남긴다.

### 5.3 네이밍 규칙

**디자인 파일의 토큰 이름을 그대로 쓴다.** 핸드오프의 목적이 이름 일치이므로 유틸리티 가독성보다 추적 가능성을 택한다.

| 종류 | Pencil 변수 | `@theme` 선언 | Tailwind 유틸리티 |
|---|---|---|---|
| 프리미티브 색 | `color-brand-600` | `--color-brand-600` | `bg-brand-600` |
| 시맨틱 배경 | `color-background-brand` | `--color-background-brand` | `bg-background-brand` |
| 시맨틱 텍스트 | `color-text-muted` | `--color-text-muted` | `text-text-muted` |
| 시맨틱 보더 | `color-border-focus` | `--color-border-focus` | `border-border-focus` |
| 폰트 크기 | `font-size-300` | `--text-300` | `text-300` |
| 폰트 두께 | `font-weight-bold` | `--font-weight-bold` | `font-bold` |
| 행간 | `font-line-height-tight` | `--leading-tight` | `leading-tight` |

`text-text-muted`처럼 어색하게 읽히는 형태가 나오지만 모호하지 않고 디자인 이름에서 기계적으로 유도된다.

**`--text-300--line-height`를 선언하지 않는다.** Tailwind는 `--text-<name>--line-height` 페어링을
지원하는데(기본값 `--text-base--line-height`가 그 예), 이를 선언하면 `text-300` 하나가 행간까지 함께
지정해 `leading-tight` / `leading-normal`과 충돌한다. 디자인에서는 사이즈와 행간이 독립적으로 조합되므로
(`heading-sm`과 `body-lg`가 같은 16px에 서로 다른 행간) 페어링 없이 분리해서 유지한다.

시맨틱 토큰은 리터럴 hex를 쓰지 않고 **반드시 프리미티브를 참조**한다. 원본 프레임의
`SEMANTIC → PRIMITIVE REFERENCES ONLY` 규칙을 지킨다.

```css
--color-background-brand: var(--color-brand-600);
```

### 5.4 스페이싱 — Tailwind와 이름 충돌

`@theme`에 `--spacing-8: 8px`를 넣으면 `p-8`이 32px에서 **8px로 바뀌어** Tailwind 기본 동적 스케일을 덮는다.
Tailwind v4의 `--spacing: 0.25rem` 동적 스케일이 디자인 토큰 6개와 이미 정확히 일치하므로 스페이싱 유틸리티를
새로 만들지 않는다.

| 디자인 토큰 | 값 | Tailwind 유틸리티 | 용도 (원본 명세) |
|---|---|---|---|
| `spacing-8` | 8px | `p-2` `gap-2` | 칩 나열 |
| `spacing-12` | 12px | `p-3` `gap-3` | 리스트, 카드 갭 |
| `spacing-16` | 16px | `p-4` `gap-4` | 화면 좌우 마진, 카드 갭 |
| `spacing-20` | 20px | `p-5` `gap-5` | — |
| `spacing-24` | 24px | `p-6` `gap-6` | 섹션 구분 |
| `spacing-32` | 32px | `p-8` `gap-8` | 큰 섹션 구분, 페이지 상하 여백 |

Tailwind를 쓰지 않는 소비자를 위해 `@theme` **밖의** `:root`에 `--spacing-8` ~ `--spacing-32`를 CSS 변수로
선언한다. `@theme` 밖이므로 유틸리티를 생성하지 않아 충돌하지 않는다.
이 매핑 표는 `DesignTokens` 스토리에 그대로 렌더한다.

### 5.5 자간 — 신규 파생 토큰

디자인 파일에 자간 토큰은 없고 각 텍스트 노드에 px로 하드코딩돼 있다 (`display-lg`: 36px에 `-0.72`).
전 사이즈에서 정확히 **-2%** 이므로 `--tracking-ds: -0.02em` 한 개로 대체한다. em 단위라 모든 사이즈에서
동일한 결과를 낸다. 원본에 없던 파생 토큰임을 스토리에 명시한다.

검증한 값: 36×-0.02=-0.72, 32×-0.02=-0.64, 28×-0.02=-0.56, 24×-0.02=-0.48, 20×-0.02=-0.4,
16×-0.02=-0.32, 14×-0.02=-0.28, 12×-0.02=-0.24 — 전부 일치.

### 5.6 기본 텍스트 색

`body`에 `color: var(--color-text-default)`를 지정한다. `Text` 컴포넌트는 색을 지정하지 않고
상속받으므로(§6) 기본 렌더 결과가 디자인과 일치한다.

## 6. 타이포그래피

`Text`는 **font-family / size / weight / line-height / letter-spacing만** 적용한다.
색은 직교하는 관심사이므로 상속에 맡기고 `className`으로 합성한다.

```tsx
<Text variant="display-lg" as="h1">동네의 숨은 맛집을 발견하세요</Text>
```

- `variant`: 필수. 아래 10개.
- `as`: 선택, 기본 `"p"`. 헤딩 의미는 소비자가 결정한다 — `display-lg`가 항상 `h1`이라고 가정하면
  잘못된 문서 구조를 만들 수 있다.
- `className`: 색 등 추가 스타일 합성.

| variant | font-size | weight | line-height |
|---|---|---|---|
| `display-lg` | `font-size-800` (36) | bold | tight |
| `display-md` | `font-size-700` (32) | bold | tight |
| `display-sm` | `font-size-600` (28) | bold | tight |
| `heading-lg` | `font-size-500` (24) | bold | tight |
| `heading-md` | `font-size-400` (20) | bold | tight |
| `heading-sm` | `font-size-300` (16) | semibold | tight |
| `body-lg` | `font-size-300` (16) | regular | normal |
| `body-md` | `font-size-200` (14) | regular | normal |
| `label-lg` | `font-size-200` (14) | semibold | normal |
| `label-md` | `font-size-100` (12) | regular | normal |

`font-size-900` (40)은 정의돼 있지만 어떤 variant에도 쓰이지 않는다. 스토리에 미사용으로 표시한다.

## 7. 아이코노그래피

`lucide-react`를 새로 설치한다. Pencil이 `library: "lucide"`로 저장하고 있어 1:1 대응된다.

```tsx
<Icon name="bookmark" size={24} />
<Icon name="close" size={16} label="닫기" />   // 의미 있는 아이콘
```

- `name`: 필수. 아래 36개 **디자인 시스템 이름**. Lucide 이름이 아니라 디자이너가 쓰는 이름을 공개 API로 유지한다.
- `size`: `16 | 20 | 24 | 32`. 리터럴 유니온으로 제한해 디자인에 없는 크기를 타입 단계에서 막는다.
- `label`: 선택. 없으면 `aria-hidden="true"` (장식용), 있으면 `role="img"` + `aria-label`.
- 색은 `currentColor`로 상속한다. Pencil의 `$color-text-default`도 상속 가능한 값이다.
- `strokeWidth`는 lucide 기본값(2)을 쓴다. viewBox 24가 축소되면서 스트로크도 비례 축소되므로
  16px에서 1.33px가 되고, 이는 Pencil이 렌더한 결과와 같다. `absoluteStrokeWidth`는 사용하지 않는다.

### 7.1 이름 매핑 (`export_html`의 `data-icon-name`으로 확정)

이름이 같은 21개 — 별칭 처리 불필요:

`arrow-left` `arrow-right` `arrow-up` `arrow-down` `chevron-left` `chevron-right` `chevron-up`
`chevron-down` `calendar` `copy` `menu` `search` `plus` `bookmark` `check` `info` `user` `settings`
`heart` `star` `image`

이름이 다른 15개 — 별칭 매핑 필요:

| 디자인 이름 | Lucide 이름 | `lucide-react` export |
|---|---|---|
| `close` | `x` | `X` |
| `delete` | `trash-2` | `Trash2` |
| `logout` | `log-out` | `LogOut` |
| `refresh` | `refresh-cw` | `RefreshCw` |
| `warning` | `triangle-alert` | `TriangleAlert` |
| `error` | `circle-x` | `CircleX` |
| `notification` | `bell` | `Bell` |
| `comment` | `message-circle` | `MessageCircle` |
| `sort` | `arrow-up-down` | `ArrowUpDown` |
| `edit` | `pencil` | `Pencil` |
| `filter` | `list-filter` | `ListFilter` |
| `more-horizontal` | `ellipsis` | `Ellipsis` |
| `more-vertical` | `ellipsis-vertical` | `EllipsisVertical` |
| `home` | `house` | `House` |
| `share` | `share-2` | `Share2` |

추측하기 쉬운 함정: `error`는 `circle-alert`가 아니라 **`circle-x`**, `edit`는 `square-pen`이 아니라
**`pencil`**, `filter`는 `funnel`이 아니라 **`list-filter`** 다.

## 8. Storybook 스토리

CSF + `autodocs`. MDX를 쓰지 않으므로 a11y·vitest 애드온이 모든 스토리를 자동 검사한다.

```
Foundation/Design Tokens
  Primitive      6계열 × 11단계, 이름·hex를 tokens.ts에서 계산
  Semantic       시맨틱 39개와 참조하는 프리미티브를 나란히 표시
  Spacing        §5.4 매핑 표 + 실제 갭 렌더
  Typography     사이즈/두께/행간/자간 토큰 표

Foundation/Color
  Palette        프리미티브 스와치 그리드
  Semantic       역할별 그룹 (background / text / border)
  Contrast       neutral-50 대비 계산, WCAG AA 3:1 / 4.5:1 판정

Foundation/Typography
  Scale          10 variant을 원본 프레임과 같은 1행 1스타일로
  Specimen       실제 한국어 문장 적용례

Foundation/Iconography
  Gallery        36종 × 24px, 디자인 이름 라벨
  Sizes          16 / 20 / 24 / 32 비교
```

`Contrast` 스토리는 원본 프레임의 주석
`neutral-50 대비 3:1 / 4.5:1 선택이 가능하도록 600–950 명도 구간 제공`을 실제로 계산해 검증한다.
주장을 문서에 적는 대신 계산 결과를 보여준다.

## 9. 검증

1. **드리프트 가드** — `tokens.test.ts`가 `tokens.css`를 파싱해 `tokens.ts`의 모든 이름·값과 일치하는지 검사.
   §3에서 실제로 발생한 종류의 드리프트를 코드에서 막는다.
   `vitest.config.ts`에 node 환경 `unit` 프로젝트를 추가한다. 기존 `storybook` 프로젝트와 한글 경로 대응
   플러그인은 수정하지 않는다.
2. **토큰 개수** — 프리미티브 66 · 시맨틱 39 · 타이포 15 · 스페이싱 6을 테스트로 단언.
3. **시맨틱 참조 규칙** — 시맨틱 토큰이 리터럴 hex 대신 `var(--color-…)`를 쓰는지 테스트로 단언.
4. **아이콘 커버리지** — `icon-map.ts`가 36개 키를 갖고 모든 값이 정의된 컴포넌트인지 테스트로 단언.
   `CircleX` `ListFilter` `EllipsisVertical` `House` `TriangleAlert`는 Lucide가 비교적 최근에 정리한
   이름이므로 설치된 `lucide-react` 버전의 실제 export를 확인해야 한다. 이 테스트가 오타와 버전 불일치를
   동시에 잡는다 (없는 export는 `undefined`가 되어 실패).
5. **a11y** — `Icon`의 `aria-hidden` / `role="img"` 분기를 애드온으로 확인.
6. **빌드** — `npm run build`와 `npm run build-storybook`이 통과해야 한다.
   §5.2 팔레트 초기화 후 미정의 색 클래스가 남아있지 않은지 확인하는 목적도 있다.

## 10. 구현 중 확정된 변경

스펙 작성 시점에 예상하지 못했던 것들. 모두 검증을 거쳐 반영했다.

**팔레트 라벨을 스와치 밖으로 옮겼다.** 원본 프레임은 색 블록 안에 step·hex 텍스트를 넣는데,
그대로 옮기면 a11y 애드온이 `color-contrast` Serious 위반 14건을 보고한다. 전경색을 명암비 기준으로
최적 선택해도 4건이 남는다 — `brand-500`(최대 4.40:1), `neutral-500`(4.33), `blue-500`(4.41),
`red-500`(3.94) 은 `neutral-50` 이든 `neutral-900` 이든 4.5:1 에 도달할 수 없다. 색 블록과 라벨을
분리해 66개 전부 AA 를 만족시켰다. 이 4개 색의 제약은 Contrast 스토리에 계산 결과로 문서화했다.

**Contrast 스토리만 `color-contrast` 규칙을 끈다.** 이 스토리는 기준 미달 조합을 의도적으로 렌더해
어느 단계가 실패하는지 보여주는 것이 목적이다. 화면에 Fail / AA Large 라벨이 이미 표시된다.

**`Playground` 스토리를 추가했다.** `meta.component` 를 지정하면 autodocs 가 프로퍼티 표를 만들지만
모든 스토리에 필수 args 가 요구된다. Gallery/Scale 은 자체 `render` 를 쓰므로 meta 레벨 args 를 주고,
Controls 패널이 의미를 갖도록 args 를 실제로 소비하는 Playground 를 `Text`·`Icon` 각각에 넣었다.

**eslint 에 `storybook-static/**` 무시를 추가했다.** flat config 의 `globalIgnores` 가
`eslint-config-next` 기본값을 덮어쓰는데 여기에 빌드 산출물이 빠져 있었다. eslint 는 `.gitignore` 를
읽지 않으므로 `build-storybook` 후 minified 번들에서 13,390건이 보고됐다.

**`lucide-react@1.27.0` 아이콘은 함수가 아니다.** `forwardRef` 객체(`$$typeof:
Symbol(react.forward_ref)`)여서 `typeof === 'function'` 검사가 36개 전부 실패했다. 테스트를
React 컴포넌트 판정으로 바꿨다. 스펙 §7.1 의 15개 별칭 이름은 전부 실제 export 와 일치했다.

## 11. 후속 작업 (이번 범위 밖)

- `.pen` 원본의 stale 텍스트 라벨 수정: brand 행의 hex 11개, 행 이름 `Brand / Cobalt`, `31 SEMANTICS` 배지.
- Tailwind 타이포그래피 네임스페이스(`--text-*`, `--font-weight-*`, `--leading-*`) 초기화 (§5.2 참고).
- UI 컴포넌트 핸드오프 (Button, TextField, Checkbox, Radio, Switch, Select, Chip, Toast, Badge,
  Card, Modal, BottomSheet, Menu, FileUploader, Spinner, Skeleton, Empty).
- `src/stories/*` 보일러플레이트 정리.
- 다크 테마.
