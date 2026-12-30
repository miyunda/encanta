# 0023 Bilibili shortcode

Authors can embed a video with `{{< bilibili "BV1B7411m7LV" >}}` even when
Goldmark's raw HTML rendering is disabled. Hugo checks for a single positional
ID starting with `BV` followed by ten ASCII letters or digits. A malformed
call reports the source position at build time.

The shortcode uses the [Bilibili player](https://player.bilibili.com/) with
autoplay disabled and fullscreen enabled. The existing `embed-frame-video`
wrapper provides the 16:9 layout and prevents the generic iframe handler
from wrapping the player a second time.

## Verification

- Run `node tests/bilibili-shortcode.mjs` to check the rendered player URL,
  fullscreen permission, video wrapper and invalid arguments.
- In Chromium at 390 px and 1440 px, the wrapper matched the paragraph width
  at 16:9 with no horizontal overflow. A cross-origin test frame entered and
  exited fullscreen at both widths. This check used a local stand-in for
  the player and did not exercise live video playback.
