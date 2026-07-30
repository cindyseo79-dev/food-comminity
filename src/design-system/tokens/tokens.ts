/**
 * 디자인 토큰 미러.
 *
 * 진실 공급원은 `tokens.css` 다. 이 파일은 Storybook 문서 표를 렌더하기 위한 미러다 —
 * CSS 변수는 런타임에 이름 목록을 열거할 수 없어서 JS 배열이 따로 필요하다.
 *
 * 값이 두 곳에 존재하므로 `tokens.test.ts` 가 두 파일의 일치를 강제한다.
 * 이 파일을 손으로 고치면 tokens.css 도 같이 고쳐야 한다 (반대도 마찬가지).
 *
 * 출처: untitled.pen · mcp__pencil__get_variables (2026-07-30)
 */

/** 프리미티브 색 66개 — 6계열 × 11단계. 이름은 Pencil 변수명에서 `color-` 를 뗀 것. */
export const PRIMITIVE_COLORS = {
  'brand-50': '#FFF4EF',
  'brand-100': '#FFE5D8',
  'brand-200': '#FFC9B3',
  'brand-300': '#FFA27F',
  'brand-400': '#F57A4F',
  'brand-500': '#E4572E',
  'brand-600': '#C83D18',
  'brand-700': '#A52F12',
  'brand-800': '#842814',
  'brand-900': '#6B2416',
  'brand-950': '#3B0F08',

  'neutral-50': '#F7F6F2',
  'neutral-100': '#EEEDE8',
  'neutral-200': '#DEDDD7',
  'neutral-300': '#C8C7C1',
  'neutral-400': '#A7A6A0',
  'neutral-500': '#85847F',
  'neutral-600': '#666662',
  'neutral-700': '#4A4A47',
  'neutral-800': '#30312F',
  'neutral-900': '#1F211F',
  'neutral-950': '#121412',

  'amber-50': '#FFF8E6',
  'amber-100': '#FFEEC2',
  'amber-200': '#FFDF85',
  'amber-300': '#FBCD4F',
  'amber-400': '#F5B725',
  'amber-500': '#E99A0B',
  'amber-600': '#C97806',
  'amber-700': '#9E5608',
  'amber-800': '#7F440D',
  'amber-900': '#68380F',
  'amber-950': '#3D1D05',

  'green-50': '#ECF8F0',
  'green-100': '#D6F0DE',
  'green-200': '#ACE1BC',
  'green-300': '#7CCB95',
  'green-400': '#4CB36E',
  'green-500': '#2F9D59',
  'green-600': '#218047',
  'green-700': '#1D653B',
  'green-800': '#1B5032',
  'green-900': '#17422B',
  'green-950': '#0B2517',

  'blue-50': '#EFF6FF',
  'blue-100': '#DBEAFE',
  'blue-200': '#BFDBFE',
  'blue-300': '#93C5FD',
  'blue-400': '#60A5FA',
  'blue-500': '#3B82F6',
  'blue-600': '#2563EB',
  'blue-700': '#1D4ED8',
  'blue-800': '#1E40AF',
  'blue-900': '#1E3A8A',
  'blue-950': '#172554',

  'red-50': '#FFF0F1',
  'red-100': '#FFE0E3',
  'red-200': '#FFC2C8',
  'red-300': '#F598A4',
  'red-400': '#E66A79',
  'red-500': '#D84C5B',
  'red-600': '#B93245',
  'red-700': '#98283A',
  'red-800': '#7E2635',
  'red-900': '#692432',
  'red-950': '#3B0D18',
} as const satisfies Record<string, `#${string}`>;

export type PrimitiveColor = keyof typeof PRIMITIVE_COLORS;

/**
 * 시맨틱 색 39개. 값은 참조하는 프리미티브 이름이다.
 *
 * 원본 Color Palette 프레임의 `SEMANTIC → PRIMITIVE REFERENCES ONLY` 규칙에 따라
 * 리터럴 hex 를 쓰지 않는다. 테스트가 이 규칙을 강제한다.
 */
export const SEMANTIC_COLORS = {
  'background-brand': 'brand-600',
  'background-brand-subtle': 'brand-50',
  'background-default': 'neutral-50',
  'background-destructive': 'red-700',
  'background-disabled': 'neutral-200',
  'background-elevated': 'neutral-50',
  'background-error': 'red-50',
  'background-error-strong': 'red-700',
  'background-info': 'blue-50',
  'background-info-strong': 'blue-700',
  'background-inverse': 'neutral-900',
  'background-secondary': 'neutral-800',
  'background-success': 'green-50',
  'background-success-strong': 'green-700',
  'background-surface': 'neutral-100',
  'background-warning': 'amber-50',
  'background-warning-strong': 'amber-800',

  'text-brand': 'brand-700',
  'text-default': 'neutral-900',
  'text-disabled': 'neutral-400',
  'text-error': 'red-700',
  'text-info': 'blue-700',
  'text-inverse': 'neutral-50',
  'text-muted': 'neutral-600',
  'text-on-brand': 'neutral-50',
  'text-on-destructive': 'neutral-50',
  'text-on-secondary': 'neutral-50',
  'text-subtle': 'neutral-700',
  'text-success': 'green-700',
  'text-warning': 'amber-800',

  'border-brand': 'brand-400',
  'border-default': 'neutral-200',
  'border-disabled': 'neutral-200',
  'border-error': 'red-300',
  'border-focus': 'brand-600',
  'border-info': 'blue-300',
  'border-strong': 'neutral-400',
  'border-success': 'green-300',
  'border-warning': 'amber-300',
} as const satisfies Record<string, PrimitiveColor>;

