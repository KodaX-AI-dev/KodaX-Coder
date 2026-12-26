<p align="center"><img src="resources/icon.png" alt="" width="88"></p>

<h1 align="center">KodaX Coder</h1>

<p align="center">
  面向开发者的桌面编程助手，支持 Windows、macOS 和 Linux。<br>
  <a href="README.md">English</a> · <a href="docs/USAGE.md">安装与配置</a> ·
  <a href="CONTRIBUTING.md">参与开发</a> · <a href="LICENSE">KAI-FCL 1.1</a>
</p>

打开代码仓库，让智能体定位失败的测试、执行命令并提出修改。在同一窗口里可以检查计划、终端输出、代码差异和验证结果。KodaX Coder 由 [KodaX Space](https://github.com/KodaX-AI-dev/KodaX-Space) 的 Coder 工作区独立而来，通过公开的 KodaX SDK 运行，无需安装 Space 或额外安装 CLI。

![KodaX Coder 的项目与会话导航、项目用量、Coding、Agent 和 Script 控件](docs/media/workspace.png)

_截图来自隔离测试项目，使用本地测试模型。_

## 从源码运行

需要 Node.js 22.12 及以上和 npm，验证版本见 [`.nvmrc`](.nvmrc)。本机需要编译原生模块时，请准备 Python 和 C++ 构建工具。

```sh
git clone https://github.com/KodaX-AI-dev/KodaX-Coder.git
cd KodaX-Coder
npm ci --include=dev
npm run dev
```

1. 打开**设置**，选择服务商和模型。原来使用过 KodaX 的用户，请先确认当前数据目录，再修改凭据。
2. 打开项目，在首次发送前选择 **Coding** 或 **Agent**。**Script** 单独控制工具编排。
3. 可以先用**仅计划**分析问题。检查计划后再选择合适的执行权限，提交前核对改动与测试结果。

## 常用操作

| 目标 | 工作方式 |
| --- | --- |
| 熟悉代码库 | 浏览文件，用 `@` 引入上下文，读取项目规则、搜索会话记录。 |
| 修改并验证 | 调用工具，在任务面板查看命令、后台任务与子任务，检查 Git 状态、Diff 和生成文件。 |
| 延续长任务 | 追加排队消息，处理权限请求，回退到历史轮次，或从指定位置创建会话分支。 |
| 切换项目 | 在侧栏恢复原有会话，也可把快速提问连同原始上下文转为正式会话。 |
| 复用工作流程 | 配置 MCP、技能、知识库、工作流、扩展和本地定时任务。 |

## 数据目录

Coder 延续与 KodaX CLI 共用配置的方式。SDK 默认读取 `~/.kodax`，桌面设置和项目列表继续保存在 `~/.kodax/space`。保留这个历史子目录是为了兼容已有数据。设置中的数据位置优先于环境变量 `KODAX_HOME`。拆分后的 KodaX Space 使用单独的数据目录。

提交前请确认模型服务商、项目、附件和工具权限。模型请求会发给所选服务商。详见[安装、目录选择和排障](docs/USAGE.md)。

## 开发与验证

```sh
npx playwright install chromium
npm run typecheck
npm run lint
npm test
npm run build:smoke
npm run e2e:run -- tests/e2e/desktop-product.spec.ts
```

更多信息见[架构说明](docs/ARCHITECTURE.md)、[桌面验收清单](docs/test-guides/DESKTOP.md)与[变更记录](CHANGELOG.md)。

## 许可

与 KodaX Space 一致，使用 **KodaX-AI Fair Core License 1.1** 源码可用协议。使用范围、商业授权及第三方声明请查阅 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。
