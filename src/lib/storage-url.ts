/**
 * 공개 버킷의 파일을 브라우저가 읽을 수 있는 주소로 바꾼다.
 *
 * 테이블에는 파일명만 저장하고 버킷명·호스트는 여기서 붙인다. 데이터에 호스트를
 * 섞어 두면 프로젝트를 옮기거나 도메인이 바뀔 때 저장된 행을 전부 고쳐야 한다.
 *
 * 프로필 사진과 맛집 사진이 같은 규칙을 쓰므로 한 곳에 둔다. 각자 만들면 한쪽만
 * 환경변수를 보게 되는 날이 온다.
 */

/**
 * 공개 이미지를 읽어올 주소의 앞부분.
 *
 * 환경변수를 먼저 보고, 없으면 SUPABASE_URL 에서 만든다. 두 값이 늘 같은 프로젝트를
 * 가리키므로 로컬에서는 하나만 채워도 되게 했다.
 */
export function storageBaseUrl(): string | null {
  const configured = process.env.SUPABASE_STORAGE_URL;
  if (configured) return configured.replace(/\/+$/, '');

  const projectUrl = process.env.SUPABASE_URL;
  if (!projectUrl) return null;

  return `${projectUrl.replace(/\/+$/, '')}/storage/v1/object/public`;
}

/** 저장된 파일명을 공개 URL 로 바꾼다. 주소를 만들 수 없으면 null. */
export function toPublicImageUrl(bucket: string, imagePath: string | null): string | null {
  if (!imagePath) return null;

  const base = storageBaseUrl();
  if (!base) return null;

  return `${base}/${bucket}/${encodeURIComponent(imagePath)}`;
}
