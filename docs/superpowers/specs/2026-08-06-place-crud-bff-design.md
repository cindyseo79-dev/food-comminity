# 맛집 등록·조회·수정 (BFF) 설계

날짜: 2026-08-06

## 목표

맛집 글의 등록 · 목록 조회 · 상세 조회 · 수정을 BFF로 구현한다. 브라우저는
`/api/places` 만 알고, Supabase 주소·키·버킷 이름은 서버에 남는다. 기존
프로필 기능(`src/lib/profile.ts`, `src/app/api/profile/route.ts`)과 같은 구조다.

## 요구사항

- 사진은 1장 이상 필수. `place-image` 버킷에 uuid v4 파일명으로 저장한다.
- 스토리지 주소는 환경변수로 분리한다. 파일 경로는 `place_image` 테이블에 넣는다.
- 제목은 필수 입력.
- 내용은 필수이면서 10자 이상.
- 주소는 이번에 구현하지 않는다. 기본값 `등록 대기중` 으로 자동 저장된다.
- 삭제는 요청 범위에 없다.

## 데이터 모델

```
place
  id          uuid pk
  author_id   uuid not null → auth.users(id) on delete cascade
  title       text not null   check(trim 1~100자)
  content     text not null   check(trim 10~300자)
  address     text not null   default '등록 대기중'
  created_at / updated_at  timestamptz   (updated_at 은 set_updated_at 트리거)

place_image
  id          uuid pk
  place_id    uuid not null → place(id) on delete cascade
  image_path  text not null   check(공백 아님)
  sort_order  integer not null default 0
  created_at  timestamptz
```

인덱스: `place(author_id)`, `place(created_at desc)`, `place_image(place_id, sort_order)`.
FK 는 자동으로 인덱스가 붙지 않으므로 직접 만든다.

`image_path` 에는 파일명만 넣는다. 버킷명·호스트는 환경변수 소관이라 데이터에
섞지 않는다 — 프로젝트를 옮기거나 도메인이 바뀌어도 저장된 행을 건드릴 일이 없다.

사진을 `place` 의 배열 컬럼으로 두지 않은 이유: 한 장을 지울 때마다 배열 전체를
읽고 다시 써야 하고, 그 사이 다른 요청이 끼면 조용히 덮어쓴다.

### "사진 1장 이상" 을 DB 제약으로 걸 수 없는 이유

`place` 를 INSERT 하는 시점에는 자식 행이 아직 없다. 그래서 서버(`src/lib/place.ts`)가
강제하고, 사진 없이 저장되는 경로를 아예 만들지 않는 것으로 지킨다. 읽는 쪽은
그래도 0장인 행을 만날 수 있다고 보고 대체 이미지를 준비해 둔다.

### RLS

| 테이블 | select | insert | update | delete |
|---|---|---|---|---|
| `place` | anon + authenticated 전체 | 본인 | 본인 | 본인 (롤백용) |
| `place_image` | anon + authenticated 전체 | 부모 글의 주인 | 없음 | 부모 글의 주인 |

목록·상세는 로그인하지 않아도 보이므로 읽기는 전체 허용이다.
`auth.uid()` 는 전부 `(select auth.uid())` 로 감싼다 — 감싸지 않으면 행마다 함수가 다시 불린다.

`place` 의 delete 정책은 삭제 기능을 위한 것이 아니라 등록 롤백용이다.
`place_image` INSERT 가 실패했을 때 방금 만든 `place` 행을 되돌려야 하는데,
그 되돌리기가 RLS 에 막히면 조용히 고아 행이 남는다.

### 스토리지

`place-image` 버킷에 10MB / `image/jpeg`, `image/png` 제한을 건다 (시안 안내 문구와 같은 값).
`storage.objects` 정책: 읽기는 전체, 올리기는 로그인 사용자, 지우기는 올린 본인.

## 파일 구조

| 파일 | 역할 |
|---|---|
| `src/lib/place-rules.ts` | 검증 규칙. Supabase 를 물지 않아 클라이언트가 import 해도 안전하다 |
| `src/lib/place.ts` | 서버 전용. 목록/상세/등록/수정 + uuid v4 업로드 |
| `src/lib/storage-url.ts` | 공개 URL 조립. `profile.ts` 에서 추출해 맛집과 공유 |
| `src/lib/form-data.ts` | Route Handler 가 FormData 를 읽는 규칙 |
| `src/lib/restaurants.ts` | 시안에만 있고 DB 에 없는 값 + DB→화면 변환 |
| `src/app/api/places/route.ts` | `GET` 목록 · `POST` 등록 |
| `src/app/api/places/[id]/route.ts` | `GET` 상세 · `PATCH` 수정 |
| `src/components/PlaceForm.tsx` | 등록·수정 공용 폼 |
| `src/app/(app)/DiscoverView.tsx` | 목록 화면 (검색·칩 상태) |
| `src/app/(app)/restaurants/[id]/edit/page.tsx` | 수정 화면 |

검증 규칙이 `place-rules.ts` 한 곳에 있어 화면·서버·DB 가 같은 숫자를 본다.
화면 검사는 빠른 피드백용이고 실제로 막는 곳은 서버와 DB 다.

## 저장 순서 (찌꺼기를 남기지 않기)

