/**
 * logo.svg 하나에서 파비콘·앱 아이콘·스플래시를 모두 만든다.
 *
 *   node scripts/generate-pwa-assets.mjs      (= npm run pwa:assets)
 *
 * 출력물은 커밋한다. 빌드 때마다 sharp 를 돌리면 배포 환경의 렌더러 버전에 따라
 * 아이콘이 미묘하게 달라질 수 있고, 아이콘은 자주 바뀌는 물건이 아니다.
 *
 * 배경 처리 규칙 (근거는 docs/superpowers/specs/2026-08-12-pwa-install-design.md):
 *   투명  — 파비콘 계열, manifest 의 purpose "any"
 *   크림  — maskable, apple-touch-icon, 스플래시
 * iOS 는 apple-touch-icon 의 알파를 검은색으로 합성하고, maskable 은 런처가 배경을
 * 보장하지 않는다. 그래서 이 둘만 불투명하게 만든다.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { buildIco } from './lib/ico.mjs';
import { cropViewBox, readViewBox, stripMetadata } from './lib/svg.mjs';
import {
  ANY_ICON_RATIO,
  APPLE_ICON_RATIO,
  APPLE_ICON_SIZE,
  FAVICON_SIZES,
  MANIFEST_ICON_SIZES,
  MASKABLE_SAFE_RATIO,
  SPLASH_LOGO_RATIO,
  SURFACE,
  splashTargets,
} from './pwa-targets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...parts) => path.join(root, ...parts);

/** 알파가 이 값을 넘으면 칠해진 픽셀로 친다. */
const INK_ALPHA = 8;

/** 배경색과 이만큼도 차이 나지 않으면 배경으로 친다 (채널별 절대차의 합). */
const INK_COLOR_DISTANCE = 24;

/** 잉크 영역을 잴 때 쓰는 해상도. 1254 원본보다 크게 잡아 경계를 정밀하게 얻는다. */
const MEASURE_SIZE = 2048;

const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const SURFACE_RGB = { r: 0xf7, g: 0xf6, b: 0xf2 };

/** SVG 문자열의 렌더 크기를 지정한다. sharp 는 width/height 속성을 그대로 따른다. */
function sizedSvg(svg, width, height) {
  return svg
    .replace(/\swidth="[^"]*"/, ` width="${width}"`)
    .replace(/\sheight="[^"]*"/, ` height="${height}"`);
}

async function rasterize(svg, width, height) {
  return sharp(Buffer.from(sizedSvg(svg, width, height))).png().toBuffer();
}

/** 정사각 박스 안에 종횡비를 지키며 넣었을 때의 높이. */
const heightForBox = (box, aspect) => Math.min(box, box / aspect);

/**
 * 잉크 픽셀의 좌표 목록과 캔버스 크기.
 *
 * `background` 를 주면 그 색에 가까운 픽셀은 배경으로 보고 뺀다. 불투명하게 만든
 * maskable·apple-icon 을 다시 검사할 때 알파만으로는 로고를 가려낼 수 없어서 필요하다.
 */
async function readInk(png, background) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const points = [];

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const offset = (y * info.width + x) * info.channels;
      if (data[offset + 3] <= INK_ALPHA) continue;

      if (background) {
        const distance =
          Math.abs(data[offset] - background.r) +
          Math.abs(data[offset + 1] - background.g) +
          Math.abs(data[offset + 2] - background.b);
        if (distance <= INK_COLOR_DISTANCE) continue;
      }

      points.push(x, y);
    }
  }

  return { points, width: info.width, height: info.height };
}

