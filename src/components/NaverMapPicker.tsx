'use client';

import { useEffect, useRef, useState } from 'react';

import { Badge } from '@/design-system/components/Badge';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import {
  MAP_ZOOM_DEFAULT,
  MAP_ZOOM_MAX,
  MAP_ZOOM_MIN,
  SEOUL_CITY_HALL,
  isSamePoint,
  type Coordinate,
} from '@/lib/naver-maps';

/**
 * 네이버 Dynamic Map 으로 위치를 고르는 지도 (시안 07 · A1atZ 자리).
 *
 * 고르는 방식은 "핀 고정 + 지도 이동" 이다 — 핀은 화면 한가운데에 붙박이로 있고
 * 지도가 그 아래에서 움직인다. 지도를 눌러 마커를 찍는 방식이 아닌 이유는 손가락이다:
 * 모바일에서 마커를 찍으면 손가락이 목표 지점을 가려 정확히 어디에 찍혔는지 보이지 않고,
 * 미세 조정에는 결국 확대 후 다시 찍기가 필요하다. 핀을 고정하면 조준점이 늘 보인다.
 *
 * `NaverMap`(Static Map 이미지)을 대체하지 않는다. 상세 화면처럼 보기만 하는 자리는
 * 이미지 한 장이면 되고, 거기에 SDK 를 얹으면 첫 화면에 200KB 넘는 스크립트가 붙는다.
 * 움직여야 하는 자리만 이 컴포넌트를 쓴다.
 */

/** 네이버 브랜드 그린. `NaverMap` 과 같은 값이다 — 우리 팔레트가 바뀌어도 따라가지 않는다. */
const NAVER_GREEN = '#03C75A';

/* ── SDK 타입 ───────────────────────────────────────────────────────────────
   `@types/navermaps` 를 새로 받지 않는다. 우리가 부르는 것은 아래 몇 개뿐이라
   의존성을 하나 늘리는 것보다 쓰는 만큼만 적어두는 편이 확인하기 쉽다. */

type NaverLatLng = { lat(): number; lng(): number };

type NaverMapInstance = {
  getCenter(): NaverLatLng;
  setCenter(latlng: NaverLatLng): void;
  getZoom(): number;
  setZoom(zoom: number, useEffect?: boolean): void;
  destroy(): void;
};

type NaverMapsNamespace = {
  LatLng: new (lat: number, lng: number) => NaverLatLng;
  Map: new (element: HTMLElement, options: Record<string, unknown>) => NaverMapInstance;
  Event: {
    addListener(target: unknown, eventName: string, handler: () => void): unknown;
    removeListener(listener: unknown): void;
  };
};

declare global {
  interface Window {
    naver?: { maps?: NaverMapsNamespace };
    /** 키가 틀리거나 도메인이 등록되지 않았을 때 SDK 가 직접 부르는 전역 훅. */
    navermap_authFailure?: () => void;
  }
}

/* ── SDK 로더 ────────────────────────────────────────────────────────────── */

/**
 * 스크립트는 문서에 한 번만 붙인다. 지도가 두 개 열려도, 화면을 오갔다 돌아와도
 * 같은 약속을 기다린다 — 두 번 붙이면 `window.naver` 가 통째로 갈아끼워지면서
 * 먼저 만든 지도의 내부 참조가 끊긴다.
 */
let sdkPromise: Promise<NaverMapsNamespace> | null = null;

function loadNaverMaps(): Promise<NaverMapsNamespace> {
  if (sdkPromise) return sdkPromise;

  const pending = (async () => {
    if (window.naver?.maps) return window.naver.maps;

    const response = await fetch('/api/naver/maps-script');
    const payload = await response.json().catch(() => null);

    if (!response.ok || typeof payload?.src !== 'string') {
      throw new Error(payload?.message ?? '네이버 지도를 불러오지 못했어요.');
    }

    await new Promise<void>((resolve, reject) => {
      // 인증 실패는 404 가 아니다 — 스크립트는 200 으로 정상히 내려오고, 실행된 뒤에
      // 이 훅을 부른다. onerror 만 보고 있으면 영원히 로딩 상태로 남는다.
      window.navermap_authFailure = () =>
        reject(
          new Error(
            '네이버 지도 인증에 실패했어요. NCP 콘솔의 Client ID 와 등록한 웹 서비스 URL을 확인해주세요.'
          )
        );

      const script = document.createElement('script');
      script.src = payload.src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('네이버 지도 스크립트를 불러오지 못했어요.'));
      document.head.appendChild(script);
    });

    if (!window.naver?.maps) throw new Error('네이버 지도 스크립트가 비어 있어요.');
    return window.naver.maps;
  })();

  sdkPromise = pending;
  // 실패는 기억하지 않는다. 키를 채우고 새로고침한 뒤 다시 시도할 수 있어야 한다.
  pending.catch(() => {
    sdkPromise = null;
  });

  return pending;
}

