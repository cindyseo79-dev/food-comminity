'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

import { PageShell } from '@/components/PageShell';
import { Button } from '@/design-system/components/Button';
import { FileUploader } from '@/design-system/components/FileUploader';
import { TextField } from '@/design-system/components/TextField';
import { Toast } from '@/design-system/components/Toast';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import {
  IMAGE_ACCEPT,
  IMAGE_HELP,
  NICKNAME_HELP,
  NICKNAME_MAX,
  imageRejectionReason,
  normalizeNickname,
} from '@/lib/profile-rules';

/**
 * 프로필 수정 폼.
 *
 * 시안에 이 화면이 없어 등록 화면(dNx5v)의 구조를 따라 파생했다 — 같은 상단바,
 * 같은 폭(640), 같은 컴포넌트. 저장 버튼은 폼 아래 하나만 둔다 (등록 화면은 상단에도
 * 있지만, 같은 동작을 두 군데 두면 어느 쪽이 진짜인지 매번 확인하게 된다).
 *
 * Supabase 는 부르지 않는다. `/api/profile` 로 FormData 를 보낼 뿐이고, 주소·키·버킷
 * 이름은 서버에만 있다.
 */

export type ProfileEditFormProps = {
  nickname: string;
  /** 지금 쓰는 사진. 올린 사진이 있으면 그것, 없으면 구글 계정 사진. */
  imageUrl: string | null;
  /** 올린 사진을 지웠을 때 돌아갈 사진 (구글 계정 사진). */
  fallbackImageUrl: string | null;
  /** 올린 사진이 있는지. 없으면 "기본 사진으로 되돌리기" 를 보여줄 이유가 없다. */
  hasUploadedImage: boolean;
};

export function ProfileEditForm({
  nickname: initialNickname,
  imageUrl,
  fallbackImageUrl,
  hasUploadedImage,
}: ProfileEditFormProps) {
  const router = useRouter();

  /** 고른 파일과 그 미리보기 주소는 늘 짝이라 한 덩어리로 들고 있는다. */
  type Picked = { file: File; previewUrl: string };

  const [nickname, setNickname] = useState(initialNickname);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // blob 주소는 직접 반납해야 한다. 안 하면 사진을 고를 때마다 메모리에 쌓인다.
  // 정리 함수는 사진을 바꿀 때(이전 값으로) 와 화면을 떠날 때 모두 불린다.
  useEffect(() => {
    const url = picked?.previewUrl;
    if (!url) return;

    return () => URL.revokeObjectURL(url);
  }, [picked]);

  const nicknameInvalid = normalizeNickname(nickname) === null;
  const shownImageUrl = picked?.previewUrl ?? (removeImage ? fallbackImageUrl : imageUrl);

  function pickImage(files: File[]) {
    // FileUploader 는 여러 장을 넘길 수 있지만 프로필 사진은 한 장이다.
    const next = files[0];
    if (!next) return;

    const rejected = imageRejectionReason(next);
    setFileError(rejected);
    if (rejected) return;

    setPicked({ file: next, previewUrl: URL.createObjectURL(next) });
    setRemoveImage(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);

    const trimmed = normalizeNickname(nickname);
    if (!trimmed) return;

    const body = new FormData();
    body.set('nickname', trimmed);
    if (picked) body.set('image', picked.file);
    if (removeImage && !picked) body.set('removeImage', 'true');

    setSaving(true);

    try {
      const response = await fetch('/api/profile', { method: 'PATCH', body });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;

      if (!response.ok) {
        setSaveError(payload?.message ?? '프로필을 저장하지 못했어요.');
        return;
      }

      router.replace('/my');
      // 서버 컴포넌트가 캐시해 둔 옛 프로필을 버리게 한다.
      // 이게 없으면 저장은 됐는데 마이페이지에 옛 닉네임이 그대로 보인다.
      router.refresh();
    } catch {
      setSaveError('네트워크가 불안정해요. 잠시 후 다시 시도해주세요.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {/* 상단바 — 등록 화면(p4DQZv)과 같은 구조. 가운데 제목을 유지하려고 오른쪽에 빈 칸을 둔다. */}
      <PageShell className="flex h-[50px] items-center justify-between">
        <Link
          href="/my"
          aria-label="닫기"
          className="flex size-12 items-center justify-center rounded-full text-text-brand transition-colors hover:bg-background-brand-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          <Icon name="close" size={20} />
        </Link>
        <Text variant="heading-md" as="span" className="text-text-brand">
          프로필 수정
        </Text>
        <div aria-hidden="true" className="size-12" />
      </PageShell>

      <PageShell>
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex w-full max-w-[640px] flex-col gap-4 pt-2"
        >
          {saveError ? (
            <Toast type="error" onClose={() => setSaveError(null)}>
              {saveError}
            </Toast>
          ) : null}

          {/* 사진 미리보기 */}
          <section className="flex flex-col gap-2">
            <Text variant="label-lg" as="h2">
              프로필 사진
            </Text>

            <div className="flex items-center gap-4">
              {shownImageUrl ? (
                <div className="relative size-24 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={shownImageUrl}
                    alt="프로필 사진 미리보기"
                    fill
                    sizes="96px"
                    // blob 주소는 Next 의 이미지 최적화 서버가 읽을 수 없다.
                    // 아직 서버에 없는 사진이므로 원본 그대로 그린다.
                    unoptimized={shownImageUrl.startsWith('blob:')}
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex size-24 shrink-0 items-center justify-center rounded-full bg-background-surface">
                  <Icon name="user" size={32} className="text-text-muted" />
                </div>
              )}

              {hasUploadedImage && !picked ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={removeImage ? 'refresh' : 'delete'}
                  onClick={() => setRemoveImage((current) => !current)}
                >
                  {removeImage ? '지우기 취소' : '기본 사진으로'}
                </Button>
              ) : null}
            </div>
          </section>

          {/* 사진 선택 */}
          <FileUploader
            accept={IMAGE_ACCEPT}
            error={Boolean(fileError)}
            helperText={fileError ?? IMAGE_HELP}
            files={
              picked
                ? [{ id: 'profile-image', name: picked.file.name, status: 'complete' as const }]
                : []
            }
            onFiles={pickImage}
            onRemove={() => {
              setPicked(null);
              setFileError(null);
            }}
          />

          {/* 닉네임 */}
          <TextField
            label="닉네임"
            size="lg"
            value={nickname}
            // 상한은 입력 단계에서 막는다. 다 치고 나서 "20자를 넘었다"고 알려주는 것보다
            // 애초에 넘어가지 않는 편이 낫다. 하한(2자)은 막을 방법이 없어 에러로 알린다.
            maxLength={NICKNAME_MAX}
            error={nicknameInvalid}
            helperText={NICKNAME_HELP}
            onChange={(event) => setNickname(event.target.value)}
          />

          <Button
            type="submit"
            size="lg"
            leftIcon="check"
            loading={saving}
            disabled={nicknameInvalid}
            className="w-full"
          >
            저장하기
          </Button>
        </form>
      </PageShell>
    </>
  );
}
