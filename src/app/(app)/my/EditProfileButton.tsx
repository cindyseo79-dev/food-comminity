'use client';

import { useRouter } from 'next/navigation';

import { IconButton } from '@/design-system/components/IconButton';

/**
 * 프로필 카드의 수정 버튼.
 *
 * `Link` 로 `IconButton` 을 감싸면 상호작용 엘리먼트가 중첩된다. 상단바의 "맛집 등록"
 * 버튼과 같은 방식으로 버튼이 직접 이동한다.
 */
export function EditProfileButton() {
  const router = useRouter();

  return (
    <IconButton name="edit" label="프로필 수정" onClick={() => router.push('/my/edit')} />
  );
}
