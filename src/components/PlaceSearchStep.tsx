'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

import { PageShell } from '@/components/PageShell';
import { PlaceStepHeader } from '@/components/PlaceStepHeader';
import { Badge } from '@/design-system/components/Badge';
import { Button } from '@/design-system/components/Button';
import { Empty } from '@/design-system/components/Empty';
import { TextField } from '@/design-system/components/TextField';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import type { NaverPlace } from '@/lib/naver-place';
import { ADDRESS_PENDING, TITLE_MAX, normalizeTitle } from '@/lib/place-rules';
import type { SelectedPlace } from '@/lib/place-selection';

/**
 * FINAL · 08 장소 검색 결과 (CCCIj) 와 FINAL · 09 검색 없음 · 직접 입력 (MllwR).
 *
 * 두 시안은 같은 화면의 두 상태다 — 상단바와 검색창이 픽셀 단위로 같고 그 아래만
 * "결과 목록" 이냐 "결과 없음 + 직접 입력" 이냐로 갈린다. 그래서 한 컴포넌트다.
 * 시안에 없는 loading·error 는 여기서 파생한 상태다.
 *
 * 결과를 고르면 시안 07 지도 화면으로 돌아가 위치를 확인시키고, 직접 입력은 주소가
 * 없으므로 지도에 보여줄 것이 없어 바로 폼으로 돌려보낸다.
 */

type SearchState = 'loading' | 'results' | 'empty' | 'error';

