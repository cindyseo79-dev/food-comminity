import { NextResponse, type NextRequest } from 'next/server';

import { toNaverPlace } from '@/lib/naver-place';

type NaverLocalResponse = {
  items?: unknown[];
  errorMessage?: string;
};

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim() ?? '';

  if (query.length < 2) {
    return NextResponse.json({ message: '장소명을 2자 이상 입력해주세요.' }, { status: 400 });
  }

  const clientId = process.env.NAVER_SEARCH_CLIENT_ID;
  const clientSecret = process.env.NAVER_SEARCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { message: '네이버 장소 검색 키가 설정되지 않았어요.' },
      { status: 503 }
    );
  }

  const url = new URL('https://openapi.naver.com/v1/search/local.json');
  url.searchParams.set('query', query);
  url.searchParams.set('display', '5');
  url.searchParams.set('start', '1');
  url.searchParams.set('sort', 'random');

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Naver-Client-Id': clientId,
        'X-Naver-Client-Secret': clientSecret,
      },
      cache: 'no-store',
    });

    const payload = (await response.json().catch(() => null)) as NaverLocalResponse | null;

    if (!response.ok) {
      return NextResponse.json(
        { message: payload?.errorMessage ?? '네이버에서 장소를 검색하지 못했어요.' },
        { status: 502 }
      );
    }

    const places = (payload?.items ?? [])
      .map((item, index) => toNaverPlace(item as Record<string, unknown>, index))
      .filter((place) => place != null);

    return NextResponse.json({ places });
  } catch {
    return NextResponse.json(
      { message: '네이버 장소 검색 서버에 연결하지 못했어요.' },
      { status: 502 }
    );
  }
}

