/**
 * Route Handler 가 FormData 에서 값을 꺼낼 때 쓰는 도우미.
 *
 * 등록과 수정이 같은 규칙으로 읽어야 해서 한 곳에 둔다. 한쪽만 고치면
 * 등록에서는 걸리는 입력이 수정에서는 통과한다.
 */

/**
 * 실제로 고른 파일만 남긴다.
 *
 * 비어 있는 `<input type="file">` 도 크기 0 인 File 을 실어 보낸다. 거르지 않으면
 * "사진 1장" 으로 세어져 검증을 통과하고, 스토리지에 빈 파일이 올라간다.
 */
export function readFiles(formData: FormData, field: string): File[] {
  return formData
    .getAll(field)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

/** 같은 이름으로 여러 번 실려 온 문자열 값. 빈 값은 버린다. */
export function readStrings(formData: FormData, field: string): string[] {
  return formData
    .getAll(field)
    .filter((value): value is string => typeof value === 'string' && value.trim() !== '');
}