/** 잉크 픽셀의 바운딩 박스. 없으면 null. */
async function inkBox(png, background) {
  const { points } = await readInk(png, background);
  if (points.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;

  for (let i = 0; i < points.length; i += 2) {
    const x = points[i];
    const y = points[i + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  return { minX, minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/**
 * 캔버스 한가운데를 기준으로 잉크가 뻗어 나간 최대 반경.
 *
 * maskable 축소율을 이 값으로 계산한다. 바운딩 박스 대각선을 쓰면 맵핀처럼 모서리가 빈
 * 도형이 필요 이상으로 작아진다.
 */
async function maxInkRadius(png, background) {
  const { points, width, height } = await readInk(png, background);
  const cx = width / 2;
  const cy = height / 2;

  let max = 0;
  for (let i = 0; i < points.length; i += 2) {
    const distance = Math.hypot(points[i] + 0.5 - cx, points[i + 1] + 0.5 - cy);
    if (distance > max) max = distance;
  }
  return max;
}

/** 마크를 캔버스 가운데에 놓는다. */
async function compose({ mark, aspect, canvasWidth, canvasHeight, markHeight, background }) {
  const height = Math.max(1, Math.round(markHeight));
  const width = Math.max(1, Math.round(height * aspect));
  const layer = await rasterize(mark, width, height);

  return sharp({
    create: { width: canvasWidth, height: canvasHeight, channels: 4, background },
  })
    .composite([
      {
        input: layer,
        top: Math.round((canvasHeight - height) / 2),
        left: Math.round((canvasWidth - width) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function write(file, buffer) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, buffer);
  return buffer.length;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)}KB`;
const pct = (value) => `${(value * 100).toFixed(1)}%`;

async function main() {
  const source = await readFile(at('logo.svg'), 'utf8');
  const clean = stripMetadata(source);
  await write(at('public/brand/logo.svg'), Buffer.from(clean));
  console.log(`정리     public/brand/logo.svg  ${kb(source.length)} → ${kb(clean.length)}`);

  // ── 잉크 영역을 재서 여백을 잘라낸 마크를 만든다 ──────────────────
  const viewBox = readViewBox(clean);
  const measured = await inkBox(await rasterize(clean, MEASURE_SIZE, MEASURE_SIZE));
  if (!measured) throw new Error('로고에서 잉크를 찾지 못했다 — 빈 SVG 인가?');

  const unitsPerPixel = viewBox.width / MEASURE_SIZE;
  const mark = cropViewBox(clean, {
    minX: viewBox.minX + measured.minX * unitsPerPixel,
    minY: viewBox.minY + measured.minY * unitsPerPixel,
    width: measured.width * unitsPerPixel,
    height: measured.height * unitsPerPixel,
  });
  const aspect = measured.width / measured.height;

  await write(at('public/brand/logo-mark.svg'), Buffer.from(mark));
  await write(at('src/app/icon.svg'), Buffer.from(mark));
  console.log(
    `trim     잉크 ${pct(measured.width / MEASURE_SIZE)} × ${pct(measured.height / MEASURE_SIZE)}` +
      ` · 종횡비 ${aspect.toFixed(3)}`,
  );

  // maskable 축소율의 기준값. 마크를 그대로 렌더해 중심에서의 최대 반경을 잰다.
  const referenceHeight = 1024;
  const referenceRadius = await maxInkRadius(
    await rasterize(mark, Math.round(referenceHeight * aspect), referenceHeight),
  );

  // ── 파비콘 (투명) ────────────────────────────────────────────────
  const faviconEntries = [];
  for (const size of FAVICON_SIZES) {
    faviconEntries.push({
      size,
      png: await compose({
        mark,
        aspect,
        canvasWidth: size,
        canvasHeight: size,
        markHeight: heightForBox(size, aspect),
        background: TRANSPARENT,
      }),
    });
  }
  const icoBytes = await write(at('src/app/favicon.ico'), buildIco(faviconEntries));
  console.log(`파비콘   src/app/favicon.ico  ${FAVICON_SIZES.join('/')}px 투명  ${kb(icoBytes)}`);
  console.log('파비콘   src/app/icon.svg  벡터 투명');

  // ── manifest 아이콘 ──────────────────────────────────────────────
  let maskableRatio = 0;
  for (const size of MANIFEST_ICON_SIZES) {
    await write(
      at(`public/icons/icon-${size}.png`),
      await compose({
        mark,
        aspect,
        canvasWidth: size,
        canvasHeight: size,
        markHeight: heightForBox(size * ANY_ICON_RATIO, aspect),
        background: TRANSPARENT,
      }),
    );

    // 안전영역 원 안에 들어갈 최대 높이. referenceRadius 는 높이 referenceHeight 일 때의
    // 값이라 높이에 그대로 비례한다.
    const safeRadius = (size * MASKABLE_SAFE_RATIO) / 2;
    const safeHeight = (safeRadius / referenceRadius) * referenceHeight;
    maskableRatio = safeHeight / size;

    await write(
      at(`public/icons/icon-maskable-${size}.png`),
      await compose({
        mark,
        aspect,
        canvasWidth: size,
        canvasHeight: size,
        markHeight: safeHeight,
        background: SURFACE,
      }),
    );
  }
  console.log(
    `아이콘   public/icons/  any ${MANIFEST_ICON_SIZES.join('/')} 투명 · ` +
      `maskable ${MANIFEST_ICON_SIZES.join('/')} 크림 (마크 높이 ${pct(maskableRatio)})`,
  );

  // ── apple-touch-icon (불투명) ────────────────────────────────────
  await write(
    at('src/app/apple-icon.png'),
    await compose({
      mark,
      aspect,
      canvasWidth: APPLE_ICON_SIZE,
      canvasHeight: APPLE_ICON_SIZE,
      markHeight: heightForBox(APPLE_ICON_SIZE * APPLE_ICON_RATIO, aspect),
      background: SURFACE,
    }),
  );
  console.log(`아이콘   src/app/apple-icon.png  ${APPLE_ICON_SIZE}px 크림 (iOS 는 알파를 검게 칠한다)`);

  // ── iOS 스플래시 ────────────────────────────────────────────────
  const targets = splashTargets();
  let splashBytes = 0;
  for (const target of targets) {
    splashBytes += await write(
      at('public/splash', target.file),
      await compose({
        mark,
        aspect,
        canvasWidth: target.width,
        canvasHeight: target.height,
        markHeight: heightForBox(Math.min(target.width, target.height) * SPLASH_LOGO_RATIO, aspect),
        background: SURFACE,
      }),
    );
  }
  console.log(`스플래시 public/splash/  ${targets.length}장 (세로·가로)  합계 ${kb(splashBytes)}`);

  // ── layout.tsx 가 읽을 링크 목록 ─────────────────────────────────
  const lines = targets
    .map(
      (target) =>
        `  // ${target.label}\n  { url: '/splash/${target.file}', media: '${target.media}' },`,
    )
    .join('\n');

  await write(
    at('src/lib/pwa/splash-targets.ts'),
    Buffer.from(
      '// 생성 파일 — 직접 고치지 않는다. scripts/pwa-targets.mjs 를 고치고\n' +
        '// npm run pwa:assets 로 이미지와 함께 다시 만든다.\n' +
        '//\n' +
        '// iOS 는 홈 화면에서 실행할 때 해상도가 정확히 맞는 apple-touch-startup-image 만 쓴다.\n' +
        '// 맞는 항목이 없으면 스플래시 없이 빈 화면이 잠깐 보인다.\n\n' +
        `export const SPLASH_SCREENS = [\n${lines}\n] as const;\n`,
    ),
  );
  console.log(`목록     src/lib/pwa/splash-targets.ts  ${targets.length}개 링크`);

  await verify(referenceRadius);
}

/** 만든 결과를 다시 읽어 규격을 확인한다. 조용히 잘못 나오는 걸 막는다. */
async function verify(referenceRadius) {
  const problems = [];

  const hasTransparency = async (file) => {
    const { data, info } = await sharp(await readFile(at(file)))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < data.length; i += info.channels) {
      if (data[i] === 0) return true;
    }
    return false;
  };

  for (const size of MANIFEST_ICON_SIZES) {
    if (!(await hasTransparency(`public/icons/icon-${size}.png`))) {
      problems.push(`icon-${size}.png 에 투명 픽셀이 없다`);
    }
    if (await hasTransparency(`public/icons/icon-maskable-${size}.png`)) {
      problems.push(`icon-maskable-${size}.png 는 불투명해야 한다`);
    }

    const radius = await maxInkRadius(
      await readFile(at(`public/icons/icon-maskable-${size}.png`)),
      SURFACE_RGB,
    );
    const limit = (size * MASKABLE_SAFE_RATIO) / 2;
    if (radius > limit + 1) {
      problems.push(
        `icon-maskable-${size}.png 잉크 반경 ${radius.toFixed(1)}px > 안전영역 ${limit}px`,
      );
    }
  }

  if (await hasTransparency('src/app/apple-icon.png')) {
    problems.push('apple-icon.png 는 불투명해야 한다 — iOS 가 알파를 검게 칠한다');
  }

  const ico = await readFile(at('src/app/favicon.ico'));
  if (ico.readUInt16LE(2) !== 1 || ico.readUInt16LE(4) !== FAVICON_SIZES.length) {
    problems.push('favicon.ico 헤더가 잘못됐다');
  }

  if (problems.length > 0) {
    console.error('\n검사 실패:');
    for (const problem of problems) console.error(`  · ${problem}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `\n검사     통과 · maskable 잉크가 안전영역(지름 ${MASKABLE_SAFE_RATIO * 100}%) 안, ` +
      `파비콘·any 투명, apple-icon 불투명 (기준 반경 ${referenceRadius.toFixed(0)}px)`,
  );
}

await main();
