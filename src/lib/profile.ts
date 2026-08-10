import { randomUUID } from 'node:crypto';

import {
  imageRejectionReason,
  normalizeNickname,
  NICKNAME_MAX,
  NICKNAME_MIN,
} from './profile-rules';
import { toPublicImageUrl } from './storage-url';
import {
  createReadOnlyClient,
  getSessionUser,
  type SessionUser,
  type SupabaseServerClient,
} from './supabase/server';

/**
 * 프로필 읽기·쓰기. 서버에서만 부른다.
 *
 * 저장 규칙이 두 군데로 갈리지 않게 한 곳에 모았다.
 *   - 사진 파일은 스토리지 버킷에, 파일명은 uuid v4 로.
 *   - 테이블에는 그 파일명만 넣는다. 버킷명·호스트는 환경변수 소관이라 데이터에 섞지 않는다.
 *     이렇게 해두면 버킷을 옮기거나 도메인이 바뀌어도 이미 저장된 행을 건드릴 일이 없다.
 */

export type Profile = {
  id: string;
  nickname: string;
  /** 스토리지 버킷 안의 파일명. 사진을 올린 적이 없으면 null. */
  imagePath: string | null;
  /** 화면에 그릴 최종 주소. 올린 사진 > 구글 계정 사진 > null 순으로 정해진다. */
  imageUrl: string | null;
};

const EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

type ProfileRow = { id: string; nickname: string; image_path: string | null };

const ROW_COLUMNS = 'id, nickname, image_path';

function bucket(): string {
  return process.env.SUPABASE_PROFILE_BUCKET ?? 'profile-image';
}

/** 저장된 파일명을 브라우저가 읽을 수 있는 주소로 바꾼다. */
export function toImageUrl(imagePath: string | null): string | null {
  return toPublicImageUrl(bucket(), imagePath);
}

function toProfile(row: ProfileRow, fallbackImageUrl?: string): Profile {
  return {
    id: row.id,
    nickname: row.nickname,
    imagePath: row.image_path,
    imageUrl: toImageUrl(row.image_path) ?? fallbackImageUrl ?? null,
  };
}

/** 가입 트리거가 쓰는 규칙과 같다 — 구글 이름 > 이메일 아이디 > 기본값. */
function defaultNickname(user: SessionUser): string {
  const fromName = (user.name ?? '').trim();
  if (fromName.length >= NICKNAME_MIN) return fromName.slice(0, NICKNAME_MAX);

  const fromEmail = (user.email ?? '').split('@')[0].trim();
  if (fromEmail.length >= NICKNAME_MIN) return fromEmail.slice(0, NICKNAME_MAX);

  return '맛집러';
}

async function readRow(
  supabase: SupabaseServerClient,
  userId: string
): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(ROW_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(`프로필을 읽지 못했다: ${error.message}`);

  return data;
}

/**
 * 로그인한 사용자의 프로필. 로그인 상태가 아니면 null.
 *
 * 서버 컴포넌트용 편의 함수다. Route Handler 는 쿠키를 쓰는 클라이언트를 이미 들고
 * 있으므로 `loadProfile` 쪽을 쓴다.
 */
export async function getProfile(): Promise<Profile | null> {
  const user = await getSessionUser();
  if (!user) return null;

  return loadProfile(await createReadOnlyClient(), user);
}

/**
 * 이미 만들어 둔 클라이언트로 프로필을 읽는다.
 *
 * 행이 없으면 만들어서 돌려준다. 정상 흐름에서는 가입 트리거가 미리 만들어 두므로
 * 여기까지 오지 않는다 — 트리거를 붙이기 전에 가입한 계정을 위한 보정이다.
 */
export async function loadProfile(
  supabase: SupabaseServerClient,
  user: SessionUser
): Promise<Profile> {
  const existing = await readRow(supabase, user.id);
  if (existing) return toProfile(existing, user.avatarUrl);

  const { data, error } = await supabase
    .from('profiles')
    .insert({ id: user.id, nickname: defaultNickname(user) })
    .select(ROW_COLUMNS)
    .single();

  if (error) throw new Error(`프로필을 만들지 못했다: ${error.message}`);

  return toProfile(data, user.avatarUrl);
}

export type UpdateProfileInput = {
  nickname: unknown;
  /** 새로 올릴 사진. 없으면 기존 사진을 그대로 둔다. */
  image?: File | null;
  /** 사진을 지우고 구글 계정 사진으로 되돌린다. `image` 가 있으면 무시된다. */
  removeImage?: boolean;
};

export type UpdateProfileResult =
  | { ok: true; profile: Profile }
  | { ok: false; status: number; message: string };

async function uploadImage(
  supabase: SupabaseServerClient,
  file: File
): Promise<{ path: string } | { message: string }> {
  const rejected = imageRejectionReason(file);
  if (rejected) return { message: rejected };

  // 파일명은 uuid v4. 원본 이름을 쓰면 한글·공백·중복 때문에 경로가 깨지고,
  // 남의 파일명을 맞혀서 덮어쓸 여지도 생긴다.
  const path = `${randomUUID()}.${EXTENSION[file.type]}`;

  const { error } = await supabase.storage.from(bucket()).upload(path, file, {
    contentType: file.type,
    // uuid 라 충돌할 일이 없다. upsert 를 켜두면 경로를 지어낸 요청이 남의 파일을
    // 덮어쓸 수 있게 되므로 일부러 끈다.
    upsert: false,
  });

  if (error) return { message: `사진을 올리지 못했다: ${error.message}` };

  return { path };
}

/**
 * 닉네임·사진을 바꾼다.
 *
 * 실패했을 때 찌꺼기를 남기지 않는 순서로 짰다.
 *   1. 새 사진을 먼저 올린다 (실패하면 테이블은 손대지 않는다).
 *   2. 테이블을 갱신한다. 실패하면 방금 올린 파일을 지운다.
 *   3. 갱신이 끝난 뒤에 옛 사진을 지운다. 먼저 지우면 2번이 실패했을 때 사진만 사라진다.
 */
export async function updateProfile(
  supabase: SupabaseServerClient,
  user: SessionUser,
  input: UpdateProfileInput
): Promise<UpdateProfileResult> {
  const nickname = normalizeNickname(input.nickname);
  if (!nickname) {
    return {
      ok: false,
      status: 400,
      message: `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해주세요.`,
    };
  }

  const current = await readRow(supabase, user.id);

  let nextImagePath = current?.image_path ?? null;
  let uploadedPath: string | null = null;

  if (input.image && input.image.size > 0) {
    const uploaded = await uploadImage(supabase, input.image);
    if ('message' in uploaded) return { ok: false, status: 400, message: uploaded.message };

    uploadedPath = uploaded.path;
    nextImagePath = uploaded.path;
  } else if (input.removeImage) {
    nextImagePath = null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: user.id, nickname, image_path: nextImagePath })
    .select(ROW_COLUMNS)
    .single();

  if (error) {
    if (uploadedPath) await supabase.storage.from(bucket()).remove([uploadedPath]);
    return { ok: false, status: 500, message: `프로필을 저장하지 못했다: ${error.message}` };
  }

  const previous = current?.image_path;
  if (previous && previous !== data.image_path) {
    // 지우기 실패는 넘어간다. 고아 파일 하나 때문에 저장까지 실패로 되돌릴 이유는 없다.
    await supabase.storage.from(bucket()).remove([previous]);
  }

  return { ok: true, profile: toProfile(data, user.avatarUrl) };
}
