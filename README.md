# Cosmic Portfolio

以银河和太阳系为入口的个人网站。主体是实时 WebGL 场景，九个栏目各自也有 Astro 静态页面。此工作区从空目录起步，版本号设为 `0.2.0`。首页和栏目文案可直接替换。

## 本地运行

使用 Node.js 24 和 `package.json` 指定的 pnpm 版本。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

开发站点默认为 `http://localhost:4321/`。从 `/index/` 可直接浏览全部栏目。以 `/?planet=earth` 进入地球场景，或打开 `/blog/` 直接阅读栏目。

## 操作

| 场景 | 桌面 | 触屏 |
| --- | --- | --- |
| 银河 | 滚轮缩放至上限后进入太阳系。按住右键横向或纵向拖动可移动视角。也可以使用底部滑杆、加减按钮或进入太阳系链接。 | 双指缩放，或者上下滑动。横向拖动可转动视角。 |
| 太阳系 | 在场景中按住左键拖动可旋转当前天体。行星导航支持点击、拖动或滚动。聚焦行星按钮后，方向键逐项切换，Home 和 End 跳至两端。 | 横向拖动导航或点选行星。 |
| 返回 | 在场景上向外滚动，或使用「Back to galaxy」。 | 在场景空白处下滑或捏合，或点按返回按钮。 |

右下角的波形按钮关闭连续自转、镜头动画和辉光后处理。页面默认读取系统的减少动态效果设置，并保存访客手动选择。WebGL 2 不可用或上下文丢失时，页面继续提供二维浏览与静态内容入口。

## 源码结构

| 位置 | 职责 |
| --- | --- |
| `src/core/` | 按需加载、R3F 渲染器、质量分级、Zustand 场景状态、贴图缓存 |
| `src/scenes/` | 银河、星空、航行光迹、太阳系轨道和行星模型 |
| `src/shaders/` | GLSL 银河星云、恒星、航行光迹、行星、太阳、日冕、大气与土星环 |
| `src/controls/` | 滚轮、指针、触屏、系统动态效果偏好 |
| `src/animations/` | GSAP 场景航行、相机运镜、导航吸附 |
| `src/ui/` | React 界面、行星圆盘、内容面板、加载与降级提示 |
| `src/config/` | 网站文案、天体与相机配置 |
| `src/content/` | 栏目介绍、Markdown 和 MDX 条目 |
| `src/pages/` | 首页、独立静态栏目和详情路由 |
| `.pages.yml` | Pages CMS 字段、媒体路径与编辑规则 |

WebGL 初始化后才加载三维模块。进入太阳系前会预读目标贴图并编译当前场景的材质。切换天体时会预读相邻天体贴图。GPU 绘制星群，CPU 只更新少量场景状态。设备初始条件与测得帧率决定渲染分辨率、星点数量和后处理级别。

开发时把输入、镜头状态和内容读取保留在各自模块。天体与栏目顺序在 `src/config/planets.ts` 维护，栏目文案在对应 Markdown 文件编辑。修改着色器、相机或导航后，应同时检查桌面、窄屏、减少动态效果与不支持 WebGL 的情况。

## 内容和 Pages CMS

- `src/content/sections/home.md` 和 `about.md` 分别维护个人介绍与履历。其他栏目文件控制栏目标题、摘要和空状态。
- `src/content/site.json` 维护银河首页的标题和简介。
- 将文章、项目、公开科研成果、资源或动态保存到 `src/content/entries/`，为每个文件选择 `section`。文件基本名形成详情页路径，建议使用稳定的短横线英文文件名。
- 明确设置 `draft: false` 才会生成公开详情页。草稿文本仍保留在 Git 历史里。未公开研究与其他私有素材应存放在独立私有空间，包含这些资料的图片也应放在私有空间。
- 使用 `category`、`tags` 和可选日期组织条目。封面图片上传至 `public/media/`，并添加 `imageAlt`。正文支持 Markdown 图片、围栏代码块、`$…$` 行内公式和 `$$…$$` 块级公式。使用 MDX 组件时将文件保存为 `.mdx`。
- 源码推送至你的 GitHub 仓库后，在 [Pages CMS](https://app.pagescms.org/) 授权该仓库并选择分支。编辑器会读取该分支根目录的 `.pages.yml`。CMS 新建条目使用 Markdown，仍可编辑仓库中已有的 MDX 文件。正文使用源码编辑器，公式和代码块可直接输入。

`/lab/field-notes/` 记录本站的渲染实现，包含 KaTeX 和代码的可运行示例。项目未预填个人姓名、履历或科研成果。

## 测试

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test
```

Playwright 默认启动静态产物的预览服务器。环境变量 `COSMIC_BROWSER` 可指定本地 Chromium 或 Edge 可执行文件。设置 `COSMIC_SCREENSHOTS=1` 会将检查截图写入 `test-results/`。使用 `COSMIC_TEST_URL` 可改为测试已经运行的站点。

用例覆盖银河绘制、右键输入、双向场景过渡、九个天体导航、可见的地球表面贴图、面板收起、触屏缩放与拖动、减少动态效果、WebGL 降级和无 JavaScript 内容阅读。GitHub Actions 在推送与拉取请求中运行类型检查、静态构建与浏览器测试。

## Cloudflare Pages 部署

1. 将源码与锁文件推送至你的 GitHub 仓库。把需要审核的内容改动先放到预览分支。
2. 在 Cloudflare Pages 中连接该仓库并选择生产分支（通常为 `main`）。
3. 设置构建命令为 `pnpm build`、产物目录为 `dist`、根目录为仓库根目录。构建环境使用 Node.js 24 与 `package.json` 指定的 pnpm 版本。
4. 验证部署后的 `/`、`/index/`、`/lab/field-notes/` 和 `/textures/earth_daymap.jpg`，并在手机上检查触屏导航。

任何能托管 `dist/` 的静态平台也可以运行本站。普通栏目、详情与纹理无需后端。素材来源与许可证见站内 [Visual credits](/credits/)。

[Cloudflare Pages Astro 指南](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/) · [Pages CMS 快速开始](https://pagescms.org/docs/quick-start/) · [Solar System Scope 素材](https://www.solarsystemscope.com/textures/)
