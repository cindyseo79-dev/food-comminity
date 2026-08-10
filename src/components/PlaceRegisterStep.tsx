'use client';

import { useState, type FormEvent } from 'react';

import { NaverMap } from '@/components/NaverMap';
import { PageShell } from '@/components/PageShell';
import { PlaceStepHeader } from '@/components/PlaceStepHeader';
import { Button } from '@/design-system/components/Button';
import { TextField } from '@/design-system/components/TextField';
import { Text } from '@/design-system/typography/Text';
import { ADDRESS_PENDING } from '@/lib/place-rules';
import type { SelectedPlace } from '@/lib/place-selection';

/**
 * FINAL · 07 장소 등록 · 지도 선택 (XaVqa).
 *
 * 위에서 아래로: 장소 검색 입력창 → 네이버 지도 300 → 검색된 장소 주소 → 이 위치로 등록하기.
 *
 * 시안은 "장소를 이미 고른 뒤" 한 장만 그려져 있다. 처음 들어오면 고른 장소가 없으므로
 * 지도와 주소 칸은 빈 상태로 시작하고 등록 버튼은 잠근다 — 아직 아무 위치도 가리키지 않는
 * 지도를 그럴듯하게 보여주지 않는다.
 *
 * 검색은 이 화면에서 하지 않는다. 입력창을 제출하면 시안 08 검색 결과 화면으로 넘긴다.
 */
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

  const hasAddress = Boolean(selected && selected.address !== ADDRESS_PENDING);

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

          {/* NAVER Static Map API · 장소 선택 (A1atZ) */}
          <NaverMap
            address={selected?.address ?? ADDRESS_PENDING}
            longitude={selected?.longitude}
            latitude={selected?.latitude}
            zoomable
            className="h-[300px]"
          />

          {/* 검색된 장소 주소 박스 (Uq58X) */}
          <TextField
            label="검색된 장소"
            size="lg"
            leadingIcon="home"
            readOnly
            value={hasAddress ? (selected?.address ?? '') : ''}
            placeholder="아직 선택한 장소가 없어요"
            helperText={
              hasAddress
                ? '선택한 위치의 도로명 주소입니다.'
                : '위에서 장소를 검색하면 주소가 채워져요.'
            }
          />

          {selected && !hasAddress ? (
            <Text variant="label-md" className="text-text-muted">
              {selected.name} — 주소 없이 등록되는 장소예요.
            </Text>
          ) : null}

          {/* 이 위치로 등록하기 버튼 (E2q3U) */}
          <Button
            type="button"
            size="lg"
            disabled={!selected}
            className="w-full"
            onClick={() => {
              if (selected) onConfirm(selected);
            }}
          >
            이 위치로 등록하기
          </Button>
        </div>
      </PageShell>
    </>
  );
}
