import { describe, expect, test } from 'vitest';

import { stripNaverMarkup, toNaverPlace } from './naver-place';

describe('네이버 장소 검색 응답 정규화', () => {
  test('강조 마크업과 HTML 엔티티를 제거한다', () => {
    expect(stripNaverMarkup('<b>황금&amp;콩밭</b>')).toBe('황금&콩밭');
  });

  test('도로명 주소를 포함한 화면용 장소를 만든다', () => {
    expect(
      toNaverPlace(
        {
          title: '<b>황금콩밭</b>',
          address: '서울 마포구 공덕동 1',
          roadAddress: '서울 마포구 마포대로 1',
          category: '음식점>한식',
          mapx: '1260000000',
          mapy: '370000000',
        },
        0
      )
    ).toEqual({
      id: '1260000000:370000000:0',
      name: '황금콩밭',
      address: '서울 마포구 공덕동 1',
      roadAddress: '서울 마포구 마포대로 1',
      category: '음식점>한식',
      link: '',
      longitude: 126,
      latitude: 37,
    });
  });

  test('장소명 또는 주소가 없으면 버린다', () => {
    expect(toNaverPlace({ title: '이름만 있는 장소' }, 0)).toBeNull();
  });
});
