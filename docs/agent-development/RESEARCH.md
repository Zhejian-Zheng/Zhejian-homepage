# Agent 开发 Skills 研究记录

研究与核对日期：2026-11-30。交付入口：[8 个 Skills](../../skills/README.md)。用户选择在当前仓库保存，便于后续公开分享；此次没有安装全局技能、修改站点页面、训练模型或发布远程内容。

## 研究方法与范围

以 [Hello Agents](https://github.com/datawhalechina/hello-agents) 中文正文、配套源码和扩展章节为主线，固定读取版本 `2eb1c7547018b519b85cb57acf5533f12d65bf8e`，避免读到的内容随 main 变化。并行调研架构、生产案例和官方资料，最后由主编整合成独立可用 skills。

重点精读开发相关内容，并非逐字研究每一页历史背景、数学推导、截图、社区毕业项目及所有源码。下表如实区分精读和浏览；教程及 SDK 示例没有全部运行，性能数字没有复现。

| Hello Agents 章节 | 实际阅读范围 | 转入技能 |
|---|---|---|
| 1 初识智能体 | 开发正文、任务环境、旅行循环，习题浏览 | 架构/任务契约 |
| 2 发展史 | 目录、总结；历史细节未通读 | 仅背景 |
| 3 模型基础 | 提示、分词、选型、幻觉；Transformer 推导未通读 | 架构/上下文/评估 |
| 4 经典范式 | 正文与 ReAct、Plan-and-Solve、Reflection 配套代码 | 架构/目标重注入 |
| 5 低代码 | 选型、平台局限、n8n 存储；未复现各平台 UI | 架构取舍 |
| 6 框架 | 正文、状态图与协作示例 | 架构/编排 |
| 7 自研框架 | 正文、Agent/工具/搜索/计算器配套代码 | 架构/工具 |
| 8 记忆与检索 | 记忆生命周期、类型、存储，RAG 分块/MQE/HyDE、问答案例；选读高级搜索代码，未运行数据库 | RAG/长期记忆 |
| 9 上下文工程 | GSSC、预算、NoteTool、JIT、长任务正文与关键代码；基础 ContextBuilder、三天工作流示例 | 上下文/目标保持/恢复 |
| 10 协议 | 正文、天气 MCP、简单 A2A 代码 | 工具/MCP |
| 11 Agentic RL | 理论、数据、奖励、训练、评估正文；奖励与评估代码；部署/分布式概览 | 后训练 |
| 12 评估 | BFCL、GAIA、Judge、胜率、人审正文与胜率代码 | 评估 |
| 13 旅行助手 | 模型、角色、MCP/API、降级正文及完整规划 Agent；前端概览 | 编排/真实部分结果 |
| 14 深度研究 | 规划/搜索/笔记/引用/流式状态正文和编排、搜索、笔记源码 | 编排/证据/恢复 |
| 15 赛博小镇 | 记忆、角色状态、批量缓存、后端与日志；Agent/状态管理源码，游戏前端结构浏览 | 记忆隔离/并发 |
| 16 毕业设计 | 选题与可重现交付正文，Notebook 结构浏览 | 交付要求 |
| Extra02 | 上下文写入/选择/压缩/隔离、污染与冲突相关正文 | 上下文 |
| Extra05 / Extra08 | Skill/MCP 与 Skill 编写正文 | 技能边界与渐进式参考 |
| Extra09 | 工具/上下文/Trace 经验全文，外部项目未复查 | 错误语义/版本控制 |

逐章来源及源码证据见 [基础与架构阅读笔记](reading-notes/hello-agents-architecture.md)、[协议与生产案例笔记](reading-notes/hello-agents-production.md)。第 8、9 章重点结论见下文；[官方资料笔记](reading-notes/official-sources.md) 逐项记录外部来源、事实与工程综合。

## 收集的其他技术网站

| 网站与实际读取材料 | 对技能的作用 | 边界 |
|---|---|---|
| [Anthropic Engineering](https://www.anthropic.com/engineering)：[有效 Agent](https://www.anthropic.com/research/building-effective-agents)、[上下文工程](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)、[工具设计](https://www.anthropic.com/research/writing-tools-for-agents)、[Agent 评估](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) | 简单模式、上下文、工具反馈与结果评估 | 工程模式来源，不作为当前 SDK 安装说明 |
| [LangGraph 文档](https://docs.langchain.com/oss/python/langgraph/persistence)：[记忆概念](https://docs.langchain.com/oss/python/concepts/memory)、[故障容错](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)、[Agentic RAG](https://docs.langchain.com/oss/python/langgraph/agentic-rag) | checkpoint/store、恢复、幂等与迭代检索 | 内存示例不等于持久部署；具体特性有版本前提 |
| [LlamaIndex Production RAG](https://developers.llamaindex.ai/python/framework/optimizing/production_rag/)：RRF、父子块、sentence window、查询变换与 HyDE 失败案例 | 检索与生成表示分离、检索组件选型 | 示例参数需业务评测，查询扩展可能变差 |
| [Microsoft GraphRAG](https://microsoft.github.io/graphrag/)：[Global](https://microsoft.github.io/graphrag/query/global_search/)、[Local](https://microsoft.github.io/graphrag/query/local_search/) | 图/社区摘要、全局与局部任务边界 | 不是所有带图数据库的 RAG 都叫这套 GraphRAG |
| [Mem0](https://docs.mem0.ai/core-concepts/memory-operations/add) | 抽取、追加、异步完成与版本差异 | 当前 add 文档不保证自动覆盖/删除旧事实；平台与 OSS 分开验证 |
| [Letta Agent SDK](https://docs.letta.com/agent-sdk/memory) | 少量常驻文件、外部按需读取与后台整合 | 现行 MemFS 与 V1 memory blocks 属不同接口 |
| [MCP 规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) | 工具发现/调用、schema、错误和结果 | 固定规范版本；客户端按真实服务协商版本接入 |
| [Hugging Face TRL](https://huggingface.co/docs/trl/sft_trainer)：[DPO](https://huggingface.co/docs/trl/dpo_trainer)、[GRPO](https://huggingface.co/docs/trl/grpo_trainer) | 训练选择、数据形态、奖励与版本核对 | 未跑 GPU 训练，不承诺时间、显存或效果 |
| [LongMemEval 官方仓库](https://github.com/xiaowu0162/LongMemEval) | 对话记忆的更新、时间推理、拒答等评估维度 | 阅读方法/数据说明，未跑完整 benchmark |

论文补充：[RAG](https://arxiv.org/abs/2005.11401)、[HyDE](https://arxiv.org/abs/2212.10496)、[Self-RAG](https://arxiv.org/html/2310.11511v1)、[CRAG](https://arxiv.org/html/2401.15884v3)、[RAPTOR](https://arxiv.org/html/2401.18059v1)。Self-RAG/CRAG/RAPTOR 的方法相关正文由独立资料调研读取；RAG/HyDE 此次核对摘要和方法概念，不声称完成实验复现或逐页审稿。

## 三个核心设计

### RAG：按失败层选组件

教材第 8 章提供结构化 Markdown 分块、记忆与检索工具、MQE/HyDE 的起点。技能进一步按问题选择：词法/语义混合、RRF、重排、父子块、邻居扩展、查询重写、多查询、假设文档、迭代检索、图/社区检索及 SQL/API 路由。它们是可组合组件，不是逐级升级的统一排行榜。

明确分开候选 `candidate_k`、重排 `rerank_n` 与证据 token 预算，先排查解析与召回，再排查排序和生成。假设文档不是事实证据；父块展开、缓存及引用回查同样受 ACL 和版本限制。产品版本与手册版本是两轴。没有可靠证据时保留缺口，不用流畅答案填满。

### 上下文：目标必须有权威状态

教材第 9 章的 GSSC、结构化笔记和即时加载支持“每次调用构造必要信息”。但其教学选择器主要按相关性/新近性，示例压缩器会按分区截断、估算 token；这些机制不能独立保证最早目标与硬约束不丢失。

技能把原目标、用户有效修订、当前目标、约束与验收条件持久化，并按精确 task_id 每轮重注入；可选背景才参加语义选择。摘要是有来源的缓存，不能反过来改写目标。用户明确改变目标时更新版本；侧问题不自动取消未完成任务。恢复先核对未决副作用，再继续尚未完成节点。

这提高可验证可靠性，仍需分别检测上下文保留、执行器拦截与结果遵守，不能承诺“永不跑偏”。

### 长期记忆：抽取、写入与召回分开

教材第 8 章提供工作/情景/语义/感知记忆与生命周期；第 15 章说明对话日志和角色记忆应用。但保存消息及 metadata 不等于已经完成稳定用户事实抽取，也不证明检索隔离。

技能采用候选 → 来源/主体/时效核对 → 同属性比较 → 新增/合并/修订/冲突 → 提交 → 索引与按范围召回。区分“本次要求”“以后默认”“他人偏好”“假设身份”和用户自述事实。修订有版本，删除优先于旧值明文保留；清除派生物并阻止异步重放复活，同时如实说明原聊天与备份的删除范围。

## 不能照搬的教程结论

- 低温、自我反思“无需改进”、结构化输出，并不证明事实正确、业务约束满足或执行确定。
- Memory importance 分数、固化阈值、压缩比例与固定重试次数是示例，不当作普遍最佳参数；MQE 提升百分比未复现。
- TF-IDF 是词法表示，不等同于稠密语义模型；原始 RAG 已使用 Dense retrieval，不采用“早期 RAG 只有关键词”的历史划分。
- `InMemorySaver` 不跨进程持久；checkpoint 不代表模型实际看到了目标，也不保证外部副作用 exactly-once。
- 第 10 章 A2A/ANP 含概念模拟，不能当协议互操作合规实现。
- 第 13 章异常降级含占位景点/坐标；真实部分结果应保留未知，不能包装占位数据为事实。
- 第 14 章正文与源码的并发描述不一致，同步生成器调用也有静态执行链疑点；实际行为由代码与运行测试确认。
- 第 15 章玩家 metadata 不自动等于过滤生效；用户隔离要沿检索调用核查。
- 模型训练与用户记忆是不同能力，训练奖励上涨不等于任务成功率上涨。

其中源码问题是阅读发现，未在教程环境动态复现，详见阅读笔记。它们用于约束本套技能的工程判断，不是对该开源项目的完整代码审计。

## 资料如何变成 skill

每个 skill 的入口只保留触发边界、实际步骤、关键不变量和验收；变体与案例放 references，JSON 放 assets。互相可组合，但单个目录不依赖兄弟 skill 或本地私有路径。`agents/openai.yaml` 提供中文界面与显式调用示例，保留默认自动发现。

schema、任务信封、统一工具结果、错误分类、测试案例和参数是本套件的原创工程综合，明确区别于 SDK 内置 API。源材料通过链接与原创归纳引用，未搬运教材全文和配图。

独立前向设计演练及修正见 [上下文/记忆演练](reviews/context-memory-scenario.md)、[RAG/工具/编排演练](reviews/rag-workflow-scenario.md)。它们证明技能能够指导合成场景设计，并非真实线上集成测试。实际检查与限制见 [验证记录](VALIDATION.md)。
