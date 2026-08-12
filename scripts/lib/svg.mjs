/**
 * 로고 SVG 손질.
 *
 * 원본은 이미지 생성 도구가 만든 파일이라 22KB 중 13KB 가 c2pa 출처 메타데이터다.
 * 브라우저는 이걸 무시하지만 파비콘으로 매 요청 실어 보낼 이유는 없다.
 */

/** 원본에 붙은 c2pa 메타데이터와 관련 네임스페이스를 걷어낸다. */
export function stripMetadata(svg) {
  return svg
    .replace(/<metadata>[\s\S]*?<\/metadata>/g, '')
    .replace(/\s*xmlns:c2pa="[^"]*"/g, '')
    .replace(/<\?xml[^>]*\?>/g, '')
    .trim();
}

/** `viewBox="a b c d"` 를 숫자 4개로 읽는다. */
export function readViewBox(svg) {
  const match = svg.match(/viewBox="([^"]+)"/);
  if (!match) throw new Error('viewBox 가 없는 SVG 는 다룰 수 없다');

  const parts = match[1].trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) {
    throw new Error(`viewBox 를 읽지 못했다: ${match[1]}`);
  }

  const [minX, minY, width, height] = parts;
  return { minX, minY, width, height };
}

/**
 * viewBox 를 잉크 영역으로 좁힌 새 SVG 를 만든다.
 *
 * 래스터를 잘라내는 게 아니라 viewBox 를 다시 쓰기 때문에 결과도 벡터다.
 * 16px 파비콘에서 마크가 캔버스를 꽉 채우게 하는 것이 목적이다.
 */
export function cropViewBox(svg, box) {
  const rounded = [box.minX, box.minY, box.width, box.height].map(
    (value) => Math.round(value * 100) / 100,
  );

  return svg
    .replace(/viewBox="[^"]+"/, `viewBox="${rounded.join(' ')}"`)
    .replace(/\swidth="[^"]*"/, ` width="${rounded[2]}"`)
    .replace(/\sheight="[^"]*"/, ` height="${rounded[3]}"`);
}
