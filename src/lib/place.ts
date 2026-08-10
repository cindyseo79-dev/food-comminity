import { randomUUID } from 'node:crypto';

import {
  countErrors,
  imageRejectionReason,
  normalizeAddress,
  normalizeContent,
  normalizeTitle,
  validatePlace,
  type PlaceFieldErrors,
} from './place-rules';
import { toPublicImageUrl } from './storage-url';
import { type SessionUser, type SupabaseServerClient } from './supabase/server';

/**
 * 맛집 읽기·쓰기. 서버에서만 부른다.
 *
 * 저장 규칙은 프로필과 같다.
 *   - 사진 파일은 스토리지 버킷에, 파일명은 uuid v4 로.
 *   - 테이블에는 그 파일명만 넣는다. 버킷명·호스트는 환경변수 소관이라 데이터에 섞지 않는다.
 *
 * 여기서 다루는 값은 DB 에 실제로 있는 것뿐이다. 시안에만 있고 DB 에 없는 값
 * (카테고리·좋아요·태그라인 등)은 `restaurants.ts` 가 채운다. 둘을 섞으면 나중에
 * 컬럼이 생겼을 때 어디를 고쳐야 하는지 알 수 없게 된다.
 */

const EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

function bucket(): string {
  return process.env.SUPABASE_PLACE_BUCKET ?? 'place-image';
}

export type PlaceImage = {
  /** place_image 행의 id. 수정 화면에서 "이 사진을 지운다" 로 돌려보낼 값. */
  id: string;
  /** 스토리지 버킷 안의 파일명. */
  path: string;
  /** 화면에 그릴 최종 주소. */
  url: string | null;
  /** 정렬값. 사진을 새로 붙일 때 이 값의 최대치 뒤에 놓는다. */
  sortOrder: number;
};

export type Place = {
  id: string;
  authorId: string;
  title: string;
  content: string;
  /** 주소 검색 미구현. DB 기본값 '등록 대기중' 이 들어 있다. */
  address: string;
  createdAt: string;
  updatedAt: string;
  /** sort_order 오름차순. 첫 장이 대표 사진이다. */
  images: PlaceImage[];
};

type PlaceRow = {
  id: string;
  author_id: string;
  title: string;
  content: string;
  address: string;
  created_at: string;
  updated_at: string;
  place_image: { id: string; image_path: string; sort_order: number }[];
};

/**
 * 사진을 중첩 select 로 함께 가져온다.
 *
 * 맛집을 먼저 읽고 사진을 맛집마다 한 번씩 더 읽으면 목록 20개에 쿼리가 21번 나간다.
 */
const ROW_COLUMNS =
  'id, author_id, title, content, address, created_at, updated_at, place_image (id, image_path, sort_order)';

/**
 * uuid 인지 먼저 본다.
 *
 * uuid 가 아닌 값을 `.eq('id', ...)` 에 넣으면 Postgres 가 22P02 로 던진다. 그러면
 * "없는 맛집" 이 404 가 아니라 500 이 된다. 옛 목업 주소(/restaurants/golden-bean)나
 * 사용자가 주소창에 아무거나 친 경우가 여기로 온다.
 */
export function isPlaceId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function toPlace(row: PlaceRow): Place {
  const images = [...(row.place_image ?? [])]
    // 중첩 select 의 정렬은 보장하지 않는다. 사진이 5장 이하라 여기서 세운다.
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((image) => ({
      id: image.id,
      path: image.image_path,
      url: toPublicImageUrl(bucket(), image.image_path),
      sortOrder: image.sort_order,
    }));

  return {
    id: row.id,
    authorId: row.author_id,
    title: row.title,
    content: row.content,
    address: row.address,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    images,
  };
}

/**
 * 소프트삭제된 글은 어디에서도 보이지 않는다.
 *
 * 이 조건을 RLS 에도 같은 내용으로 걸어두었다. 정책만 있으면 코드를 읽는 사람이
 * "왜 지운 글이 안 나오지" 를 DB 정책까지 가서 확인해야 하고, 코드에만 있으면
 * 한 군데만 빠뜨려도 새어 나간다. 그래서 둘 다 둔다.
 */
const ALIVE_COLUMN = 'deleted_at';

