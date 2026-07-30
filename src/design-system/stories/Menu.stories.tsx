import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { Menu } from '../components/Menu';
import { MenuItem } from '../components/MenuItem';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Menu',
  component: Menu,
  parameters: { layout: 'fullscreen' },
  args: { label: '게시글 관리', children: null },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-6 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Menu
        </Text>
        <Text variant="display-sm" as="h1">
          Menu
        </Text>
        <Text variant="body-md" className="text-text-muted">
          원본 연결 다이어그램대로 &ldquo;데스크톱은 anchor 팝업, 모바일은 BottomSheet
          내용물&rdquo; — 이 컴포넌트는 패널만 담당하고 트리거·위치는 소비자가 정한다.
          role=menu + roving 포커스로 화살표 순회를 제공한다 (disabled 건너뜀).
        </Text>
      </div>

      <Menu label="게시글 관리">
        <MenuItem label="수정하기" icon="edit" data-testid="menu-edit" />
        <MenuItem label="복제하기" icon="copy" disabled data-testid="menu-copy" />
        <MenuItem label="삭제하기" icon="delete" destructive data-testid="menu-delete" />
      </Menu>
    </div>
  ),
  play: async ({ canvas }) => {
    const menu = canvas.getByRole('menu', { name: '게시글 관리' });
    const edit = canvas.getByTestId('menu-edit');
    const remove = canvas.getByTestId('menu-delete');

    // 컨테이너 포커스 → 첫 활성 항목으로 위임
    menu.focus();
    await waitFor(async () => {
      await expect(edit).toHaveFocus();
    });

    // ArrowDown 은 disabled(복제하기)를 건너뛰고 삭제하기로
    await userEvent.keyboard('{ArrowDown}');
    await expect(remove).toHaveFocus();

    // 끝에서 ArrowDown 은 처음으로 순환
    await userEvent.keyboard('{ArrowDown}');
    await expect(edit).toHaveFocus();

    // End / Home
    await userEvent.keyboard('{End}');
    await expect(remove).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(edit).toHaveFocus();
  },
};

/** Escape 가 onClose 로 전달되는지. */
export const EscapeCloses: Story = {
  args: { onClose: fn() },
  render: (args) => (
    <div className="bg-background-default p-8">
      <Menu {...args} label="게시글 관리">
        <MenuItem label="수정하기" icon="edit" data-testid="esc-edit" />
        <MenuItem label="삭제하기" icon="delete" destructive />
      </Menu>
    </div>
  ),
  play: async ({ canvas, args }) => {
    canvas.getByRole('menu').focus();
    await waitFor(async () => {
      await expect(canvas.getByTestId('esc-edit')).toHaveFocus();
    });

    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(args.onClose).toHaveBeenCalledOnce();
    });
  },
};
