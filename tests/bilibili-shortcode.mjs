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

try {
  cpSync(join(root, 'exampleSite'), site, { recursive: true });
  for (const entry of ['layouts', 'assets', 'theme.toml']) {
    cpSync(join(root, entry), join(themes, 'encanta', entry), { recursive: true });
  }

  const html = build('{{< bilibili "BV17x411w7KC" >}}');
  const iframe = html.match(/<div class="embed-frame-video">\s*(<iframe\b[^>]*>)/)?.[1];
  assert.ok(iframe, 'Expected a player in the responsive video container');
  assert.match(iframe, /\ballowfullscreen\b/);
  const src = iframe.match(/src="([^"]+)"/)[1].replaceAll('&amp;', '&');
  const player = new URL(src);
  assert.equal(player.origin + player.pathname, 'https://player.bilibili.com/player.html');
  assert.equal(player.searchParams.get('bvid'), 'BV17x411w7KC');
  assert.equal(player.searchParams.get('autoplay'), '0');

  const videoURL = 'https://www.bilibili.com/video/BV17x411w7KC/';
  const caption = html.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1];
  assert.ok(caption?.includes(`href="${videoURL}"`), 'Expected a direct link outside the player');
  const feed = readFileSync(join(site, 'public/index.xml'), 'utf8');
  assert.ok(feed.includes(videoURL), 'Expected the direct link in the RSS summary');

  for (const shortcode of [
    '{{< bilibili >}}',
    '{{< bilibili "BV123" >}}',
    '{{< bilibili "BV1B7411m7LV&autoplay=1" >}}',
    '{{< bilibili "BV1B7411m7LV" "extra" >}}',
  ]) {
    assert.throws(() => build(shortcode), error =>
      /bilibili shortcode expects one BV ID.*video\.md:/.test(error.stderr?.toString())
    );
  }
  console.log('Bilibili shortcode checks passed.');
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
