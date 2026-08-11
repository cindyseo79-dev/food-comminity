import { NextResponse } from 'next/server';

/**
 * Dynamic Map(JS SDK) 스크립트 주소를 알려준다.
 *
 * 왜 라우트를 하나 두는가 — 지도 SDK 는 키를 스크립트 URL 에 달고 브라우저에서 직접
 * 받아야 한다. 서버가 대신 받아줄 수 있는 종류의 요청이 아니다. 그렇다고
 * `NEXT_PUBLIC_` 을 새로 만들면 같은 키가 `.env.local` 에 두 번 적히고, 한쪽만 고치는
 * 날이 온다. 여기서는 값을 복사하지 않고 `NAVER_MAPS_CLIENT_ID` 하나만 본다.
 *
 * 이 키가 브라우저에 보이는 것은 설계상 정상이다. Dynamic Map 키는 NCP 콘솔에 등록한
 * "웹 서비스 URL" 에서만 동작한다 — 남이 주워 가도 자기 도메인에서는 쓰지 못한다.
 * 반면 `NAVER_MAPS_CLIENT_SECRET` 은 그런 보호가 없어 서버 밖으로 내보내지 않는다.
 */

/**
 * 2025년 개편된 NCP Maps 의 배포 주소와 파라미터 이름이다.
 * 개편 전(`console.ncloud.com` 의 구 AI·Application Service)에 발급받은 키라면
 * `https://openapi.map.naver.com/openapi/v3/maps.js?ncpClientId=` 를 써야 한다.
 */
const SDK_URL = 'https://oapi.map.naver.com/openapi/v3/maps.js';
const SDK_KEY_PARAM = 'ncpKeyId';

export function GET() {
  const keyId = process.env.NAVER_MAPS_CLIENT_ID;

  if (!keyId) {
    return NextResponse.json(
      {
        message:
          '네이버 지도 키가 설정되지 않았어요. .env.local 의 NAVER_MAPS_CLIENT_ID 를 채워주세요.',
      },
      { status: 503 }
    );
  }

  const url = new URL(SDK_URL);
  url.searchParams.set(SDK_KEY_PARAM, keyId);

  return NextResponse.json(
    { src: url.toString() },
    // 키를 바꾼 뒤 새로고침만으로 반영되어야 한다. 캐시에 남으면 옛 키를 계속 물고 있는다.
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
