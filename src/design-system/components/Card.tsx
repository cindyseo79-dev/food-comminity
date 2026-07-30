import type { ElementType, HTMLAttributes, ReactNode } from 'react';

import { Icon } from '../icons/Icon';
import { Text } from '../typography/Text';

export type CardProps = {
  heading: string;
  /** 본문 카피. */
  children?: ReactNode;
  /**
   * 상단 이미지 영역 (원본 "Optional"). `'placeholder'` 는 원본 시안의
   * surface 배경 + image 아이콘 블록을 렌더한다. `<img>` 등 실제 콘텐츠도 가능.
   */
  image?: ReactNode | 'placeholder';
  /** 하단 액션 슬롯. 원본 예시는 sm Primary "상세보기" 버튼. */
  action?: ReactNode;
  /**
   * 제목 엘리먼트. 기본 `h3`. 카드가 놓이는 문서 구조는 소비자가 알고 있으므로
   * (Text 의 `as` 와 같은 철학) 헤딩 레벨을 강제하지 않는다 — h1 바로 아래에 카드가
   * 오면 h2 로 지정해야 heading-order 위반이 생기지 않는다.
   */
  headingAs?: ElementType;
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>;

/**
 * Pencil `Card/Default`.
 *
 * radius 14 · border-default · bg elevated · clip. 이미지 영역 h150(surface),
 * 본문 p16 · gap10: 제목 heading-sm → 카피 body-md muted → 액션.
 * 너비 300 은 원본의 예시 크기라 컨테이너가 정한다 (Auto sizing 주석).
 */
export function Card({ heading, children, image, action, headingAs = 'h3', className, ...rest }: CardProps) {
  return (
    <article
      className={[
        'flex flex-col overflow-hidden rounded-14 border border-border-default bg-background-elevated',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {image !== undefined ? (
        <div className="flex h-[150px] items-center justify-center bg-background-surface">
          {image === 'placeholder' ? (
            <Icon name="image" size={32} className="text-text-muted" />
          ) : (
            image
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-2.5 p-4">
        <Text variant="heading-sm" as={headingAs}>
          {heading}
        </Text>
        {children ? (
          <Text variant="body-md" className="text-text-muted">
            {children}
          </Text>
        ) : null}
        {action ? <div className="pt-0.5">{action}</div> : null}
      </div>
    </article>
  );
}
