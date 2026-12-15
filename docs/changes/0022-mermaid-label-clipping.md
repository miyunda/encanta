# 0022 Mermaid flowchart labels

## Problem

Mermaid 12.2.0 measures HTML labels in a temporary container. Its diagram
configuration filter clears a `themeVariables.fontFamily` value containing
the hyphen in `sans-serif`. Without a font on the resulting SVG, the labels
inherit the surrounding `pre` element's monospace font. The wider text gets
clipped by the SVG `foreignObject` even on short edge labels.

There is also a zoom issue. Mermaid enables wrapping when the measured width
exactly equals the configured width. Fractional measurements in WebKit can
leave long labels on one line.

## Decision

Give the SVG the site's sans-serif fallback. Mermaid's explicit SVG font
still takes precedence. Allow node and edge label spans to wrap during
measurement and display, including long paths with no spaces. Use a 240 px
default node wrapping width to keep common mixed-language labels together.
Authors can override it per diagram. Wide diagrams still scroll horizontally.

## Browser regression check

Preview a post with the following Mermaid block at normal zoom and again
after reloading at 115% zoom. The narrow width exercises wrapping even when
the theme default is wider. The nested font setting reproduces the original
fallback case.

````markdown
```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "PingFang SC, Microsoft YaHei, sans-serif"
  flowchart:
    wrappingWidth: 140
---
flowchart TB
    A["确认设备名称与证书序列号"] -->|"IP Forward / NAT"| B["API<br/>/pki/intermediate/certificates/issued/0123456789"]
```
````

The two nodes and edge should show all their text. After rendering, run
this in the browser console. The example should report three labels and
an empty list of clipped labels.

```js
const labels = [...document.querySelectorAll('.mermaid-diagram svg foreignObject')];
const clipped = labels.filter(label => {
  const box = label.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(label.firstElementChild);
  return [...range.getClientRects()].some(r => r.width > 0 && (
    r.left < box.left - 0.5 || r.right > box.right + 0.5 ||
    r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5
  ));
});
console.log(labels.length, clipped.map(label => label.textContent));
```

## Verification

- Built a local preview with Hugo v0.167.0 and the pinned Mermaid 12.2.0.
  Across seven unmodified flowcharts, WebKit at 115% zoom went from 94
  clipped labels to zero. All 154 labels matched the source. Chrome and
  WebKit passed at both 390 px and 1440 px viewport widths.
- Checked six other flowcharts, long paths, explicit line breaks, custom
  fonts and a per-diagram width override. The preview used local assets.
- The example build, both Node regression scripts, `node --check assets/js/main.js`
  and `git diff --check` passed. The consuming site still needs to update
  its pinned theme module and redeploy.
