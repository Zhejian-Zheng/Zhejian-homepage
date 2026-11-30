# RAG 方案手册

## 基线与文档表示

先对比关键词、单路 Dense 与小语料直接输入。语义检索适合概念近义表达；精确型号、错误码、函数名经常需要词法检索补充。Dense 并不是“高级 RAG 才有”的技术；原始 RAG 论文已经使用 Dense Passage Retriever。

按标题/段落/代码函数分块比机械字符切分更易保留语义，但长表格、跨页条款、OCR 需专门处理。先以业务样本比较几档 chunk 大小和 overlap，真实 tokenizer 计算预算；没有通用的最佳 1000/200。

表格保留表头、单位、行列关系和原页引用。结构化数值聚合优先用有权限、只读且受限的查询执行器，结果保留查询与快照时间。

## Hybrid、融合和 Rerank

并行获取 BM25 与 Dense 候选，用去重后的文档片段合并。不同检索器分数通常不可直接相加；起点可用 Reciprocal Rank Fusion：`score(d) = sum(1 / (c + rank_i(d)))`，其中 `c` 为实验参数。分数归一化后加权融合也需验证校准和稳定性。

Reranker 处理 `query + candidate`，改善已经召回的结果顺序；它无法找回不在候选集里的文档。若 Recall@k 低，优先查解析、过滤、嵌入和召回；候选覆盖高但最终答案弱，再查重排、上下文和生成。

## 父子块与邻居扩展

用小块检索定位，再取父段/章节或邻近块作为上下文。保持文档版本、权限与来源一致，合并重叠区间，设置每文档与总 token 上限。父段过大时只选命中周边及必要定义，避免一次扩展吞没预算。

适合操作手册、规范中“命中一句却缺例外条件”的问题。若原文自身缺信息，父块扩展也无能为力。

## 查询重写、Multi-query 与 HyDE

**重写**：结合最近上下文消解“它”“上面的版本”等指代，保留产品、时间、用户限定。存原始查询与改写，支持回放；不把未知信息补成确定事实。

**Multi-query**：生成有数量上限的语义变体，保留原查询，去重/融合候选。适合表达差异，代价是额外调用、噪声和延迟。新查询要保持否定、编号和时间边界；“不支持 X”不能改成“支持 X”。

**HyDE**：生成假设回答段落并嵌入，用来找到真实文档。假设文本可能有虚构事实，不能用作引用或写入事实记忆；最终答案只依赖真实检索证据。缩写/精确编号任务未必适合。

## 迭代检索、Corrective 与 Self-RAG

问题分解为可核查子问题，检索后判断“缺哪段证据”，仅在缺口存在时继续。设查询次数、轮数和成本上限，保存已检索片段与未解决缺口；相同查询无新增证据时停止。

工程中的“评价证据后再检索”可以是普通 Agentic RAG。论文 Self-RAG 包含训练过的反思标记机制，CRAG 有特定检索评价与校正设计；几行通用提示不能声称复现论文模型。需要准确复现时重新核对论文、代码、训练条件与评测设置。

## 图检索与 Microsoft GraphRAG

一般图增强检索：实体/关系匹配 → 图遍历或受限查询 → 找回原文证据。适合关系路径问题，前提是实体消歧、关系时效和来源质量足够。

Microsoft GraphRAG 进一步包含实体图与社区摘要；其 Global Search 针对跨语料主题，Local Search 结合实体及关联文本。两者不能简单等同于“用 Neo4j 加向量库”。比较局部问答与全局总结各自收益，同时测图抽取错误、增量维护、费用和摘要失真。

关系经模型抽取不自动成为事实。展示路径时附每条关键关系的原文和时间范围；涉及删除时同步清除派生关系和社区摘要。

## 来源

- [Hello Agents 第八章](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter8/第八章%20记忆与检索.md)：结构分块、MQE、HyDE 与记忆集成。
- [RAG 原始论文](https://arxiv.org/abs/2005.11401)：Dense retrieval 与生成模型结合。
- [HyDE 论文](https://arxiv.org/abs/2212.10496)：假设文档嵌入。
- [Self-RAG 论文](https://arxiv.org/abs/2310.11511)、[CRAG 论文](https://arxiv.org/abs/2401.15884)：特定反思/校正架构，不能等同任意提示循环。
- [Microsoft GraphRAG 文档](https://microsoft.github.io/graphrag/)：图索引、局部与全局检索。
- [LlamaIndex Production RAG](https://developers.llamaindex.ai/python/framework/optimizing/production_rag/)、[RRF](https://developers.llamaindex.ai/python/framework/integrations/retrievers/reciprocal_rerank_fusion/)、[Recursive Retriever](https://developers.llamaindex.ai/python/framework/integrations/retrievers/recursive_retriever_nodes/)：检索/生成表示分离、融合与父子块的实现参考。
- [LlamaIndex HyDE 及失败案例](https://developers.llamaindex.ai/python/examples/query_transformations/hydequerytransformdemo/)：歧义或缺少背景时，查询转换可能让检索变差。

选型表、故障定位和组合建议是工程综合；效果需要在用户语料上验证。
