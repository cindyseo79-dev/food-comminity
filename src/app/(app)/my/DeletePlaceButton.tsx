'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/design-system/components/Button';
import { Modal } from '@/design-system/components/Modal';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';

/**
 * "내가 쓴 글" 카드의 X 버튼. 누르면 확인을 받고 소프트삭제한다.
 *
 * 확인을 한 번 받는 이유: 목록에서 X 는 오조작이 쉬운 자리다. 되돌리기가 화면에
 * 없으므로(행은 DB 에 남지만 사용자가 되살릴 방법이 없다) 지우기 전에 물어본다.
 *
 * 삭제 뒤에는 `router.refresh()` 로 서버 컴포넌트를 다시 그린다. 목록에서만 지우면
 * 상단의 "내가 쓴 글 N" 숫자가 그대로 남아 어긋난다.
 */
export function DeletePlaceButton({ placeId, title }: { placeId: string; title: string }) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    // 요청이 나간 뒤에는 닫지 않는다. 스크림 클릭이나 Escape 로 창만 사라지고
    // 삭제는 진행되면 사용자가 결과를 알 수 없다.
    if (deleting) return;

    setOpen(false);
    setError(null);
  }

  async function handleDelete() {
    setDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/places/${placeId}`, { method: 'DELETE' });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.message ?? '삭제하지 못했어요. 잠시 후 다시 시도해주세요.');
        setDeleting(false);
        return;
      }

      setDeleting(false);
      setOpen(false);
      router.refresh();
    } catch {
      setError('네트워크 오류로 삭제하지 못했어요.');
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`${title} 삭제`}
        onClick={() => setOpen(true)}
        className="flex size-7 items-center justify-center rounded-full bg-background-elevated/90 text-text-muted outline-none transition-colors hover:bg-background-surface hover:text-text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      >
        <Icon name="close" size={16} />
      </button>

      <Modal
        open={open}
        onClose={close}
        title="이 글을 삭제할까요?"
        footer={
          <>
            <Button variant="secondary" onClick={close} disabled={deleting}>
              취소
            </Button>
            <Button variant="destructive" onClick={handleDelete} loading={deleting}>
              삭제
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          <Text variant="body-md">
            &lsquo;{title}&rsquo; 이(가) 목록에서 사라져요. 다시 볼 수 없어요.
          </Text>
          {error ? (
            <Text variant="label-md" role="alert" className="text-text-error">
              {error}
            </Text>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
