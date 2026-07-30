import { describe, expect, test } from 'vitest';

import { ICON_MAP } from '../icons/icon-map';
import { CARD_LAYOUT, FILE_STATUS, UPLOADER_LAYOUT } from './content-spec';

/**
 * Pencil 명세 고정.
 * 출처: untitled.pen `Card/Default` `FileUploader/*`.
 */

describe('Card', () => {
  test('radius 14 · 이미지 영역 150 · 본문 패딩 16 · 갭 10', () => {
    expect(CARD_LAYOUT).toEqual({
      radius: 'radius-14',
      imageHeight: 150,
      bodyPadding: 16,
      bodyGap: 10,
    });
  });
});

describe('FileUploader 치수', () => {
  test('컨테이너 r12 p12 gap8 · 드롭존 h132 r10 · 파일 항목 h64 r8 p8 gap10 · 썸네일 44', () => {
    expect(UPLOADER_LAYOUT).toEqual({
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
    });
  });
});

describe('FileUploader 상태', () => {
  test('3개 업로드 상태가 각각 상태 텍스트 색·아이콘을 갖는다', () => {
    expect(FILE_STATUS).toEqual({
      uploading: { icon: 'refresh', textClass: 'text-text-muted', iconClass: 'text-text-brand' },
      complete: { icon: 'check', textClass: 'text-text-success', iconClass: 'text-text-success' },
      error: { icon: 'error', textClass: 'text-text-error', iconClass: 'text-text-error' },
    });
  });

  test('상태 아이콘은 모두 실제 아이콘 세트에 존재한다', () => {
    const missing = Object.values(FILE_STATUS)
      .map((spec) => spec.icon)
      .filter((name) => !(name in ICON_MAP));

    expect(missing).toEqual([]);
  });
});
