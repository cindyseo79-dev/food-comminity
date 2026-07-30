import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';

import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { FileUploader, type UploadFile } from '../components/FileUploader';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/File Uploader',
  component: FileUploader,
  parameters: { layout: 'fullscreen' },
  args: { onFiles: fn() },
} satisfies Meta<typeof FileUploader>;

export default meta;
type Story = StoryObj<typeof meta>;

const SAMPLE_FILES: UploadFile[] = [
  { id: 'a', name: 'guro-hidden-place.jpg', status: 'complete' },
  { id: 'b', name: 'guro-hidden-place.jpg', status: 'uploading', progress: 64 },
  { id: 'c', name: 'guro-hidden-place.jpg', status: 'error' },
];

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / File Uploader
        </Text>
        <Text variant="display-sm" as="h1">
          File Uploader
        </Text>
        <Text variant="body-md" className="text-text-muted">
          Dragover 는 실제 드래그 이벤트로만 진입한다 (프로퍼티 아님 — Focused 와 같은 정책).
          업로드는 하지 않는 제어형 컴포넌트다: 파일 선택·드롭을 onFiles 로 알리고 진행 상태는
          files 로 받는다.
        </Text>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] items-start gap-6">
        <div className="flex flex-col gap-2">
          <Text variant="heading-sm">default · 파일 3개 상태</Text>
          <FileUploader onFiles={fn()} files={SAMPLE_FILES} onRemove={fn()} />
        </div>
        <div className="flex flex-col gap-2">
          <Text variant="heading-sm">error</Text>
          <FileUploader onFiles={fn()} error files={[]} />
        </div>
        <div className="flex flex-col gap-2">
          <Text variant="heading-sm">disabled</Text>
          <FileUploader onFiles={fn()} disabled files={[]} />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // 파일 항목 3개의 상태 텍스트
    await expect(canvas.getByText('업로드 완료')).toBeVisible();
    await expect(canvas.getByText('업로드 중 · 64%')).toBeVisible();
    await expect(canvas.getByText('업로드 실패')).toBeVisible();

    // 에러 변형은 helper 가 에러 문구로 바뀐다
    await expect(canvas.getByText('지원하지 않는 파일 형식입니다.')).toBeVisible();

    // 삭제 버튼이 파일명을 포함한 접근성 이름을 갖는다
    await expect(
      canvas.getAllByRole('button', { name: /guro-hidden-place\.jpg 삭제/ })
    ).toHaveLength(3);

    // disabled 변형은 파일 선택 버튼이 눌리지 않는다
    const chooseButtons = canvas.getAllByRole('button', { name: '파일 선택' });
    await expect(chooseButtons[chooseButtons.length - 1]).toBeDisabled();
  },
};

function ControlledUploader() {
  const [files, setFiles] = useState<UploadFile[]>([]);

  return (
    <FileUploader
      onFiles={(picked) =>
        setFiles((prev) => [
          ...prev,
          ...picked.map((file, index) => ({
            id: `${prev.length + index}`,
            name: file.name,
            status: 'complete' as const,
          })),
        ])
      }
      files={files}
      onRemove={(id) => setFiles((prev) => prev.filter((file) => file.id !== id))}
    />
  );
}

/** input[type=file] 선택 → 항목 추가 → 삭제 플로우. */
export const PickAndRemove: Story = {
  render: () => (
    <div className="w-[360px] bg-background-default p-8">
      <ControlledUploader />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('파일 선택', { selector: 'input' }) as HTMLInputElement;

    const file = new File(['dummy'], 'yeonnam-pasta.jpg', { type: 'image/jpeg' });
    await userEvent.upload(input, file);

    await waitFor(async () => {
      await expect(canvas.getByText('yeonnam-pasta.jpg')).toBeVisible();
    });
    await expect(canvas.getByText('업로드 완료')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'yeonnam-pasta.jpg 삭제' }));
    await waitFor(async () => {
      await expect(canvas.queryByText('yeonnam-pasta.jpg')).toBeNull();
    });
  },
};