/** 최신순 맛집 목록. 로그인하지 않아도 읽을 수 있다. */
export async function listPlaces(supabase: SupabaseServerClient): Promise<Place[]> {
  const { data, error } = await supabase
    .from('place')
    .select(ROW_COLUMNS)
    .is(ALIVE_COLUMN, null)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`맛집 목록을 읽지 못했다: ${error.message}`);

  return (data ?? []).map(toPlace);
}

/** 한 사람이 쓴 맛집 목록. 마이페이지의 "내가 쓴 글" 이다. */
export async function listMyPlaces(
  supabase: SupabaseServerClient,
  authorId: string
): Promise<Place[]> {
  const { data, error } = await supabase
    .from('place')
    .select(ROW_COLUMNS)
    .eq('author_id', authorId)
    .is(ALIVE_COLUMN, null)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`내가 쓴 글을 읽지 못했다: ${error.message}`);

  return (data ?? []).map(toPlace);
}

/** 맛집 하나. 없거나 지워졌으면 null. */
export async function getPlace(
  supabase: SupabaseServerClient,
  id: string
): Promise<Place | null> {
  if (!isPlaceId(id)) return null;

  const { data, error } = await supabase
    .from('place')
    .select(ROW_COLUMNS)
    .eq('id', id)
    .is(ALIVE_COLUMN, null)
    .maybeSingle();

  if (error) throw new Error(`맛집을 읽지 못했다: ${error.message}`);

  return data ? toPlace(data) : null;
}

export type PlaceResult =
  | { ok: true; place: Place }
  | { ok: false; status: number; message: string; errors?: PlaceFieldErrors };

/** 화면 토스트에 띄울 대표 문구. 제목 > 내용 > 사진 순으로 고른다. */
function firstMessage(errors: PlaceFieldErrors): string {
  return errors.title ?? errors.content ?? errors.images ?? '입력값을 확인해주세요.';
}

async function removeFiles(supabase: SupabaseServerClient, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  // 지우기 실패는 넘어간다. 고아 파일 때문에 요청까지 실패로 되돌릴 이유는 없다.
  await supabase.storage.from(bucket()).remove(paths);
}

/**
 * 사진 여러 장을 올린다. 한 장이라도 거부되면 이미 올린 것을 지우고 이유를 돌려준다.
 *
 * 절반만 올라간 채로 넘어가면 사용자가 고르지 않은 사진이 버킷에 남는다.
 */
async function uploadImages(
  supabase: SupabaseServerClient,
  files: File[]
): Promise<{ paths: string[] } | { message: string }> {
  const paths: string[] = [];

  for (const file of files) {
    const rejected = imageRejectionReason(file);
    if (rejected) {
      await removeFiles(supabase, paths);
      return { message: rejected };
    }

    // 파일명은 uuid v4. 원본 이름을 쓰면 한글·공백·중복 때문에 경로가 깨지고,
    // 남의 파일명을 맞혀서 덮어쓸 여지도 생긴다.
    const path = `${randomUUID()}.${EXTENSION[file.type]}`;

    const { error } = await supabase.storage.from(bucket()).upload(path, file, {
      contentType: file.type,
      // uuid 라 충돌할 일이 없다. upsert 를 켜두면 경로를 지어낸 요청이 남의 파일을
      // 덮어쓸 수 있게 되므로 일부러 끈다.
      upsert: false,
    });

    if (error) {
      await removeFiles(supabase, paths);
      return { message: `사진을 올리지 못했다: ${error.message}` };
    }

    paths.push(path);
  }

  return { paths };
}

export type CreatePlaceInput = {
  title: unknown;
  content: unknown;
  address: unknown;
  images: File[];
};

/**
 * 맛집을 등록한다. 검색 결과 주소 또는 직접 입력의 '등록 대기중'을 함께 저장한다.
 *
 * 찌꺼기를 남기지 않는 순서로 짰다.
 *   1. 사진을 먼저 올린다 (실패하면 테이블은 손대지 않는다).
 *   2. place 행을 만든다. 실패하면 방금 올린 파일을 지운다.
 *   3. place_image 행을 만든다. 실패하면 place 행과 파일을 되돌린다 —
 *      "사진 1장 이상" 은 DB 제약으로 걸 수 없으므로 사진 없는 행이 남지 않게
 *      여기서 지키는 것이 유일한 방법이다.
 */
