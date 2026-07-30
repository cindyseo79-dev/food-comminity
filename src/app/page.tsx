import { Text } from "@/design-system/typography/Text";

/**
 * 디자인 시스템 파운데이션의 첫 소비자.
 *
 * Tailwind 기본 팔레트를 초기화했으므로 zinc/gray 같은 색은 더 이상 생성되지 않는다.
 * 타이포그래피도 임의 크기(text-4xl 등) 대신 디자인 시스템 variant 를 쓴다.
 */
export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background-default px-6">
      <main className="flex w-full max-w-3xl flex-col items-center gap-6 text-center">
        <Text variant="label-lg" className="uppercase text-text-brand">
          Food Community
        </Text>
        <Text variant="display-lg" as="h1">
          음식으로 이어지는 사람들
        </Text>
        <Text variant="body-lg" as="p" className="max-w-md text-text-muted">
          레시피를 나누고, 취향을 발견하고, 함께 먹을 사람을 찾는 공간입니다.
        </Text>
      </main>
    </div>
  );
}
