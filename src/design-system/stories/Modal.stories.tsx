import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Modal',
  component: Modal,
  parameters: { layout: 'fullscreen' },
  args: { open: false, onClose: () => {}, title: '맛집 등록을 취소할까요?', children: null },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

function ModalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 bg-background-default p-8">
      <Text variant="body-md" className="text-text-muted">
        네이티브 &lt;dialog&gt; + showModal() — 포커스 트랩·Escape·top-layer 를 브라우저가
        표준으로 처리한다. 스크림(::backdrop)은 background-inverse 45%.
      </Text>
      <Button onClick={() => setOpen(true)} className="w-fit">
        모달 열기
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="맛집 등록을 취소할까요?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              계속 작성
            </Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              나가기
            </Button>
          </>
        }
      >
        <Text variant="body-md" className="text-text-muted">
          작성한 내용이 저장되지 않습니다. 계속 진행하시겠어요?
        </Text>
      </Modal>
    </div>
  );
}

export const Default: Story = {
  render: () => <ModalDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 닫힌 상태에서는 다이얼로그가 보이지 않는다.
    const dialog = canvasElement.querySelector('dialog')!;
    await expect(dialog.open).toBe(false);

    await userEvent.click(canvas.getByRole('button', { name: '모달 열기' }));

    await waitFor(async () => {
      await expect(dialog.open).toBe(true);
    });

    // 제목이 다이얼로그의 접근성 이름이 된다.
    const inDialog = within(dialog);
    await expect(inDialog.getByRole('heading', { name: '맛집 등록을 취소할까요?' })).toBeVisible();

    // 푸터 버튼으로 닫기
    await userEvent.click(inDialog.getByRole('button', { name: '나가기' }));
    await waitFor(async () => {
      await expect(dialog.open).toBe(false);
    });

    // 다시 열고 cancel → onClose 배선 확인.
    // 합성 Escape 키는 dialog 의 close request 를 트리거하지 못한다 — cancel 은
    // 브라우저 UI 제스처에서만 발생한다 (실제 브라우저에서 Escape 정상 동작은 수동
    // 확인함). 여기서는 우리가 소유한 경계인 "cancel 이벤트 → onClose" 만 검증한다.
    await userEvent.click(canvas.getByRole('button', { name: '모달 열기' }));
    await waitFor(async () => {
      await expect(dialog.open).toBe(true);
    });
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    await waitFor(async () => {
      await expect(dialog.open).toBe(false);
    });
  },
};
