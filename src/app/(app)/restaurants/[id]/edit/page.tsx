import { notFound } from 'next/navigation';

import { PlaceForm } from '@/components/PlaceForm';
import { getPlace } from '@/lib/place';
import { createReadOnlyClient, readSessionUser } from '@/lib/supabase/server';

/**
 * 맛집 수정 화면. 시안에는 없고 상세의 "수정" 버튼에서 들어온다.
 *
 * 등록 화면과 같은 `PlaceForm` 을 쓰되 기존 값을 채워 넣는다.
 */
export default async function EditRestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createReadOnlyClient();
  const place = await getPlace(supabase, id);

  if (!place) notFound();

  const user = await readSessionUser(supabase);

  // 남의 글이면 "수정할 수 없다" 대신 없는 것으로 다룬다. 403 을 돌려주면
  // 그 id 의 글이 존재한다는 사실 자체를 알려주게 된다.
  // 로그인 여부는 proxy 가 먼저 거르므로 여기 오는 user 는 대개 있다.
  if (!user || user.id !== place.authorId) notFound();

  return (
    <PlaceForm
      place={{
        id: place.id,
        title: place.title,
        content: place.content,
        address: place.address,
        imageIds: place.images.map((image) => image.id),
      }}
    />
  );
}
