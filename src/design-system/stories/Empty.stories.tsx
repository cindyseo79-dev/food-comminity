import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Button } from '../components/Button';
import { Empty } from '../components/Empty';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Empty',
  component: Empty,
  parameters: { layout: 'fullscreen' },
  args: {
    heading: '아직 등록된 맛집이 없어요',
    description: '동네의 첫 번째 숨은 맛집을 공유해보세요.',
    icon: 'image',
  },
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Empty
        </Text>
        <Text variant="display-sm" as="h1">
          Empty
        </Text>
        <Text variant="body-md" className="text-text-muted">
          비주얼과 액션은 원본에서 Optional — 생략하면 해당 영역이 빠진다. 액션 구성은
          소비자가 Button 으로 조립한다.
        </Text>
      </div>

      <div className="w-[460px] rounded-14 border border-border-default bg-background-elevated">
        <Empty
          {...args}
          actions={
            <>
              <Button variant="secondary">둘러보기</Button>
              <Button variant="primary">맛집 등록</Button>
            </>
          }
        />
      </div>

      <div className="w-[460px] rounded-14 border border-border-default bg-background-elevated">
        <Empty heading="검색 결과가 없어요" description="다른 검색어로 시도해보세요." />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // 제목이 헤딩으로 노출된다.
    await expect(
      canvas.getByRole('heading', { name: '아직 등록된 맛집이 없어요' })
    ).toBeVisible();

    // 액션 슬롯의 버튼이 실제 버튼으로 렌더된다.
    await expect(canvas.getByRole('button', { name: '맛집 등록' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: '둘러보기' })).toBeVisible();

    // 두 번째 사례: icon·actions 를 생략하면 해당 영역이 없다.
    const second = canvas.getByText('검색 결과가 없어요').closest('div')!;
    await expect(second.querySelectorAll('svg')).toHaveLength(0);
  },
};

/**
 * `tone="subtle"` — 56 원 · background-surface · muted 아이콘.
 *
 * 시안 09(MllwR)처럼 화면의 일부만 비었을 때 쓴다. 기본 strong 은 72 원에
 * 짙은 secondary 배경이라 검색창과 직접 입력 카드 사이에 끼우면 그 원이 화면을 먹는다.
 */
export const SubtleTone: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8 sm:flex-row">
      <div className="w-[320px] rounded-14 border border-border-default bg-background-elevated">
        <Empty icon="image" heading="strong (기본)" description="화면 전체가 비었을 때." />
      </div>
      <div className="w-[320px] rounded-14 border border-border-default bg-background-elevated">
        <Empty
          tone="subtle"
          icon="image"
          heading="subtle"
          description="화면의 일부만 비었을 때."
        />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const circleOf = (name: string) =>
      canvas.getByRole('heading', { name }).parentElement!.querySelector('svg')!.parentElement!;

    await expect(circleOf('strong (기본)')).toHaveClass(/bg-background-secondary/);
    await expect(circleOf('subtle')).toHaveClass(/bg-background-surface/);
  },
};
