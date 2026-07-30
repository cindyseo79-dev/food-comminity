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
  className?: string;
};

/**
 * Pencil `Empty/Default`.
 *
 * 세로 중앙 정렬 · gap 12 · 패딩 24. 비주얼은 72 원(background-secondary) 안에
 * 아이콘 32(text-on-secondary), 제목 heading-sm, 본문 body-md muted.
 *
 * 원본에서 Visual 과 Actions 는 "Optional" 로 표시되어 있어 둘 다 생략 가능하게 열었다.
 * 액션 버튼 구성은 소비자가 정한다 — Empty 가 Button 을 강제로 감싸면 원본 예시
 * (Secondary "둘러보기" + Primary "맛집 등록") 밖의 조합을 막게 된다.
 */
export function Empty({ heading, description, icon, actions, className }: EmptyProps) {
  return (
    <div
      className={`flex flex-col items-center gap-3 p-6 text-center${className ? ` ${className}` : ''}`}
    >
      {icon ? (
        <div className="flex size-[72px] items-center justify-center rounded-full bg-background-secondary">
          <Icon name={icon} size={32} className="text-text-on-secondary" />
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
