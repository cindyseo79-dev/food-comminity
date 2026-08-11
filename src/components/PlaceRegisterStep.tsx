'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { NaverMapPicker } from '@/components/NaverMapPicker';
import { PageShell } from '@/components/PageShell';
import { PlaceStepHeader } from '@/components/PlaceStepHeader';
import { Button } from '@/design-system/components/Button';
import { TextField } from '@/design-system/components/TextField';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import { SEOUL_CITY_HALL, type Coordinate } from '@/lib/naver-maps';
import { ADDRESS_PENDING } from '@/lib/place-rules';
import type { SelectedPlace } from '@/lib/place-selection';

/**
 * FINAL · 07 장소 등록 · 지도 선택 (XaVqa).
 *
 * 위에서 아래로: 장소 검색 입력창 → 네이버 지도 300 → 검색된 장소 주소 → 이 위치로 등록하기.
 *
 * 지도는 보기만 하는 그림이 아니라 고르는 도구다. 핀은 화면 한가운데 고정이고 지도가
 * 그 아래에서 움직인다 — 검색으로 대강 찾아온 뒤 실제 가게 자리로 미세 조정하는 것이
 * 이 화면의 일이다. 지도가 멎을 때마다 그 좌표의 주소를 다시 받아 아래 주소 칸을 채운다.
 *
 * 아직 아무것도 고르지 않았으면 지도는 서울시청에서 시작한다. 빈 회색 판을 보여주면
 * "지도가 안 떴다" 와 "아직 안 골랐다" 를 구별할 수 없다. 대신 주소 칸은 비워 두고
 * 등록 버튼은 잠근다 — 사용자가 고르지 않은 서울시청을 고른 것처럼 취급하지 않는다.
 *
 * 검색은 이 화면에서 하지 않는다. 입력창을 제출하면 시안 08 검색 결과 화면으로 넘긴다.
 */

/** 지도가 멎고 이만큼 더 조용하면 주소를 물어본다. 끄는 도중에 매번 부르지 않기 위함이다. */
const ADDRESS_LOOKUP_DELAY_MS = 400;

type AddressState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

