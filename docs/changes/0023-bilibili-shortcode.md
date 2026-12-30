# 0023 Bilibili shortcode

Authors can embed a video with `{{< bilibili "BV1B7411m7LV" >}}` even when
Goldmark's raw HTML rendering is disabled. Hugo checks for a positional ID
starting with `BV` followed by ten ASCII letters or digits. A malformed call
reports the source position at build time.

An optional second argument selects a part, starting at 1. For example,
`{{< bilibili "BV1pJ411e7qd" 2 >}}` adds `p=2` to both the player URL and the
direct link. Omitting the argument leaves both URLs unchanged. Hugo validates
the number locally. Bilibili determines which parts exist for each video.

The shortcode uses the [Bilibili player](https://player.bilibili.com/) with
autoplay disabled and fullscreen enabled. The outer `embed-frame` figure
prevents the generic iframe handler from wrapping the player a second time.
Only the player uses `embed-frame-video` so the caption sits below the 16:9
area. Its direct link lets readers open the video when the player is blocked
or a feed reader strips iframes.

## Verification

- Run `node tests/bilibili-shortcode.mjs` to check the rendered player URL,
  fullscreen permission, video wrapper, part selection, direct link in the
  article and RSS summary, and invalid arguments.
- In Chromium, the live player for the P2 example requested CID `138539140`,
  matching the second entry in Bilibili's part list. This check verified
  selection with autoplay disabled.
- In Chromium at 390 px and 1440 px, the player kept its 16:9 ratio with no
  horizontal overflow. A cross-origin test frame entered and exited fullscreen.
  With the player request blocked, clicking the caption navigated to the
  correct video URL at both widths. The browser checks used local responses
  for the player and destination page.
