# COR3 Helper 2.0 — Salta 分支

[English](./README.md) · **简体中文**

这是一个用于 [cor3.gg](https://cor3.gg) 的 Chrome/Firefox 扩展，可监控市场、任务、远征、日常任务、库存与配装，并提供可选自动化。

当前 `v2` 分支包含 **2.0 发布线**。它不是稳定的 v1 扩展。

> **个人分支：** [SaltApocalypse/cor3-helper](https://github.com/SaltApocalypse/cor3-helper)，基于 [Femtoce11/cor3-helper](https://github.com/Femtoce11/cor3-helper)。并非上游官方发布。
>
> - 本分支发布页：<https://github.com/SaltApocalypse/cor3-helper/releases>
> - 上游项目：<https://github.com/Femtoce11/cor3-helper>

## 当前状态

- 版本：`package.json` 的 `version` + `cor3Fork.releaseLabel`
- 分支：`v2`
- 架构：分层、强类型的 2.0 重写（domain / application / infrastructure / contexts）
- 构建输出：`dist/`（Chrome MV3）与 `dist-firefox/`（Firefox MV3）
- 验证状态：`2.6.0` 下 typecheck、lint、Vitest（173 个文件 / 1478 个测试）和构建均通过；PR 会运行同样的 CI 检查
- 已知缺口：静态物品目录仍需真实模块转储，后台/内容/portal 与 UI 渲染测试仍不完整；见[功能清单与技术债](./docs/architecture/cor3-helper-2.0-feature-inventory-and-tech-debt.md)

## 环境要求

- Node.js 24+
- npm 11+
- Chrome 120+（Chromium；支持原生侧边栏）
- Firefox 121+（Firefox 无 `chrome.sidePanel` API，侧边栏会自动回退为独立窗口）

## 构建

```bash
npm install
npm run build          # -> dist/ 与 dist-firefox/
npm run build:chrome   # -> 仅 dist/
npm run build:firefox  # -> 仅 dist-firefox/
```

加载扩展：

- Chrome：打开 `chrome://extensions`，开启 **开发者模式**，选择 **加载已解压的扩展程序** 并指向 `dist/`。
- Firefox：打开 `about:debugging#/runtime/this-firefox`，选择 **加载临时附加组件** 并指向 `dist-firefox/manifest.json`。

然后打开 <https://cor3.gg>。

压缩构建：

```bash
npm run build:min
```

## 发布

发布由 tag 驱动：GitHub Actions 只发布 Chrome 版 `COR3 Helper <version>.zip`。Firefox 构建会用 `web-ext sign --channel unlisted --approval-timeout 0` 提交到 AMO 审核，不等待签名文件返回，因此审核不会阻塞发布；GitHub Release 不附带签名 Firefox XPI 或 `firefox-updates.json`，Firefox manifest 也不声明 `browser_specific_settings.gecko.update_url`。Firefox 用户请从 AMO 安装。手动触发时可勾选 `use_latest_commit`，用所选分支的最新 commit 构建，但仍发布到输入的 tag；也可勾选 `skip_firefox_submit` 完全跳过向 AMO 提交 Firefox XPI（push tag 触发时始终提交）。

```bash
npm run bump -- 2.1.0
git push origin v2
git push origin v2.1.0
```

建议使用 `npm run bump`，它会同步语义版本、versionCode、`update.json`、构建、提交与 tag。tag 必须等于 `v<version>`。Chrome 保留稳定扩展 key；Firefox 使用 `browser_specific_settings.gecko.id`，最低版本为 `121.0`，并需要仓库 secrets `AMO_API_KEY` / `AMO_API_SECRET` 来提交构建到 AMO；缺少 secrets 时发布会在提交前失败。

## 常用命令

| 命令 | 用途 |
|---|---|
| `npm run build` | 构建 Chrome（`dist/`）与 Firefox（`dist-firefox/`） |
| `npm run build:min` | 压缩构建 |
| `npm run typecheck` | 严格 TypeScript 检查 |
| `npm run lint` | 对 `src/` 运行 oxlint |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run format` | 使用 Prettier 格式化源码 |
| `npm run clean` | 删除 `dist/`、`dist-firefox/` 与 `dist-tools/` |
| `npm run catalog` | 构建/校验静态物品目录 CLI |
| `npm run community:validate` | 校验 `community/registry.json` |
| `npm run community:test` | 运行社区分支目录 CLI 测试 |

## 目录结构

```
src/
  kernel/          Result、ID、时钟等基础类型
  contracts/       Zod 边界 schema（bridge、storage、game、tab）
  domains/         纯领域模型与规则
  application/     用例与端口
  infrastructure/  Chrome、存储、WebSocket、日志适配器
  contexts/        background、content、main-world、popup、sidepanel、devtools
  ui/              Preact 组件、hooks、view models、i18n
  html/            Popup / 侧边栏 / DevTools HTML 与 CSS
  tools/           目录 CLI 与开发工具
build.js           esbuild 构建脚本
manifest.json      Manifest V3 源文件（构建时注入版本号）
```

`dist/` 为生成目录，已被 git 忽略。

## 文档入口

- [架构说明](./ARCHITECTURE.md)
- [模块状态](./MODULES.md)
- [架构决策记录](./docs/architecture/cor3-helper-2.0-architecture-decision-record.md)
- [架构审计](./docs/architecture/cor3-helper-2.0-architecture-audit.md)
- [功能清单与技术债](./docs/architecture/cor3-helper-2.0-feature-inventory-and-tech-debt.md)
- [H8 后台拆分设计](./docs/architecture/cor3-helper-2.0-h8-background-decomposition-design.md)
- [设置同步评估](./docs/architecture/cor3-helper-2.0-settings-sync-assessment.md)
- [静态物品目录生成](./catalog/README.md)
- [社区分支目录](./community/README.md)
- [安全说明](./docs/security.md)

## 参与开发

请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [AGENTS.md](./AGENTS.md)，其中包含模块边界、硬性规则和完成标准。

## 免责声明

本扩展与 cor3.gg、Fragmentary Order、Rant Gaming Studios 无任何关联、合作或背书关系。

自动化行为可能被游戏开发者检测到，并可能导致账号风险。启用功能前请确认其作用。作者不对使用后果承担责任。

## 许可证

见 [LICENSE](./LICENSE)。
