[English](README.md) | 简体中文

# Typst Composer

一个 DeepSeek Harness Web 插件，用实时幻灯片预览来编排 Typst 演示文稿。

并排打开多份 Typst 讲稿，以 SVG 预览幻灯片及其渐显阶段，把逻辑页重新组织成新的顺序，
插入自己的文字页，然后派发一个 Agent，将这次编排生成一份自包含、可继续编辑的 Typst 工程。

![DeepSeek Harness 中的 Typst Composer：两个来源讲稿、目标序列和一个可编辑的文字页](docs/composer.png)

## 功能

- 两个来源栏各有标签页，可并排比较多份讲稿
- 实时 SVG 预览幻灯片与渐显阶段，并支持放大查看
- 目标讲稿栏支持拖拽排序、撤销/重做，并固定每个目标页的来源版本
- 文字页：可在任意位置插入页面，内容按 Typst 标记编写（例如 `$x^2$`）
- 缩略图视图：响应式网格、框选/Command 多选、拖拽排序，以及
  插入/复制/粘贴/删除（Insert/Copy/Paste/Delete）操作
- 可拖拽调整栏宽；草稿自动保存，并随工作区恢复
- 生成时可选择模型，也可跟随当前会话使用的模型
- 每一份生成的讲稿都附带一个独立的结构化校验器

## 缩略图视图

选中多张幻灯片后一起拖动，即可调整讲稿顺序。

![七页讲稿的缩略图视图，已选中两页，并显示 Insert、Copy、Paste 和 Delete 控件](docs/thumbnail-view.png)

## 安装

1. 将本仓库克隆（或解压 release ZIP）到你的工作区。
2. 在 DeepSeek Harness Web 界面中打开 **Plugins** → **Add plugin**，选择
   `typst-composer/` 目录（即包含 `package.json` 的文件夹）。
3. 新建一个会话，从侧栏打开 **Typst Composer**。

该插件是一个本地 DSH bundle：`cordis.patch.yml` 插入 `@local/typst-composer` 这一行，
`package.json` 声明 Host 入口、浏览器客户端、语言文件和图标。

## 生成流程

点击 **生成新讲稿（Generate deck）** 后，插件会：

1. **冻结输入。** 每个被选中的来源版本都会复制到 `snapshots/source-N/`，项目文件带哈希
   校验；锁定的包输入放在 `packages/`。之后对原始讲稿的修改不会影响该任务。
2. **合成 `main.typ`。** 对每份来源，保留选中页周围的声明——主题规则、字体、宏、页面
   设置、计数器、导入——并放在该来源自己的作用域内。文字页以字面、可编辑的 Typst
   标记插入。
3. **派发 Agent**，附带冻结的编排结果和提示词，要求它完成 `main.typ`，然后运行校验器，
   而不是逐页做视觉检查。
4. **结构化校验。** Agent 结束后，Host 会再运行同一个校验器，并把 PDF、报告和状态记录
   到生成条目上。

文字页不会被转义或压平：你输入的内容会放在带哈希的注释标记之间，并作为 Typst 编译。
空文本会生成一张有意留白的页面；长文本在自动字号用尽后会自然续排到后续页面。

## 生成任务的目录结构

每个任务位于 `composed-slides/<deck>-<random>/`：

| 路径 | 用途 |
| --- | --- |
| `main.typ` | 可编辑的合成讲稿；也是要求 Agent 完成的唯一文件 |
| `composition.json` | 生成该任务时的草稿冻结副本 |
| `manifest.json` | 清单 v2：来源标识、文件哈希、逐项阶段映射、文字标记 |
| `verify.cjs` | `assembly-verify.cjs` 的原样副本，可在任务目录中用普通 Node 运行 |
| `snapshots/source-N/` | 作用域内 setup 所引用的冻结来源工程 |
| `packages/` | 从导入环境中捕获并锁定的 Typst 包输入 |
| `presentation.pdf` | `main.typ` 最近一次通过校验的编译结果 |
| `check-*/report.json` | 某次校验运行的逐页详细报告 |
| `verification-latest.json` | 指向最新报告的回执，用于跳过重复校验 |
| `.composer-baseline-*.json` | 冻结来源的文本基线缓存，可随时删除 |

