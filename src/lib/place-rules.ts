/**
 * 맛집 입력 규칙. 서버와 화면이 같은 값을 보게 한 곳에 모았다.
 *
 * `place.ts` 에 두지 않은 이유: 그쪽은 `node:crypto` 와 Supabase 서버 클라이언트를
 * 물고 있어서 클라이언트 컴포넌트가 import 하는 순간 브라우저 번들로 딸려 들어간다.
 * "브라우저는 Supabase를 모른다"는 전제가 그 자리에서 깨진다. `profile-rules.ts` 와 같다.
 *
 * 화면 검사는 사용자에게 빨리 알려주기 위한 것이고, 실제로 막는 곳은 서버와 DB 다.
 * 셋 다 이 파일의 숫자를 본다.
 */

/** 제목은 "필수 입력" 이다. 공백만 넣는 것을 막는 최소값. */
export const TITLE_MIN = 1;
export const TITLE_MAX = 100;

/** 내용은 필수이면서 10자 이상. 최대값은 시안 Textarea 의 maxLength 와 같다. */
export const CONTENT_MIN = 10;
export const CONTENT_MAX = 300;

/** 사진은 1장 이상. 상한은 한 번에 올리다 요청이 늘어지는 것을 막는 안전장치다. */
export const IMAGE_MIN = 1;
export const IMAGE_MAX = 5;

/** 버킷의 file_size_limit 와 같은 값이다. 한쪽만 고치면 화면에서 통과한 파일이 스토리지에서 거부된다. */
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** 버킷의 allowed_mime_types 와 같은 목록이다. 시안 안내 문구도 "JPG, PNG" 다. */
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'] as const;

/** `<input type="file">` 의 accept 속성 값. */
export const IMAGE_ACCEPT = IMAGE_MIME_TYPES.join(',');

export const ADDRESS_PENDING = '등록 대기중';
export const ADDRESS_MAX = 200;

export const TITLE_HELP = '맛집 이름을 입력해주세요.';
export const CONTENT_HELP = `방문 후기와 추천 메뉴를 ${CONTENT_MIN}자 이상 입력해주세요.`;
export const IMAGE_HELP = `JPG, PNG · 최대 10MB · ${IMAGE_MAX}장까지`;

/** 공백만 다듬어 길이를 확인한다. 통과하지 못하면 null. */
export function normalizeTitle(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (trimmed.length < TITLE_MIN || trimmed.length > TITLE_MAX) return null;

  return trimmed;
}

/** 공백만 다듬어 길이를 확인한다. 통과하지 못하면 null. */
export function normalizeContent(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (trimmed.length < CONTENT_MIN || trimmed.length > CONTENT_MAX) return null;

  return trimmed;
}

/** 직접 입력은 주소를 생략할 수 있으므로 빈 값은 등록 대기중으로 정규화한다. */
export function normalizeAddress(value: unknown): string | null {
  if (value == null || value === '') return ADDRESS_PENDING;
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return ADDRESS_PENDING;
  if (trimmed.length > ADDRESS_MAX) return null;

  return trimmed;
}

/** 올릴 수 없는 파일이면 이유를, 괜찮으면 null 을 돌려준다. */
export function imageRejectionReason(file: File): string | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'JPG · PNG 파일만 올릴 수 있어요.';
  }

  if (file.size > IMAGE_MAX_BYTES) {
    return '사진은 10MB 이하만 올릴 수 있어요.';
  }

  return null;
}

export type PlaceFieldErrors = {
  title?: string;
  content?: string;
  images?: string;
};

/**
 * 폼 전체를 한 번에 검사한다.
 *
 * 화면은 입력할 때마다 불러 에러 문구를 띄우고, 서버는 저장 직전에 같은 함수로 막는다.
 * 규칙이 두 벌이 되면 화면에서 통과한 값이 서버에서 튕기거나 그 반대가 된다.
 *
 * `imageCount` 는 "저장이 끝난 뒤 남을 사진 수" 다. 수정 화면에서는
 * (기존 사진 - 지울 사진 + 새로 올릴 사진) 이 그 값이다.
 */
export function validatePlace(input: {
  title: unknown;
  content: unknown;
  imageCount: number;
}): PlaceFieldErrors {
  const errors: PlaceFieldErrors = {};

  if (!normalizeTitle(input.title)) {
    errors.title =
      typeof input.title === 'string' && input.title.trim().length > TITLE_MAX
        ? `맛집 이름은 ${TITLE_MAX}자 이하로 입력해주세요.`
        : TITLE_HELP;
  }

  if (!normalizeContent(input.content)) {
    const length = typeof input.content === 'string' ? input.content.trim().length : 0;
    errors.content =
      length > CONTENT_MAX
        ? `맛집 내용은 ${CONTENT_MAX}자 이하로 입력해주세요.`
        : `맛집 내용은 ${CONTENT_MIN}자 이상 입력해주세요.`;
  }

  if (input.imageCount < IMAGE_MIN) {
    errors.images = '사진을 1장 이상 추가해주세요.';
  } else if (input.imageCount > IMAGE_MAX) {
    errors.images = `사진은 ${IMAGE_MAX}장까지 올릴 수 있어요.`;
  }

  return errors;
}

/** 에러 개수. 시안의 "필수 항목 N개를 확인해주세요." 토스트에 쓴다. */
export function countErrors(errors: PlaceFieldErrors): number {
  return Object.values(errors).filter(Boolean).length;
}
