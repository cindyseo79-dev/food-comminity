import { NextResponse, type NextRequest } from 'next/server';

import { ADDRESS_MAX, ADDRESS_PENDING } from '@/lib/place-rules';

type Coordinate = { longitude: number; latitude: number };
type GeocodeResponse = {
  addresses?: Array<{ x?: string; y?: string }>;
  error?: { message?: string };
};

function credentials() {
  return {
    clientId: process.env.NAVER_MAPS_CLIENT_ID,
    clientSecret: process.env.NAVER_MAPS_CLIENT_SECRET,
  };
}

function mapsHeaders(clientId: string, clientSecret: string) {
  return {
    Accept: 'application/json',
    'x-ncp-apigw-api-key-id': clientId,
    'x-ncp-apigw-api-key': clientSecret,
  };
}

/**
 * Static Map 의 확대 단계. 시안 07 의 +/− 컨트롤이 이 값을 바꾼다.
 *
 * 범위를 열어두지 않는 이유: `level` 은 그대로 외부 URL 에 실리는 값이라
 * 넘어온 문자열을 검사 없이 붙이면 우리 라우트가 임의 파라미터 통로가 된다.
 */
const LEVEL_DEFAULT = 16;
const LEVEL_MIN = 10;
const LEVEL_MAX = 18;

function readLevel(request: NextRequest): number {
  const level = Number(request.nextUrl.searchParams.get('level'));
  if (!Number.isInteger(level)) return LEVEL_DEFAULT;

  return Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, level));
}

function readCoordinate(request: NextRequest): Coordinate | null {
  const longitude = Number(request.nextUrl.searchParams.get('lng'));
  const latitude = Number(request.nextUrl.searchParams.get('lat'));

  if (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= 124 &&
    longitude <= 132 &&
    latitude >= 33 &&
    latitude <= 39.5
  ) {
    return { longitude, latitude };
  }

  return null;
}

async function geocode(
  address: string,
  clientId: string,
  clientSecret: string
): Promise<Coordinate | null> {
  const url = new URL('https://maps.apigw.ntruss.com/map-geocode/v2/geocode');
  url.searchParams.set('query', address);
  url.searchParams.set('count', '1');

  const response = await fetch(url, {
    headers: mapsHeaders(clientId, clientSecret),
    cache: 'no-store',
  });
  const payload = (await response.json().catch(() => null)) as GeocodeResponse | null;

  if (!response.ok) {
    throw new Error(payload?.error?.message ?? '주소를 좌표로 변환하지 못했어요.');
  }

  const first = payload?.addresses?.[0];
  const longitude = Number(first?.x);
  const latitude = Number(first?.y);

  return Number.isFinite(longitude) && Number.isFinite(latitude)
    ? { longitude, latitude }
    : null;
}

export async function GET(request: NextRequest) {
  const { clientId, clientSecret } = credentials();
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { message: '네이버 Maps API 키가 설정되지 않았어요.' },
      { status: 503 }
    );
  }

  const address = request.nextUrl.searchParams.get('address')?.trim() ?? '';
  if (address.length > ADDRESS_MAX) {
    return NextResponse.json({ message: '주소가 너무 길어요.' }, { status: 400 });
  }

  try {
    let coordinate = readCoordinate(request);
    if (!coordinate && address && address !== ADDRESS_PENDING) {
      coordinate = await geocode(address, clientId, clientSecret);
    }

    if (!coordinate) {
      return NextResponse.json({ message: '지도에 표시할 위치가 없어요.' }, { status: 404 });
    }

    const { longitude, latitude } = coordinate;
    const mapUrl = new URL('https://maps.apigw.ntruss.com/map-static/v2/raster');
    mapUrl.searchParams.set('w', '640');
    mapUrl.searchParams.set('h', '300');
    mapUrl.searchParams.set('center', `${longitude},${latitude}`);
    mapUrl.searchParams.set('level', String(readLevel(request)));
    mapUrl.searchParams.set('maptype', 'basic');
    mapUrl.searchParams.set('format', 'png');
    mapUrl.searchParams.set('scale', '2');
    mapUrl.searchParams.set('lang', 'ko');
    mapUrl.searchParams.set(
      'markers',
      `type:d|size:mid|color:0x03C75A|pos:${longitude} ${latitude}`
    );

    const mapResponse = await fetch(mapUrl, {
      headers: mapsHeaders(clientId, clientSecret),
      next: { revalidate: 86_400 },
    });

    if (!mapResponse.ok) {
      return NextResponse.json({ message: '네이버 지도를 불러오지 못했어요.' }, { status: 502 });
    }

    return new NextResponse(await mapResponse.arrayBuffer(), {
      headers: {
        'Content-Type': mapResponse.headers.get('content-type') ?? 'image/png',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : '네이버 지도를 불러오지 못했어요.' },
      { status: 502 }
    );
  }
}
