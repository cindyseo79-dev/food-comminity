import type { IconName } from '../icons/icon-map';
import type { RADIUS } from '../tokens/tokens';

type RadiusToken = keyof typeof RADIUS;

/** Pencil `Card/Default`. 너비 300 은 예시 — 컨테이너가 정한다. */
export const CARD_LAYOUT = {
  radius: 'radius-14',
  imageHeight: 150,
  bodyPadding: 16,
  bodyGap: 10,
} as const satisfies { radius: RadiusToken; imageHeight: number; bodyPadding: number; bodyGap: number };

/** Pencil `FileUploader/*` 공통 치수. */
export const UPLOADER_LAYOUT = {
  radius: 'radius-12',
  padding: 12,
  gap: 8,
  dropzoneHeight: 132,
  dropzoneRadius: 'radius-10',
  itemHeight: 64,
  itemRadius: 'radius-8',
  itemPadding: 8,
  itemGap: 10,
  thumbnail: 44,
} as const satisfies Record<string, number | RadiusToken>;

export type FileStatus = 'uploading' | 'complete' | 'error';

/**
 * 파일 항목의 상태 표현. 원본: 업로드 중(refresh 아이콘 brand + muted 텍스트),
 * 완료(check + success), 실패(error + error).
 */
export const FILE_STATUS = {
  uploading: { icon: 'refresh', textClass: 'text-text-muted', iconClass: 'text-text-brand' },
  complete: { icon: 'check', textClass: 'text-text-success', iconClass: 'text-text-success' },
  error: { icon: 'error', textClass: 'text-text-error', iconClass: 'text-text-error' },
} as const satisfies Record<FileStatus, { icon: IconName; textClass: string; iconClass: string }>;
