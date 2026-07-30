import type { HTMLAttributes } from 'react';

export type SkeletonProps = {
  variant?: 'text' | 'rectangle' | 'circle';
  /** `text` 전용 — 줄 수. 원본 예시는 3줄이고 마지막 줄들이 점점 짧아진다. */
  lines?: number;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'children'>;

/**
 * Pencil `Skeleton/{Text,Rectangle,Circle}`.
 *
 * 모두 `background-disabled` 채움. text 는 h14 r4 gap8 줄 반복, rectangle 은 r8,
 * circle 은 원형. 크기는 콘텐츠 자리를 대신하는 것이므로 `className` 으로 소비자가 정한다
 * (원본의 96×240, 72×72 는 예시 크기다).
 *
 * 로딩 플레이스홀더는 장식이므로 `aria-hidden` — 스크린리더에는 로딩 상태를
 * Spinner 의 `label` 이나 `aria-busy` 영역으로 알린다.
 *
 * 원본은 정지 이미지지만 스켈레톤의 의도는 "로딩 중" 이므로 pulse 를 붙였고,
 * 동작 축소 선호 시 멈춘다.
 */
export function Skeleton({ variant = 'rectangle', lines = 3, className, ...rest }: SkeletonProps) {
  const base = 'bg-background-disabled motion-safe:animate-pulse';

  if (variant === 'text') {
    // 원본: 1줄째 fill, 2줄째 230/300, 3줄째 270/300 — "마지막 줄이 더 짧다" 를
    // 백분율로 일반화한다.
    const widths = ['100%', '76%', '90%'];

    return (
      <div
        aria-hidden="true"
        className={`flex flex-col gap-2${className ? ` ${className}` : ''}`}
        {...rest}
      >
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className={`${base} h-3.5 rounded-4`}
            style={{ width: widths[index % widths.length] }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={[
        base,
        variant === 'circle' ? 'rounded-full' : 'rounded-8',
        className ?? (variant === 'circle' ? 'size-[72px]' : 'h-24 w-60'),
      ].join(' ')}
      {...rest}
    />
  );
}
