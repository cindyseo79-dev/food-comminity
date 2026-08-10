import type { Place } from './place';

/**
 * 시안에만 있고 DB 에는 없는 값, 그리고 DB 행을 화면 타입으로 옮기는 변환.
 *
 * 출처: untitled.pen
 *   FINAL · 1／3 맛집 목록페이지 (S7Bce)
 *   FINAL · 2／3 맛집 상세페이지 (C9zcy)
 *   FINAL · 05 마이페이지 (woXNT)
 *
 * 문구·사진 URL·좋아요 수는 시안 값을 바꾸지 않는다. 핸드오프 산출물의 검증 기준이
 * "시안과 같은 화면이 나오는가" 이므로 데이터를 임의로 만들면 비교가 불가능해진다.
 *
 * 지금 DB 에 있는 것은 제목·내용·사진·주소·작성자뿐이다. 나머지(카테고리·좋아요·
 * 거리·태그라인·방문정보·메뉴 여행·지도)는 이 파일이 고정값으로 채운다. 화면 곳곳에
 * 흩뿌리지 않고 여기 한 곳에 모아둔 이유는, 나중에 컬럼이 생겼을 때 고칠 자리가
 * `toRestaurant` / `toRestaurantDetail` 두 함수뿐이게 하기 위해서다.
 */

/** 카드 우상단 상태 배지. 시안은 전부 Badge/Success/Md 를 쓴다. */
export type RestaurantStatus = '영업 중' | '주차 가능' | '예약 추천';

export type VisitInfo = {
  emoji: string;
  value: string;
  label: string;
};

export type CourseStop = {
  /** 시안의 "STOP 01" 배지 문구. */
  order: string;
  name: string;
  description: string;
  imageUrl: string;
};

export type Restaurant = {
  id: string;
  name: string;
  category: string;
  summary: string;
  distance: string;
  likes: number;
  status: RestaurantStatus;
  imageUrl: string;
};

export type RestaurantDetail = Restaurant & {
  /** 상세 상단 손글씨 문구. */
  tagline: string;
  note: string;
  /** 로그인 사용자가 등록한 글이면 수정·삭제 버튼이 보인다. */
  isMine: boolean;
  heroImageUrl: string;
  /** 등록된 사진 전체. 2장 이상이면 히어로 아래에 썸네일 줄로 그린다. */
  imageUrls: string[];
  visitInfo: VisitInfo[];
  story: {
    title: string;
    quote: string;
    body: string;
  };
  course: {
    title: string;
    subtitle: string;
    duration: string;
    stops: CourseStop[];
  };
  address: string;
  mapImageUrl: string;
};

const UNSPLASH = 'https://images.unsplash.com';

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'golden-bean',
    name: '황금콩밭',
    category: '두부 한식',
    summary: '두부가 고소하고 반찬이 정갈해요.',
    distance: '차로 12분',
    likes: 24,
    status: '영업 중',
    imageUrl: `${UNSPLASH}/photo-1702882116870-583a596dabc7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  },
  {
    id: 'gossine',
    name: '고씨네 생선구이',
    category: '생선구이',
    summary: '숯향 가득한 생선 한 상이에요.',
    distance: '차로 12분',
    likes: 18,
    status: '주차 가능',
    imageUrl: `${UNSPLASH}/photo-1590740328128-6debf1f51680?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  },
  {
    id: 'alley-pasta',
    name: '골목 끝 파스타',
    category: '이탈리안',
    summary: '직접 뽑은 생면이 쫄깃해요.',
    distance: '차로 12분',
    likes: 31,
    status: '예약 추천',
    imageUrl: `${UNSPLASH}/photo-1784147293735-cd11426df6ab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  },
  {
    id: 'jinmi-kalguksu',
    name: '진미 칼국수',
    category: '면요리',
    summary: '들깨 향이 포근한 동네 국수집.',
    distance: '차로 12분',
    likes: 12,
    status: '영업 중',
    imageUrl: `${UNSPLASH}/photo-1669808118592-d120b3965cd1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  },
];

/**
 * 상세 시안(황금콩밭)에서 가져온, DB 에 없는 값들.
 *
 * 전부 고정값이라 어느 맛집을 열어도 같게 나온다. 컬럼이 생기는 순서대로
 * 여기서 하나씩 빼고 `toRestaurantDetail` 에서 DB 값을 넣으면 된다.
 */
