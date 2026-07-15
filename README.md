# Common Struct

一个辅助快速桌面端开发的 UI 框架，提供通用的架构、流畅灵活的动画，以及一定程度的可扩展性和自动化能力。

基于 **MIT** 协议开源。

[English](README_EN.md) | [详细文档](docs/Overview.md)

## 截图

![主页](screenshots/home.png)

![设置](screenshots/settings.png)

![更多页面](screenshots/more.png)

![松主题 - 主页](screenshots/matsu-home.png)

## 特性

- **自动动画** — 开发者只需编写普通的页面和组件，框架会自动为子元素应用阶梯动画
- **路由系统** — 约定式页面声明，自动纳入路由，提供一致可控的组件行为与返回按钮
- **三层配置** — 内部配置 → 默认应用配置 → 用户应用配置，自动生成设置页面，最大程度给予用户自由度
- **双色模式** — 亮色/暗色模式，自动读取 OS 色彩偏好
- **外部扩展** — 支持加载外部页面（iframe），注入 API 调用程序内部功能，为插件系统提供可能
- **防白闪** — Webview 渲染完毕前窗口隐藏，避免闪烁
- **丰富主题** — 内置 19 个第三方 DaisyUI 自定义主题

## 技术栈

| 类别 | 技术 |
|------|------|
| 应用框架 | [Tauri V2](https://v2.tauri.app/zh-cn/) |
| 前端框架 | [React](https://zh-hans.react.dev/) |
| 构建工具 | [Vite](https://cn.vite.dev/) |
| 编程语言 | 前端：[TypeScript](https://www.typescriptlang.org/zh/)；后端：[Rust](https://rust-lang.org/zh-CN/) |
| CSS | [TailwindCSS](https://tailwindcss.com/) |
| UI 框架 | [DaisyUI](https://daisyui.com/?lang=zh_hans) |
| Toast | [Sonner](https://sonner.emilkowal.ski/) |
| 图标 | [React Icons](https://react-icons.github.io/react-icons/) |
| 动画 | [Motion](https://motion.dev/docs/react) |

## 快速开始

首先将 `.exampleApp` 目录复制到 `/src-tauri/target/debug` 下（否则外部页面示例无法加载）：

```bash
# 运行调试
npm run tauri dev

# 构建
npm run tauri build
```

入门学习：复制 `src/pages` 下已有的 `home` 和 `settings` 页面，即可得到你自己的页面。无需文档，复制粘贴即可。

## 前端目录结构

```
src/
├── component/    # 自定义组件（Card、HCard 等）
├── config/       # 配置系统（内部配置 + 应用配置 + 读取工具）
├── layout/       # 布局组件（Header 等）
├── pages/        # 路由系统，存储页面定义
├── themes/       # DaisyUI 自定义主题 CSS
├── tests/        # 测试模块
├── App.tsx       # 主程序入口
├── context.tsx   # Context 定义（内部使用）
└── index.css     # 核心 CSS，导入 TailwindCSS 和 DaisyUI
```

> `@` 指代前端根目录，即 `src` 目录。

## 核心概念

### 配置系统（三级结构）

| 级别 | 存储位置 | 说明 |
|------|---------|------|
| IC（内部配置） | `@/config/internal/*.tsx` | 程序内置，只读，构建时聚合。使用 `getInternalConfig("module.key")` 读取 |
| ADC（默认应用配置） | `@/config/app/*.json` | 程序默认配置，构建时聚合为用户提供样板。可被用户覆盖 |
| AUC（用户应用配置） | 程序外部 `config.json` | 用户修改的配置，运行时持久化 |

配置读取：`new AC().get("module.key")`（同步）

配置修改：`new AC().set("module.key", newValue)`（异步）

配置系统自动生成设置页面，支持字段禁用、模块隐藏、刷新行为控制等特性。

### 路由系统

页面存储在 `@/pages/[pid]`，每个页面的目录结构：

- `Definition.tsx` — 页面定义（标题、面板模式、Body 组件）
- `Body.tsx` — 页面主体
- `Side.tsx`（可选）— 侧边栏

SidePanel 三种模式：

| 模式 | 说明 |
|------|------|
| `hide` | 隐藏侧栏（宽度为 0） |
| `list` | 导航列表模式，自动渲染 |
| `custom` | 自定义组件 |

切换页面：`changePage(pid)`，在 `@/pages/lib.tsx` 中定义。

### 外部页面 API

外部页面通过 iframe 加载，框架注入 `__api` 对象：

| API | 类型 | 作用 |
|-----|------|------|
| `__api.isDark` | `boolean` | 当前是否为暗色模式 |
| `__api.navigate(pid)` | `(pid: string) => void` | 跳转到指定页面 |
| `__api.navigateBody(pid)` | `(pid: string) => void` | 跳转到主体内容区域 |

### 卡片原则

为了让动画达到最佳效果，设计 Body 页面时请遵循：

1. 使用 `<Card></Card>` 组件包裹内容
2. 不要有外部容器 — 直接使用 `<></>` 包裹并列元素才能触发阶梯动画
3. 不要使用 flex 布局 — Card 组件的默认文档流已能完成不错的排列效果

## 自定义主题

将 CSS 文件放入 `@/themes` 即可被 Vite 自动加载。内置 19 个主题，涵盖暗色和亮色模式。

部分主题来源：
- [HMarzban/daisyui-matsu-theme](https://github.com/HMarzban/daisyui-matsu-theme)
- [dachinat/daisyui-themes](https://github.com/dachinat/daisyui-themes)

## 文档

详细文档请查阅 [docs/](docs/) 目录：

- [总览](docs/Overview.md) — 完整的框架使用指南
- [配置](docs/initial/Configuration.md) — 配置系统的初始设计
- [页面](docs/initial/Page.md) — 页面与路由的初始设计

## 开发工具

- [VSCode](https://code.visualstudio.com/) — 代码编辑器
- [Typora](https://typora.io/) — 文档编辑器
- [Git](https://git-scm.com/) — 版本控制
- [KiloCode](https://marketplace.visualstudio.com/items?itemName=kilocode.Kilo-Code) / [Claude Code](https://claude.com/product/claude-code) — AI 辅助编码

## License

MIT
