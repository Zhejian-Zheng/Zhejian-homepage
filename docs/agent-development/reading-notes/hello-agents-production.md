# Hello Agents：协议、训练、评估与综合案例阅读记录

研究日期：2026-11-30。仓库固定版本：`2eb1c7547018b519b85cb57acf5533f12d65bf8e`。

本记录为根任务制作 Agent 开发 skills 提供证据。`原文/源码事实` 与 `工程综合建议` 分开；未运行教程的联网服务、训练或评估，没有复现性能数字。全文为自行概括，未复制整章。章节图像未逐张检查，部分安装流水与游戏前端代码只浏览结构。

## 阅读覆盖

| 章节 | 阅读范围 | 选读源码 |
|---|---|---|
| 10 智能体通信协议 | 10.1–10.6 正文；核心示例；习题作为边界清单 | weather MCP server、简单 A2A 示例 |
| 11 Agentic-RL | 11.1–11.6 理论/数据/奖励/训练/评估正文；分布式和部署概览；数学公式为教学表达，不作为算法实现规范 | 奖励函数和模型评估示例 |
| 12 智能体性能评估 | BFCL、GAIA、LLM Judge、Win Rate、人审的正文、组件与局限；报告输出为示例而非实验事实 | Win Rate 示例 |
| 13 智能旅行助手 | 数据模型、角色、协作、MCP、直接 API、降级；前端概览 | 完整 trip_planner_agent.py |
| 14 自动化深度研究 | TODO→执行→报告、状态/笔记、搜索、引用、服务拆分、流式事件 | 完整 orchestrator、search、notes |
| 15 赛博小镇 | NPC、短/长期记忆、关系、批量缓存、后端状态/日志；Godot 场景及交互正文，长 GDScript 只浏览职责 | 完整 agents.py、state_manager.py |
| 16 毕业设计 | 选题、文档、测试、示例交付与贡献约束正文 | Notebook 示例只浏览结构 |
| Extra09 | 全文工具、提示词、上下文、Trace 设计经验 | 未检查外部 MyCodeAgent 仓库 |

## 10：工具协议与 Agent 协作边界

来源：[第十章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter10/%E7%AC%AC%E5%8D%81%E7%AB%A0%20%E6%99%BA%E8%83%BD%E4%BD%93%E9%80%9A%E4%BF%A1%E5%8D%8F%E8%AE%AE.md)。

原文事实：MCP 连接工具/资源；A2A 围绕任务与产物组织智能体交互；ANP 讨论发现与路由。框架按协议实现、Tool 包装、Agent 集成分层。工具发现得到名称、描述、参数 schema，再转成模型可用工具；多个服务器加命名前缀避免碰撞。资源与提示模板也属于 MCP 能力。

重要边界：10.1.3 明说 ANP 是自研概念模拟；10.3.2 明说 A2A 教学采用模拟协议思想、继承 SDK 部分功能。MCP 与 function calling 互补，前者连接基础设施，后者是模型生成调用的方式。不能由此推出所有多 Agent 都必须 A2A、ANP，或只要使用包装器就完整遵守协议。

源码：[天气 MCP server](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter10/14_weather_mcp_server.py) 对 HTTP 使用 10 秒 timeout、raise_for_status，再解析字段；外层统一捕获异常转 JSON 错误。[A2A calculator](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter10/07_SimpleA2AAgent.py) 演示代码直接执行 `skills` 字典函数，不证明网络互操作性。

工程综合建议：工具 skill 应要求根据已装 SDK 的真实 schema 接入；验证连接/发现/参数/结果/故障五段。由运行时实施授权、超时、并发与副作用控制，模型描述不能替代这些检查。不要沿用教程的“某目录/发布网站是官方”等时效性表述；到协议官方文档复核传输与认证规范。

## 11：应用工程与模型后训练分开

来源：[第十一章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter11/%E7%AC%AC%E5%8D%81%E4%B8%80%E7%AB%A0%20Agentic-RL.md)。

原文事实：区分预训练、SFT、奖励、RL；SFT 学习目标输出/交互示例，RL 从采样结果和奖励更新策略。教学用 GSM8K、Qwen3-0.6B 与 TRL 演示。SFT 数据有 prompt/completion，RL 数据有 prompt/ground_truth；应分别评估格式、答案与效率。奖励可考虑正确、长度和步骤，但原文也承认步骤奖励可能诱导冗余、长度惩罚可能抑制必要推理。

源码：[02_reward_functions.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter11/02_reward_functions.py) 区分创建奖励配置与调用 MathRewardFunction 测试，并示例答案提取/比较；[07_model_evaluation.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter11/07_model_evaluation.py) 很多实际评估调用处于注释状态。它打印的“预期结果”不是实测结果。

工程综合建议：把训练作为按需独立分支，先以追踪/评估排除工具、数据、检索、上下文问题；错误归因到策略且有数据/奖励/算力时才设计训练。定义训练/验证/测试隔离、数据去重、可执行环境和 reward hacking 测试。区分单轮数学 GRPO 演示与真实多步工具轨迹训练。教程声称的显存、时间、准确率与“必须先 SFT”“GRPO 更好”等不能写成无条件保证；应以目标模型、真实 TRL 版本、实验结果为准。