**등록**
1. 사진을 먼저 올린다. 실패하면 테이블은 손대지 않는다.
2. `place` 행을 만든다. 실패하면 방금 올린 파일을 지운다.
3. `place_image` 행을 만든다. 실패하면 `place` 행과 파일을 되돌린다.

**수정**
1. 사진을 올린다.
2. `place` 를 갱신한다. 실패하면 새 파일을 지운다.
3. 새 `place_image` 행을 **붙인다**.
4. 지울 `place_image` 행을 **뗀다**. 성공한 뒤에 스토리지 파일을 지운다.

3→4 순서가 중요하다. 반대로 하면 "지우기는 됐는데 붙이기가 실패" 했을 때
사진이 0장인 맛집이 남는다.

## 시안과 DB 의 경계

DB 에 있는 값은 이름·본문·사진·주소·작성자뿐이다. 나머지(카테고리·좋아요·거리·
태그라인·방문정보·메뉴 여행·지도)는 `restaurants.ts` 의 `toRestaurant` /
`toRestaurantDetail` 두 함수가 고정값으로 채운다. 화면 곳곳에 흩뿌리지 않아야
컬럼이 생겼을 때 고칠 자리가 두 곳뿐이다.

시안에 없는 파생 배치가 둘 있다.
- 사진이 2장 이상이면 히어로 아래 썸네일 줄을 잇는다. 시안은 사진 1장을 전제로 그려져 있다.
- 목록이 비었을 때 "아직 등록된 맛집이 없어요" 를 띄운다. 검색 실패와 같은 문구를
  쓰면 "내가 뭘 잘못 쳤나" 로 읽힌다.

## 소프트삭제 (2026-08-06 추가)

`place.deleted_at` 이 null 이면 살아있는 글이다. 지워도 행과 사진 파일은 남는다 —
되돌릴 수 있어야 소프트삭제이고, 파일까지 지우면 행을 되살려도 깨진 사진만 남는다.

조회 차단은 RLS 에 건다. 쿼리 조건에만 맡기면 한 군데만 빠뜨려도 새어 나간다.

- `place` SELECT: `deleted_at is null`
- `place_image` SELECT: 부모 `place` 가 살아있을 때만 — 부모가 지워졌는데
  `place_image` 를 직접 조회하면 파일 경로가 그대로 새어 나간다
- `place` UPDATE: `using` 에 `deleted_at is null` (지운 글은 수정도 복구도 불가)

인덱스는 `deleted_at is null` 부분 인덱스로 바꿨다. 모든 조회가 그 조건을 달기 때문이다.
`place_author_id_idx` 는 남긴다 — 계정 삭제 cascade 는 지워진 글까지 지워야 해서
부분 인덱스로 대신할 수 없다.

### UPDATE 로 삭제할 수 없는 이유 (실제로 막혔던 자리)

**Postgres 는 UPDATE 된 "새 행" 에도 SELECT 정책을 적용한다.** `deleted_at` 을 채우는
순간 그 행이 `place_select_alive` 밖으로 나가고, UPDATE 는 42501
`new row violates row-level security policy` 로 튕긴다. UPDATE 정책의 `with_check` 를
어떻게 쓰든 관계없다.

롤백 트랜잭션으로 확인한 결과:

| SELECT 정책 | 소프트삭제 UPDATE |
|---|---|
| `deleted_at is null` | 42501 에러 |
| `true` (나머지 동일) | 성공 |
| — | `deleted_at` 안 건드리는 일반 수정은 통과 |

선택지는 둘이었다.

1. SELECT 정책을 "작성자는 자기 지운 글도 보임" 으로 완화한다. 삭제는 되지만
   "지운 글은 조회도 되면 안 된다" 는 보장이 작성자에게만 뚫린다.
2. 삭제만 RLS 를 우회하고, 우회한 자리에서 소유자를 직접 검사한다.

2를 택했다. `public.soft_delete_place(uuid)` 는 `security definer` 라 RLS 를 우회하지만
함수 안에서 `auth.uid() = author_id` 를 확인한다. `anon` 에게서 EXECUTE 를 회수해
로그인한 사용자만 부를 수 있다. 조회 차단은 정책에 그대로 남는다.

없는 글과 남의 글을 구분하지 않고 `false` 하나로 답한다 — 구분해 주면 그 id 의 글이
존재한다는 사실을 알려주게 된다. BFF 는 둘 다 404 로 바꾼다.

Supabase security advisor 가 이 함수를 "signed-in users can execute SECURITY DEFINER"
로 경고한다. 의도한 것이다 — BFF 가 로그인 사용자로 부르는 것이 이 함수의 목적이고,
신원 확인은 함수 안에서 한다.

## 범위 밖으로 남긴 것

- **삭제**: 요청에 없다. 시안의 "삭제" 버튼은 아무 일도 하지 않으므로 렌더하지 않는다.
- **주소 검색·지도**: 요청에서 제외됐다. 등록 폼의 주소 칸은 잠근 채 `등록 대기중` 을
  보여주고, 상세의 "지도로 길찾기" 는 주소가 없는 동안 비활성이다.
- **카테고리 필터·좋아요·무한 스크롤**: 시안 배치만 남기고 동작은 붙이지 않았다.
- **수정 화면의 사진 미리보기**: `FileUploader` 가 파일명과 아이콘만 그리는
  컴포넌트라 지금은 그릴 자리가 없다. 붙이려면 디자인 시스템을 먼저 고쳐야 한다.
