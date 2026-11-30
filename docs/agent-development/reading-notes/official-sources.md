# Agent 开发官方资料调研

核对日期：2026-11-30。任务范围：Hello Agents 之外的一手资料。以下“来源事实”是已阅读正文的概括；“工程综合”是建议写入 skill 的设计，不冒充来源原话或框架承诺。没有执行任何远程写入、付费模型评测或生产变更。SDK 示例只能按实际安装版本再验证。

## 1. 架构与工作流

### A1 Anthropic — Building effective agents

来源：[Building effective agents](https://www.anthropic.com/research/building-effective-agents)。已读架构定义、选型、prompt chaining、routing、parallelization、orchestrator-workers、evaluator-optimizer 等正文。

来源事实：固定代码路径是 workflow；模型动态决定过程与工具使用是 agent。优先最简单可行方案，再按任务需要增加复杂度。文中列出链、路由、并行、动态编排和评估优化模式。

工程综合：skill 应先用成功标准、分支可预测性、外部副作用与成本约束决定架构；步骤已知就用状态机或 workflow，不默认多 Agent。为模型循环规定预算、终止条件与失败出口。文中已有“部分工具信息自 2024 年后变化”的提示，适合作为模式来源，不作为 2026 SDK 安装说明。

## 2. RAG 方案

### R1 LlamaIndex — Production RAG

来源：[Building Performant RAG Applications for Production](https://developers.llamaindex.ai/python/framework/optimizing/production_rag/)。已读正文的 retrieval/synthesis chunk 解耦、结构化检索、任务路由、reranking。

来源事实：检索表示与生成上下文可以分离；句子/摘要可指向更大原文。元数据过滤和摘要层次各有代价。召回与重排分工不同；重排在候选集中重新排序，再交给生成器。

工程综合：用问题集而非术语选技术。精确编号、关键词与语义表达混合时考虑 sparse+dense；细节命中但缺语境时考虑 child→parent 或 sentence window；全局概览考虑摘要层级。`top_k` 是召回候选量，`top_n` 是重排后保留量，都不是模型参数量。文中数字只是起点，不应写成固定最佳参数。

### R2 LlamaIndex — Reciprocal Rerank Fusion

来源：[Reciprocal Rerank Fusion Retriever](https://developers.llamaindex.ai/python/framework/integrations/retrievers/reciprocal_rerank_fusion/)。已读示例正文与 vector/BM25 配置。

来源事实：示例将多查询和多索引返回的结果用 RRF 合并；演示向量和 BM25 两路召回。该融合按排名工作，不要求额外外部重排模型。

工程综合：保留每一路来源与 rank；先按文档/片段身份去重，再融合。RRF 不是 cross-encoder：前者合并多路排名，后者对 query-document 相关性重新建模。鉴权必须在每路召回时执行；融合不能把无权材料带回上下文。

### R3 LlamaIndex — Parent/child 与 Sentence window

来源：[Recursive Retriever + Node References](https://developers.llamaindex.ai/python/framework/integrations/retrievers/recursive_retriever_nodes/)、[Metadata Replacement + Node Sentence Window](https://developers.llamaindex.ai/python/examples/node_postprocessor/metadatareplacementdemo/)。已读 smaller-child→bigger-parent 段与 sentence-window 示例。

来源事实：小块用于更精细检索，通过引用拿到大块；句子检索后可用周边句子替换为生成上下文。

工程综合：保存 `document_id/version/chunk_id/parent_id/offset`，避免只保存不可追溯摘要。扩展原文时重新检查访问范围、文档版本和 token 预算；多个子块指向同一父块时去重。把“召回文本”和“最终证据文本”都记录到 trace，才可排查扩展是否引入噪声。

### R4 LlamaIndex — Query transformations 与 HyDE

来源：[Query Transformations](https://developers.llamaindex.ai/python/framework/optimizing/advanced_retrieval/query_transformations/)、[HyDE 示例及失败案例](https://developers.llamaindex.ai/python/examples/query_transformations/hydequerytransformdemo/)。已读转换分类、多步分解、HyDE 与歧义失败正文。

来源事实：查询可以单步改写或多步分解；HyDE 先生成假设文档，再用其做 embedding lookup。官方示例明确展示缺乏语境时 HyDE 误解查询、使结果变差。

工程综合：原始问题作为不可覆盖字段；单独存 `search_queries`、子问题与证据。HyDE 生成物是检索辅助，不能成为回答证据。对人名、编号、日期、否定条件做保真检查；改写前后分别跑召回评估。

### R5 Microsoft GraphRAG

来源：[Overview](https://microsoft.github.io/graphrag/)、[Global search](https://microsoft.github.io/graphrag/query/global_search/)、[Local search](https://microsoft.github.io/graphrag/query/local_search/)。已读索引步骤与两种查询方法正文。

来源事实：GraphRAG 从文本抽取图，建立社区层级和社区摘要。Global search 用社区报告做 map-reduce，面向全数据主题；Local search 从相关实体进入图，并组合关系、社区报告及原文片段。更细社区层级可能增加查询资源与时间。

工程综合：跨文档关系与全局主题是候选场景；普通单点事实 QA 应先保留向量/混合检索基线。评估实体消歧、关系出处、图更新和摘要错误的代价。GraphRAG 不等于任何“带图数据库”的检索，也不保证更准确或更便宜。

### R6 LangGraph — Agentic RAG 与 Hybrid RAG

来源：[Custom RAG agent tutorial](https://docs.langchain.com/oss/python/langgraph/agentic-rag)、[Retrieval architecture](https://docs.langchain.com/oss/python/deepagents/retrieval)。已读检索决策、文档相关性判定、改写回路、生成与 hybrid 段。

来源事实：agent 可决定是否调用检索工具；教程在检索后评估相关性，失败则改写再检索。Hybrid RAG 在固定检索与自治之间增加查询、检索、答案检查。

工程综合：为重检索规定次数、费用、总时长和“无新证据”终止条件；保留明确的证据不足出口。相关性判定不能充当事实正确性证明。区分“hybrid search=稀疏+稠密”与“hybrid RAG=工作流架构”，skill 中分别命名。

### R7 原论文：RAPTOR、Self-RAG、CRAG

来源：[RAPTOR 方法与附录 E](https://arxiv.org/html/2401.18059v1)、[Self-RAG 方法/训练/推理](https://arxiv.org/html/2310.11511v1)、[CRAG 第 4 节](https://arxiv.org/html/2401.15884v3)。已读对应方法正文，非只读摘要。

来源事实：RAPTOR 递归聚类与摘要，保留多层表示并支持树遍历或 collapsed-tree 检索；文中分析了摘要幻觉。Self-RAG 包含训练过的 reflection tokens、critic 和 generator 训练过程。CRAG 使用检索评估器，按正确/错误/不确定分支处理资料，必要时补充网页检索。

工程综合：保留原文回溯与摘要版本。不要把“调用普通模型自查一次”声称为完整 Self-RAG 复现；应用普通模型实现类似流程时写“受启发的检索自检”。CRAG 的网页回退只在应用允许联网、来源与权限满足要求时启用；判定器失准依然能导致失败。

## 3. 上下文、目标保持与恢复

### C1 Anthropic — Effective context engineering

来源：[Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)。已读上下文组成、just-in-time retrieval、compaction、structured notes 与子 Agent 正文。

来源事实：上下文是有限注意力资源；轻量标识符可用于按需加载资料。长任务可结合压缩、结构化笔记与子 Agent。过度压缩会丢失重要信息，需在复杂轨迹上检验保留效果。

工程综合：不要承诺“永不丢失目标”。把目标持久化为 task contract，字段含原目标、最新授权变更、验收条件、约束、进度、未决项和证据指针；每次恢复和关键副作用前重建当前目标。当前子任务与检索查询分别存储，避免摘要或检索改写反向覆盖用户目标。

### C2 LangGraph — Persistence

来源：[Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)。已读 checkpointer/store 区别、quickstart、scope 表。

来源事实：checkpointer 保留单个 thread 的图状态；store 保留跨 thread 的应用自定义数据。文中可同时配置两者。`InMemorySaver` 和 `InMemoryStore` 示例是内存实现。

工程综合：checkpoint 解决恢复，context builder 解决模型“看见哪些状态”，两者缺一不可。把任务状态留在 `tenant/user/thread/task` 范围，用户偏好记忆放到适合的跨会话范围；授权范围应由服务端身份决定，不能只相信模型传回 user_id。生产恢复需测试进程重启，而非仅同进程续聊。

### C3 LangGraph — Fault tolerance

来源：[Fault tolerance](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)。已读 retry、timeout、retry boundaries/idempotency 正文。

来源事实：节点重试会从函数开始，属于 at-least-once 执行；checkpoint 不使外部副作用 exactly-once。幂等键须来自已有持久状态或在独立步骤持久化，且外部服务须支持该键。节点 timeout/error handler 在当前文档有版本前提。

工程综合：超时不等于未执行；在写入结果未知时先查询状态并对账，不能盲目重复。工具返回区分 retryable、validation、permission、conflict、unknown_outcome。验收加入“副作用已成功但 checkpoint 前崩溃”的故障注入；只验证 checkpoint 存在远远不够。

## 4. 长期记忆

### M1 LangGraph — Memory overview

来源：[Memory overview](https://docs.langchain.com/oss/python/concepts/memory)。已读短/长期范围、semantic/episodic/procedural、profile vs collection、hot path vs background。

来源事实：长期记忆可按任意 namespace 组织；profile 更新与记忆集合各有更新/检索复杂度。同步写使新信息立即可用但增加延迟，后台写减轻主路径却有滞后与触发频率问题。

工程综合：抽取、提交、召回分成三段；LLM 给候选操作，服务端执行验证与事务。用户明确陈述、助理建议、引用文本、假设、临时状态要分开。每条保留消息出处、时间、scope、事实/偏好类别、置信说明、有效期和修订关系。新对话优先检索与目标相关的有效记录，而非把用户全部历史塞入 prompt。

### M2 Mem0 — Add memory：需注意当前版本

来源：[Add Memory](https://docs.mem0.ai/core-concepts/memory-operations/add)。已读 extraction、additive storage、infer 开关、Platform 自动对话上下文与完成确认。

来源事实：当前页面将 add 描述为抽取后追加新记忆，不覆盖/删除现有记忆；`infer=False` 可原样存储并产生重复。Platform 提交返回 PENDING 和 event_id，需确认完成；旧对话自动拼接的行为明确限定在 Platform。

工程综合：不要沿用旧博客声称 add 自动完成全套 UPDATE/DELETE。选择 Mem0 时核对平台/开源版和 SDK 版本；修订、去重、删除及一致性按实际操作验证。异步任务需要幂等消费、写入状态及 read-your-writes 约定。“已提交”不能告诉用户“已记住”。

### M3 Letta — 当前 Agent SDK 与旧 V1 的差异

来源：[Agent SDK Memory](https://docs.letta.com/agent-sdk/memory)、[V1 Stateful agents（legacy）](https://docs.letta.com/v1-sdk/concepts/stateful-agents)。已读两套概念正文。

来源事实：当前 SDK 使用 agent 所有的 git-backed memory repository，MemFS 投射到机器；`system/` 文件每轮进入 system prompt，其他文件按目录按需读取；dreaming 用后台子 Agent 整理记忆。V1 文档中的 attached memory blocks 进入 prompt 属于旧接口概念。

工程综合：skill 可抽取“少量常驻核心记忆+按需外部记忆+后台整理”模式，但不要混用 V1 blocks 与现行 SDK API。跨 Agent 共享记忆必须明确定义所有权、读写权限与冲突合并；用户资料、任务目标、可执行系统规则保持不同信任级别。

### M4 LongMemEval 与 LongMemEval-V2

来源：[LongMemEval 官方仓库](https://github.com/xiaowu0162/LongMemEval)、[LongMemEval-V2 官方仓库](https://github.com/xiaowu0162/LongMemEval-V2)。已读 overview、dataset format、评测/基线说明。

来源事实：原版对话记忆测抽取、多会话推理、知识更新、时间推理、拒答。V2 面向多模态 web-agent 长轨迹与定制环境经验，评答案和查询延迟；能力包括静态状态、动态跟踪、工作流、环境陷阱、前提识别。

工程综合：用户对话抽取 skill 先用原版能力框架；经验型 agent 记忆再考虑 V2。自建集至少加入否定、引用他人、一次性偏好、改口、过期、删除后召回和跨用户隔离。指标分别看候选抽取精确率、遗漏、冲突修订正确率、检索 Recall@k、回答正确率与延迟；“记得多”不是唯一目标。

## 5. 工具和评估

### E1 Anthropic — Writing tools

来源：[Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)。已读工具选择、命名空间、返回信息、分页/截断、错误提示与评测正文。

来源事实：工具是确定系统与非确定 agent 的契约；应清楚命名、少重叠、给足有用上下文。可用分页、过滤、范围与截断限制输出；错误应指导下一步修正。工具接口设计应通过真实 agent 任务评测。

工程综合：工具契约除了 JSON schema 还要含权限边界、副作用、幂等和错误语义；返回 `status/data/error/source/next_cursor/truncated` 等可判别字段。截断结果应明确范围与继续读取方法。日志记录 trace、tool_call、版本、延迟与状态，避免保存秘密或无必要完整私密对话。

### E2 Anthropic — Agent evals

来源：[Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)。已读 task/trial/grader/trace/outcome 定义，grader 比较，非确定指标与评测建设正文。

来源事实：评估应检查环境最终状态，不能只信 agent 说成功。确定程序、模型和人工 grader 各有用途；模型 judge 需人工校准。pass@k 是 k 次至少一次成功；pass^k 衡量 k 次全成功。每个 trial 的初始环境需隔离。

工程综合：建立版本化案例集和 baseline，冻结模型、工具、prompt、索引/数据与配置版本；按失败类别拆检索、目标偏移、记忆、工具与环境错误。发布关口同时看正确性、权限、副作用、成本、p95 延迟；测试集外案例保留作回归保护，避免调参过拟合。

## 6. 建议的 skill 边界（工程综合）

1. **Agent 架构与工作流**：判断单次 LLM、workflow、自治循环、多 Agent，产出任务契约、状态流、预算与停止条件。
2. **RAG 方案设计**：问题分类、数据与权限、检索/生成分层、变体选型、消融与索引更新。详细变体放 references，不拆出十几个只讲名词的 skill。
3. **上下文与目标保持**：task contract、context builder、压缩、恢复、目标变更、子任务交接；用压缩后恢复与干扰对话做验收。
4. **长期记忆提取与治理**：候选抽取、实体/scope、证据、事实修订、去重、TTL/遗忘、删除、召回与离线评估。
5. **工具与可靠执行**：契约、权限、副作用、重试/幂等、结果未知、checkpoint、人工接管与观测。
6. **Agent 评估与调优**：真实案例、分层 grader、多 trial、长程轨迹、失败归因、发布回归。

### 关键不变量

- 原始目标、当前授权目标、当前子任务、搜索 query 分开保存；只有用户有效指令改变任务目标。
- 模型摘要/长期记忆/检索文档是有来源的资料，不能晋升成系统权限。
- 召回先执行租户/用户/权限过滤；答案引用可追溯到源版本与片段。
- 不把“检查通过”“评估器评分高”“有 checkpoint”写成绝对正确或永不丢目标的保证。
- 教学示例、省略鉴权的伪代码、内存数据库均明确标注用途；真实代码从当前环境与官方 API 核对。

## 阅读与未执行边界

以上官方网页均通过网络读取正文；RAPTOR/Self-RAG/CRAG 读取 HTML 方法段。Lost in the Middle 的 arXiv 摘要读到位置效应，但 HTML 正文抓取失败，因此不作为本报告的正文证据。未实跑上述 SDK、benchmark、收费 API 或论文复现。链接和版本行为仅代表本次核对时可见内容。
