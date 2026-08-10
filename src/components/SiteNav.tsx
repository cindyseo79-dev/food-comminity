'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/icons/Icon';
import type { IconName } from '@/design-system/icons/icon-map';
import { Text } from '@/design-system/typography/Text';

import { PageShell } from './PageShell';

type NavItem = {
  label: string;
  icon: IconName;
  /** null = 이번 핸드오프 범위 밖 화면. 시안에는 있지만 라우트가 없다. */
  href: string | null;
};

/**
 * 목록 시안 하단 내비게이션(ReQbu)의 4개 탭.
 *
 * 시안은 "발견" 과 "For you" 에 같은 home 아이콘을 쓴다. 같은 그림이 두 번 나오면
 * 어느 탭인지 구분할 수 없어 For you 만 star 로 바꿨다. 디자이너 확인이 필요한 파생값이다.
 */
const NAV_ITEMS: NavItem[] = [
  { label: '발견', icon: 'home', href: '/' },
  { label: '좋아요', icon: 'heart', href: null },
  { label: 'For you', icon: 'star', href: null },
  { label: '마이', icon: 'user', href: '/my' },
];

function useActiveHref() {
  const pathname = usePathname();
  if (pathname === '/my') return '/my';
  return '/';
}

/**
 * 데스크톱 상단바 — 시안에 없는 파생 레이아웃.
 *
 * 시안의 하단 탭바는 모바일 관용구라 넓은 화면에서 화면 아래에 붙어 있으면 어색하다.
 * md 이상에서는 상단 고정 바로 바꾸고, 하단 탭바와 플로팅 버튼을 숨긴다.
 */
export function AppHeader() {
  const activeHref = useActiveHref();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-20 hidden border-b border-border-default bg-background-elevated md:block">
      <PageShell className="flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="rounded-8 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          <Text variant="heading-md" as="span" className="text-text-brand">
            구로 맛집 지도
          </Text>
        </Link>

        <nav aria-label="주요" className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.href !== null && item.href === activeHref;
            const className = [
              'flex h-10 items-center gap-2 rounded-full px-4 font-sans text-200 font-semibold leading-normal tracking-ds transition-colors',
              active
                ? 'bg-background-brand text-text-on-brand'
                : 'text-text-muted hover:bg-background-surface',
            ].join(' ');

            if (item.href === null) {
              return (
                <span
                  key={item.label}
                  aria-disabled="true"
                  title="준비 중인 화면입니다"
                  className={`${className} cursor-not-allowed opacity-60`}
                >
                  <Icon name={item.icon} size={20} />
                  {item.label}
                </span>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`${className} outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus`}
              >
                <Icon name={item.icon} size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Link 안에 Button 을 넣으면 상호작용 엘리먼트가 중첩된다. 버튼이 직접 이동한다. */}
        <Button
          size="md"
          leftIcon="plus"
          className="shrink-0"
          onClick={() => router.push('/restaurants/new')}
        >
          맛집 등록
        </Button>
      </PageShell>
    </header>
  );
}

/**
 * 모바일 하단 내비게이션 — 목록 시안(ReQbu)을 그대로 옮겼다.
 *
 * 시안 값: 높이 56 · radius 18 · bg elevated · border-default · 안쪽 패딩 5.
 * 선택된 탭만 브랜드 알약 배경 + 라벨을 갖고, 나머지는 아이콘만 보인다.
 */
export function BottomNav() {
  const activeHref = useActiveHref();

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 px-3 pb-3 md:hidden">
      <nav
        aria-label="주요"
        className="mx-auto flex h-14 max-w-[420px] items-center justify-between rounded-18 border border-border-default bg-background-elevated p-[5px]"
      >
        {NAV_ITEMS.map((item) => {
          const active = item.href !== null && item.href === activeHref;
          const className = [
            'flex h-11 items-center justify-center gap-1.5 rounded-14 transition-colors',
            active ? 'w-26 bg-background-brand text-text-on-brand' : 'w-[54px]',
          ].join(' ');

          if (item.href === null) {
            return (
              <span
                key={item.label}
                aria-disabled="true"
                title="준비 중인 화면입니다"
                className={`${className} cursor-not-allowed text-text-disabled`}
              >
                <Icon name={item.icon} size={16} label={item.label} />
              </span>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`${className} outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus ${
                active ? '' : 'text-text-disabled hover:bg-background-surface'
              }`}
            >
              <Icon name={item.icon} size={16} label={active ? undefined : item.label} />
              {active ? (
                <Text variant="label-md" as="span">
                  {item.label}
                </Text>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/**
 * 목록 시안의 플로팅 글쓰기 버튼(x6rZW · IconButton/CircleBrand/48).
 * 데스크톱은 상단바의 "맛집 등록" 버튼이 같은 역할을 하므로 숨긴다.
 */
export function WriteFab() {
  return (
    <Link
      href="/restaurants/new"
      aria-label="맛집 등록"
      className="fixed bottom-20 right-4 z-20 flex size-12 items-center justify-center rounded-full bg-background-brand text-text-on-brand shadow-[0_6px_14px_var(--color-border-default)] transition-colors hover:bg-brand-700 active:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus md:hidden"
    >
      <Icon name="edit" size={24} />
    </Link>
  );
}
