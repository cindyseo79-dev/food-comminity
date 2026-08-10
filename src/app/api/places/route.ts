import { NextResponse, type NextRequest } from 'next/server';

import { readFiles } from '@/lib/form-data';
import { createPlace, listPlaces } from '@/lib/place';
import { createRouteClient, readSessionUser } from '@/lib/supabase/server';

/**
 * 맛집 목록·등록 BFF.
 *
 * 브라우저가 아는 주소는 이 라우트뿐이다. Supabase 주소·키·버킷 이름은 전부 서버에 남고,
 * 화면은 여기로 JSON 과 FormData 만 주고받는다. 프로필 라우트와 같은 구조다.
 *
 * 인가 판단은 세션 쿠키를 검증한 결과(`readSessionUser`)로만 한다. 요청 본문에 실려 온
 * 사용자 id 는 쓰지 않는다 — 남의 이름으로 글을 쓸 수 있는 길이 그 순간 열린다.
 */

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.';
}

/**
 * 맛집 목록. 로그인하지 않아도 볼 수 있다.
 *
 * 읽기 전용인데도 Route 클라이언트를 쓰는 이유는 프로필 GET 과 같다 — 토큰 만료가
 * 임박했다면 이 요청 중에 갱신이 일어나고, `/api` 는 proxy 대상에서 빠져 있어
 * 갱신된 토큰을 쿠키에 실어줄 자리가 여기밖에 없다.
 */
export async function GET() {
  let client;
  try {
    client = await createRouteClient();
  } catch (error) {
    return NextResponse.json({ message: errorMessage(error) }, { status: 500 });
  }

  const { supabase, applyCookies } = client;

  try {
    const places = await listPlaces(supabase);
    return applyCookies(NextResponse.json({ places }));
  } catch (error) {
    return applyCookies(NextResponse.json({ message: errorMessage(error) }, { status: 500 }));
  }
}

/**
 * 맛집을 등록한다.
 *
 * 사진이 함께 오므로 JSON 이 아니라 `multipart/form-data` 를 받는다.
 *   - `title`  : 맛집 이름 (필수)
 *   - `content`: 맛집 내용 (필수 · 10자 이상)
 *   - `address`: 네이버 검색으로 선택한 주소. 직접 입력이면 '등록 대기중'
 *   - `images` : 사진 (1장 이상, 같은 이름으로 여러 개)
 */
export async function POST(request: NextRequest) {
  let client;
  try {
    client = await createRouteClient();
  } catch (error) {
    return NextResponse.json({ message: errorMessage(error) }, { status: 500 });
  }

  const { supabase, applyCookies } = client;
  const json = (body: unknown, status: number) =>
    applyCookies(NextResponse.json(body, { status }));

  const user = await readSessionUser(supabase);
  if (!user) {
    return json({ message: '로그인이 필요해요.' }, 401);
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return json({ message: '요청 형식이 올바르지 않아요.' }, 400);
  }

  try {
    const result = await createPlace(supabase, user, {
      title: formData.get('title'),
      content: formData.get('content'),
      address: formData.get('address'),
      images: readFiles(formData, 'images'),
    });

    if (!result.ok) {
      return json({ message: result.message, errors: result.errors }, result.status);
    }

    return json({ place: result.place }, 201);
  } catch (error) {
    return json({ message: errorMessage(error) }, 500);
  }
}
