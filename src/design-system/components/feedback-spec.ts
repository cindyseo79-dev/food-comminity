import type { IconName } from '../icons/icon-map';
import type { RADIUS } from '../tokens/tokens';

type RadiusToken = keyof typeof RADIUS;

export type ToastType = 'success' | 'error' | 'info' | 'warning';

/**
 * Pencil `Toast/{Success,Error,Info,Warning}`.
 * 4개 타입 모두 텍스트·아이콘은 `text-inverse`, 배경만 -strong 시맨틱으로 갈린다.
 */
export const TOAST_TYPES = {
  success: { background: 'background-success-strong', icon: 'check' },
  error: { background: 'background-error-strong', icon: 'error' },
  info: { background: 'background-info-strong', icon: 'info' },
  warning: { background: 'background-warning-strong', icon: 'warning' },
} as const satisfies Record<ToastType, { background: string; icon: IconName }>;

/** 원본 프레임 주석 "desktop 400px · mobile 328px" — 너비는 소비자가 정하고 높이만 고정. */
export const TOAST_LAYOUT = {
  height: 56,
  radius: 'radius-10',
  paddingX: 16,
  gap: 12,
  icon: 20,
} as const satisfies { height: number; radius: RadiusToken; paddingX: number; gap: number; icon: number };

export type BadgeType = 'neutral' | 'success' | 'error' | 'info' | 'warning';
export type BadgeSize = 'md' | 'lg';

/** Pencil `Badge/{Neutral,Success,Error,Info,Warning}/{Md,Lg}`. neutral 만 secondary 배경. */
export const BADGE_TYPES = {
  neutral: 'background-secondary',
  success: 'background-success-strong',
  error: 'background-error-strong',
  info: 'background-info-strong',
  warning: 'background-warning-strong',
} as const satisfies Record<BadgeType, string>;

/**
 * radius 999 = 알약 → rounded-full. 라벨은 두 사이즈 모두 label-md(12px) —
 * lg 라고 글자가 커지지 않고 높이·패딩만 달라진다.
 */
export const BADGE_SIZES = {
  md: { height: 20, paddingX: 8 },
  lg: { height: 24, paddingX: 8 },
} as const satisfies Record<BadgeSize, { height: number; paddingX: number }>;
