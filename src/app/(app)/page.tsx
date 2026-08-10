import { listPlaces } from '@/lib/place';
import { toRestaurant } from '@/lib/restaurants';
import { createReadOnlyClient } from '@/lib/supabase/server';

import { DiscoverView } from './DiscoverView';

/**
 * FINAL · 1／3 맛집 목록페이지 (S7Bce).
 *
 * 데이터만 읽어 화면(`DiscoverView`)에 넘긴다. 목록은 로그인하지 않아도 보이므로
 * 세션을 확인하지 않는다.
 *
 * 쿠키를 읽는 클라이언트를 쓰기 때문에 이 라우트는 자동으로 동적 렌더가 된다 —
 * 맛집을 등록하고 돌아왔을 때 옛 목록이 캐시에서 나오면 안 된다.
 */
export default async function DiscoverPage() {
  const supabase = await createReadOnlyClient();
  const places = await listPlaces(supabase);

  return <DiscoverView restaurants={places.map(toRestaurant)} />;
}
