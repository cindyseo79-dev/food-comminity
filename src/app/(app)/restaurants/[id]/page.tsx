import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PageShell } from '@/components/PageShell';
import { NaverMap } from '@/components/NaverMap';
import { Badge } from '@/design-system/components/Badge';
import { Button } from '@/design-system/components/Button';
import { IconButton } from '@/design-system/components/IconButton';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import { getPlace } from '@/lib/place';
import { ADDRESS_PENDING } from '@/lib/place-rules';
import { toRestaurantDetail } from '@/lib/restaurants';
import { createReadOnlyClient, readSessionUser } from '@/lib/supabase/server';

import { EditPlaceButton } from './EditPlaceButton';

/**
 * FINAL · 2／3 맛집 상세페이지 (C9zcy).
 *
 * 시안의 "오늘의 메뉴 여행" 은 `layout: "none"` 프레임 안에 갈지자 경로(SVG path)와
 * 사진·카드를 좌표로 배치한 장식 지도다. 좌표 배치는 폭이 변하면 그대로 깨지므로
 * STOP 카드 3장을 흐름 레이아웃으로 옮겼다 — 경로 그래픽은 재현하지 않는다.
 *
 * DB 에서 오는 값은 이름·본문·사진·주소·작성자뿐이다. 나머지는 `restaurants.ts` 의
 * 고정값이라 어느 맛집을 열어도 같게 나온다.
 *
 * 반응형: 본문은 1280 컨테이너 안에서 lg 이상일 때 사진/개요를 2단으로 나눈다.
 */
