import type { ReactNode } from 'react';

import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/icon-map';
import { Text } from '../typography/Text';

export type EmptyProps = {
  heading: string;
  description?: string;
  /** 상단 원형 비주얼의 아이콘. 생략하면 비주얼 영역 자체가 빠진다 (원본의 Optional). */
  icon?: IconName;
  /** 하단 액션 슬롯. 원본 예시는 Secondary + Primary 버튼 나란히 (gap 12). */
  actions?: ReactNode;
  /**
   * 원형 비주얼의 무게.
   *
   * - `strong` (기본): 72 원 · background-secondary · on-secondary 아이콘. 화면 전체가
   *   비었을 때 쓴다 (목록·마이페이지).
   * - `subtle`: 56 원 · background-surface · muted 아이콘. 시안 09(MllwR · Zi4KP)가
   *   검색창과 직접 입력 카드 사이에 끼워 쓰는 형태다 — 화면의 일부만 비었을 때
   *   짙은 원을 두면 그 원이 화면의 주인공이 된다.
   */
  tone?: 'strong' | 'subtle';
  className?: string;
};

const VISUAL_CLASSES = {
  strong: { circle: 'size-[72px] bg-background-secondary', icon: 'text-text-on-secondary' },
  subtle: { circle: 'size-14 bg-background-surface', icon: 'text-text-muted' },
} as const;

/**
 * Pencil `Empty/Default`.
 *
 * 세로 중앙 정렬 · gap 12 · 패딩 24. 비주얼은 72 원(background-secondary) 안에
 * 아이콘 32(text-on-secondary), 제목 heading-sm, 본문 body-md muted.
 * 시안 09 는 이 원을 56 · surface 로 낮춰 쓴다 — `tone="subtle"` 이 그 형태다.
 *
 * 원본에서 Visual 과 Actions 는 "Optional" 로 표시되어 있어 둘 다 생략 가능하게 열었다.
 * 액션 버튼 구성은 소비자가 정한다 — Empty 가 Button 을 강제로 감싸면 원본 예시
 * (Secondary "둘러보기" + Primary "맛집 등록") 밖의 조합을 막게 된다.
 */
export function Empty({
  heading,
  description,
  icon,
  actions,
  tone = 'strong',
  className,
}: EmptyProps) {
  const visual = VISUAL_CLASSES[tone];

  return (
    <div
      className={`flex flex-col items-center gap-3 p-6 text-center${className ? ` ${className}` : ''}`}
    >
      {icon ? (
        <div
          className={`flex items-center justify-center rounded-full ${visual.circle}`}
        >
          <Icon name={icon} size={32} className={visual.icon} />
        </div>
      ) : null}

      <Text variant="heading-sm" as="h2" className="w-full">
        {heading}
      </Text>

      {description ? (
        <Text variant="body-md" className="w-full text-text-muted">
          {description}
        </Text>
      ) : null}

      {actions ? <div className="flex justify-center gap-3">{actions}</div> : null}
    </div>
  );
}