export function PlaceSearchStep({
  initialQuery,
  onBack,
  onClose,
  onSelect,
  onSelectDirect,
}: {
  initialQuery: string;
  /** 상단 ← — 시안 07 장소 등록 화면으로 돌아간다. */
  onBack: () => void;
  /** 상단 X — 게시글 등록 폼으로 빠져나간다. */
  onClose: () => void;
  /** 검색 결과에서 고른 장소. 주소와 좌표가 있다. */
  onSelect: (place: SelectedPlace) => void;
  /** 장소명만 직접 입력한 경우. 주소는 등록 대기중이 된다. */
  onSelectDirect: (place: SelectedPlace) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  /**
   * 실제로 네이버에 물어볼 검색어. 문자열이 아니라 객체로 들고 있는 이유:
   * 같은 검색어로 다시 검색을 눌렀을 때도 새 객체가 되어 effect 가 다시 돈다.
   * 문자열이면 값이 같아 아무 일도 일어나지 않는다.
   */
  const [request, setRequest] = useState(() => ({ keyword: initialQuery.trim() }));
  const [directName, setDirectName] = useState(initialQuery);
  const [places, setPlaces] = useState<NaverPlace[]>([]);
  const [state, setState] = useState<SearchState>('loading');
  const [message, setMessage] = useState('');
  const [directError, setDirectError] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * 앞 화면에서 검색어를 들고 넘어오므로 도착하자마자 한 번 검색한다.
   * 시안 08·09 는 둘 다 "이미 검색이 끝난" 화면이다 — 빈 화면을 먼저 보여주지 않는다.
   */
  useEffect(() => {
    let cancelled = false;

    async function run(keyword: string) {
      if (keyword.length < 2) {
        setPlaces([]);
        setState('empty');
        return;
      }

      setState('loading');
      setMessage('');

      try {
        const response = await fetch(`/api/naver/places?q=${encodeURIComponent(keyword)}`);
        const payload = await response.json().catch(() => null);
        if (cancelled) return;

        if (!response.ok) {
          setMessage(payload?.message ?? '장소를 검색하지 못했어요.');
          setState('error');
          return;
        }

        const nextPlaces: NaverPlace[] = Array.isArray(payload?.places) ? payload.places : [];
        setPlaces(nextPlaces);
        setState(nextPlaces.length > 0 ? 'results' : 'empty');
      } catch {
        if (cancelled) return;
        setMessage('네트워크 오류로 장소를 검색하지 못했어요.');
        setState('error');
      }
    }

    void run(request.keyword);

    return () => {
      cancelled = true;
    };
  }, [request]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = query.trim();

    if (keyword.length < 2) {
      setMessage('장소명을 2자 이상 입력해주세요.');
      setState('error');
      return;
    }

    // 직접 입력 칸은 늘 마지막으로 검색한 말을 들고 있는다 — 결과가 없을 때
    // 사용자가 방금 친 이름을 다시 타이핑하게 만들지 않는다.
    setDirectName(keyword);
    setDirectError('');
    setRequest({ keyword });
  }

  function clearQuery() {
    setQuery('');
    inputRef.current?.focus();
  }

  function selectResult(place: NaverPlace) {
    onSelect({
      name: place.name,
      address: place.roadAddress || place.address,
      longitude: place.longitude,
      latitude: place.latitude,
    });
  }

  function selectDirect() {
    const name = normalizeTitle(directName);
    if (!name) {
      setDirectError(`장소명은 1자 이상 ${TITLE_MAX}자 이하로 입력해주세요.`);
      return;
    }

    onSelectDirect({ name, address: ADDRESS_PENDING });
  }

  /** 검색창 아래 helper. 시안 08 은 "검색 결과 3개", 09 는 "일치하는 장소가 없습니다." */
  const searchHelper =
    state === 'results'
      ? `검색 결과 ${places.length}개`
      : state === 'empty'
        ? '일치하는 장소가 없습니다.'
        : state === 'loading'
          ? '네이버에서 장소를 찾고 있어요.'
          : message;

  return (
    <>
      <PlaceStepHeader
        title="장소 검색"
        onBack={onBack}
        backLabel="장소 등록으로 돌아가기"
        onClose={onClose}
        closeLabel="장소 검색 닫기"
      />

      <PageShell className="pb-6 pt-2">
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
          {/* 검색 결과 검색창 (WjiZ1 / yNFEF) */}
          <form onSubmit={submit}>
            <TextField
              ref={inputRef}
              label="장소 검색"
              size="lg"
              leadingIcon="search"
              trailingIcon={query ? 'close' : undefined}
              onTrailingIconClick={query ? clearQuery : undefined}
              trailingIconLabel="검색어 지우기"
              placeholder="장소명 또는 주소를 검색하세요"
              value={query}
              error={state === 'error'}
              helperText={searchHelper}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" className="sr-only">
              장소 검색하기
            </button>
          </form>

          {state === 'loading' ? (
            <div
              className="flex min-h-[240px] flex-col items-center justify-center gap-3"
              role="status"
            >
              <Icon name="refresh" size={32} className="animate-spin text-text-brand" />
              <Text variant="body-md" className="text-text-muted">
                네이버에서 장소를 찾고 있어요.
              </Text>
            </div>
          ) : null}

          {state === 'results' ? (
            <>
              {/* 검색 결과 요약 (FxtKX) */}
              <div className="flex items-center justify-between gap-3">
                <Text variant="label-lg" as="h2" id="place-search-results">
                  검색 결과 {places.length}개
                </Text>
                <Badge type="success" className="shrink-0">
                  N 네이버 지역검색
                </Badge>
              </div>

              {/* 장소 검색 결과 목록 (xbCCn) */}
              <ul aria-labelledby="place-search-results" className="flex flex-col">
                {places.map((place) => (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => selectResult(place)}
                      className="flex min-h-[72px] w-full items-center gap-3 border-b border-border-default px-2 text-left transition-colors hover:bg-background-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus"
                    >
                      <Icon name="home" size={20} className="shrink-0 text-text-brand" />
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <Text variant="label-lg" as="span" className="truncate">
                          {place.name}
                        </Text>
                        <Text variant="label-md" as="span" className="truncate text-text-muted">
                          {place.roadAddress || place.address}
                        </Text>
                      </span>
                      <Icon name="chevron-right" size={20} className="shrink-0 text-text-muted" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* 검색 결과 안내 (p2lgoS) */}
              <StepHint>원하는 장소를 선택하면 지도에서 위치를 확인할 수 있어요.</StepHint>
            </>
          ) : null}

          {state === 'empty' || state === 'error' ? (
            <>
              {/* 장소 검색 결과 없음 (Cx22r) */}
              <Empty
                tone="subtle"
                icon={state === 'error' ? 'warning' : 'image'}
                heading={state === 'error' ? '장소를 불러오지 못했어요' : '검색 결과가 없어요'}
                description={
                  state === 'error'
                    ? message
                    : '검색어를 다시 확인하거나 아래에서 장소명을 직접 입력해주세요.'
                }
              />

              {/* 장소 직접 입력 카드 (E8guHY) */}
              <section className="flex flex-col gap-3 rounded-14 border border-border-default bg-background-elevated p-4">
                <div className="flex items-center justify-between gap-3">
                  <Text variant="label-lg" as="h2">
                    장소명 직접 입력
                  </Text>
                  <Badge type="warning" className="shrink-0">
                    주소 없이 등록
                  </Badge>
                </div>

                <TextField
                  label="장소명"
                  size="lg"
                  leadingIcon="search"
                  maxLength={TITLE_MAX}
                  value={directName}
                  error={Boolean(directError)}
                  helperText={directError || '주소 없이 장소명으로 등록합니다.'}
                  onChange={(event) => {
                    setDirectName(event.target.value);
                    setDirectError('');
                  }}
                />

                <Button type="button" size="lg" className="w-full" onClick={selectDirect}>
                  장소명으로 등록하기
                </Button>
              </section>

              {/* 직접 등록 안내 (ZcNtJ) */}
              <StepHint>직접 등록한 장소는 지도 위치가 표시되지 않아요.</StepHint>
            </>
          ) : null}
        </div>
      </PageShell>
    </>
  );
}

/** info 16 + label-md muted. 시안 08·09 하단 안내 두 줄이 같은 모양이다. */
function StepHint({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon name="info" size={16} className="shrink-0 text-text-muted" />
      <Text variant="label-md" className="text-text-muted">
        {children}
      </Text>
    </div>
  );
}