export default async function RestaurantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createReadOnlyClient();
  const place = await getPlace(supabase, id);

  if (!place) notFound();

  // 클라이언트를 하나 더 만들지 않고 이미 있는 것으로 세션을 본다.
  const user = await readSessionUser(supabase);
  const restaurant = toRestaurantDetail(place, user?.id ?? null);

  const hasAddress = restaurant.address !== ADDRESS_PENDING;

  return (
    <>
      {/* 상세 상단바 (n0RTLq) */}
      <PageShell className="flex h-[50px] items-center justify-between">
        <Link
          href="/"
          aria-label="뒤로"
          className="flex size-12 items-center justify-center rounded-full text-text-brand transition-colors hover:bg-background-brand-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          <Icon name="arrow-left" size={20} />
        </Link>
        <Text variant="heading-md" as="span" className="text-text-brand">
          neighbors&rsquo; pick
        </Text>
        <IconButton name="share" label="공유" />
      </PageShell>

      <PageShell className="flex flex-col gap-5 pt-1">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">
          <div className="flex flex-col gap-2 lg:w-1/2">
            <div className="relative h-[250px] w-full overflow-hidden rounded-[22px] lg:h-[380px]">
              <Image
                src={restaurant.heroImageUrl}
                alt={`${restaurant.name} 사진`}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>

            {/* NAVER Static Map API · 사진 아래 미니 지도 (시안 10 · Zw4DX).
                사진 바로 아래에서 "여기가 어디인지" 를 먼저 답한다. 아래 "주소 및 지도"
                섹션은 길찾기까지 이어지는 자리라 그대로 둔다 — 목적이 다르다.
                주소가 없는 (직접 등록한) 맛집에는 지도가 없으므로 아예 그리지 않는다. */}
            {hasAddress ? (
              <NaverMap
                address={restaurant.address}
                showAddressPill
                className="h-[160px] lg:h-[200px]"
              />
            ) : null}

            {/* 사진을 2장 이상 올렸을 때만 나머지를 썸네일로 잇는다.
                시안에는 없는 파생 배치다 — 시안은 사진 1장을 전제로 그려져 있다. */}
            {restaurant.imageUrls.length > 1 ? (
              <ul className="grid grid-cols-4 gap-2">
                {restaurant.imageUrls.slice(1).map((url, index) => (
                  <li key={url} className="relative aspect-square overflow-hidden rounded-12">
                    <Image
                      src={url}
                      alt={`${restaurant.name} 사진 ${index + 2}`}
                      fill
                      sizes="(min-width: 1024px) 12vw, 25vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="flex flex-col gap-5 lg:flex-1">
            {/* 맛집 이름 영역 (vZrTt) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <Text variant="heading-lg" as="h1">
                  {restaurant.name}
                </Text>
                <Badge type="info" size="lg" className="shrink-0">
                  {`♥ ${restaurant.likes}`}
                </Badge>
              </div>

              <Text variant="heading-lg" className="text-text-brand">
                {restaurant.tagline}
              </Text>

              <Text variant="label-md" className="text-text-muted">
                {restaurant.note}
              </Text>

              {restaurant.isMine ? (
                <div className="flex items-center justify-between gap-3 pt-1.5">
                  <Text variant="label-md" as="span" className="text-text-disabled">
                    내가 등록한 맛집
                  </Text>
                  {/* 시안에는 "삭제" 버튼도 있으나 삭제 기능은 아직 없다.
                      아무 일도 하지 않는 버튼을 남기지 않고 붙일 때 함께 되살린다. */}
                  <EditPlaceButton placeId={restaurant.id} />
                </div>
              ) : null}
            </div>

            {/* 방문 정보 (G14sG) */}
            <ul className="grid grid-cols-3 gap-2">
              {restaurant.visitInfo.map((info) => (
                <li
                  key={info.label}
                  className="flex flex-col items-center gap-1 rounded-14 border border-border-default bg-background-elevated px-2 py-3"
                >
                  <Text variant="body-lg" as="span" aria-hidden="true">
                    {info.emoji}
                  </Text>
                  <Text variant="label-md" as="span">
                    {info.value}
                  </Text>
                  <Text variant="label-md" as="span" className="text-text-disabled">
                    {info.label}
                  </Text>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 맛집 내용 카드 (B5xnx) — body 만 DB 값이다. */}
        <section className="flex flex-col gap-2 rounded-18 border border-border-brand bg-background-brand p-4">
          <Text variant="label-lg" as="h2" className="text-text-on-brand">
            {restaurant.story.title}
          </Text>
          <Text variant="heading-md" className="text-text-on-brand">
            {restaurant.story.quote}
          </Text>
          <Text variant="label-md" className="whitespace-pre-line text-text-on-brand">
            {restaurant.story.body}
          </Text>
        </section>

        {/* 오늘의 메뉴 여행 (y8KeId) */}
        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-px">
              <Text variant="heading-sm" as="h2">
                {restaurant.course.title}
              </Text>
              <Text variant="heading-sm" as="span" className="text-text-brand">
                {restaurant.course.subtitle}
              </Text>
            </div>
            <Text variant="label-md" as="span" className="shrink-0 text-text-brand">
              {restaurant.course.duration}
            </Text>
          </div>

          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {restaurant.course.stops.map((stop) => (
              <li
                key={stop.order}
                className="flex flex-col overflow-hidden rounded-16 border border-border-default bg-background-elevated"
              >
                <Image
                  src={stop.imageUrl}
                  alt=""
                  width={400}
                  height={248}
                  className="h-[124px] w-full object-cover"
                />
                <div className="flex flex-col items-start gap-1.5 p-3">
                  <Badge type="info">{stop.order}</Badge>
                  <Text variant="heading-md" as="h3" className="text-text-brand">
                    {stop.name}
                  </Text>
                  <Text variant="label-md" className="text-text-subtle">
                    {stop.description}
                  </Text>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 저장된 주소를 네이버 Geocoding으로 좌표화해 실제 Static Map을 표시한다. */}
        <section className="flex flex-col gap-3">
          <Text variant="heading-sm" as="h2">
            주소 및 지도
          </Text>

          <NaverMap address={restaurant.address} className="h-[170px] lg:h-[280px]" />

          <Text variant="label-md" className="text-text-subtle">
            {hasAddress ? restaurant.address : '주소는 등록 대기중이에요.'}
          </Text>

          {hasAddress ? (
            <a
              href={`https://map.naver.com/p/search/${encodeURIComponent(restaurant.address)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-12 border border-border-default bg-background-elevated px-5 font-sans text-200 font-semibold text-text-default transition-colors hover:bg-background-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus md:max-w-[280px]"
            >
              <Icon name="share" size={20} />
              네이버 지도에서 보기
            </a>
          ) : (
            <Button size="lg" leftIcon="share" disabled className="w-full md:max-w-[280px]">
              네이버 지도에서 보기
            </Button>
          )}
        </section>
      </PageShell>
    </>
  );
}
