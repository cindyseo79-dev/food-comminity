/**
 * 프로필 입력 규칙. 서버와 화면이 같은 값을 보게 한 곳에 모았다.
 *
 * `profile.ts` 에 두지 않은 이유: 그쪽은 `node:crypto` 와 Supabase 서버 클라이언트를
 * 물고 있어서 클라이언트 컴포넌트가 import 하는 순간 브라우저 번들로 딸려 들어간다.
 * "브라우저는 Supabase를 모른다"는 전제가 그 자리에서 깨진다.
 *
 * 화면 검사는 사용자에게 빨리 알려주기 위한 것이고, 실제로 막는 곳은 서버다.
 * 둘 다 이 파일을 본다.
 */

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 20;

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** 버킷의 allowed_mime_types 와 같은 목록이다. 한쪽만 고치면 화면에서 통과한 파일이 스토리지에서 거부된다. */
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** `<input type="file">` 의 accept 속성 값. */
export const IMAGE_ACCEPT = IMAGE_MIME_TYPES.join(',');

export const NICKNAME_HELP = `${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해주세요.`;
export const IMAGE_HELP = 'JPG · PNG · WEBP · 최대 5MB';

/** 공백만 다듬어 길이를 확인한다. 통과하지 못하면 null. */
export function normalizeNickname(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (trimmed.length < NICKNAME_MIN || trimmed.length > NICKNAME_MAX) return null;

  return trimmed;
}

/** 올릴 수 없는 파일이면 이유를, 괜찮으면 null 을 돌려준다. */
export function imageRejectionReason(file: File): string | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'JPG · PNG · WEBP 파일만 올릴 수 있어요.';
  }

  if (file.size > IMAGE_MAX_BYTES) {
    return '사진은 5MB 이하만 올릴 수 있어요.';
  }

  return null;
}
