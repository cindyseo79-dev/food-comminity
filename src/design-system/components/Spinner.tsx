/**
 * Pencil `Spinner/Md/24`.
 *
 * 원본은 24×24 안에 두 개의 타원을 겹쳐 만들었다:
 * 트랙은 `color-border-default` 스트로크 3, 브랜드 아크는 `color-background-brand`
 * 스트로크 3 · 라운드 캡 · sweepAngle 105°.
 *
 * 정지 이미지로 저장되어 있지만 스피너의 의도는 회전이므로 애니메이션을 붙였다.
 * `motion-safe:` 를 써서 동작 축소를 선호하는 사용자에게는 회전하지 않는다.
 */

const SIZE = 24;
const STROKE = 3;
const SWEEP_DEGREES = 105;

const radius = (SIZE - STROKE) / 2;
const circumference = 2 * Math.PI * radius;
const arcLength = circumference * (SWEEP_DEGREES / 360);

export type SpinnerProps = {
  className?: string;
  /**
   * 접근성 이름. 스피너 단독으로 로딩을 알릴 때 지정한다.
   * 옆에 "불러오는 중" 같은 텍스트가 있으면 생략해 중복 안내를 피한다.
   */
  label?: string;
};

export function Spinner({ className, label }: SpinnerProps) {
  return (
    <svg
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={`motion-safe:animate-spin${className ? ` ${className}` : ''}`}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable={false}
    >
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={radius}
        fill="none"
        strokeWidth={STROKE}
        className="stroke-border-default"
      />
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={radius}
        fill="none"
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={`${arcLength} ${circumference}`}
        className="stroke-background-brand"
      />
    </svg>
  );
}
