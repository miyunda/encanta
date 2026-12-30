import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const temporary = mkdtempSync(join(tmpdir(), 'encanta-bilibili-'));
const site = join(temporary, 'site');
const themes = join(temporary, 'themes');
const hugo = process.env.HUGO_BIN || 'hugo';

function build(shortcode) {
  writeFileSync(join(site, 'content/posts/video.md'), `+++\ntitle = "Video"\n+++\n\n${shortcode}\n`);
  execFileSync(hugo, ['--source', site, '--themesDir', themes], { stdio: 'pipe' });
  return readFileSync(join(site, 'public/video/index.html'), 'utf8');
}

function checkVideo(shortcode, bvid, part = null) {
  const html = build(shortcode);
  const iframe = html.match(/<div class="embed-frame-video">\s*(<iframe\b[^>]*>)/)?.[1];
  assert.ok(iframe, 'Expected a player in the responsive video container');
  assert.match(iframe, /\ballowfullscreen\b/);
  const src = iframe.match(/src="([^"]+)"/)[1].replaceAll('&amp;', '&');
  const player = new URL(src);
  assert.equal(player.origin + player.pathname, 'https://player.bilibili.com/player.html');
  assert.equal(player.searchParams.get('bvid'), bvid);
  assert.equal(player.searchParams.get('autoplay'), '0');
  assert.equal(player.searchParams.get('p'), part);

  const videoURL = `https://www.bilibili.com/video/${bvid}/${part ? `?p=${part}` : ''}`;
  const caption = html.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1];
  assert.ok(caption?.includes(`href="${videoURL}"`), 'Expected a direct link outside the player');
  const feed = readFileSync(join(site, 'public/index.xml'), 'utf8');
  assert.ok(feed.includes(videoURL), 'Expected the direct link in the RSS summary');
}

try {
  cpSync(join(root, 'exampleSite'), site, { recursive: true });
  for (const entry of ['layouts', 'assets', 'theme.toml']) {
    cpSync(join(root, entry), join(themes, 'encanta', entry), { recursive: true });
  }

  checkVideo('{{< bilibili "BV17x411w7KC" >}}', 'BV17x411w7KC');
  checkVideo('{{< bilibili "BV1pJ411e7qd" 2 >}}', 'BV1pJ411e7qd', '2');
  checkVideo('{{< bilibili "BV1pJ411e7qd" "1" >}}', 'BV1pJ411e7qd', '1');

  for (const shortcode of [
    '{{< bilibili >}}',
    '{{< bilibili "BV123" >}}',
    '{{< bilibili "BV1B7411m7LV&autoplay=1" >}}',
    '{{< bilibili "BV1B7411m7LV" 2 3 >}}',
  ]) {
    assert.throws(() => build(shortcode), error =>
      /bilibili shortcode expects one BV ID.*video\.md:/.test(error.stderr?.toString())
    );
  }
  for (const part of ['0', '-1', '""', '"2.5"', '"extra"', '"2&autoplay=1"']) {
    assert.throws(() => build(`{{< bilibili "BV1pJ411e7qd" ${part} >}}`), error =>
      /bilibili shortcode expects a positive integer.*video\.md:/.test(error.stderr?.toString())
    );
  }
  console.log('Bilibili shortcode checks passed.');
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
