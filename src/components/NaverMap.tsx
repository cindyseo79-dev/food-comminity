'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';

import { Badge } from '@/design-system/components/Badge';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import { ADDRESS_PENDING } from '@/lib/place-rules';

/**
 * 네이버 Static Map 미리보기.
 *
 * 시안 07(XaVqa · A1atZ) · 10(qu2MN · Zw4DX) · 상세 하단(SxaZy)이 모두 같은 프레임을 쓴다:
 * radius 18 · clip · 좌상단 "N NAVER 지도 API" 배지. 달라지는 건 높이와 위에 얹는 것뿐이라
 * 프레임을 하나로 두고 오버레이를 프로퍼티로 연다.
 *
 * 지도 이미지는 브라우저가 직접 네이버를 부르지 않는다 — `/api/naver/map` 이 키를 들고
 * 대신 부른다. 키가 클라이언트 번들에 실리면 그대로 새어 나간다.
 */

/**
 * 네이버 브랜드 그린. 디자인 토큰이 아니다 — 시안에서도 `#03C75A` 원시값으로 박혀 있고,
 * `/api/naver/map` 의 마커 색도 같은 값이다. 우리 팔레트가 바뀌어도 이 색은 따라가면 안 된다.
 */
const NAVER_GREEN = '#03C75A';

/** Static Map 의 zoom level. 시안은 한 배율만 그려져 있어 route 기본값과 같은 16에서 시작한다. */
const LEVEL_DEFAULT = 16;
const LEVEL_MIN = 10;
const LEVEL_MAX = 18;

export type NaverMapProps = {
  address: string;
  longitude?: number | null;
  latitude?: number | null;
  className?: string;
  /**
   * 오른쪽에 +/− 컨트롤을 띄운다 (시안 07 · LmjnN).
   *
   * Static Map 이라 실제로 움직이는 지도는 아니지만, 버튼이 `level` 을 바꿔 이미지를
   * 다시 받아오므로 확대·축소는 진짜로 동작한다.
   */
  zoomable?: boolean;
  /** 좌하단에 주소 pill 을 얹는다 (시안 10 · pO4jD). */
  showAddressPill?: boolean;
};

export function NaverMap({
  address,
  longitude,
  latitude,
  className,
  zoomable = false,
  showAddressPill = false,
}: NaverMapProps) {
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState(LEVEL_DEFAULT);
  const hasAddress = Boolean(address && address !== ADDRESS_PENDING);
  const hasCoordinate = longitude != null && latitude != null;

  const mapSrc = useMemo(() => {
    const params = new URLSearchParams();
    if (hasAddress) params.set('address', address);
    if (hasCoordinate) {
      params.set('lng', String(longitude));
      params.set('lat', String(latitude));
    }
    params.set('level', String(level));
    return `/api/naver/map?${params.toString()}`;
  }, [address, hasAddress, hasCoordinate, latitude, level, longitude]);

  if ((!hasAddress && !hasCoordinate) || failed) {
    return (
      <div
        className={`flex min-h-[170px] flex-col items-center justify-center gap-2 rounded-18 bg-background-surface p-5 text-center${className ? ` ${className}` : ''}`}
      >
        <Icon name="home" size={32} className="text-text-muted" />
        <Text variant="heading-sm" as="span">
          지도에 표시할 위치가 없어요
        </Text>
        <Text variant="body-md" className="text-text-muted">
          장소 검색에서 주소가 있는 장소를 선택해주세요.
        </Text>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-[160px] overflow-hidden rounded-18 bg-background-surface${className ? ` ${className}` : ''}`}
    >
      <Image
        src={mapSrc}
        alt={`${address || '선택한 장소'} 네이버 지도`}
        fill
        unoptimized
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover"
        onError={() => setFailed(true)}
      />

      {/* NAVER Maps API 제공 배지 (k4wRi) — 오픈 API 이용 표기다. 지울 수 없다. */}
      <Badge type="success" className="absolute left-3 top-3">
        N NAVER 지도 API
      </Badge>

      {zoomable ? (
        <div className="absolute right-3 top-1/2 flex w-[34px] -translate-y-1/2 flex-col overflow-hidden rounded-10 border border-border-default bg-background-elevated">
          <ZoomButton
            label="지도 확대"
            glyph="+"
            disabled={level >= LEVEL_MAX}
            onClick={() => setLevel((current) => Math.min(LEVEL_MAX, current + 1))}
          />
          <ZoomButton
            label="지도 축소"
            glyph="−"
            disabled={level <= LEVEL_MIN}
            onClick={() => setLevel((current) => Math.max(LEVEL_MIN, current - 1))}
          />
        </div>
      ) : null}

      {/* 미니 지도 주소 박스 (pO4jD). 시안의 radius 16 은 높이 32 의 절반이라 알약과 같다 —
          radius-16 토큰을 새로 만들지 않고 rounded-full 로 둔다.
          그림자는 시안 effect(0 2 6 · 검정 10%) 그대로다. */}
      {showAddressPill && hasAddress ? (
        <div className="absolute inset-x-3 bottom-3 flex h-8 items-center gap-2 rounded-full bg-background-elevated px-3 shadow-[0_2px_6px_rgba(0,0,0,0.1)]">
          <Icon name="home" size={16} className="shrink-0" style={{ color: NAVER_GREEN }} />
          <Text variant="label-md" as="span" className="truncate">
            {address}
          </Text>
        </div>
      ) : null}
    </div>
  );
}

function ZoomButton({
  label,
  glyph,
  disabled,
  onClick,
}: {
  label: string;
  glyph: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-9 items-center justify-center font-sans text-400 font-semibold leading-none text-text-default transition-colors hover:bg-background-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus disabled:text-text-disabled"
    >
      <span aria-hidden="true">{glyph}</span>
    </button>
  );
}
