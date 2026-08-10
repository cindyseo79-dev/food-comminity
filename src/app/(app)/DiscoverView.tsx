'use client';

import { useMemo, useState } from 'react';

import { PageShell } from '@/components/PageShell';
import { RestaurantCard } from '@/components/RestaurantCard';
import { WriteFab } from '@/components/SiteNav';
import { Chip } from '@/design-system/components/Chip';
import { Spinner } from '@/design-system/components/Spinner';
import { TextField } from '@/design-system/components/TextField';
import { Empty } from '@/design-system/components/Empty';
import { IconButton } from '@/design-system/components/IconButton';
import { Text } from '@/design-system/typography/Text';
import { CATEGORY_FILTERS, type Restaurant } from '@/lib/restaurants';

/**
 * FINAL · 1／3 맛집 목록페이지 (S7Bce) 의 화면 부분.
 *
 * 데이터는 `page.tsx`(서버 컴포넌트)가 Supabase 에서 읽어 넘긴다. 검색어와 카테고리
 * 칩은 브라우저에서만 쓰는 상태라 이쪽에 남는다. 서버 컴포넌트 안에 `useState` 를
 * 둘 수 없어 갈라놓았다.
 *
 * 시안의 상태바(9:41 · 신호/와이파이/배터리)는 모바일 목업 장치라 웹에서는 렌더하지 않는다.
 *
 * 반응형: 카드 목록은 시안의 1열에서 시작해 sm 2열 · lg 3열까지 넓어지고,
 * 컨테이너가 1280 에서 멈춰 그 바깥은 좌우 여백이 된다.
 * 가로형 카드(사진 106 + 본문)라 4열까지 가면 본문 폭이 170px 아래로 떨어져 3열을 상한으로 둔다.
 */
export function DiscoverView({ restaurants }: { restaurants: Restaurant[] }) {
  const [category, setCategory] = useState<string>(CATEGORY_FILTERS[0]);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const keyword = query.trim();
    if (!keyword) return restaurants;
    return restaurants.filter(
      (item) => item.name.includes(keyword) || item.category.includes(keyword)
    );
  }, [query, restaurants]);

  return (
    <PageShell className="flex flex-col gap-5 pt-2">
      {/* 사용자 헤더 (wyYJT) */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-background-brand"
          >
            <Text variant="heading-md" as="span" className="text-text-on-brand">
              🍜
            </Text>
          </div>
          <div className="flex flex-col gap-[3px]">
            <Text variant="label-md" className="text-text-brand">
              안녕하세요, 구로먹깨비님
            </Text>
            <Text variant="label-md" className="text-text-subtle">
              구로구 · 차로 30분 생활권
            </Text>
          </div>
        </div>
        <IconButton name="notification" label="알림" />
      </div>

      {/* 히어로 (zg5yc) */}
      <div className="flex flex-col gap-2">
        <h1 className="flex flex-col gap-2">
          <Text variant="heading-lg" as="span" className="text-text-brand">
            오늘의 식탁에서
          </Text>
          <Text variant="display-md" as="span" className="text-text-brand">
            숨은 한 끼를 발견해요
          </Text>
        </h1>
        <Text variant="label-md" className="text-text-muted">
          광고 없이, 이웃이 직접 다녀온 장소만 모았어요.
        </Text>
      </div>

      {/* 검색 (N9TzoG) */}
      <TextField
        label="맛집 검색"
        hideLabel
        size="lg"
        type="search"
        leadingIcon="search"
        placeholder="맛집 이름을 검색해보세요"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="md:max-w-[480px]"
      />

      {/* 카테고리 칩 (A5LRO4)
          카테고리는 아직 DB 에 없다. 칩은 시안대로 두되 선택만 바뀌고 목록은 걸러지지 않는다. */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_FILTERS.map((item) => (
          <Chip
            key={item}
            label={item}
            selected={category === item}
            onClick={() => setCategory(item)}
          />
        ))}
      </div>

      {/* 목록 (w2YGB) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-px">
            <Text variant="heading-md" as="h2">
              근처의 맛집
            </Text>
            <Text variant="heading-sm" as="span" className="text-text-brand">
              neighbors&rsquo; picks
            </Text>
          </div>
          <Text variant="label-md" as="span" className="shrink-0 text-text-brand">
            무한 스크롤
          </Text>
        </div>

        {results.length > 0 ? (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((restaurant, index) => (
              <li key={restaurant.id}>
                {/* 첫 카드 사진이 이 화면의 LCP 요소다 */}
                <RestaurantCard restaurant={restaurant} priority={index === 0} />
              </li>
            ))}
          </ul>
        ) : query.trim() ? (
          <Empty
            icon="search"
            heading="검색 결과가 없어요"
            description={`'${query}' 와 일치하는 맛집을 찾지 못했어요.`}
          />
        ) : (
          // 검색어가 없는데 결과도 없으면 아직 아무도 등록하지 않은 것이다.
          // 검색 실패와 같은 문구를 쓰면 "내가 뭘 잘못 쳤나" 로 읽힌다.
          <Empty
            icon="image"
            heading="아직 등록된 맛집이 없어요"
            description="첫 번째 이웃이 되어 좋았던 한 끼를 나눠주세요."
          />
        )}

        {/* 무한 스크롤 로더 (XB0d0) — 시안 상태를 그대로 표시한다.
            페이지네이션은 아직 없다. 목록은 한 번에 전부 내려온다. */}
        {results.length > 0 ? (
          <div className="flex h-[38px] items-center justify-center gap-2">
            <Spinner />
            <Text variant="label-md" className="text-text-subtle">
              더 많은 맛집을 불러오는 중...
            </Text>
          </div>
        ) : null}
      </section>

      <WriteFab />
    </PageShell>
  );
}
