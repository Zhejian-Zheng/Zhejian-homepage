# 个人主页和 OpenAI Agents SDK 笔记验收

2026-12-18，基于 `0734dcb` 的本地工作区。改前在 Chrome 观察了中英文主页，另核对了[公开主页](https://zhejian-homepage.vercel.app/)和[博客索引](https://zhejian-homepage.vercel.app/blog)的可读快照。布局数据取自本地浏览器。

## 主页

原来的职业和地点为 9px。首屏大字重复了介绍里的抽象描述，具体项目与笔记靠后。新版保留了海边人像、青色、字符背景和本地字体，用中英姓名和 Sidecar 的保存重试问题介绍作者。导航和文章阅读区提高了小字字号，正文区域的字符背景减弱。首页单列 OpenAI Agents SDK 实验，后面的笔记列表排除这篇文章和三个已展示项目。

下表记录了中文页面从文档顶部到首个笔记内容入口的距离。旧版取笔记区顶部，新版取实验文章链接顶部，均按 CSS 像素取整。

| 视口 | 原版笔记区 | 新版实验链接 | 新版实验回放区域 |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 2179 | 656 | 645 至 859 |
| 390 × 844 | 2703 | 640 | 860 至 1057 |

手机首屏可以直接点进文章，继续下滑则能选择三次恢复记录。控件仅展示实验数据。它不会在访客的浏览器运行 Python 或提交审批。

## 文章与实验

[双语 MDX 源文件](../../content/blog/openai-agents-sdk-approval-replay.mdx)归入 Agent 工程。按 OpenAI 的[运行时选择说明](https://developers.openai.com/api/docs/guides/agents)、[人工审批](https://openai.github.io/openai-agents-python/human_in_the_loop/)、[运行状态](https://openai.github.io/openai-agents-python/ref/run_state/)和[测试文档](https://openai.github.io/openai-agents-python/testing/)核对。其余来源在文中随段落给出。

用 Python 3.13.18 和 `openai-agents==0.27.0` 分别执行两种语言的源码示例，并从生产页面读取渲染后的两个示例再次执行。输出均一致。

| 每次都恢复原始待审批快照 | 固定回复 | 列表累计条数 | SQLite 累计行数 |
| --- | --- | ---: | ---: |
| 拒绝 | done | 0 | 0 |
| 批准 | done | 1 | 1 |
| 重放后再次批准 | done | 2 | 1 |

两次批准各触发一次函数调用。SQLite 主键和 `ON CONFLICT` 约束重复插入。实验使用官方 SDK 的 ScriptedModel、内存列表和内存数据库，关闭 trace 上报。没有访问模型服务、发送 GitHub 评论或测试真实下游崩溃恢复。生产环境的外部写入去重与回执核对属于文中的设计建议。

## 复查

- `npm run check` 通过。6 项测试、ESLint、29 篇双语笔记的内容校验及索引生成均成功。Next.js 生产构建完成，文章路由的文件跟踪清单包含新 MDX。
- `npm run typecheck -- --incremental false` 和 `git diff --check` 通过。
- `scripts/check_ui.py` 在 Chrome 生产预览上通过。覆盖两种语言、内容索引、实验控件、文章目录、键盘焦点、语言切换、窄屏导航、减少动态效果、Skills 列表与源文件检查。
- 追加检查了首页和新文章的中英文布局，宽度为 320、360、375、390、414、640、719、720、768、820、959、1024、1200、1280、1366、1440、1920。等待视口调整和字体排版完成后，68 个组合均无整页横向溢出。长代码在自身区域内横向滚动。首页的 11 个不同站内目标路径均返回 200，实验里的三次选择、桌面版 5 个目录锚点及移动版实验锚点工作正常。无浏览器运行时错误。
- 复现了洛杉矶时区把 12 月 18 日显示成 17 日并触发 React 水合错误的问题。固定以 UTC 格式化文章的纯日期字段后，上海和洛杉矶均显示 12 月 18 日，原错误消失。已将负时区用例加入项目回归脚本。

在仓库根目录启动生产预览。开发服务器和生产构建共用 `.next`，请勿同时写入。

```sh
npm run check
npm run typecheck -- --incremental false
npm run start -- --hostname 127.0.0.1 --port 3218
```

另开终端，在装有 Chrome 的机器上执行。最后两条命令从文章提取第一段 Python 代码并运行。扩展的 17 宽度检查是一次性验证，仓库脚本保留常用宽度的回归检查。

```sh
python3 -m venv /tmp/zhejian-home-check
/tmp/zhejian-home-check/bin/python -m pip install playwright openai-agents==0.27.0
SITE_TEST_URL=http://127.0.0.1:3218 /tmp/zhejian-home-check/bin/python scripts/check_ui.py
awk '/^```python$/ {copy=1; next} copy && /^```$/ {exit} copy' content/blog/openai-agents-sdk-approval-replay.mdx > /tmp/zhejian-home-check/replay.py
/tmp/zhejian-home-check/bin/python /tmp/zhejian-home-check/replay.py
```

本次只更新工作区并运行本地预览，没有推送提交或部署远程网站。