export type SemanticColor = keyof typeof SEMANTIC_COLORS;

/** 프리미티브 계열 이름. 팔레트 스토리의 행 순서로 쓴다. */
export const COLOR_SCALES = ['brand', 'neutral', 'amber', 'green', 'blue', 'red'] as const;

/** 계열별 역할 — 원본 프레임의 행 라벨에서 가져왔다. `brand` 는 §3의 stale 라벨을 바로잡은 것. */
export const SCALE_ROLES: Record<(typeof COLOR_SCALES)[number], string> = {
  brand: 'BRAND',
  neutral: 'NEUTRAL',
  amber: 'WARNING',
  green: 'SUCCESS',
  blue: 'INFO',
  red: 'ERROR',
};

export const COLOR_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

/**
 * 타이포그래피 프리미티브 15개. 키는 Pencil 변수명 그대로.
 *
 * `font-size-900` (40px) 은 정의되어 있지만 어떤 variant 에도 쓰이지 않는다.
 */
export const TYPOGRAPHY = {
  'font-family': 'Pretendard Variable',

  'font-size-100': '12px',
  'font-size-200': '14px',
  'font-size-300': '16px',
  'font-size-400': '20px',
  'font-size-500': '24px',
  'font-size-600': '28px',
  'font-size-700': '32px',
  'font-size-800': '36px',
  'font-size-900': '40px',

  'font-weight-regular': '400',
  'font-weight-semibold': '600',
  'font-weight-bold': '700',

  'font-line-height-tight': '1.2',
  'font-line-height-normal': '1.4',
} as const;

/**
 * 스페이싱 6개.
 *
 * Tailwind v4 의 `--spacing-*` 네임스페이스에 넣으면 `p-8` 이 32px -> 8px 로 바뀌므로
 * `@theme` 밖의 `:root` 에 선언한다. Tailwind 기본 동적 스케일이 이미 이 값들과 1:1 로 맞는다.
 */
export const SPACING = {
  'spacing-8': '8px',
  'spacing-12': '12px',
  'spacing-16': '16px',
  'spacing-20': '20px',
  'spacing-24': '24px',
  'spacing-32': '32px',
} as const;

/**
 * 디자인 토큰 -> Tailwind 유틸리티 매핑. 개발자가 실제로 타이핑할 클래스를 문서화한다.
 *
 * `padding` 은 스토리가 실제로 렌더해 computed style 을 검증하는 데 쓴다 —
 * "spacing-32 는 p-8 이다" 를 글로만 주장하지 않기 위해서다.
 */
export const SPACING_UTILITIES: Record<
  keyof typeof SPACING,
  { utility: string; padding: string; usage: string }
> = {
  'spacing-8': { utility: 'p-2 gap-2', padding: 'p-2', usage: '칩 나열' },
  'spacing-12': { utility: 'p-3 gap-3', padding: 'p-3', usage: '리스트, 카드 갭' },
  'spacing-16': { utility: 'p-4 gap-4', padding: 'p-4', usage: '화면 좌우 마진, 카드 갭' },
  'spacing-20': { utility: 'p-5 gap-5', padding: 'p-5', usage: '—' },
  'spacing-24': { utility: 'p-6 gap-6', padding: 'p-6', usage: '섹션 구분' },
  'spacing-32': { utility: 'p-8 gap-8', padding: 'p-8', usage: '큰 섹션 구분, 페이지 상하 여백' },
};

/**
 * 자간. 원본 디자인에는 토큰이 없고 각 텍스트 노드에 px 로 하드코딩되어 있었다.
 * 전 사이즈에서 정확히 -2% 였으므로 (36×-0.02=-0.72, 12×-0.02=-0.24 …)
 * em 단위 토큰 하나로 대체했다. 원본에 없던 파생 토큰이다.
 */
export const TRACKING = '-0.02em';

/**
 * 모서리 반경. 원본 .pen 에 변수가 없고 컴포넌트마다 하드코딩되어 있어서
 * 전체 컴포넌트를 조사해 실제 사용값만 뽑았다. 발명한 값은 없다.
 *
 * Tailwind 기본 `--radius-sm/lg/xl` 을 덮으면 `rounded-lg` 의 의미가 8px -> 12px 로
 * 조용히 바뀌므로, 스페이싱과 같은 이유로 픽셀값 이름을 쓴다 (`rounded-12`).
 *
 * 원형/알약 모양은 토큰으로 만들지 않고 `rounded-full` 을 쓴다 —
 * 원본에서 Badge 999, IconButton 24(높이 48), Chip 16(높이 32), Switch 10(높이 20),
 * Skeleton Circle 36(지름 72) 은 모두 "높이의 절반" 이라 알약을 의도한 것이다.
 */
export const RADIUS = {
  'radius-4': { value: '4px', usedBy: ['Checkbox 컨트롤', 'Skeleton 텍스트 줄'] },
  'radius-8': { value: '8px', usedBy: ['MenuItem', 'Skeleton Rectangle'] },
  'radius-10': { value: '10px', usedBy: ['Button sm', 'SelectItem', 'Toast', 'Menu'] },
  'radius-12': {
    value: '12px',
    usedBy: ['Button md', 'TextField', 'Textarea', 'Select', 'FileUploader'],
  },
  'radius-14': { value: '14px', usedBy: ['Button lg', 'Card', 'Modal 다이얼로그'] },
  'radius-18': { value: '18px', usedBy: ['BottomSheet 패널 상단'] },
} as const satisfies Record<string, { value: string; usedBy: string[] }>;
