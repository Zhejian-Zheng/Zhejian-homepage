# Agent 开发 Skills

面向实际开发的中文 skill 套件。以 [Hello Agents](https://github.com/datawhalechina/hello-agents) 为学习主线，结合官方文档和论文，整理为能够独立调用的开发流程。研究日期：2026-11-30。

每个目录都是独立 skill，包含 `SKILL.md`、界面元数据以及按需读取的参考材料。复制单个目录即可使用，不依赖本仓库的网站运行环境。详细阅读范围、来源与工程判断见 [研究记录](../docs/agent-development/RESEARCH.md)，验证范围见 [验证记录](../docs/agent-development/VALIDATION.md)。

## 按问题选择

| Skill | 解决的问题 | 典型交付 |
|---|---|---|
| [agent-architecture](agent-architecture/SKILL.md) | 是否需要 Agent；单次调用、工作流、ReAct、计划执行如何选 | 任务契约、架构决策、最小实现与停止条件 |
| [agent-rag-design](agent-rag-design/SKILL.md) | 不同 RAG 设计、分块、混合检索、重排、多跳与图检索 | 检索管线、选型依据、数据更新与对照实验 |
| [agent-context-engineering](agent-context-engineering/SKILL.md) | 长对话目标漂移、上下文预算、压缩、断点恢复 | 持久任务状态、上下文装配器、恢复测试 |
| [agent-long-term-memory](agent-long-term-memory/SKILL.md) | 从用户对话提取、修订、召回与删除长期记忆 | 候选记忆契约、写入策略、隔离和纠错闭环 |
| [agent-tools-and-mcp](agent-tools-and-mcp/SKILL.md) | 工具契约、MCP 接入、超时、重试和副作用 | 工具接口、错误分类、权限与集成测试 |
| [agent-workflow-orchestration](agent-workflow-orchestration/SKILL.md) | 长任务、多 Agent 协作、持久执行与人工中断 | 状态图、交接协议、幂等与恢复设计 |
| [agent-evaluation](agent-evaluation/SKILL.md) | 如何证明 Agent 改好了、定位哪一层失败 | 数据集、评分器、轨迹分析与发布门槛 |
| [agent-training-optimization](agent-training-optimization/SKILL.md) | 何时值得训练；SFT、偏好优化和 RL 如何选 | 训练决策、数据与奖励方案、隔离评测 |

## 使用

例如在支持 Agent Skills 的客户端输入：

```text
使用 $agent-rag-design，为内部技术文档设计 RAG。文档含产品编号、表格、历史版本和用户权限；请先读取现有实现，再给最小改动和对照评估。
使用 $agent-context-engineering，修复一个长任务助手在压缩后忘记原目标的问题，并验证中断后恢复。
使用 $agent-long-term-memory，设计从聊天中提取稳定偏好的流程，处理纠正、引用他人、临时要求和删除。
```

在 Codex 中，可把所需目录复制到目标项目的 `.agents/skills/`，或本机 `~/.codex/skills/`，重新打开会话后检查技能列表。这里交付的是可审阅的仓库文件，尚未安装到本机全局目录。

也可以在本仓库根目录通过 Skills CLI 安装，例如：

```bash
npx skills add . --skill agent-rag-design
```

`npx skills` 使用公开的安装工具；`.` 指向当前本地仓库，`--skill` 选择 `SKILL.md` 中名称为 `agent-rag-design` 的技能。技能内容读取自本仓库的 `skills/agent-rag-design/`，并非下载远程同名技能。[CLI 源码](https://github.com/vercel-labs/skills/blob/main/src/source-parser.ts) 明确支持本地目录；npx 在需要时会获取安装工具，因此安装工具和技能内容的来源需要区分。

安装的是供编程 Agent 读取的指令与配套资料，不会因此发布到 npm，也不会自动启动一个 RAG 服务。安装后仍需在支持的 Agent 中调用对应 skill。

网页将本套件归入 **AI Agent Engineering** 分区。这些文件是为本项目编写的研究整理稿，参考了公开技术资料；不是直接安装的第三方现成 skill，也不宣称其中技术方法全部由本项目原创。来源保留在各技能参考文件及研究记录中。

## 推荐顺序

先用架构 skill 定义任务和成功标准，再按需求组合 RAG、上下文、记忆和工具；需要长任务或协作时使用工作流；从第一版就建立评估，只有明确存在模型能力瓶颈时再进入训练。

这些模块不是必须全部启用的框架。小知识库可能只需全文检索和引用；固定流程通常无需多 Agent；用户画像也不等于保存全部聊天。提高目标保持的可靠性可以通过程序约束和测试验证，但无法承诺模型永远不偏离目标。

## 维护与公开分享

主体指令保持框架中立。参考文件中的 schema、状态机、阈值和示例均为本套件的工程设计，除明确标注外不是某个 SDK 的现成 API。接入具体框架时，先检查项目锁文件和对应版本的官方文档。

资料以链接和原创归纳呈现，未搬运教程全文、配图或代码。公开发布前沿用或补充仓库所有者选定的许可证；本套件没有替所有者新增授权声明。

## 本地检查

在仓库根目录运行（Python 3.10+，仅标准库）：

```bash
python3 scripts/validate_agent_skills.py
git diff --check
```

该检查验证包结构、元数据、内部文件链接和示例 JSON；不调用在线模型，也不证明真实业务成功率。行为验证方法见验证记录。
