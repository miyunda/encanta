# encanta

`encanta` 是一个个人博客项目，采用“静态站点优先”的工作流。

## 项目目标

- 保持发布链路简单可靠，以静态渲染为主。
- 从 Git 管理的 Markdown 内容仓库渲染文章。
- 提供良好的阅读体验，包括自适应布局、浅色/深色主题、丰富的 Markdown 渲染能力和媒体播放支持。
- 项目本体以英语为主，同时为中文用户提供本说明文件。

## 工作纪律

- 严禁直接向 `main` 分支提交。
- 分支名称采用 `<type>/<short-description>`，例如 `feat/foo` 或 `fix/bar`，不添加代理或工具前缀。完整规则见 [`docs/project-rules.md`](docs/project-rules.md)。
- 设计、实施、测试等环节必须在 `docs/` 中留痕。
- 长期规划维护在 [`docs/roadmap.md`](docs/roadmap.md)。
- 主文档使用英语，同时保留 [`README_CN.md`](README_CN.md) 为中文用户提供帮助。
- 如果后续文档规模明显扩大，可以再考虑引入 Wiki。

## 目录结构

```text
.
├── README.md
├── README_CN.md
├── assets/
├── layouts/
├── exampleSite/
├── theme.toml
├── hugo.toml.example
├── docs/
│   ├── changes/
│   ├── project-rules.md
│   └── roadmap.md
└── .gitignore
```

## 文档约定

- `docs/roadmap.md`：长期规划与阶段目标
- `docs/project-rules.md`：协作规则、分支策略、文档要求
- `docs/changes/`：重要设计和实施工作的记录

## 当前状态

当前仓库已建立项目纪律基线，完成第一版站点架构设计说明，并在仓库根目录形成了 Hugo 主题骨架。

## 嵌入 B 站视频

在 Markdown 正文中单独写一行，将示例中的 BV 号替换为视频链接里的 BV 号。

```markdown
{{< bilibili "BV1B7411m7LV" >}}
```

多 P 视频可以在 BV 号后加上从 1 开始的分 P 序号。例如，视频链接以 `?p=2` 结尾时，
下面的写法会让播放器和下方的原视频链接都打开 P2。

```markdown
{{< bilibili "BV1pJ411e7qd" 2 >}}
```

播放器随正文宽度自适应，保持 16:9，支持全屏，默认关闭自动播放。使用该 shortcode 无需开启原始 HTML 渲染。

## Mermaid 流程图与图表

在 Markdown 中使用标记为 `mermaid` 的代码围栏，encanta 会将其渲染为图表。
图表内容使用 [Mermaid 官方语法](https://mermaid.js.org/intro/syntax-reference.html)，
包括图内 YAML 配置和 `classDef` 配色规则；主题没有另设一套图表语法。

````markdown
```mermaid
flowchart TB
    A[浏览器] --> B[Cloudflare] --> C[OpenBao]
```
````

节点标签默认在 240 像素处换行。需要指定断行位置时，可在带引号的标签中使用 `<br/>`，
例如 `A["证书门户<br/>127.0.0.1:8080"]`。单张图的换行宽度可用 `config.flowchart.wrappingWidth` 调整。
自定义字体时，把 `fontFamily` 放在 `config` 下，与 `themeVariables` 同级。
Mermaid 12.2.0 可能会过滤掉 `themeVariables` 中含有 `sans-serif` 的字体配置。

流程图中的 `TB` 表示从上到下，改成 `LR` 则从左到右。其他写法可查阅
[Mermaid 流程图语法](https://mermaid.js.org/syntax/flowchart.html)。主题目前仅在含图表的页面
通过 jsDelivr 加载 Mermaid 12.2.0，并使用其 `strict` 安全级别；图表内的交互式点击功能因此不可用。

## 导航菜单配置

头部导航自带四个默认项：

- `posts` -> `Articles`
- `tags` -> `Tags`
- `categories` -> `Categories`
- `about` -> `About`

你不需要在 `hugo.toml` 里重复声明它们。`[menu.main]` 只需要用于两种场景：

- 添加额外链接，例如站外“哔哔”页面
- 通过相同 `identifier` 覆盖默认项的名称、链接或顺序

例如：

```toml
[menu]
  [[menu.main]]
    identifier = "bb"
    name = "哔哔"
    url = "https://bb.miyunda.com/"
    weight = 5

  [[menu.main]]
    identifier = "posts"
    name = "文章"
    url = "/posts/"
    weight = 10
```

## 计划中的分发方式

`encanta` 主题后续将以 Hugo Modules 作为首选安装方式，同时保留 Git Submodule 和手工复制两种次要方案。

## Module 更新流程

如果站点通过 Hugo Modules 安装 `encanta`，那么仅仅把改动合并到 `encanta/main`，并不会让站点在下一次部署时自动使用新主题。使用方站点会继续使用自己 `go.mod` 和 `go.sum` 中锁定的主题版本，除非它显式更新依赖。

推荐流程如下：

1. 先把主题改动合并到 `encanta/main`。
2. 在使用该主题的站点仓库中执行：

```bash
hugo mod get -u github.com/miyunda/encanta
```

3. 检查并提交 `go.mod` 与 `go.sum` 的变更。
4. 等这些变更进入站点的生产分支后，再触发部署。

这种版本锁定是有意为之。它可以保证站点构建可复现，也能避免未明确升级的主题改动直接进入生产环境。
