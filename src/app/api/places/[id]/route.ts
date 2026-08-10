import { NextResponse, type NextRequest } from 'next/server';

import { readFiles, readStrings } from '@/lib/form-data';
import { getPlace, softDeletePlace, updatePlace } from '@/lib/place';
import { createRouteClient, readSessionUser } from '@/lib/supabase/server';

/**
 * 맛집 상세·수정 BFF. 목록 라우트(`../route.ts`)와 같은 규칙을 따른다.
 */

type Context = { params: Promise<{ id: string }> };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.';
}

/** 맛집 하나. 로그인하지 않아도 볼 수 있다. */
export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params;

  let client;
  try {
    client = await createRouteClient();
  } catch (error) {
    return NextResponse.json({ message: errorMessage(error) }, { status: 500 });
  }

  const { supabase, applyCookies } = client;

  try {
    const place = await getPlace(supabase, id);

    if (!place) {
      return applyCookies(
        NextResponse.json({ message: '맛집을 찾을 수 없어요.' }, { status: 404 })
      );
    }

    return applyCookies(NextResponse.json({ place }));
  } catch (error) {
    return applyCookies(NextResponse.json({ message: errorMessage(error) }, { status: 500 }));
  }
}

/**
 * 맛집을 고친다. 내가 등록한 글만 된다.
 *
 * 사진이 함께 오므로 `multipart/form-data` 를 받는다.
 *   - `title`          : 맛집 이름 (필수)
 *   - `content`        : 맛집 내용 (필수 · 10자 이상)
 *   - `address`        : 네이버 검색으로 선택한 주소 또는 '등록 대기중'
 *   - `images`         : 새로 올릴 사진 (선택, 같은 이름으로 여러 개)
 *   - `removeImageIds` : 지울 기존 사진의 id (선택, 같은 이름으로 여러 개)
 *
 * 사진을 통째로 갈아끼우지 않는다. 지울 것만 지우고 새 것만 붙이되,
 * 저장이 끝난 뒤 남는 사진이 0장이면 400 으로 막는다.
 */
export async function PATCH(request: NextRequest, { params }: Context) {
  const { id } = await params;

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
    const result = await updatePlace(supabase, user, id, {
      title: formData.get('title'),
      content: formData.get('content'),
      address: formData.get('address'),
      images: readFiles(formData, 'images'),
      removeImageIds: readStrings(formData, 'removeImageIds'),
    });

    if (!result.ok) {
      return json({ message: result.message, errors: result.errors }, result.status);
    }

    return json({ place: result.place }, 200);
  } catch (error) {
    return json({ message: errorMessage(error) }, 500);
  }
}

/**
 * 맛집을 소프트삭제한다. 내가 등록한 글만 된다.
 *
 * 본문이 없으므로 FormData 도 JSON 도 읽지 않는다. 지울 대상은 주소의 id 뿐이고,
 * 그 글의 주인인지는 세션으로 판단한다.
 *
 * 행과 사진 파일은 그대로 남고 `deleted_at` 만 채워진다. 지운 글은 목록·상세·
 * 마이페이지 어디에서도 보이지 않는다 (RLS 가 조회를 막는다).
 */
export async function DELETE(_request: NextRequest, { params }: Context) {
  const { id } = await params;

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

  try {
    // 소유자 확인은 DB 함수가 세션의 auth.uid() 로 직접 한다. 여기서는 로그인
    // 여부만 보고(401), 남의 글이면 함수가 false 를 주어 404 가 된다.
    const result = await softDeletePlace(supabase, id);

    if (!result.ok) {
      return json({ message: result.message }, result.status);
    }

    return json({ ok: true }, 200);
  } catch (error) {
    return json({ message: errorMessage(error) }, 500);
  }
}
