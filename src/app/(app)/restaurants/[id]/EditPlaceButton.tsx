'use client';

import { useRouter } from 'next/navigation';

import { Button } from '@/design-system/components/Button';

/**
 * 상세 화면의 "수정" 버튼.
 *
 * `Link` 로 `Button` 을 감싸면 상호작용 엘리먼트가 중첩된다. 마이페이지의
 * `EditProfileButton` 과 같은 방식으로 버튼이 직접 이동한다.
 */
export function EditPlaceButton({ placeId }: { placeId: string }) {
  const router = useRouter();

  return (
    <Button
      variant="secondary"
      size="sm"
      leftIcon="edit"
      onClick={() => router.push(`/restaurants/${placeId}/edit`)}
    >
      수정
    </Button>
  );
}
