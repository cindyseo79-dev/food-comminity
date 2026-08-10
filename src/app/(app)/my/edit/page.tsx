import { redirect } from 'next/navigation';

import { getProfile } from '@/lib/profile';
import { getSessionUser } from '@/lib/supabase/server';

import { ProfileEditForm } from './ProfileEditForm';

export const metadata = {
  title: '프로필 수정 · 구로 맛집 지도',
};

/** 사람마다 다른 화면이므로 프리렌더 금지. 이유는 `../page.tsx` 의 같은 선언에 적어뒀다. */
export const dynamic = 'force-dynamic';

/**
 * 프로필 수정 화면.
 *
 * `proxy.ts` 의 보호 경로가 `/my` 접두사라 이 경로도 이미 막혀 있다. 그래도 redirect 를
 * 남겨둔다 — 보호가 한 겹뿐이면 그 한 겹이 무너질 때 조용히 뚫린다.
 *
 * 구글 계정 사진을 따로 넘기는 이유: `profile.imageUrl` 은 "올린 사진이 있으면 그것,
 * 없으면 구글 사진" 이라 이미 합쳐진 값이다. 올린 사진을 지웠을 때 무엇으로 돌아가는지
 * 미리 보여주려면 합치기 전의 값이 필요하다.
 */
export default async function ProfileEditPage() {
  const [profile, user] = await Promise.all([getProfile(), getSessionUser()]);

  if (!profile) redirect('/login?next=/my/edit');

  return (
    <ProfileEditForm
      nickname={profile.nickname}
      imageUrl={profile.imageUrl}
      fallbackImageUrl={user?.avatarUrl ?? null}
      hasUploadedImage={profile.imagePath !== null}
    />
  );
}
