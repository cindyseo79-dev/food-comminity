import { describe, expect, test } from 'vitest';

import { toBuildingName, toKoreanAddress } from './naver-address';

/** 서울시청 좌표(126.978, 37.5665)로 역지오코딩했을 때 오는 모양. */
const SEOUL_CITY_HALL_RESPONSE = {
  status: { code: 0, message: 'done' },
  results: [
    {
      name: 'roadaddr',
      region: {
        area1: { name: '서울특별시' },
        area2: { name: '중구' },
        area3: { name: '태평로1가' },
        area4: { name: '' },
      },
      land: {
        name: '세종대로',
        number1: '110',
        number2: '',
        addition0: { type: 'building', value: '서울특별시청' },
      },
    },
    {
      name: 'addr',
      region: {
        area1: { name: '서울특별시' },
        area2: { name: '중구' },
        area3: { name: '태평로1가' },
        area4: { name: '' },
      },
      land: { name: '', number1: '31', number2: '' },
    },
  ],
};

describe('역지오코딩 응답 → 주소 한 줄', () => {
  test('도로명 주소를 먼저 쓴다', () => {
    expect(toKoreanAddress(SEOUL_CITY_HALL_RESPONSE)).toBe('서울특별시 중구 세종대로 110');
  });

  test('법정동은 도로명 주소에 넣지 않는다', () => {
    expect(toKoreanAddress(SEOUL_CITY_HALL_RESPONSE)).not.toContain('태평로1가');
  });

  test('부번이 있으면 붙임표로 잇는다', () => {
    expect(
      toKoreanAddress({
        results: [
          {
            name: 'roadaddr',
            region: { area1: { name: '경기도' }, area2: { name: '성남시 분당구' } },
            land: { name: '판교역로', number1: '235', number2: '3' },
          },
        ],
      })
    ).toBe('경기도 성남시 분당구 판교역로 235-3');
  });

  test('도로명이 없으면 지번 주소로 내려간다', () => {
    expect(
      toKoreanAddress({
        results: [
          {
            name: 'roadaddr',
            region: { area1: { name: '강원특별자치도' }, area2: { name: '평창군' } },
            land: { name: '', number1: '', number2: '' },
          },
          {
            name: 'addr',
            region: {
              area1: { name: '강원특별자치도' },
              area2: { name: '평창군' },
              area3: { name: '대관령면' },
              area4: { name: '' },
            },
            land: { number1: '산1', number2: '' },
          },
        ],
      })
    ).toBe('강원특별자치도 평창군 대관령면 산1');
  });

  test('응답 순서가 뒤집혀도 도로명을 고른다', () => {
    const reversed = { results: [...SEOUL_CITY_HALL_RESPONSE.results].reverse() };
    expect(toKoreanAddress(reversed)).toBe('서울특별시 중구 세종대로 110');
  });

  test('바다처럼 결과가 없는 좌표는 빈 문자열이다', () => {
    expect(toKoreanAddress({ status: { code: 3 }, results: [] })).toBe('');
    expect(toKoreanAddress(null)).toBe('');
  });
});

describe('건물명 추출', () => {
  test('도로명 결과의 건물명을 돌려준다', () => {
    expect(toBuildingName(SEOUL_CITY_HALL_RESPONSE)).toBe('서울특별시청');
  });

  test('건물명이 없으면 빈 문자열이다', () => {
    expect(
      toBuildingName({
        results: [{ name: 'roadaddr', land: { name: '세종대로', number1: '110' } }],
      })
    ).toBe('');
  });
});