`check-*/` 目录和基线缓存都是临时数据：回执会保留最新一份有效报告及其 PDF，后续运行只有
在清单、`main.typ`、引擎、环境和依赖全部一致时才会复用它。

Agent 可以在修复讲稿时新增文件，但必须保留冻结输入和校验器。新的任务不再复制整页参考
SVG；清单中的阶段哈希仍是检测整页被直接嵌入的指纹。

## 校验

`assembly-verify.cjs` 是一个自包含的结构化校验器（只需要 Node 和 Typst CLI；macOS 使用
PDFKit，其他平台使用 `pdftotext`）。在任务目录中自行运行：

```bash
cd composed-slides/<job>
node verify.cjs
```

它会编译一次 `main.typ`，并检查：

- **冻结输入** —— `composition.json`、清单、来源快照、包以及 `main.typ` 仍与记录的哈希
  一致。
- **编译** —— Typst 能无错误地构建讲稿，不读取冻结任务之外的文件，也不会把整页参考 SVG
  嵌入依赖图。
- **页面结构** —— 物理页数等于各来源阶段之和加上文字页所跨的页数；多出的页面会被报告。
- **来源阶段** —— 对每个被选中的原始物理页，校验器会从冻结来源工程重新编译一份基线，
  再与目标页对应位置提取的文本比较。页面尺寸变化和文本变化会带偏移量与片段报告。唯一
  允许的差异是页面顶部或底部页边处单独一行的页码，因为页码在新讲稿中会自然推进。
- **文字页** —— 字面标记必须在 `composer-text-begin`/`composer-text-end` 标记之间逐字节
  保持不变；标签必须把它定位到预期的物理位置；普通正文与行内公式必须出现在提取出的 PDF
  文本中。只有标记和版式的页面（注释、线条、颜色、间距、`#pagebreak`）会被报告为仅结构
  核对；没有可提取文本的页面按结构比较。
- **可移植性** —— 任务目录之外的依赖、缺失的来源基线或外部字体会在报告中呈现。

状态：

- `complete` —— 结构、页数和文本检查全部一致，且任务可移植
- `review` —— 讲稿编译成功，但某项检查需要人工判断（文本不同、多出页面、基线不可用、
  嵌入参考页、不可移植依赖）
- `error` —— 校验器无法完成，例如 Typst 编译失败

命令行退出码：`complete` 为 `0`，`review` 为 `2`，`error` 为 `1`；CLI 会打印简短摘要，
而 `check-*/report.json` 包含每一页的结果。

校验刻意采用**结构化而非视觉**的方式。Typst 把设计规格保留在每张幻灯片的结构中，因此
只要保留每份来源的作用域设置，并确认编译、顺序、页数和文本，就能以远低于逐页渲染比对的
成本发现实际编排错误。纯视觉差异（例如字体被替换）可能不会被报告。

## 开发

浏览器客户端位于 `client/`，由 esbuild 打包成 `client.js`：

```bash
npm install
npm run build:client   # 由 client/entry.js 重新生成 client.js
```

修改客户端源码后请提交重新构建的 `client.js`，这样安装时无需再执行构建。

### 目录结构

| 路径 | 用途 |
| --- | --- |
| `index.js` | Host 插件入口、工具接口和 Agent 派发 |
| `store.js` | 草稿、工作区存储、生成任务 |
| `renderer.cjs`, `renderer-anchors.cjs` | Typst → SVG 幻灯片导入与源码锚点 |
| `assembly.cjs` | 任务准备：来源冻结、作用域 setup、文字页、清单 v2 |
| `assembly-verify.cjs` | 结构化校验器，会作为 `verify.cjs` 复制进每个任务 |
| `client/` | 浏览器 UI 源码（编排器、缩略图网格、缩略图、语言） |
| `client.js` | 生成的浏览器包 |
| `locale/` | 中文和英文字符串 |
| `cordis.patch.yml` | DSH bundle 补丁 |

## 环境要求

- 带 Web 界面的 DeepSeek Harness
- 校验器可用的 Typst CLI；清单中记录的引擎应与渲染导入讲稿时使用的引擎一致
- 校验需要：macOS 的 PDFKit（通过 `osascript`），或其他平台上的 `pdftotext`

## 许可证

GPL-3.0。参见 [LICENSE](LICENSE)。