/* ── 컴포넌트 ────────────────────────────────────────────────────────────── */

export type NaverMapPickerProps = {
  /** 지도의 중심. 없으면 서울시청에서 시작한다. */
  latitude?: number | null;
  longitude?: number | null;
  /**
   * 사용자가 지도를 움직여 중심이 바뀌었을 때만 부른다.
   *
   * 처음 그릴 때와 `latitude`/`longitude` 를 받아 우리가 옮겼을 때는 부르지 않는다 —
   * 그러면 검색으로 고른 장소가 도착하자마자 역지오코딩 결과로 덮어써진다.
   */
  onMove: (coordinate: Coordinate) => void;
  /** 지도 아래쪽에 얹을 한 줄. 보통 지금 핀이 가리키는 주소다. */
  caption?: string;
  className?: string;
};

export function NaverMapPicker({
  latitude,
  longitude,
  onMove,
  caption,
  className,
}: NaverMapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<NaverMapInstance | null>(null);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [zoom, setZoom] = useState(MAP_ZOOM_DEFAULT);

  /**
   * 지도를 만들 때 쓸 첫 중심. 첫 렌더의 값으로 굳힌다.
   *
   * ref 가 아니라 state 인 이유: 아래 `appliedRef` 의 초깃값으로도 써야 하는데,
   * 렌더 중에 다른 ref 의 `current` 를 읽는 것은 React 가 막는다.
   */
  const [initialCenter] = useState<Coordinate>(() => ({
    latitude: latitude ?? SEOUL_CITY_HALL.latitude,
    longitude: longitude ?? SEOUL_CITY_HALL.longitude,
  }));

  /**
   * "우리가 지도에 넣어준" 마지막 중심.
   *
   * 지도가 멎을 때(`idle`) 중심이 이 값과 같으면 우리가 옮긴 것이고, 다르면 사용자가
   * 끈 것이다. 이 구분이 없으면 onMove → 부모가 좌표 갱신 → setCenter → idle → onMove 가
   * 맞물려 돈다.
   */
  const appliedRef = useRef<Coordinate>(initialCenter);

  /** effect 를 좌표에만 반응시키기 위해 콜백은 ref 로 넘긴다. */
  const onMoveRef = useRef(onMove);
  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    let cancelled = false;
    let listener: unknown = null;

    loadNaverMaps()
      .then((maps) => {
        if (cancelled || !containerRef.current) return;

        const map = new maps.Map(containerRef.current, {
          center: new maps.LatLng(initialCenter.latitude, initialCenter.longitude),
          zoom: MAP_ZOOM_DEFAULT,
          minZoom: MAP_ZOOM_MIN,
          maxZoom: MAP_ZOOM_MAX,
          // +/− 는 시안의 컨트롤을 쓴다. SDK 기본 UI 를 켜면 두 벌이 겹쳐 보인다.
          zoomControl: false,
          mapDataControl: false,
          scaleControl: false,
          // 오픈 API 이용 표기. 끄지 않는다.
          logoControl: true,
          // 마우스 없이도 방향키로 지도를 옮길 수 있어야 한다.
          keyboardShortcuts: true,
        });

        mapRef.current = map;
        setStatus('ready');

        // `dragend` 가 아니라 `idle` 을 듣는다 — 확대·축소로도 중심이 움직이고,
        // 관성 스크롤이 멎기 전에 읽으면 손을 뗀 순간의 좌표가 아니라 지나가던 좌표를 잡는다.
        listener = maps.Event.addListener(map, 'idle', () => {
          const center = map.getCenter();
          const next = { latitude: center.lat(), longitude: center.lng() };

          setZoom(map.getZoom());

          if (isSamePoint(appliedRef.current, next)) return;

          appliedRef.current = next;
          onMoveRef.current(next);
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setMessage(error instanceof Error ? error.message : '네이버 지도를 불러오지 못했어요.');
        setStatus('error');
      });

    return () => {
      cancelled = true;
      if (listener) window.naver?.maps?.Event.removeListener(listener);
      mapRef.current?.destroy();
      mapRef.current = null;
    };
    // `initialCenter` 는 첫 렌더에 굳는 값이라 이 effect 는 실제로 한 번만 돈다.
  }, [initialCenter]);

  /** 밖에서 좌표가 들어오면(검색 결과 선택) 지도를 그리로 옮긴다. */
  useEffect(() => {
    const map = mapRef.current;
    const maps = window.naver?.maps;
    if (!map || !maps || latitude == null || longitude == null) return;

    const next = { latitude, longitude };
    if (isSamePoint(appliedRef.current, next)) return;

    appliedRef.current = next;
    map.setCenter(new maps.LatLng(latitude, longitude));
  }, [latitude, longitude, status]);

  function changeZoom(delta: number) {
    const map = mapRef.current;
    if (!map) return;

    const next = Math.min(MAP_ZOOM_MAX, Math.max(MAP_ZOOM_MIN, map.getZoom() + delta));
    map.setZoom(next, true);
    setZoom(next);
  }

  if (status === 'error') {
    return (
      <div
        className={`flex min-h-[170px] flex-col items-center justify-center gap-2 rounded-18 bg-background-surface p-5 text-center${className ? ` ${className}` : ''}`}
      >
        <Icon name="warning" size={32} className="text-text-muted" />
        <Text variant="heading-sm" as="span">
          지도를 불러오지 못했어요
        </Text>
        <Text variant="body-md" className="text-text-muted">
          {message}
        </Text>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-[160px] overflow-hidden rounded-18 bg-background-surface${className ? ` ${className}` : ''}`}
    >
      <div
        ref={containerRef}
        className="absolute inset-0"
        role="application"
        aria-label="지도를 움직여 위치를 선택하는 네이버 지도. 방향키로도 움직일 수 있어요."
      />

      {status === 'loading' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2" role="status">
          <Icon name="refresh" size={32} className="animate-spin text-text-brand" />
          <Text variant="body-md" className="text-text-muted">
            지도를 불러오고 있어요.
          </Text>
        </div>
      ) : null}

      {/* NAVER Maps API 제공 배지 (k4wRi). SDK 로고는 좌하단이라 겹치지 않는다. */}
      <Badge type="success" className="absolute left-3 top-3">
        N NAVER 지도 API
      </Badge>

      {/*
        중심 고정 핀. 지도 위에 얹힌 장식이라 클릭을 먹지 않는다 —
        pointer-events 를 열어두면 정확히 핀 아래를 짚어 지도를 끌 수 없다.
        래퍼의 아래 끝(-translate-y-full)이 지도 중심에 오도록 맞춰 핀 끝이 조준점이 된다.
      */}
      {status === 'ready' ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center"
          >
            <span
              className="flex size-9 items-center justify-center rounded-full text-white shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
              style={{ backgroundColor: NAVER_GREEN }}
            >
              <Icon name="home" size={20} />
            </span>
            <span
              className="-mt-1 size-3 rotate-45 rounded-[2px]"
              style={{ backgroundColor: NAVER_GREEN }}
            />
          </div>

          {/* 핀 끝이 정확히 어디를 짚는지 보여주는 그림자 점. 핀 몸통이 가리는 지점이다. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/30"
          />

          <div className="absolute right-3 top-1/2 flex w-[34px] -translate-y-1/2 flex-col overflow-hidden rounded-10 border border-border-default bg-background-elevated">
            <ZoomButton
              label="지도 확대"
              glyph="+"
              disabled={zoom >= MAP_ZOOM_MAX}
              onClick={() => changeZoom(1)}
            />
            <ZoomButton
              label="지도 축소"
              glyph="−"
              disabled={zoom <= MAP_ZOOM_MIN}
              onClick={() => changeZoom(-1)}
            />
          </div>
        </>
      ) : null}

      {/* 지금 핀이 가리키는 곳. 시안 10 의 주소 pill 과 같은 모양이다 (pO4jD).
          시안의 bottom-3 대신 한 칸 띄운 이유: 좌하단은 SDK 가 NAVER 로고를 그리는 자리다.
          알약을 시안 높이에 두면 로고를 덮는데, 그 표기는 오픈 API 이용 조건이라 가릴 수 없다. */}
      {status === 'ready' && caption ? (
        <div className="pointer-events-none absolute inset-x-3 bottom-8 flex min-h-8 items-center gap-2 rounded-full bg-background-elevated px-3 shadow-[0_2px_6px_rgba(0,0,0,0.1)]">
          <Icon name="home" size={16} className="shrink-0" style={{ color: NAVER_GREEN }} />
          <Text variant="label-md" as="span" className="truncate">
            {caption}
          </Text>
        </div>
      ) : null}
    </div>
  );
}

/** `NaverMap` 의 +/− 와 같은 모양이다. 두 지도가 한 화면에 같이 놓이지 않아 각자 둔다. */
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
