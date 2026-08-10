import Image from 'next/image';
import Link from 'next/link';

import { PageShell } from '@/components/PageShell';
import { Empty } from '@/design-system/components/Empty';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';
import type { MyPost } from '@/lib/restaurants';

import { DeletePlaceButton } from './DeletePlaceButton';
import { EditProfileButton } from './EditProfileButton';

/**
 * FINAL · 05 마이페이지 (woXNT) 의 화면 부분.
 *
 * 데이터를 직접 읽지 않고 props 로만 받는다. 이렇게 나눠야 스토리북이 Supabase 없이도
 * 이 화면을 그릴 수 있다 — 디자인 SSOT 가 로그인 상태에 묶이면 안 된다.
 *
 * 시안의 하단 탭바는 홈·마이 2개짜리 별도 디자인이지만, 목록 시안의 알약형 탭바(ReQbu)로
 * 통일했다. 한 앱에서 화면마다 내비게이션 모양이 달라지면 위치 감각이 깨진다.
 */

export type MyPageViewProps = {
  nickname: string;
  /** 프로필 사진 주소. 올린 사진도 구글 사진도 없으면 null 이고, 기본 아이콘을 그린다. */
  imageUrl: string | null;
  connection: string;
  postCount: number;
  posts: MyPost[];
};

export function MyPageView({
  nickname,
  imageUrl,
  connection,
  postCount,
  posts,
}: MyPageViewProps) {
  return (
    <>
      {/* 마이 헤더 (vpK5G) — 데스크톱은 상단바가 이미 있으므로 모바일에서만 보인다 */}
      <div className="flex h-13 items-center justify-center border-b border-border-default md:hidden">
        <Text variant="label-lg" as="h1">
          마이페이지
        </Text>
      </div>

      <PageShell className="flex flex-col gap-4 pt-4">
        <Text variant="heading-lg" as="h1" className="hidden md:block">
          마이페이지
        </Text>

        {/* 프로필 카드 (ovUJD) */}
        <section className="flex items-center gap-3 rounded-16 border border-border-brand bg-background-elevated p-3">
          {imageUrl ? (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-full">
              <Image src={imageUrl} alt="" fill sizes="64px" className="object-cover" />
            </div>
          ) : (
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-background-surface">
              <Icon name="user" size={24} className="text-text-muted" />
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Text variant="heading-sm" as="h2" className="truncate">
              {nickname}
            </Text>
            <Text variant="label-md" className="text-text-muted">
              {connection}
            </Text>
          </div>

          {/*
            시안의 프로필 수정 아이콘 버튼은 40px, 코드 `IconButton` 은 시안에 정의된
            48px 하나뿐이라 48 로 렌더된다.
          */}
          <EditProfileButton />
        </section>

        {/* 내가 쓴 글 (ob5F0) */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <Text variant="heading-sm" as="h2">
              내가 쓴 글 {postCount}
            </Text>
            <Text variant="label-md" as="span" className="shrink-0 text-text-muted">
              최신순
            </Text>
          </div>

          {posts.length === 0 ? (
            <Empty
              icon="image"
              heading="아직 쓴 글이 없어요"
              description="좋았던 한 끼를 이웃과 나눠보세요."
            />
          ) : null}

          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              // 삭제 버튼은 Link 바깥에 둔다. 안에 넣으면 링크 안에 버튼이 중첩돼
              // 클릭이 어느 쪽으로 갈지 브라우저마다 달라진다.
              <li key={post.id} className="relative">
                <Link
                  href={`/restaurants/${post.id}`}
                  className="flex h-22 overflow-hidden rounded-14 border border-border-default bg-background-elevated outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                >
                  <div className="relative h-full w-24 shrink-0">
                    {/* 첫 썸네일이 이 화면의 LCP 요소다 */}
                    <Image
                      src={post.imageUrl}
                      alt=""
                      fill
                      sizes="96px"
                      priority={index === 0}
                      className="object-cover"
                    />
                  </div>
                  {/* 우상단 삭제 버튼과 겹치지 않게 오른쪽을 비워둔다. */}
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-2 pl-3 pr-10">
                    <Text variant="label-lg" as="h3" className="truncate">
                      {post.title}
                    </Text>
                    <div className="flex items-center gap-1">
                      <Icon name="calendar" size={16} className="shrink-0 text-text-muted" />
                      <Text variant="label-md" as="span" className="text-text-muted">
                        {post.writtenAt}
                      </Text>
                    </div>
                  </div>
                </Link>

                <div className="absolute right-1.5 top-1.5">
                  <DeletePlaceButton placeId={post.id} title={post.title} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/*
          로그아웃 (y2DDia) — 로그인 화면의 Google 버튼과 같은 외곽선 형태.
          링크로 /login 에 가기만 하면 세션 쿠키가 그대로 남는다. 세션을 실제로
          폐기하는 곳은 서버이므로 BFF 라우트로 POST 한다.
        */}
        <form action="/api/auth/logout" method="post" className="w-full md:max-w-[240px]">
          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-14 border border-border-strong bg-background-elevated px-[18px] font-sans text-200 font-semibold leading-normal tracking-ds text-text-default transition-colors hover:bg-background-surface active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            <Icon name="logout" size={16} className="shrink-0" />
            로그아웃
          </button>
        </form>
      </PageShell>
    </>
  );
}
