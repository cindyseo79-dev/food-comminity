'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';

import { PageShell } from '@/components/PageShell';
import { NaverMap } from '@/components/NaverMap';
import { PlaceRegisterStep } from '@/components/PlaceRegisterStep';
import { PlaceSearchStep } from '@/components/PlaceSearchStep';
import { Button } from '@/design-system/components/Button';
import { FileUploader, type UploadFile } from '@/design-system/components/FileUploader';
import { TextField } from '@/design-system/components/TextField';
import { Textarea } from '@/design-system/components/Textarea';
import { Toast } from '@/design-system/components/Toast';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import {
  ADDRESS_PENDING,
  CONTENT_HELP,
  CONTENT_MAX,
  countErrors,
  IMAGE_ACCEPT,
  IMAGE_HELP,
  TITLE_MAX,
  validatePlace,
} from '@/lib/place-rules';
import type { SelectedPlace } from '@/lib/place-selection';

/**
 * 맛집 등록·수정 공용 폼.
 *
 * FINAL · 3／3 맛집 등록페이지 · 에러상태 (dNx5v) 의 구조를 그대로 쓴다.
 * 두 화면이 검증 규칙·전송 형식·사진 편집 방식을 모두 공유하므로 하나로 둔다.
 * 나누면 한쪽에만 규칙을 고치는 날이 온다.
 *
 * 시안은 "에러 상태" 한 장뿐이라 이름 "황"·사진 없음으로 에러가 켜진 채 그려져 있다.
 * 실제 폼에서 가짜 값을 미리 채워둘 수는 없으므로 빈 폼으로 시작하고, 에러 문구는
 * 저장을 한 번 눌러본 뒤부터 보여준다 — 아무것도 입력하지 않은 사람에게 빨간 글씨를
 * 먼저 들이밀지 않는다.
 *
 * Supabase 는 이 파일에 없다. 브라우저는 `/api/places` 만 안다.
 */

export type PlaceFormProps = {
  /** 수정할 맛집. 없으면 등록 폼이다. */
  place?: {
    id: string;
    title: string;
    content: string;
    address: string;
    /**
     * 이미 등록된 사진의 `place_image.id`. 지울 사진을 서버에 알릴 때 쓴다.
     *
     * 썸네일은 넘기지 않는다. `FileUploader` 가 파일명과 아이콘만 그리는 컴포넌트라
     * 지금은 그릴 자리가 없다 — 미리보기를 붙이려면 디자인 시스템 쪽을 먼저 고쳐야 한다.
     */
    imageIds: string[];
  };
};

/** 새로 고른 파일의 임시 id. 기존 사진의 uuid 와 섞이지 않게 접두사를 붙인다. */
const NEW_FILE_PREFIX = 'new-';

/**
 * 상단바의 "저장" 버튼은 `<form>` 바깥에 있어서 `form` 속성으로 묶는다.
 * 한 화면에 이 폼이 둘 이상 놓일 일이 없어 고정 문자열로 둔다.
 */
const FORM_ID = 'place-form';

