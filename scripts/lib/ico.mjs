/**
 * ICO 컨테이너 조립.
 *
 * sharp 는 .ico 를 쓰지 못한다. 그런데 ICO 는 PNG 를 그대로 품을 수 있어서
 * (Windows Vista 이후 규격) 헤더만 직접 만들면 의존성을 더 늘리지 않아도 된다.
 * 알파 채널이 PNG 안에 그대로 남으므로 투명 파비콘이 된다.
 *
 * 참고: https://en.wikipedia.org/wiki/ICO_(file_format)
 */

const ICONDIR_SIZE = 6;
const ICONDIRENTRY_SIZE = 16;

/**
 * @param {Array<{ size: number, png: Buffer }>} entries 크기 오름차순 PNG 목록
 * @returns {Buffer}
 */
export function buildIco(entries) {
  if (entries.length === 0) throw new Error('ICO 에 넣을 이미지가 없다');

  const header = Buffer.alloc(ICONDIR_SIZE);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = 아이콘 (2 = 커서)
  header.writeUInt16LE(entries.length, 4);

  const directory = Buffer.alloc(ICONDIRENTRY_SIZE * entries.length);
  let offset = ICONDIR_SIZE + directory.length;

  entries.forEach((entry, index) => {
    if (entry.size > 256) throw new Error(`ICO 는 256px 를 넘을 수 없다: ${entry.size}`);

    const at = index * ICONDIRENTRY_SIZE;
    // 256 은 1바이트에 담기지 않아 0 으로 표기하는 것이 규격이다.
    directory.writeUInt8(entry.size === 256 ? 0 : entry.size, at);
    directory.writeUInt8(entry.size === 256 ? 0 : entry.size, at + 1);
    directory.writeUInt8(0, at + 2); // 팔레트 색 수. 트루컬러는 0
    directory.writeUInt8(0, at + 3); // reserved
    directory.writeUInt16LE(1, at + 4); // color planes
    directory.writeUInt16LE(32, at + 6); // bits per pixel — RGBA
    directory.writeUInt32LE(entry.png.length, at + 8);
    directory.writeUInt32LE(offset, at + 12);

    offset += entry.png.length;
  });

  return Buffer.concat([header, directory, ...entries.map((entry) => entry.png)]);
}
