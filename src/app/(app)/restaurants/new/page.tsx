import { PlaceForm } from '@/components/PlaceForm';

/**
 * FINAL · 3／3 맛집 등록페이지 (dNx5v).
 *
 * 폼 자체는 수정 화면과 같아 `PlaceForm` 한 곳에 있다. 로그인 확인은 `proxy.ts` 가
 * 먼저 하고, 저장 요청도 `/api/places` 에서 세션을 다시 본다 — 화면을 우회해
 * 요청만 보내는 경우가 있어 한 겹으로 두지 않는다.
 */
export default function NewRestaurantPage() {
  return <PlaceForm />;
}