const DESIGN_ONLY_DETAIL = {
  tagline: '담백하고 포근한, 우리 동네 두부 한 상',
  note: '광고 없이 이웃이 직접 다녀와 추천한 장소예요.',
  visitInfo: [
    { emoji: '🚗', value: '12분', label: '차로 이동' },
    { emoji: '🅿️', value: '가능', label: '주차' },
    { emoji: '👨‍👩‍👧', value: '좋아요', label: '아이와' },
  ],
  // story.body 는 DB 의 content 로 채운다. 제목과 손글씨 인용구만 시안 값이다.
  storyTitle: '맛집 내용 · 이웃의 이야기',
  storyQuote: '“두부가 이렇게 고소할 수 있나요?”',
  course: {
    title: '오늘의 메뉴 여행',
    subtitle: 'three delicious stops',
    duration: '약 60분',
    stops: [
      {
        order: 'STOP 01',
        name: '손두부 정식',
        description: '직접 만든 두부와 정갈한 반찬으로 시작해요.',
        imageUrl: `${UNSPLASH}/photo-1708388064550-114198577f27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
      },
      {
        order: 'STOP 02',
        name: '맑은 순두부',
        description: '아이와 함께 먹기 좋은 부드럽고 담백한 맛.',
        imageUrl: `${UNSPLASH}/photo-1780375578952-854c9ef62c36?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
      },
      {
        order: 'STOP 03',
        name: '들기름 두부구이',
        description: '노릇하게 구워 고소한 향으로 마무리해요.',
        imageUrl: `${UNSPLASH}/photo-1703077585612-f52e44e552fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
      },
    ],
  },
  mapImageUrl: '/images/generated-1785206561151.png',
};

/** 목록 카드에서 DB 에 없는 값. 상세와 마찬가지로 전부 고정이다. */
const DESIGN_ONLY_CARD = {
  category: '이웃 추천',
  distance: '차로 12분',
  likes: 0,
  status: '영업 중',
} as const satisfies Pick<Restaurant, 'category' | 'distance' | 'likes' | 'status'>;

/**
 * 사진이 한 장도 없는 맛집을 위한 대체 이미지.
 *
 * 정상 흐름에서는 나올 수 없다 — 등록·수정 모두 사진 1장 이상을 강제한다.
 * 등록 중간에 서버가 죽어 place 행만 남은 경우를 위한 안전장치다. 여기서
 * 막지 않으면 `<Image src={undefined}>` 로 화면이 통째로 터진다.
 */
const FALLBACK_IMAGE_URL = '/images/generated-1785206561322.png';

function imageUrls(place: Place): string[] {
  const urls = place.images.map((image) => image.url).filter((url): url is string => Boolean(url));

  return urls.length > 0 ? urls : [FALLBACK_IMAGE_URL];
}

/** DB 행을 목록 카드가 쓰는 모양으로 바꾼다. */
export function toRestaurant(place: Place): Restaurant {
  return {
    ...DESIGN_ONLY_CARD,
    id: place.id,
    name: place.title,
    // 카드의 한 줄 소개 자리에 본문을 넣는다. 카드가 line-clamp-2 로 잘라 그린다.
    summary: place.content,
    imageUrl: imageUrls(place)[0],
  };
}

/**
 * DB 행을 상세 화면이 쓰는 모양으로 바꾼다.
 *
 * `viewerId` 는 지금 보고 있는 사람이다. 이 값으로 "내가 등록한 맛집" 여부를 정한다.
 * 세션에서 온 값만 넣어야 한다 — 요청 본문에서 온 id 를 넘기면 누구나 남의 글에
 * 수정 버튼을 띄울 수 있다.
 */
export function toRestaurantDetail(place: Place, viewerId: string | null): RestaurantDetail {
  const urls = imageUrls(place);

  return {
    ...toRestaurant(place),
    tagline: DESIGN_ONLY_DETAIL.tagline,
    note: DESIGN_ONLY_DETAIL.note,
    visitInfo: DESIGN_ONLY_DETAIL.visitInfo,
    course: DESIGN_ONLY_DETAIL.course,
    mapImageUrl: DESIGN_ONLY_DETAIL.mapImageUrl,
    isMine: viewerId != null && viewerId === place.authorId,
    heroImageUrl: urls[0],
    imageUrls: urls,
    story: {
      title: DESIGN_ONLY_DETAIL.storyTitle,
      quote: DESIGN_ONLY_DETAIL.storyQuote,
      body: place.content,
    },
    address: place.address,
  };
}

/** 마이페이지 · FINAL · 05 마이페이지 (woXNT) */
export type MyPost = {
  id: string;
  title: string;
  writtenAt: string;
  imageUrl: string;
};

/**
 * 작성일 형식. 시안이 "2026. 07. 28." 이라 월·일을 두 자리로 맞춘다.
 *
 * 시간대를 고정하는 이유: 배포 서버가 UTC 면 한국 시간 자정 근처에 쓴 글의 날짜가
 * 하루 밀린다. 포맷을 서버에서 끝내는 이유: 브라우저에서 만들면 서버가 그린 값과
 * 달라져 하이드레이션이 어긋난다.
 */
const WRITTEN_AT_FORMAT = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** DB 행을 마이페이지의 "내가 쓴 글" 카드 모양으로 바꾼다. */
export function toMyPost(place: Place): MyPost {
  return {
    id: place.id,
    title: place.title,
    writtenAt: WRITTEN_AT_FORMAT.format(new Date(place.createdAt)),
    imageUrl: imageUrls(place)[0],
  };
}

export const MY_PROFILE = {
  nickname: '맛집사냥꾼',
  connection: 'Google 계정 연결됨',
  avatarUrl: `${UNSPLASH}/photo-1534751516642-a1af1ef26a56?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  /** 시안 문구가 "내가 쓴 글 7" 이라 목록 길이(3)와 다르다. 시안 값을 그대로 쓴다. */
  postCount: 7,
};

export const MY_POSTS: MyPost[] = [
  {
    id: 'golden-bean',
    title: '골목 끝 화덕 생선구이',
    writtenAt: '2026. 07. 28.',
    imageUrl: `${UNSPLASH}/photo-1702882116870-583a596dabc7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  },
  {
    id: 'jinmi-kalguksu',
    title: '비 오는 날 시흥 손칼국수',
    writtenAt: '2026. 07. 21.',
    imageUrl: `${UNSPLASH}/photo-1669808118592-d120b3965cd1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`,
  },
  {
    id: 'alley-pasta',
    title: '정원 반딧불이 작은 카페',
    writtenAt: '2026. 07. 14.',
    imageUrl: '/images/generated-1785206561322.png',
  },
];

/** 목록 시안의 카테고리 칩. 첫 항목이 선택 상태다. */
export const CATEGORY_FILTERS = ['추천', '가족', '데이트', '주차'] as const;