## 12：评估需要产物和轨迹两层证据

来源：[第十二章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter12/%E7%AC%AC%E5%8D%81%E4%BA%8C%E7%AB%A0%20%E6%99%BA%E8%83%BD%E4%BD%93%E6%80%A7%E8%83%BD%E8%AF%84%E4%BC%B0.md)。

原文事实：BFCL 面向函数调用，GAIA 面向跨工具/文件/浏览等综合任务，生成数据用 LLM Judge、成对胜率与人工验证。组件拆成 Dataset、Evaluator、Metrics 再包装成 Tool。除了准确度，还测响应时间、token、恢复和协作。正文承认当前 SimpleAgent 是基础复现，主要测试基础类别，其文本工具标记不等同模型原生调用。

工程综合建议：skill 应先让用户任务形成验收集，覆盖正常、歧义、无证据、超时、授权、并发、长会话和恢复；固定模型/提示/工具/数据版本；记录每例完整可观测轨迹与成本。公开基准作为补充能力检查，不能替代业务验收。对于 BFCL/GAIA 的题目规模、类别、答案归一化与官方匹配细节，直接读官方指定版本实现；不要复制教材的简化语义等价例子作为自己的评分器。

源码：[09_data_generation_win_rate.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter12/09_data_generation_win_rate.py) 以 3 个题、20 次对比演示并硬编码质量阈值，输出注释是示例。工程上应增加样本量、独立人审、盲化来源、随机 A/B 顺序和位置互换，明确 tie 计法、置信区间及评委偏好。接近 50% 的胜率不自动证明质量相当，尤其参考题缺 solution 而生成题有 solution 时评委输入不对称。

## 13：多角色设计不能替代真实数据和状态隔离

来源：[第十三章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter13/%E7%AC%AC%E5%8D%81%E4%B8%89%E7%AB%A0%20%E6%99%BA%E8%83%BD%E6%97%85%E8%A1%8C%E5%8A%A9%E6%89%8B.md)。

原文事实：请求→验证模型→景点/天气/酒店→规划→响应；嵌套数据模型统一外部服务差异。三个检索角色共享 MCP 对象，规划角色整合结果。Unsplash 直接由服务调用，因为这个确定步骤无需模型选择。加载进度在教程中是模拟进度。

源码：[trip_planner_agent.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter13/helloagents-trip-planner/backend/app/agents/trip_planner_agent.py) 顺序调用四个 Agent，并由原始 TripRequest 再构造最终规划输入。异常/解析失败调用 `_create_fallback_plan`，后者生成占位景点和接近北京的固定坐标。该模式不能进入面向用户的真实推荐而没有明确的合成/降级标记。

工程综合建议：只在职责、上下文、权限或并行收益可测时拆 Agent。教学特定 SimpleAgent“一次只执行一工具”不是通用拆分理由。输入 schema 校验之后仍需语义验证：日期覆盖、预算算术、经纬度来源、工具查询失败状态。失败返回不确定/部分结果，禁止把占位内容包装成真实推荐。MCP 共享连接不自动意味着跨请求 Agent 历史也可共享；单例 Agent 若保留消息需额外隔离。

## 14：TODO 与笔记是状态设计，不能仅写成提示词

来源：[第十四章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter14/%E7%AC%AC%E5%8D%81%E5%9B%9B%E7%AB%A0%20%E8%87%AA%E5%8A%A8%E5%8C%96%E6%B7%B1%E5%BA%A6%E7%A0%94%E7%A9%B6%E6%99%BA%E8%83%BD%E4%BD%93.md)。

原文事实：规划输出 title/intent/query，再搜索、总结、保存来源，最终综合报告；NoteTool 保存任务和结论，ToolAwareSimpleAgent 监听工具事件，搜索层做来源去重、长度预算与错误处理。

源码：[services/search.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter14/helloagents-deepresearch/backend/src/services/search.py) 将工具返回的文本通知转成空结果/notice 结构；[services/notes.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter14/helloagents-deepresearch/backend/src/services/notes.py) 让已有 note 先 read 再 update，初次 create 后复用 note_id；[agent.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter14/helloagents-deepresearch/backend/src/agent.py) 以 SummaryState、TodoItem、stream_token 关联进度与产物。

静态核对发现两处需要 skill 提醒的差异（未执行复现）：

- 正文称严格顺序无并发；锁定源码 `run_stream` 为每个 TODO 建 Thread，借 Queue 汇总事件。
- `run()` 调用含 yield 的 `_execute_task(...)` 却未消费返回迭代器，依 Python 生成器语义，该分支不会运行函数体；流式分支有 for 迭代。应在实现/验收时用可观测搜索调用数与任务状态验证实际执行。

