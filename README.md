# ExamSchedule

**不只是考试看板。**

![es](./assets/main.png)

## 功能

- 考试看板
  - 实时显示当前时间、当前考试科目、考试起止时间、剩余时间及考试状态。
  - 支持全屏显示。
  - 支持设置时间偏移和考场信息，并保存到浏览器Cookie中。
  - 支持临时编辑消息，并保存到浏览器Cookie中（3天后到期）。
- 时间广播
  - 支持自定义广播配置。
  - 支持打开本地json配置

### 考试看板设置说明

点击设置按钮可以打开设置窗口，进行以下配置：

- **时间偏移**：用于调整显示的时间，单位为秒。
- **考场信息**：用于显示当前考场的名称。
- **页面缩放倍数**：用于调整页面显示的缩放倍数。
- **亮/暗色模式**：用于切换页面的亮/暗色模式背景。

配置完成后点击保存按钮，设置将会保存到浏览器的Cookie中，并立即生效。

## 配置编辑器

首页点「配置编辑器」，或直接打开 `edit/`。

### 触屏优先

编辑时最常用的是平板和一体机，所以界面按触屏尺寸做：

- 所有输入框高 48px，字号 16px（避免 iOS 聚焦时缩放页面）
- 每场考试是一张卡片，手机上单列、平板上两列，不会出现横向滚动的表格
- 手机底部固定「添加 / 保存到本机」，不用滚到页脚
- 时间字段右侧的日历按钮调出系统日期时间选择器，也可以直接手写
- 批量粘贴、分享链接的弹窗在手机上以全屏方式打开

### 功能

- 表格录入：增删、上下移动、按开始时间排序
- 批量粘贴：从 Excel 整列复制，Tab 或逗号分隔，`科目 开始 结束 [提醒分钟]`
- 宽松时间解析：`2026-06-07 08:30`、`2026/6/7 8:30`、`2026年6月7日 8点30分`、`6月7日 8:30`、`下午2:30`；只写 `8:30` 时沿用上一行的日期
- 实时校验：时间非法、结束早于开始、科目为空都会红字提示并定位
- 三种出口：保存到本机（`localStorage.localExamConfig`）、导出 `exam_config.json`、生成 `?config=` 分享链接

看板的配置加载优先级为 `?config=` / `?configUrl=` → `localExamConfig` → `exam_config.json`。

仓库里有一份示例配置 `examples/exam_config.sample.json`，可以直接导入编辑器，或临时给看板用：

```
exam/?configUrl=../examples/exam_config.sample.json
```

### 开发

整站用 Vue 3 + Vuetify 4 编写。`editor/` 放页面模板，`src/` 放组件与逻辑，构建后由脚本分发到各页面目录。

```bash
npm install
npm run dev     # 本地开发，默认 http://localhost:5173
npm run build   # 构建并分发到 index.html / about / time / edit / settings
npm run stage   # 把可部署文件收拢到 dist/
```

构建产物（`bundle/`、各页面的 `index.html`、`edit/`）不入库，由 `npm run build` 生成。
需要发布时用 `npm run stage` 收集到 `dist/`，或直接走 `.github/workflows/deploy.yml` 的
GitHub Actions 流程（推送到 `vuetify` 分支触发，构建后发布到 Pages）。

页面映射：

| 源文件 | 产物 |
| --- | --- |
| `editor/home.html` | `index.html` |
| `editor/about.html` | `about/index.html` |
| `editor/time.html` | `time/index.html` |
| `editor/edit.html` | `edit/index.html` |
| `editor/settings.html` | `settings/index.html` |

公共资源输出到根目录 `bundle/`，各页面的 HTML 由 `scripts/deploy.mjs` 改写相对路径。源码入库、产物不入库。改完执行 `npm run build` 本地预览，发布交给 CI 或 `npm run stage`。

### 外观设置

首页右上角「外观」进入 `settings/`，可以切换亮暗模式、挑主色或自定义取色。设置存在 `localStorage.siteTheme`，作用于首页、关于、时钟、配置编辑器；`exam/` 看板有自己的四套主题，不跟这里走。

颜色在 `editor/src/lib/siteTheme.js` 里解析，Vuetify 实例创建时套用，深色模式下主色会自动提亮。

`?theme=dark` 或 `?theme=light` 可以强制指定主题，省略时跟随系统。

## 软件截图

### 首页

![首页](./assets/main.png)

### 考试看板

![考试看板](./assets/exam.png)

### 电子钟表

数字与模拟两种表盘，字号、字体、颜色都可调。

![电子钟表](./assets/time.png)

### 配置编辑器

![配置编辑器](./assets/edit.png)

### 外观设置

![外观设置](./assets/settings.png)

### 关于

![关于](./assets/about.png)


## 如何部署？

 您可以点击查看 [部署教程](https://docs.examaware.tech/app/web/web-deploy.html)了解详细的部署教程。

## 开发说明

- 正在 [`main`](https://github.com/ExamAware/ExamSchedule/commits/master) 分支上提供稳定版本。
- 正在 [`dev`](https://github.com/ExamAware/ExamSchedule/commits/dev) 分支上进行开发。

## 贡献

欢迎提交[Issue](https://github.com/ExamAware/ExamSchedule/issues)和[Pull Request](https://github.com/ExamAware/ExamSchedule/pulls)来贡献代码。
