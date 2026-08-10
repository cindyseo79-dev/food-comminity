export type NaverPlace = {
  id: string;
  name: string;
  address: string;
  roadAddress: string;
  category: string;
  link: string;
  longitude: number | null;
  latitude: number | null;
};

type NaverLocalItem = {
  title?: unknown;
  link?: unknown;
  category?: unknown;
  address?: unknown;
  roadAddress?: unknown;
  mapx?: unknown;
  mapy?: unknown;
};

/** 네이버 지역 검색은 검색어와 일치한 부분을 `<b>`로 감싸 돌려준다. */
export function stripNaverMarkup(value: unknown): string {
  if (typeof value !== 'string') return '';

  return value
    .replace(/<\/?b>/gi, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function toNaverPlace(item: NaverLocalItem, index: number): NaverPlace | null {
  const name = stripNaverMarkup(item.title);
  const address = stripNaverMarkup(item.address);
  const roadAddress = stripNaverMarkup(item.roadAddress);

  if (!name || (!address && !roadAddress)) return null;

  const mapx = typeof item.mapx === 'string' ? item.mapx : '';
  const mapy = typeof item.mapy === 'string' ? item.mapy : '';
  const longitude = coordinateFromLocalSearch(mapx, 'longitude');
  const latitude = coordinateFromLocalSearch(mapy, 'latitude');

  return {
    id: `${mapx}:${mapy}:${index}`,
    name,
    address,
    roadAddress,
    category: stripNaverMarkup(item.category),
    link: typeof item.link === 'string' ? item.link : '',
    longitude,
    latitude,
  };
}

/** 지역 검색의 mapx/mapy는 WGS84 좌표를 1e7배 한 정수 문자열이다. */
function coordinateFromLocalSearch(
  value: string,
  kind: 'longitude' | 'latitude'
): number | null {
  if (!/^\d+$/.test(value)) return null;

  const coordinate = Number(value) / 10_000_000;
  const valid =
    kind === 'longitude'
      ? coordinate >= 124 && coordinate <= 132
      : coordinate >= 33 && coordinate <= 39.5;

  return valid ? coordinate : null;
}