export async function createPlace(
  supabase: SupabaseServerClient,
  user: SessionUser,
  input: CreatePlaceInput
): Promise<PlaceResult> {
  const errors = validatePlace({
    title: input.title,
    content: input.content,
    imageCount: input.images.length,
  });

  if (countErrors(errors) > 0) {
    return { ok: false, status: 400, message: firstMessage(errors), errors };
  }

  // validatePlace 를 통과했으므로 null 이 아니다.
  const title = normalizeTitle(input.title) as string;
  const content = normalizeContent(input.content) as string;
  const address = normalizeAddress(input.address);

  if (!address) {
    return { ok: false, status: 400, message: '주소가 너무 길어요.' };
  }

  const uploaded = await uploadImages(supabase, input.images);
  if ('message' in uploaded) {
    return {
      ok: false,
      status: 400,
      message: uploaded.message,
      errors: { images: uploaded.message },
    };
  }

  const { data: created, error: placeError } = await supabase
    .from('place')
    .insert({ author_id: user.id, title, content, address })
    .select('id')
    .single();

  if (placeError) {
    await removeFiles(supabase, uploaded.paths);
    return { ok: false, status: 500, message: `맛집을 저장하지 못했다: ${placeError.message}` };
  }

  const { error: imageError } = await supabase.from('place_image').insert(
    uploaded.paths.map((path, index) => ({
      place_id: created.id,
      image_path: path,
      sort_order: index,
    }))
  );

  if (imageError) {
    await supabase.from('place').delete().eq('id', created.id);
    await removeFiles(supabase, uploaded.paths);
    return { ok: false, status: 500, message: `사진을 저장하지 못했다: ${imageError.message}` };
  }

  const place = await getPlace(supabase, created.id);
  if (!place) {
    return { ok: false, status: 500, message: '저장한 맛집을 다시 읽지 못했다.' };
  }

  return { ok: true, place };
}

export type UpdatePlaceInput = {
  title: unknown;
  content: unknown;
  address: unknown;
  /** 새로 올릴 사진. */
  images: File[];
  /** 지울 기존 사진의 `place_image.id` 목록. */
  removeImageIds: string[];
};

/**
 * 맛집을 고친다. 사진은 통째로 갈아끼우지 않고 지울 것만 지우고 새 것만 붙인다.
 *
 * 순서가 중요하다. 새 사진을 먼저 붙이고 옛 사진을 나중에 뗀다. 반대로 하면
 * "지우기는 됐는데 붙이기가 실패" 했을 때 사진이 0장인 맛집이 남는다.
 */
