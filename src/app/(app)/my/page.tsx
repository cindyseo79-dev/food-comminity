import { redirect } from 'next/navigation';

import { listMyPlaces } from '@/lib/place';
import { loadProfile } from '@/lib/profile';
import { MY_PROFILE, toMyPost } from '@/lib/restaurants';
import { createReadOnlyClient, readSessionUser } from '@/lib/supabase/server';

import { MyPageView } from './MyPageView';

export const metadata = {
  title: '마이페이지 · 구로 맛집 지도',
};

/**
 * 사람마다 다른 화면이므로 절대 프리렌더하지 않는다.
 *
 * 이 선언이 없으면 환경변수 없이 빌드했을 때 세션 확인이 쿠키를 읽지 않고 곧장
 * null 을 돌려주고, Next 는 "동적 API 를 안 쓰네" 라고 판단해 이 페이지를 정적으로 굽는다.
 * 그 결과가 "/login 으로 보내는 정적 페이지" 라 로그인한 사람도 로그인 화면만 보게 된다.
 */
export const dynamic = 'force-dynamic';

/**
 * FINAL · 05 마이페이지 (woXNT).
 *
 * 닉네임·사진·글 목록 모두 Supabase 에서 읽는다. 브라우저는 여기서도 Supabase 를
 * 모른다 — 서버 컴포넌트가 대신 읽어 화면(`MyPageView`)에 props 로만 넘긴다.
 * 브라우저가 직접 부르는 것은 삭제(`DELETE /api/places/[id]`) 하나뿐이다.
 *
 * 클라이언트를 하나만 만들어 프로필과 글 목록에 함께 쓴다. 요청마다 두 개를 만들면
 * 세션 갱신 결과가 두 곳으로 갈릴 수 있다.
 *
 * `proxy.ts` 가 `/my` 를 이미 막고 있어 여기까지 오면 보통 로그인 상태다.
 * 그래도 redirect 를 남겨둔다 — 보호가 한 겹뿐이면 그 한 겹이 무너질 때 조용히 뚫린다.
 */
export default async function MyPage() {
  const supabase = await createReadOnlyClient();
  const user = await readSessionUser(supabase);

  if (!user) redirect('/login?next=/my');

  const profile = await loadProfile(supabase, user);
  const places = await listMyPlaces(supabase, user.id);

  return (
    <MyPageView
      nickname={profile.nickname}
      imageUrl={profile.imageUrl}
      connection={MY_PROFILE.connection}
      // 시안은 "내가 쓴 글 7" 로 고정돼 있었다. 이제 진짜 개수다 —
      // 소프트삭제하면 목록과 함께 이 숫자도 줄어야 한다.
      postCount={places.length}
      posts={places.map(toMyPost)}
    />
  );
}
