import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, test } from 'vitest';

import {
  PRIMITIVE_COLORS,
  RADIUS,
  SEMANTIC_COLORS,
  SPACING,
  TYPOGRAPHY,
} from './tokens';

/**
 * 드리프트 가드.
 *
 * tokens.css 가 진실 공급원이고 tokens.ts 는 문서 표를 렌더하기 위한 미러다.
 * 값이 두 곳에 존재하므로 어긋나면 여기서 실패해야 한다.
 *
 * 원본 .pen 파일에서 실제로 이 종류의 드리프트가 발생했다:
 * 브랜드 색을 코발트 블루 -> 오렌지로 교체할 때 변수를 참조하는 스와치는 따라갔지만
 * 하드코딩된 hex 텍스트 라벨은 갱신되지 않아 지금도 #F0F2FF 로 남아있다.
 */

const cssPath = join(dirname(fileURLToPath(import.meta.url)), 'tokens.css');
const rawCss = readFileSync(cssPath, 'utf8');

/**
 * 주석을 먼저 걷어낸다.
 *
 * 주석 안에 `--spacing: 0.25rem` 같은 텍스트가 있으면 아래 선언 정규식의 `[^;]+` 가
 * 다음 세미콜론까지 탐욕적으로 삼켜 그 사이의 실제 선언을 건너뛴다.
 */
const css = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');

/** `--name: value;` 선언을 전부 뽑는다. */
function declarations(source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [, name, value] of source.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    found.set(name, value.trim());
  }
  return found;
}

/** `@theme { ... }` 블록 본문. 중첩 블록이 없으므로 첫 닫는 중괄호까지로 충분하다. */
function themeBlock(source: string): string {
  const match = source.match(/@theme\s*\{([^}]*)\}/);
  if (!match) throw new Error('tokens.css 에서 @theme 블록을 찾지 못했습니다');
  return match[1];
}

const theme = declarations(themeBlock(css));
const all = declarations(css);

describe('토큰 개수', () => {
  test('프리미티브 색은 6계열 × 11단계 = 66개다', () => {
    expect(Object.keys(PRIMITIVE_COLORS)).toHaveLength(66);
  });

  test('시맨틱 색은 39개다', () => {
    expect(Object.keys(SEMANTIC_COLORS)).toHaveLength(39);
  });

  test('스페이싱은 6개다', () => {
    expect(Object.keys(SPACING)).toHaveLength(6);
  });

  test('타이포그래피 토큰은 15개다', () => {
    expect(Object.keys(TYPOGRAPHY)).toHaveLength(15);
  });
});

describe('tokens.ts 와 tokens.css 일치', () => {
  test('모든 프리미티브 색이 @theme 에 같은 값으로 선언되어 있다', () => {
    const mismatched = Object.entries(PRIMITIVE_COLORS)
      .filter(([name, value]) => theme.get(`--color-${name}`) !== value)
      .map(([name, value]) => `${name}: ts=${value} css=${theme.get(`--color-${name}`)}`);

    expect(mismatched).toEqual([]);
  });

  test('모든 시맨틱 색이 참조하는 프리미티브가 @theme 선언과 일치한다', () => {
    const mismatched = Object.entries(SEMANTIC_COLORS)
      .filter(([name, ref]) => theme.get(`--color-${name}`) !== `var(--color-${ref})`)
      .map(([name, ref]) => `${name} -> ${ref}, css=${theme.get(`--color-${name}`)}`);

    expect(mismatched).toEqual([]);
  });

  test('모든 스페이싱 토큰이 CSS 변수로 선언되어 있다', () => {
    const mismatched = Object.entries(SPACING)
      .filter(([name, value]) => all.get(`--${name}`) !== value)
      .map(([name, value]) => `${name}: ts=${value} css=${all.get(`--${name}`)}`);

    expect(mismatched).toEqual([]);
  });
});

describe('시맨틱 → 프리미티브 참조 규칙', () => {
  test('시맨틱 색은 리터럴 hex 대신 프리미티브를 참조한다', () => {
    const literals = [...theme.entries()].filter(
      ([name, value]) =>
        /^--color-(background|text|border)-/.test(name) && value.startsWith('#')
    );

    expect(literals).toEqual([]);
  });

  test('시맨틱 색이 참조하는 프리미티브는 모두 실제로 존재한다', () => {
    const dangling = Object.values(SEMANTIC_COLORS).filter(
      (ref) => !(ref in PRIMITIVE_COLORS)
    );

    expect(dangling).toEqual([]);
  });
});

