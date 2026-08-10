import Image from 'next/image';
import Link from 'next/link';

import { Badge } from '@/design-system/components/Badge';
import { Text } from '@/design-system/typography/Text';
import type { Restaurant } from '@/lib/restaurants';

export type RestaurantCardProps = {
  restaurant: Restaurant;
  /** 카드 제목의 헤딩 레벨. 목록 문서 구조는 소비자가 안다 (Card 와 같은 철학). */
  headingAs?: 'h2' | 'h3' | 'h4';
  /**
   * 첫 화면에 보이는 카드에만 켠다 — 이 사진이 LCP 요소가 되므로 lazy 로딩을 끄고
   * 우선 가져온다. 목록 전체에 켜면 사진 4장이 동시에 경쟁해 오히려 느려진다.
   */
  priority?: boolean;
};

/**
 * 목록 시안의 "맛집 카드" (S7Bce · jjkMn 외 3개).
 *
 * 시안은 `Card/Default` 인스턴스의 본문 슬롯을 통째로 교체해 가로 배치를 만든다.
 * 코드의 `Card` 는 이미지-상단 세로 구조가 고정이라 그 형태를 낼 수 없어,
 * 컨테이너 스타일(radius·border-default·bg-elevated)만 같게 맞춘 별도 컴포넌트로 만든다.
 *
 * 시안 값: radius 18 · padding 8 · gap 12 · 사진 106×106 radius 13 ·
 * 그림자 y4 blur12 border-default.
 */
export function RestaurantCard({
  restaurant,
  headingAs = 'h3',
  priority = false,
}: RestaurantCardProps) {
  const Heading = headingAs;

  return (
    <article className="rounded-18 border border-border-default bg-background-elevated p-2 shadow-[0_4px_12px_var(--color-border-default)]">
      <Link
        href={`/restaurants/${restaurant.id}`}
        className="flex gap-3 rounded-14 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      >
        <div className="relative size-[106px] shrink-0 overflow-hidden rounded-[13px]">
          <Image
            src={restaurant.imageUrl}
            alt=""
            fill
            sizes="106px"
            priority={priority}
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Heading className="min-w-0 truncate font-sans text-200 font-semibold leading-normal tracking-ds text-text-default">
                {restaurant.name}
              </Heading>
              <Badge type="success" className="shrink-0">
                {restaurant.status}
              </Badge>
            </div>
            <Text variant="label-md" className="line-clamp-2 text-text-subtle">
              {restaurant.summary}
            </Text>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-0.5">
              <Text variant="label-lg" as="span" className="truncate text-text-brand">
                {restaurant.category}
              </Text>
              <Text variant="label-md" as="span" className="text-text-disabled">
                {restaurant.distance}
              </Text>
            </div>
            <Badge type="info" className="shrink-0">
              {`♥ ${restaurant.likes}`}
            </Badge>
          </div>
        </div>
      </Link>
    </article>
  );
}