工程综合建议：任务状态机需要 planned/running/completed/failed/skipped/blocked 等真实状态、依赖、版本、来源与可重复恢复点。实现重启恢复必须从持久化任务读取并跳过已验证完成步骤；仅写 NoteTool 不等同可恢复工作流。引用由证据 ID/URL 驱动，搜索摘要与来源全文分开，AI 搜索答案也作为待验证证据。

## 15：对话日志不是已提取的用户长期记忆

来源：[第十五章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter15/%E7%AC%AC%E5%8D%81%E4%BA%94%E7%AB%A0%20%E6%9E%84%E5%BB%BA%E8%B5%9B%E5%8D%9A%E5%B0%8F%E9%95%87.md)。

原文事实：短期对话连续性与长期历史检索组合；各 NPC 的角色/状态分开。背景台词定时批量生成并缓存，用户发起互动实时单独生成。该批量模式专门针对背景内容，不适合替代个体实时回复。

源码：[backend/agents.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter15/Helloagents-AI-Town/backend/agents.py) 按 NPC 建 MemoryManager，user_id 是 NPC 名；保存玩家与 NPC 两条消息到 working 类型，metadata 有 player_id/session_id，检索调用没有 player_id 过滤。只存 metadata 不能据此证明用户隔离，也不能从这段源码证明所有对话已自动进入 episodic 长期记忆。正文也把多人支持列为未来扩展。

源码：[backend/state_manager.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter15/Helloagents-AI-Town/backend/state_manager.py) 的定时 async 方法里直接调用同步 batch generator。工程上要核对耗时 LLM 是否阻塞事件循环，设置执行器/并发上限与取消策略。

工程综合建议：用户长期记忆 skill 必须补上候选事实抽取、speaker/subject 区分、scope、有效时间、来源消息 ID、去重/冲突/修订/撤销、删除与检索隔离。完整日志是原始证据，可检索记忆是经审核/规则处理后的表示。NPC 好感度这种产品状态不能当作真实用户心理或授权事实。

## 16：交付必须可重现

来源：[第十六章正文](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter16/%E7%AC%AC%E5%8D%81%E5%85%AD%E7%AB%A0%20%E6%AF%95%E4%B8%9A%E8%AE%BE%E8%AE%A1.md)。

原文事实：要求可运行脚本/Notebook、依赖、README、示例与测试；按真实问题选题，选择性整合能力。共创目录的命名/5 MB 限制属于该仓库贡献规则。

工程综合建议：skill 的交付模板应包含输入假设、配置、架构选择、最小可运行路径、失败复现、验收结果与未验证内容。不要把教程贡献约束写成所有 Agent 项目的全局规则，也不要隐含授权替用户发 PR、训练或部署。

## Extra09：有用经验与不可直接照搬的规则

来源：[Extra09](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/Extra-Chapter/Extra09-Agent%E5%BA%94%E7%94%A8%E5%BC%80%E5%8F%91%E5%AE%9E%E8%B7%B5%E8%B8%A9%E5%9D%91%E4%B8%8E%E7%BB%8F%E9%AA%8C%E5%88%86%E4%BA%AB.md)。

原文经验：从最小闭环逐步演进；工具区分 success/partial/error；空结果与执行错误分开；内容截断保留完整回查路径；读后修改并用乐观并发控制；CONFLICT 后重新读；保留失败轨迹；提示词单变量比较；Summary 与当前 TODO 焦点分离。

工程综合建议：以上可转换为可操作指令，但该文“System Prompt 不超过1000 token”“到80%压缩”“3次失败熔断”等是作者项目经验，应该参数化并评估。mtime+size 不等于强内容版本，可按系统选版本/哈希。安全性不能靠提示词。也不要把用户/工具内容制作的摘要升级为 system 权威；原始用户当前指令、可变目标与系统边界应保持真实来源及优先级。文中新闻故事未独立核验，不作为本套技能事实依据。

## 建议进入 skill 套件的决策与场景

1. 架构/编排：固定流程、单 Agent、多角色按证据选择；每个任务输入、产物、状态与验收契约。
2. 工具/协议：schema、错误类别、部分结果、超时预算、副作用幂等、授权与失败后纠错。
3. 上下文/目标：权威目标与验收存独立结构状态，压缩摘要有 provenance，当前焦点每轮重建，用户变更可修订 goal_version。
4. 长期记忆：原始日志→候选→验证/去重→修订→提交→按 scope 检索；包含明确删除路径。
5. 评估/观测：端到端产物与过程指标、故障注入、长任务与跨会话反例；公开基准不能代替业务测试。
6. 后训练（可选）：完成错误归因后才采集训练轨迹、奖励与资源预算；不能把记忆检索同模型参数训练混为一谈。

适合前向验证的具体用户任务：旅行查询 API 超时仍要给真实部分结果；三个研究子任务中一个无来源，报告应标缺口而非生成引用；NPC 用户B不能读取用户A的对话；修改文件遇版本冲突应重新读；对话中用户把目标从“总结资料”改为“实现代码”，状态可正确修订；RL 平均奖励上升但业务验收下降时应拒绝声称模型改进。
