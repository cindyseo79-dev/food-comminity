'use client';

import type { ReactNode } from 'react';

import { BottomSheet } from '@/design-system/components/BottomSheet';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';

/**
 * iOS 공유 버튼 글리프.
 *
 * 디자인 시스템의 `share` 는 lucide Share2(점 세 개를 이은 모양)라 iOS 툴바의
 * 실제 버튼(위 화살표가 꽂힌 상자)과 다르게 생겼다. 안내문에서 모양이 다르면
 * 사용자는 없는 버튼을 찾게 된다. 그래서 플랫폼 심볼로 직접 그린다.
 * 디자인 시스템 아이콘이 아니므로 여기에만 둔다.
 */
function IosShareGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 15V3" />
      <path d="m8 7 4-4 4 4" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

function Step({ index, glyph, children }: { index: number; glyph: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background-brand-subtle text-text-brand"
      >
        <Text variant="label-md" as="span">
          {index}
        </Text>
      </span>

      <Text variant="body-md" as="span" className="flex flex-1 flex-wrap items-center gap-1.5">
        {children}
      </Text>

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-10 border border-border-default text-text-subtle">
        {glyph}
      </span>
    </li>
  );
}

/**
 * iOS 설치 안내.
 *
 * iOS 에는 `beforeinstallprompt` 가 없어 코드로 설치를 띄울 방법이 없다.
 * 사용자가 직접 공유 시트를 거쳐야 하므로 그 경로만 정확히 알려준다.
 */
export function IosInstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="홈 화면에 추가하기"
      description="Safari 하단 메뉴에서 세 단계면 앱처럼 쓸 수 있습니다."
    >
      <ol className="flex flex-col gap-3 py-2">
        <Step index={1} glyph={<IosShareGlyph />}>
          아래 <b className="font-semibold">공유</b> 버튼을 누르세요
        </Step>
        <Step index={2} glyph={<Icon name="plus" size={20} />}>
          <b className="font-semibold">홈 화면에 추가</b>를 고르세요
        </Step>
        <Step index={3} glyph={<Icon name="check" size={20} />}>
          오른쪽 위 <b className="font-semibold">추가</b>를 누르면 끝
        </Step>
      </ol>

      <Button variant="secondary" size="lg" onClick={onClose} className="w-full">
        알겠어요
      </Button>
    </BottomSheet>
  );
}