export function PlaceForm({ place }: PlaceFormProps) {
  const router = useRouter();

  const isEdit = place != null;

  const [title, setTitle] = useState(place?.title ?? '');
  const [content, setContent] = useState(place?.content ?? '');
  const [address, setAddress] = useState(place?.address ?? ADDRESS_PENDING);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  /**
   * 장소 등록 흐름. 'form' 이면 이 폼이, 나머지는 시안 07/08·09 화면이 보인다.
   *
   * 별도 라우트로 나가지 않는 이유: 이미 고른 사진과 쓰던 본문이 그대로 남아야 한다.
   * 라우트를 옮기면 클라이언트 상태가 날아가고, 그걸 살리려면 폼 전체를 어딘가에
   * 임시 저장해야 한다 — 화면 전환 하나 때문에 감당할 복잡도가 아니다.
   */
  const [step, setStep] = useState<'form' | 'register' | 'search'>('form');
  /** 07 지도 화면이 확인시켜 줄 후보. "이 위치로 등록하기" 를 눌러야 폼에 반영된다. */
  const [candidate, setCandidate] = useState<SelectedPlace | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 저장을 눌러보기 전에는 에러 문구를 띄우지 않는다.
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [toastOpen, setToastOpen] = useState(false);

  const keptImageIds = useMemo(
    () => (place?.imageIds ?? []).filter((imageId) => !removedIds.includes(imageId)),
    [place, removedIds]
  );

  const errors = useMemo(
    () =>
      validatePlace({
        title,
        content,
        // 저장이 끝난 뒤 남을 사진 수. 이 값이 0이면 서버도 400 으로 막는다.
        imageCount: keptImageIds.length + newFiles.length,
      }),
    [title, content, keptImageIds.length, newFiles.length]
  );

  const errorCount = countErrors(errors);
  const showErrors = attempted;

  const uploaderFiles: UploadFile[] = [
    ...keptImageIds.map((imageId, index) => ({
      id: imageId,
      // 원본 파일명은 저장하지 않는다 (파일명이 uuid 다). 순서로 부른다.
      name: `등록된 사진 ${index + 1}`,
      status: 'complete' as const,
    })),
    ...newFiles.map((file, index) => ({
      id: `${NEW_FILE_PREFIX}${index}`,
      name: file.name,
      status: 'complete' as const,
    })),
  ];

  function handleRemove(id: string) {
    if (id.startsWith(NEW_FILE_PREFIX)) {
      const index = Number(id.slice(NEW_FILE_PREFIX.length));
      setNewFiles((current) => current.filter((_, position) => position !== index));
      return;
    }

    setRemovedIds((current) => (current.includes(id) ? current : [...current, id]));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setServerMessage(null);

    if (errorCount > 0) {
      setToastOpen(true);
      return;
    }

    const body = new FormData();
    body.set('title', title.trim());
    body.set('content', content.trim());
    body.set('address', address);
    for (const file of newFiles) body.append('images', file);
    for (const id of removedIds) body.append('removeImageIds', id);

    setSubmitting(true);

    try {
      const response = await fetch(isEdit ? `/api/places/${place.id}` : '/api/places', {
        method: isEdit ? 'PATCH' : 'POST',
        body,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setServerMessage(payload?.message ?? '저장하지 못했어요. 잠시 후 다시 시도해주세요.');
        setToastOpen(true);
        setSubmitting(false);
        return;
      }

      const savedId: string = payload?.place?.id ?? place?.id;

      // refresh 를 먼저 부른다. 상세 화면은 서버 컴포넌트라 캐시된 데이터를 그대로
      // 그릴 수 있고, 그러면 방금 고친 내용이 한 박자 늦게 보인다.
      router.refresh();
      router.push(`/restaurants/${savedId}`);
    } catch {
      setServerMessage('네트워크 오류로 저장하지 못했어요.');
      setToastOpen(true);
      setSubmitting(false);
    }
  }

  const closeHref = isEdit ? `/restaurants/${place.id}` : '/';

  function applyPlace(selected: SelectedPlace) {
    // 제목을 이미 쓴 사람의 입력은 보존한다. 빈 등록 폼에서 장소를 먼저 찾은 경우에만
    // 네이버 장소명을 맛집 이름의 초깃값으로 넣는다.
    if (!title.trim()) setTitle(selected.name);
    setAddress(selected.address);
    setLongitude(selected.longitude ?? null);
    setLatitude(selected.latitude ?? null);
    setCandidate(selected);
    setStep('form');
  }

  /** 시안 06 의 "장소 입력하기" — 07 지도 화면으로 들어간다. */
  function openPlaceStep() {
    const keyword = title.trim();
    setSearchQuery(keyword);
    setCandidate(
      address !== ADDRESS_PENDING
        ? { name: keyword || address, address, longitude, latitude }
        : null
    );
    setStep('register');
  }

  if (step === 'register') {
    return (
      <PlaceRegisterStep
        selected={candidate}
        initialQuery={searchQuery}
        onClose={() => setStep('form')}
        onSearch={(query) => {
          setSearchQuery(query);
          setStep('search');
        }}
        onConfirm={applyPlace}
      />
    );
  }

  if (step === 'search') {
    return (
      <PlaceSearchStep
        initialQuery={searchQuery}
        onBack={() => setStep('register')}
        onClose={() => setStep('form')}
        // 결과를 고르면 07 로 돌아가 지도에서 위치를 확인시킨다.
        onSelect={(selected) => {
          setCandidate(selected);
          setStep('register');
        }}
        // 직접 입력한 장소는 주소가 없어 지도에 보여줄 것이 없다. 바로 폼으로 돌아간다.
        onSelectDirect={applyPlace}
      />
    );
  }

  return (
    <>
      {/* 등록 상단바 (p4DQZv) */}
      <PageShell className="flex h-[50px] items-center justify-between">
        <Link
          href={closeHref}
          aria-label="닫기"
          className="flex size-12 items-center justify-center rounded-full text-text-brand transition-colors hover:bg-background-brand-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          <Icon name="close" size={20} />
        </Link>
        <Text variant="heading-md" as="span" className="text-text-brand">
          {isEdit ? 'edit your place' : 'share your place'}
        </Text>
        <button
          type="submit"
          form={FORM_ID}
          disabled={submitting}
          className="rounded-8 px-2 py-1 font-sans text-100 leading-normal tracking-ds text-text-brand transition-colors hover:bg-background-brand-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:text-text-disabled"
        >
          저장
        </button>
      </PageShell>

      <PageShell>
        <form
          id={FORM_ID}
          noValidate
          className="mx-auto flex w-full max-w-[640px] flex-col gap-4 pt-2"
          onSubmit={handleSubmit}
        >
          {/* 등록 제목 영역 (zPBx6) */}
          <div className="flex flex-col gap-2">
            <h1 className="flex flex-col gap-2">
              <Text variant="heading-lg" as="span">
                {isEdit ? '기록을 다듬어' : '좋았던 한 끼를'}
              </Text>
              <Text variant="display-md" as="span" className="text-text-brand">
                {isEdit ? '다시 나눠주세요' : '이웃과 나눠주세요'}
              </Text>
            </h1>
            <Text variant="label-md" className="text-text-muted">
              직접 다녀온 장소만 등록할 수 있어요.
            </Text>
          </div>

          {/* 등록 오류 토스트 (TrHAq) */}
          {toastOpen && (serverMessage || errorCount > 0) ? (
            <Toast type="error" onClose={() => setToastOpen(false)}>
              {serverMessage ?? `필수 항목 ${errorCount}개를 확인해주세요.`}
            </Toast>
          ) : null}

          {/* 맛집 사진 업로더 (FRTHj) */}
          <FileUploader
            error={showErrors && Boolean(errors.images)}
            helperText={showErrors && errors.images ? errors.images : IMAGE_HELP}
            accept={IMAGE_ACCEPT}
            files={uploaderFiles}
            onFiles={(files) => setNewFiles((current) => [...current, ...files])}
            onRemove={handleRemove}
          />

          {/* 맛집 이름 (b1BOkz) */}
          <TextField
            label="맛집 이름"
            size="lg"
            value={title}
            maxLength={TITLE_MAX}
            error={showErrors && Boolean(errors.title)}
            helperText={showErrors ? errors.title : undefined}
            onChange={(event) => setTitle(event.target.value)}
          />

          {/* 맛집 내용 (eWLRc) */}
          <Textarea
            label="맛집 내용"
            maxLength={CONTENT_MAX}
            value={content}
            error={showErrors && Boolean(errors.content)}
            helperText={showErrors && errors.content ? errors.content : CONTENT_HELP}
            onChange={(event) => setContent(event.target.value)}
          />

          {/* 고른 장소. 시안 06 은 아직 고르기 전 한 장뿐이라 여기에 그려진 것이 없다.
              고른 뒤에 무엇을 골랐는지 보여주는 건 파생 배치다 — 확인할 자리가 없으면
              잘못 고른 주소를 저장하고 나서야 알게 된다. */}
          {address !== ADDRESS_PENDING ? (
            <div className="flex flex-col gap-2">
              <TextField
                label="맛집 주소"
                size="lg"
                value={address}
                readOnly
                leadingIcon="home"
                helperText="장소 등록에서 선택한 주소예요."
              />
              <NaverMap
                address={address}
                longitude={longitude}
                latitude={latitude}
                showAddressPill
                className="h-[160px]"
              />
            </div>
          ) : null}

          {/* FLOW 01 장소 입력하기 버튼 (QMvtW) — Secondary Lg, 폭 가득.
              누르면 시안 07 장소 등록 화면으로 들어간다. 별도 라우트로 나가지 않고
              이 컴포넌트 안에서 전환해 이미 고른 사진과 작성 중인 본문을 유지한다. */}
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={openPlaceStep}
          >
            {address === ADDRESS_PENDING ? '장소 입력하기' : '장소 다시 선택하기'}
          </Button>

          {/* 등록 버튼 (WYJm1) */}
          <Button
            type="submit"
            size="lg"
            leftIcon="check"
            loading={submitting}
            className="w-full"
          >
            {isEdit ? '수정 내용 저장하기' : '맛집 등록하기'}
          </Button>
        </form>
      </PageShell>
    </>
  );
}
