import { NextResponse, type NextRequest } from 'next/server';

import {
  toBuildingName,
  toKoreanAddress,
  type ReverseGeocodeResponse,
} from '@/lib/naver-address';
import { isKoreanCoordinate } from '@/lib/naver-maps';

/**
 * 좌표 → 주소.
 *
 * 지도를 움직여 위치를 정하는 화면(시안 07)에서 핀이 멎을 때마다 부른다. 폼이 저장하는
 * 값은 좌표가 아니라 주소 문자열이라, 이 변환이 없으면 지도를 아무리 움직여도 저장되는
 * 값이 그대로다 — 핀만 움직이고 아무 일도 일어나지 않는 화면이 된다.
 *
 * 브라우저가 네이버를 직접 부르지 않는 이유는 `/api/naver/map` 과 같다. 이 호출은
 * Client Secret 을 요구하고, 그 값이 번들에 실리면 그대로 새어 나간다.
 */

const REVERSE_GEOCODE_URL = 'https://maps.apigw.ntruss.com/map-reversegeocode/v2/gc';

export async function GET(request: NextRequest) {
  const clientId = process.env.NAVER_MAPS_CLIENT_ID;
  const clientSecret = process.env.NAVER_MAPS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ message: '네이버 Maps API 키가 설정되지 않았어요.' }, { status: 503 });
  }

  const latitude = Number(request.nextUrl.searchParams.get('lat'));
  const longitude = Number(request.nextUrl.searchParams.get('lng'));

  if (!isKoreanCoordinate({ latitude, longitude })) {
    return NextResponse.json({ message: '국내 좌표만 주소로 바꿀 수 있어요.' }, { status: 400 });
  }

  const url = new URL(REVERSE_GEOCODE_URL);
  // coords 는 경도,위도 순이다. lat,lng 로 넣으면 조용히 엉뚱한 곳의 주소가 온다.
  url.searchParams.set('coords', `${longitude},${latitude}`);
  url.searchParams.set('sourcecrs', 'epsg:4326');
  url.searchParams.set('orders', 'roadaddr,addr');
  url.searchParams.set('output', 'json');

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'x-ncp-apigw-api-key-id': clientId,
        'x-ncp-apigw-api-key': clientSecret,
      },
      cache: 'no-store',
    });

    const payload = (await response.json().catch(() => null)) as ReverseGeocodeResponse | null;

    if (!response.ok) {
      return NextResponse.json({ message: '주소를 확인하지 못했어요.' }, { status: 502 });
    }

    const address = toKoreanAddress(payload);

    // 바다·비무장지대처럼 주소가 없는 좌표. 오류가 아니라 "여기엔 주소가 없다" 이므로
    // 200 으로 빈 주소를 돌려준다. 화면은 등록 버튼만 잠그면 된다.
    return NextResponse.json(
      { address, buildingName: address ? toBuildingName(payload) : '' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { message: '네트워크 오류로 주소를 확인하지 못했어요.' },
      { status: 502 }
    );
  }
}
