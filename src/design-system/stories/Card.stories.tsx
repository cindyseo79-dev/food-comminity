import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CARD_LAYOUT } from '../components/content-spec';
import { RADIUS } from '../tokens/tokens';
import { Text } from '../typography/Text';

const meta = {
  title: 'Components/Card',
  component: Card,
  parameters: { layout: 'fullscreen' },
  args: { heading: '구로 골목의 숨은 맛집' },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-8 bg-background-default p-8">
      <div className="flex flex-col gap-1.5">
        <Text variant="label-md" className="uppercase text-text-brand">
          Components / Card
        </Text>
        <Text variant="display-sm" as="h1">
          Card
        </Text>
        <Text variant="body-md" className="text-text-muted">
          이미지 영역과 액션은 생략 가능하다. 너비 300 은 원본의 예시 크기 — Auto sizing 주석대로
          컨테이너가 정한다.
        </Text>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="w-[300px]">
          <Card
            heading="구로 골목의 숨은 맛집"
            headingAs="h2"
            image="placeholder"
            action={
              <Button size="sm" data-testid="card-action">
                상세보기
              </Button>
            }
            data-testid="card-full"
          >
            이웃이 직접 다녀온 진짜 후기를 확인해보세요.
          </Card>
        </div>

        <div className="w-[300px]">
          <Card heading="이미지 없는 카드" headingAs="h2">텍스트와 제목만으로도 구성할 수 있다.</Card>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector('[data-testid="card-full"]')!;
    const style = getComputedStyle(card);

    await expect(style.borderRadius).toBe(RADIUS[CARD_LAYOUT.radius].value);

    // 이미지 영역 높이
    const imageArea = card.querySelector('div')!;
    await expect(getComputedStyle(imageArea).height).toBe(`${CARD_LAYOUT.imageHeight}px`);

    // 제목이 헤딩으로, 액션이 버튼으로 노출된다
    await expect(canvas.getByRole('heading', { name: '구로 골목의 숨은 맛집' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: '상세보기' })).toBeVisible();

    // 이미지 없는 카드에는 이미지 영역(150px div)이 없다
    const bare = canvas.getByRole('heading', { name: '이미지 없는 카드' }).closest('article')!;
    await expect(bare.querySelector('.h-\\[150px\\]')).toBeNull();
  },
};
