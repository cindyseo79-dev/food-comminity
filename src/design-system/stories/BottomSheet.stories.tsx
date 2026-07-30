import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, userEvent, waitFor, within } from 'storybook/test';

import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { Icon } from '../icons/Icon';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Bottom Sheet',
  component: BottomSheet,
  parameters: { layout: 'fullscreen' },
  args: { open: false, onClose: () => {}, title: '정렬 방식을 선택하세요', children: null },
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 원본 시안의 정렬 옵션 목록 — 선택된 항목은 secondary 배경 + 체크. */
function SortOptions({ onPick }: { onPick: () => void }) {
  const [selected, setSelected] = useState('가까운 순');

  return (
    <div className="flex w-full flex-col gap-2.5">
      {['가까운 순', '최근 등록 순'].map((option) => {
        const active = option === selected;
        return (
          <button
            key={option}
            type="button"
            onClick={() => {
              setSelected(option);
              onPick();
            }}
            className={[
              'flex h-10 items-center justify-between gap-2.5 rounded-10 border border-border-default px-3 font-sans tracking-ds text-200 font-regular leading-normal',
              active
                ? 'bg-background-secondary text-text-on-secondary'
                : 'bg-background-elevated text-text-default',
            ].join(' ')}
          >
            {option}
            {active ? <Icon name="check" size={20} /> : null}
          </button>
        );
      })}
    </div>
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 bg-background-default p-8">
      <Text variant="body-md" className="text-text-muted">
        Modal 과 같은 네이티브 dialog 기반의 하단 고정 패널. 상단만 radius 18, 드래그 핸들은
        시각 어포던스다 (원본 &ldquo;Tap To Dismiss&rdquo; — 스크림·Escape 로 닫는다).
      </Text>
      <Button onClick={() => setOpen(true)} className="w-fit">
        시트 열기
      </Button>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="정렬 방식을 선택하세요"
        description="선택 없이 닫으려면 바깥 영역을 탭하세요."
      >
        <SortOptions onPick={() => setOpen(false)} />
      </BottomSheet>
    </div>
  );
}

export const Default: Story = {
  render: () => <SheetDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvasElement.querySelector('dialog')!;

    await expect(dialog.open).toBe(false);

    await userEvent.click(canvas.getByRole('button', { name: '시트 열기' }));
    await waitFor(async () => {
      await expect(dialog.open).toBe(true);
    });

    const inSheet = within(dialog);
    await expect(inSheet.getByRole('heading', { name: '정렬 방식을 선택하세요' })).toBeVisible();

    // 하단 고정 — 패널의 아래 변이 뷰포트 바닥에 붙는다.
    const rect = dialog.getBoundingClientRect();
    await expect(Math.abs(window.innerHeight - rect.bottom)).toBeLessThanOrEqual(1);

    // 옵션 선택 시 닫힌다 (원본 플로우).
    await userEvent.click(inSheet.getByRole('button', { name: /최근 등록 순/ }));
    await waitFor(async () => {
      await expect(dialog.open).toBe(false);
    });
  },
};
