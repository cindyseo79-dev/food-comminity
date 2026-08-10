 이전@AGENTS.md

# UI 작업 규칙

Storybook이 디자인 SSOT다. 모든 UI 작업은 기존 스토리를 재사용한다.

- 작업 전 `src/design-system/stories/`에서 기존 스토리를 먼저 확인한다.
- 컴포넌트는 `src/design-system/components/`에서 가져다 쓴다. 새로 만들지 않는다.
- 색·타이포·아이콘·간격은 `src/design-system/tokens|typography|icons`의 토큰만 쓴다. 하드코딩 금지.
- 없는 컴포넌트·토큰은 `src/design-system/`에 추가하고 `*.stories.tsx`를 함께 만든다.
- 컴포넌트 치수·색 규칙의 기준은 `src/design-system/components/*-spec.ts`다. 값 변경은 spec부터 고친다.
- import는 `@/design-system/...` 별칭을 쓴다 (배럴 index 없음).
- 확인: `npm run storybook` (localhost:6006)

# 반응형 규칙

시안은 모바일(360·390)만 있다. 태블릿·데스크톱은 아래 규칙으로 파생한다.

- 가로 컨테이너는 `PageShell`을 쓴다: `max-w-[1280px]` + `px-4 md:px-6 lg:px-8`. 1280 초과분은 좌우 여백.
- 카드 그리드는 `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`. 가로형 카드(사진+본문)는 3열이 상한.
- 내비게이션: 모바일 `BottomNav`, `md` 이상 `AppHeader`. 화면마다 다른 내비게이션을 만들지 않는다.
- 폼은 `max-w-[640px]`, 로그인 등 단일 액션 화면은 `max-w-[420px]`.
- 시안의 모바일 상태바(9:41·신호·와이파이·배터리)는 렌더하지 않는다.
- `<Image>`는 `fill` + `relative` 래퍼 + `sizes`를 쓴다. 첫 화면 첫 사진에만 `priority`.
- 확인: 390 / 834 / 1440에서 가로 오버플로 0, 깨진 이미지 0, 이미지 콘솔 경고 0.