describe('스페이싱은 Tailwind 유틸리티를 덮지 않는다', () => {
  test('--spacing-* 는 @theme 밖에 선언되어 p-8 등을 가로채지 않는다', () => {
    // @theme 안에 --spacing-8 이 있으면 p-8 이 32px -> 8px 로 바뀐다.
    const inTheme = [...theme.keys()].filter((name) => name.startsWith('--spacing-'));

    expect(inTheme).toEqual([]);
  });
});

describe('radius', () => {
  test('디자인에서 실제로 쓰이는 6개 값이다', () => {
    // 원본 .pen 에는 radius 변수가 없고 컴포넌트마다 하드코딩되어 있다.
    // 전체 컴포넌트를 조사해 실제 사용값만 토큰으로 뽑았다 — 새로 발명한 값이 아니다.
    expect(Object.keys(RADIUS)).toEqual([
      'radius-4',
      'radius-8',
      'radius-10',
      'radius-12',
      'radius-14',
      'radius-18',
    ]);
  });

  test('모든 radius 토큰이 @theme 에 같은 값으로 선언되어 있다', () => {
    const mismatched = Object.entries(RADIUS)
      .filter(([name, spec]) => theme.get(`--${name}`) !== spec.value)
      .map(([name, spec]) => `${name}: ts=${spec.value} css=${theme.get(`--${name}`)}`);

    expect(mismatched).toEqual([]);
  });

  test('Tailwind 기본 t셔츠 사이즈 이름을 덮지 않는다', () => {
    // --radius-sm 을 8px 로 덮으면 rounded-sm 이 4px -> 8px 로 조용히 바뀐다.
    // 픽셀값 이름을 쓰면 기본 스케일과 공존한다.
    const shadowed = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].filter((name) =>
      theme.has(`--radius-${name}`)
    );

    expect(shadowed).toEqual([]);
  });

  test('각 토큰이 어느 컴포넌트에서 왔는지 기록되어 있다', () => {
    // `as const` 리터럴 타입을 넓혀서 비교한다. 좁은 타입 그대로면 TS 가 현재 항목만 보고
    // length 가 0 일 수 없다고 단정해 컴파일 에러를 낸다 — 이 검사는 앞으로 추가되는
    // 토큰(근거 없이 발명된 radius)을 막기 위한 것이다.
    const entries = Object.entries(RADIUS) as [string, { value: string; usedBy: readonly string[] }][];
    const undocumented = entries.filter(([, spec]) => spec.usedBy.length === 0).map(([name]) => name);

    expect(undocumented).toEqual([]);
  });
});

describe('타이포그래피', () => {
  test('font-size 토큰이 Tailwind --text-* 네임스페이스로 선언되어 있다', () => {
    const sizes = [100, 200, 300, 400, 500, 600, 700, 800, 900];
    const missing = sizes.filter((step) => !theme.has(`--text-${step}`));

    expect(missing).toEqual([]);
  });

  test('--text-*--line-height 를 선언하지 않는다', () => {
    // 선언하면 text-300 하나가 행간까지 지정해 leading-tight / leading-normal 과 충돌한다.
    // 디자인에서는 heading-sm 과 body-lg 가 같은 16px 에 서로 다른 행간을 쓴다.
    const paired = [...theme.keys()].filter((name) => name.endsWith('--line-height'));

    expect(paired).toEqual([]);
  });

  test('자간은 전 사이즈에서 -2% 이므로 em 단위 토큰 하나로 표현한다', () => {
    expect(theme.get('--tracking-ds')).toBe('-0.02em');
  });
});

describe('Tailwind 기본 팔레트 초기화', () => {
  test('--color-*: initial 로 디자인에 없는 색을 차단한다', () => {
    expect(themeBlock(css)).toMatch(/--color-\*\s*:\s*initial\s*;/);
  });

  test('초기화에 함께 지워지는 white / black 을 되살린다', () => {
    expect(theme.get('--color-white')).toBe('#fff');
    expect(theme.get('--color-black')).toBe('#000');
  });
});

describe('폰트', () => {
  test('Pretendard Variable 을 public/fonts 에서 로드한다', () => {
    expect(css).toContain('@font-face');
    expect(css).toContain('"Pretendard Variable"');
    expect(css).toContain('/fonts/PretendardVariable.woff2');
  });

  test('--font-sans 가 Pretendard 로 지정되어 있다', () => {
    expect(theme.get('--font-sans')).toContain('Pretendard Variable');
  });
});
