import type { ReactNode } from 'react';

export type PageShellProps = {
  children: ReactNode;
  className?: string;
};

/**
 * 모든 화면의 가로 컨테이너.
 *
 * 시안은 360px 모바일 한 벌만 있다. 태블릿·데스크톱은 파생 규칙으로 만든다:
 * 콘텐츠는 1280px 까지만 넓어지고 그 이상은 좌우 여백으로 흘린다.
 *
 * 좌우 패딩은 시안의 화면 여백 spacing-16(16px = px-4) 에서 시작해
 * 화면이 넓어질수록 한 단계씩 키운다.
 */
export function PageShell({ children, className }: PageShellProps) {
  return (
    <div
      className={['mx-auto w-full max-w-[1280px] px-4 md:px-6 lg:px-8', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