export async function updatePlace(
  supabase: SupabaseServerClient,
  user: SessionUser,
  placeId: string,
  input: UpdatePlaceInput
): Promise<PlaceResult> {
  const current = await getPlace(supabase, placeId);
  if (!current) {
    return { ok: false, status: 404, message: '맛집을 찾을 수 없어요.' };
  }

  // RLS 도 막지만 여기서 먼저 본다. 정책에만 맡기면 남의 글을 고치려는 요청이
  // "저장 실패" 로만 보여서 왜 막혔는지 알 수 없다.
  if (current.authorId !== user.id) {
    return { ok: false, status: 403, message: '내가 등록한 맛집만 수정할 수 있어요.' };
  }

  // 보내온 id 중 이 맛집의 사진인 것만 남긴다. 거르지 않으면 다른 글의 사진 id 를
  // 실어 보내 지울 수 있다 (같은 사람의 다른 글이면 RLS 도 통과한다).
  const removable = new Set(current.images.map((image) => image.id));
  const removeIds = [...new Set(input.removeImageIds)].filter((id) => removable.has(id));

  const remaining = current.images.filter((image) => !removeIds.includes(image.id));

  const errors = validatePlace({
    title: input.title,
    content: input.content,
    imageCount: remaining.length + input.images.length,
  });

  if (countErrors(errors) > 0) {
    return { ok: false, status: 400, message: firstMessage(errors), errors };
  }

  const title = normalizeTitle(input.title) as string;
  const content = normalizeContent(input.content) as string;
  const address = normalizeAddress(input.address);

  if (!address) {
    return { ok: false, status: 400, message: '주소가 너무 길어요.' };
  }

  const uploaded = await uploadImages(supabase, input.images);
  if ('message' in uploaded) {
    return {
      ok: false,
      status: 400,
      message: uploaded.message,
      errors: { images: uploaded.message },
    };
  }

  const { error: placeError } = await supabase
    .from('place')
    .update({ title, content, address })
    .eq('id', placeId);

  if (placeError) {
    await removeFiles(supabase, uploaded.paths);
    return { ok: false, status: 500, message: `맛집을 저장하지 못했다: ${placeError.message}` };
  }

  if (uploaded.paths.length > 0) {
    // 새 사진은 늘 맨 뒤에 붙인다. 배열 길이가 아니라 sort_order 의 최대값을 봐야 한다 —
    // 사진을 지웠다 넣었다 하면 [0, 5] 처럼 값이 띄엄띄엄해져서 길이(2)를 쓰면
    // 새 사진이 중간(2)에 끼어든다.
    const nextOrder = current.images.reduce((max, image) => Math.max(max, image.sortOrder + 1), 0);

    const { error: imageError } = await supabase.from('place_image').insert(
      uploaded.paths.map((path, index) => ({
        place_id: placeId,
        image_path: path,
        sort_order: nextOrder + index,
      }))
    );

    if (imageError) {
      await removeFiles(supabase, uploaded.paths);
      return { ok: false, status: 500, message: `사진을 저장하지 못했다: ${imageError.message}` };
    }
  }

  if (removeIds.length > 0) {
    const { error: deleteError } = await supabase
      .from('place_image')
      .delete()
      .in('id', removeIds);

    if (deleteError) {
      // 여기서 멈춘다. 행이 남아 있는데 파일만 지우면 깨진 사진이 화면에 뜬다.
      return { ok: false, status: 500, message: `사진을 지우지 못했다: ${deleteError.message}` };
    }

    // 행을 지운 뒤에 파일을 지운다. 먼저 지우면 위가 실패했을 때 사진만 사라진다.
    await removeFiles(
      supabase,
      current.images.filter((image) => removeIds.includes(image.id)).map((image) => image.path)
    );
  }

  const place = await getPlace(supabase, placeId);
  if (!place) {
    return { ok: false, status: 500, message: '저장한 맛집을 다시 읽지 못했다.' };
  }

  return { ok: true, place };
}

export type SoftDeleteResult = { ok: true } | { ok: false; status: number; message: string };

/**
 * 맛집을 소프트삭제한다. 행도 사진 파일도 지우지 않고 `deleted_at` 만 채운다.
 *
 * 사진을 지우지 않는 이유: 되돌릴 수 있어야 소프트삭제다. 파일까지 지우면
 * 행을 되살려도 깨진 사진만 남는다.
 *
 * 여기서 UPDATE 를 직접 하지 않고 DB 함수를 부르는 이유 —
 * Postgres 는 UPDATE 된 "새 행" 에도 SELECT 정책을 적용한다. `place_select_alive` 가
 * `deleted_at is null` 이라, deleted_at 을 채우는 순간 그 행이 정책 밖으로 나가고
 * UPDATE 가 42501 로 튕긴다. 실제로 그렇게 만들어봤다가 이 자리에서 막혔다.
 *
 * `public.soft_delete_place` 는 security definer 라 RLS 를 우회하고, 대신 함수 안에서
 * `auth.uid() = author_id` 를 직접 확인한다. 조회 차단은 정책에 그대로 남는다.
 */
export async function softDeletePlace(
  supabase: SupabaseServerClient,
  placeId: string
): Promise<SoftDeleteResult> {
  if (!isPlaceId(placeId)) {
    return { ok: false, status: 404, message: '맛집을 찾을 수 없어요.' };
  }

  const { data, error } = await supabase.rpc('soft_delete_place', { p_place_id: placeId });

  if (error) {
    return { ok: false, status: 500, message: `맛집을 삭제하지 못했다: ${error.message}` };
  }

  // 함수는 "없는 글" 과 "남의 글" 을 구분하지 않고 false 만 돌려준다. 구분해서 알려주면
  // 그 id 의 글이 존재한다는 사실을 알려주게 된다. X 를 두 번 눌러도 같은 404 다.
  if (!data) {
    return { ok: false, status: 404, message: '맛집을 찾을 수 없어요.' };
  }

  return { ok: true };
}