export function PlaceRegisterStep({
  selected,
  initialQuery,
  onClose,
  onSearch,
  onConfirm,
}: {
  /** 검색 결과에서 고른 장소. 아직 고르지 않았으면 null. */
  selected: SelectedPlace | null;
  initialQuery: string;
  /** 상단 X — 게시글 등록 폼으로 돌아간다. */
  onClose: () => void;
  /** 검색어를 들고 시안 08 검색 결과 화면으로 넘어간다. */
  onSearch: (query: string) => void;
  onConfirm: (place: SelectedPlace) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [message, setMessage] = useState('');

  const selectedHasAddress = Boolean(selected && selected.address !== ADDRESS_PENDING);

  /**
   * 지도가 바라보는 곳. 검색 결과에 좌표가 있으면 거기서, 없으면 서울시청에서 시작한다.
   * 지도를 끌면 이 값이 따라가고, 주소와 등록될 좌표가 모두 여기서 나온다.
   */
  const [center, setCenter] = useState<Coordinate>(() =>
    selected?.latitude != null && selected?.longitude != null
      ? { latitude: selected.latitude, longitude: selected.longitude }
      : SEOUL_CITY_HALL
  );

  /** 핀이 가리키는 주소. 검색으로 온 주소로 시작하고, 지도를 움직이면 역지오코딩 결과로 바뀐다. */
  const [address, setAddress] = useState(selectedHasAddress ? (selected?.address ?? '') : '');
  const [addressState, setAddressState] = useState<AddressState>(
    selectedHasAddress ? 'ready' : 'idle'
  );

  /** 지도에서 읽어온 건물명. 검색을 거치지 않은 사람에게는 이게 유일한 장소명 후보다. */
  const [buildingName, setBuildingName] = useState('');

  /**
   * 주소를 물어볼 좌표. `center` 와 나누는 이유는 출발점이다 — 처음 그린 지도의 중심은
   * 사용자가 고른 곳이 아니라 우리가 정한 곳이라 물어볼 이유가 없다. 사용자가 지도를
   * 움직였을 때만 이 값이 생긴다.
   */
  const [lookup, setLookup] = useState<Coordinate | null>(null);

  /**
   * 검색 결과가 새로 도착하면 지도와 주소를 그쪽으로 맞춘다.
   *
   * effect 가 아니라 렌더 중에 맞추는 이유: effect 로 하면 옛 주소가 한 번 그려진 뒤
   * 새 주소로 덮이면서 화면이 깜빡인다. React 가 권하는 "prop 이 바뀌었을 때 state
   * 조정하기" 형태다 — 이 렌더는 버려지고 조정된 값으로 곧바로 다시 렌더된다.
   *
   * 지금은 PlaceForm 이 화면을 갈아끼울 때 이 컴포넌트가 통째로 다시 마운트되므로
   * 실제로 걸릴 일이 드물다. 그래도 두는 이유는 그 사실이 저쪽 파일 사정이기 때문이다 —
   * 나중에 두 화면을 동시에 띄우게 되면 이게 없는 쪽이 조용히 틀린다.
   */
  const selectedKey = selected ? `${selected.name}|${selected.address}` : '';
  const [appliedSelection, setAppliedSelection] = useState(selectedKey);

  if (appliedSelection !== selectedKey) {
    setAppliedSelection(selectedKey);

    if (selected) {
      if (selected.latitude != null && selected.longitude != null) {
        setCenter({ latitude: selected.latitude, longitude: selected.longitude });
      }

      if (selected.address !== ADDRESS_PENDING) {
        setAddress(selected.address);
        setAddressState('ready');
        // 검색이 준 주소가 지도가 줄 주소보다 정확하다 ("1층", "○○빌딩 2F" 까지 온다).
        // 우리가 옮긴 지도는 역지오코딩을 부르지 않으므로 이 값이 덮이지 않는다.
        setLookup(null);
        setBuildingName('');
      }
    }
  }

  /** 지도가 멎은 좌표의 주소를 받아온다. 'loading' 은 지도를 움직인 그 자리에서 켠다. */
  useEffect(() => {
    if (!lookup) return;

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/naver/reverse-geocode?lat=${lookup.latitude}&lng=${lookup.longitude}`
        );
        const payload = await response.json().catch(() => null);
        if (cancelled) return;

        if (!response.ok) {
          setAddress('');
          setBuildingName('');
          setAddressState('error');
          return;
        }

        const nextAddress: string = typeof payload?.address === 'string' ? payload.address : '';
        setAddress(nextAddress);
        setBuildingName(typeof payload?.buildingName === 'string' ? payload.buildingName : '');
        setAddressState(nextAddress ? 'ready' : 'empty');
      } catch {
        if (cancelled) return;
        setAddress('');
        setBuildingName('');
        setAddressState('error');
      }
    }, ADDRESS_LOOKUP_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lookup]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = query.trim();

    if (keyword.length < 2) {
      setMessage('장소명을 2자 이상 입력해주세요.');
      return;
    }

    setMessage('');
    onSearch(keyword);
  }

  function handleMove(next: Coordinate) {
    setCenter(next);
    setLookup(next);
    // 주소를 물어보기 전에 먼저 켠다. 끄는 동안 옛 주소가 그대로 남아 있으면
    // 지금 핀이 짚은 곳의 주소인 줄 알게 된다.
    setAddressState('loading');
  }

  const canConfirm = addressState === 'ready' && Boolean(address);

  function confirm() {
    if (!canConfirm) return;

    // 이름의 우선순위: 검색으로 고른 장소명 → 내가 친 검색어 → 지도가 읽어준 건물명.
    // 셋 다 없으면 주소를 이름으로 쓴다. 폼은 이 값을 맛집 이름의 초깃값으로만 쓴다.
    const name = selected?.name?.trim() || query.trim() || buildingName || address;

    onConfirm({
      name,
      address,
      longitude: center.longitude,
      latitude: center.latitude,
    });
  }

  const addressHelper =
    addressState === 'loading'
      ? '지도 위치의 주소를 확인하고 있어요.'
      : addressState === 'error'
        ? '주소를 확인하지 못했어요. 지도를 조금 움직여 다시 시도해주세요.'
        : addressState === 'empty'
          ? '이 위치에는 주소가 없어요. 건물이 있는 곳으로 옮겨주세요.'
          : addressState === 'ready'
            ? '지도를 움직이면 핀이 가리키는 주소로 바뀌어요.'
            : '장소를 검색하거나 지도를 움직여 위치를 정해주세요.';

  return (
    <>
      <PlaceStepHeader title="장소 등록" onClose={onClose} closeLabel="장소 등록 닫기" />

      <PageShell className="pb-6 pt-2">
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
          {/* 장소 검색 입력창 (S1HZc) */}
          <form onSubmit={submitSearch}>
            <TextField
              label="장소 검색"
              size="lg"
              leadingIcon="search"
              placeholder="장소명 또는 주소를 검색하세요"
              value={query}
              error={Boolean(message)}
              helperText={message || '장소명·도로명·건물명으로 검색할 수 있어요.'}
              onChange={(event) => {
                setQuery(event.target.value);
                setMessage('');
              }}
            />
            {/* 시안에는 검색 버튼이 없다 — Enter 로 넘어간다. 키보드가 없는 환경과
                스크린리더를 위해 눈에 보이지 않는 제출 버튼을 남긴다. */}
            <button type="submit" className="sr-only">
              장소 검색하기
            </button>
          </form>

          {/* NAVER Dynamic Map · 핀 고정 + 지도 이동 (A1atZ) */}
          <NaverMapPicker
            latitude={center.latitude}
            longitude={center.longitude}
            onMove={handleMove}
            caption={addressState === 'loading' ? '주소를 확인하고 있어요…' : address}
            className="h-[300px]"
          />

          <div className="flex items-center gap-2">
            <Icon name="info" size={16} className="shrink-0 text-text-muted" />
            <Text variant="label-md" className="text-text-muted">
              지도를 움직여 핀을 가게 자리에 맞춰주세요.
            </Text>
          </div>

          {/* 검색된 장소 주소 박스 (Uq58X) */}
          <TextField
            label="검색된 장소"
            size="lg"
            leadingIcon="home"
            readOnly
            value={address}
            placeholder="아직 선택한 장소가 없어요"
            error={addressState === 'error'}
            helperText={addressHelper}
          />

          {/* 주소가 바뀐 것을 스크린리더에도 알린다. 지도는 눈으로만 보이기 때문이다. */}
          <span aria-live="polite" className="sr-only">
            {addressState === 'ready' && address ? `선택한 위치: ${address}` : ''}
          </span>

          {/* 이 위치로 등록하기 버튼 (E2q3U) */}
          <Button
            type="button"
            size="lg"
            disabled={!canConfirm}
            className="w-full"
            onClick={confirm}
          >
            이 위치로 등록하기
          </Button>
        </div>
      </PageShell>
    </>
  );
}
