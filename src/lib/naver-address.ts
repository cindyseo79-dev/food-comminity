/**
 * 네이버 Reverse Geocoding 응답 → 사람이 읽는 주소 한 줄.
 *
 * 응답을 그대로 화면에 흘리지 않고 여기서 문자열로 굳히는 이유: 지역검색이 주는 주소와
 * 역지오코딩이 주는 주소가 같은 칸(`맛집 주소`)에 들어간다. 두 곳에서 온 값의 모양이
 * 다르면 목록에서 어떤 건 "서울 구로구 경인로35길 12", 어떤 건 "서울특별시 구로구
 * 경인로35길 12" 로 갈린다. 형식을 한 곳에서 정한다.
 */

type NamedRegion = { name?: unknown };

type ReverseGeocodeResult = {
  name?: unknown;
  region?: {
    area1?: NamedRegion;
    area2?: NamedRegion;
    area3?: NamedRegion;
    area4?: NamedRegion;
  };
  land?: {
    name?: unknown;
    number1?: unknown;
    number2?: unknown;
    addition0?: { value?: unknown };
  };
};

export type ReverseGeocodeResponse = {
  status?: { code?: unknown; message?: unknown };
  results?: unknown;
};

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * 건물번호. 도로명이면 "110" 또는 "110-3", 지번이면 "302" 또는 "302-5" 다.
 * `number2` 는 없으면 빈 문자열로 온다 — "110-" 가 되지 않게 막는다.
 */
function buildingNumber(land: ReverseGeocodeResult['land']): string {
  const main = text(land?.number1);
  if (!main) return '';

  const sub = text(land?.number2);
  return sub ? `${main}-${sub}` : main;
}

/** 도로명 주소: 시/도 + 시/군/구 + 도로명 + 건물번호. 법정동은 도로명 주소에 넣지 않는다. */
function roadAddress(result: ReverseGeocodeResult): string {
  const road = text(result.land?.name);
  const number = buildingNumber(result.land);
  if (!road || !number) return '';

  return [text(result.region?.area1?.name), text(result.region?.area2?.name), road, number]
    .filter(Boolean)
    .join(' ');
}

/** 지번 주소: 시/도 + 시/군/구 + 읍/면/동 + 번지. 도로명이 없는 곳(산·신축)의 대안이다. */
function landAddress(result: ReverseGeocodeResult): string {
  const dong = text(result.region?.area3?.name);
  if (!dong) return '';

  return [
    text(result.region?.area1?.name),
    text(result.region?.area2?.name),
    dong,
    text(result.region?.area4?.name),
    buildingNumber(result.land),
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * 응답에서 주소 한 줄을 뽑는다. 없으면 빈 문자열.
 *
 * `orders=roadaddr,addr` 로 물어보므로 결과가 둘 다 올 수 있다. 도로명을 먼저 쓰고,
 * 도로명이 아직 없는 땅에서만 지번으로 내려간다 — 응답 순서에 기대지 않고 `name` 으로
 * 고른다. 네이버가 순서를 바꿔도 우리 주소는 안 바뀐다.
 */
export function toKoreanAddress(payload: ReverseGeocodeResponse | null | undefined): string {
  const results = Array.isArray(payload?.results) ? (payload.results as ReverseGeocodeResult[]) : [];
  if (results.length === 0) return '';

  const road = results.find((result) => text(result.name) === 'roadaddr');
  if (road) {
    const address = roadAddress(road);
    if (address) return address;
  }

  const land = results.find((result) => text(result.name) === 'addr');
  if (land) {
    const address = landAddress(land);
    if (address) return address;
  }

  // `name` 이 우리가 모르는 값이어도 좌표가 바다 한가운데가 아니라면 뭔가는 들어 있다.
  for (const result of results) {
    const address = roadAddress(result) || landAddress(result);
    if (address) return address;
  }

  return '';
}

/**
 * 지도에서 고른 곳의 이름이 될 만한 건물명. 없으면 빈 문자열.
 *
 * 도로명 결과의 `addition0` 에 "서울특별시청" 같은 건물명이 실려 온다. 검색을 거치지 않고
 * 지도만 움직여 위치를 정한 사람에게는 이게 유일한 장소명 후보다.
 */
export function toBuildingName(payload: ReverseGeocodeResponse | null | undefined): string {
  const results = Array.isArray(payload?.results) ? (payload.results as ReverseGeocodeResult[]) : [];

  for (const result of results) {
    const name = text(result.land?.addition0?.value);
    if (name) return name;
  }

  return '';
}
