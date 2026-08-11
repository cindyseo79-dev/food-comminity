/**
 * 네이버 지도 공용 값. 서버 라우트와 클라이언트 컴포넌트가 같이 본다.
 *
 * `naver-place.ts` 와 `api/naver/map/route.ts` 에 좌표 범위 검사가 각각 박혀 있었다.
 * 새로 붙는 Dynamic Map · 역지오코딩도 같은 범위를 봐야 하므로 여기로 모은다.
 */

export type Coordinate = { latitude: number; longitude: number };

/**
 * 지도의 기본 중심 — 서울시청.
 *
 * 아직 아무 장소도 고르지 않았을 때 빈 회색 판 대신 보여줄 곳이 필요하다.
 * "지도가 안 뜬 것" 과 "아직 안 고른 것" 을 사용자가 구별할 수 있어야 한다.
 */
export const SEOUL_CITY_HALL: Coordinate = { latitude: 37.5665, longitude: 126.978 };

/**
 * Dynamic Map 의 확대 단계. Static Map 의 `level` 과 이름만 다르고 의미가 같아
 * 시안 07 의 +/− 컨트롤이 다루던 범위를 그대로 이어받는다.
 */
export const MAP_ZOOM_DEFAULT = 16;
export const MAP_ZOOM_MIN = 10;
export const MAP_ZOOM_MAX = 18;

/** 대한민국 본토 + 제주. 이 밖의 좌표는 네이버 지도가 그리지 못한다. */
const LONGITUDE_MIN = 124;
const LONGITUDE_MAX = 132;
const LATITUDE_MIN = 33;
const LATITUDE_MAX = 39.5;

export function isKoreanCoordinate(value: Partial<Coordinate>): value is Coordinate {
  const { latitude, longitude } = value;

  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    longitude >= LONGITUDE_MIN &&
    longitude <= LONGITUDE_MAX &&
    latitude >= LATITUDE_MIN &&
    latitude <= LATITUDE_MAX
  );
}

/**
 * 두 좌표가 같은 지점인지.
 *
 * `===` 를 쓰지 않는 이유: 지도가 돌려주는 중심 좌표는 픽셀→좌표 변환을 거치면서
 * 우리가 넣어준 값과 소수점 끝자리가 달라진다. 그대로 비교하면 "우리가 옮긴 지도"를
 * "사용자가 옮긴 지도"로 오인해 setCenter → idle → setCenter 가 맞물린다.
 *
 * 1e-6도는 위도 기준 약 0.11m 다. 사람이 지도를 끌어 만든 차이는 늘 이보다 크다.
 */
const SAME_POINT_EPSILON = 1e-6;

export function isSamePoint(a: Coordinate | null, b: Coordinate | null): boolean {
  if (!a || !b) return false;

  return (
    Math.abs(a.latitude - b.latitude) < SAME_POINT_EPSILON &&
    Math.abs(a.longitude - b.longitude) < SAME_POINT_EPSILON
  );
}
