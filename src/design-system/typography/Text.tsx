import type { ElementType, HTMLAttributes, ReactNode } from 'react';

import type { TYPOGRAPHY } from '../tokens/tokens';

type FontSizeToken = Extract<keyof typeof TYPOGRAPHY, `font-size-${string}`>;
type FontWeightToken = Extract<keyof typeof TYPOGRAPHY, `font-weight-${string}`>;
type LineHeightToken = Extract<keyof typeof TYPOGRAPHY, `font-line-height-${string}`>;

type VariantSpec = {
  /** 참조하는 디자인 토큰. 문서 표에 그대로 렌더한다. */
  fontSize: FontSizeToken;
  fontWeight: FontWeightToken;
  lineHeight: LineHeightToken;
  /** 위 토큰이 만들어내는 Tailwind 유틸리티. 개발자가 실제로 타이핑할 클래스. */
  utilities: string;
};

/**
 * Pencil `Typography/*` reusable 컴포넌트 10종에 1:1 대응한다.
 *
 * 토큰 이름을 함께 들고 있는 이유: Storybook 문서 표가 이 값을 그대로 렌더하고,
 * 스토리의 play 함수가 여기서 기대 computed style 을 계산해 실제 렌더 결과와 비교한다.
 * 클래스 문자열만 들고 있으면 "어느 토큰에서 왔는지"를 따로 관리해야 한다.
 */
export const TEXT_VARIANTS = {
  'display-lg': {
    fontSize: 'font-size-800',
    fontWeight: 'font-weight-bold',
    lineHeight: 'font-line-height-tight',
    utilities: 'text-800 font-bold leading-tight',
  },
  'display-md': {
    fontSize: 'font-size-700',
    fontWeight: 'font-weight-bold',
    lineHeight: 'font-line-height-tight',
    utilities: 'text-700 font-bold leading-tight',
  },
  'display-sm': {
    fontSize: 'font-size-600',
    fontWeight: 'font-weight-bold',
    lineHeight: 'font-line-height-tight',
    utilities: 'text-600 font-bold leading-tight',
  },
  'heading-lg': {
    fontSize: 'font-size-500',
    fontWeight: 'font-weight-bold',
    lineHeight: 'font-line-height-tight',
    utilities: 'text-500 font-bold leading-tight',
  },
  'heading-md': {
    fontSize: 'font-size-400',
    fontWeight: 'font-weight-bold',
    lineHeight: 'font-line-height-tight',
    utilities: 'text-400 font-bold leading-tight',
  },
  'heading-sm': {
    fontSize: 'font-size-300',
    fontWeight: 'font-weight-semibold',
    lineHeight: 'font-line-height-tight',
    utilities: 'text-300 font-semibold leading-tight',
  },
  'body-lg': {
    fontSize: 'font-size-300',
    fontWeight: 'font-weight-regular',
    lineHeight: 'font-line-height-normal',
    utilities: 'text-300 font-regular leading-normal',
  },
  'body-md': {
    fontSize: 'font-size-200',
    fontWeight: 'font-weight-regular',
    lineHeight: 'font-line-height-normal',
    utilities: 'text-200 font-regular leading-normal',
  },
  'label-lg': {
    fontSize: 'font-size-200',
    fontWeight: 'font-weight-semibold',
    lineHeight: 'font-line-height-normal',
    utilities: 'text-200 font-semibold leading-normal',
  },
  'label-md': {
    fontSize: 'font-size-100',
    fontWeight: 'font-weight-regular',
    lineHeight: 'font-line-height-normal',
    utilities: 'text-100 font-regular leading-normal',
  },
} as const satisfies Record<string, VariantSpec>;

export type TextVariant = keyof typeof TEXT_VARIANTS;

/** 원본 프레임의 행 순서. */
export const TEXT_VARIANT_NAMES = Object.keys(TEXT_VARIANTS) as TextVariant[];

export type TextProps = {
  variant: TextVariant;
  /**
   * 렌더할 엘리먼트. 기본 `p`.
   *
   * `display-lg` 가 항상 `h1` 이라고 가정하지 않는다 — 시각적 크기와 문서 구조는
   * 별개이고, 자동으로 헤딩을 매기면 잘못된 아웃라인을 만든다. 소비자가 결정한다.
   */
  as?: ElementType;
  className?: string;
  children?: ReactNode;
  /**
   * `<label>` 과 짝지을 필드 id. `as="label"` 로 쓸 때를 위한 명시적 허용이다 —
   * `Text` 는 `as` 를 범용 `ElementType` 으로만 받아 실제 태그별 속성을 다형적으로
   * 추론하지 못하므로, 자주 쓰는 `label` 용도만 예외적으로 타입에 열어둔다.
   */
  htmlFor?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>;

/**
 * 디자인 시스템 타이포그래피.
 *
 * 색은 지정하지 않는다. 색과 타이포는 직교하는 관심사이고, `body` 가
 * `color-text-default` 를 갖고 있어 상속만으로 디자인 기본값과 일치한다.
 * 다른 색이 필요하면 `className="text-text-muted"` 처럼 합성한다.
 */
export function Text({ variant, as, className, children, ...rest }: TextProps) {
  const Component = as ?? 'p';
  const { utilities } = TEXT_VARIANTS[variant];

  return (
    <Component
      className={`font-sans tracking-ds ${utilities}${className ? ` ${className}` : ''}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
