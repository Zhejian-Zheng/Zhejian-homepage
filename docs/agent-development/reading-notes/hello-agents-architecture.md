# Hello Agents 基础、范式与框架研读记录

研究日期：2026-11-30。固定版本：`2eb1c7547018b519b85cb57acf5533f12d65bf8e`。下文是独立归纳，未复制教材正文；“工程建议”是阅读后的综合判断，不声称是教材原话或已运行验证的结论。

## 阅读范围与证据

| 材料 | 实际阅读范围 | 对技能编写的作用 |
|---|---|---|
| [第1章 初识智能体](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter1/第一章%20初识智能体.md) | 1.1–1.5 开发正文与旅行助手循环；习题浏览 | 任务环境、感知行动循环、Workflow 与 Agent 区分 |
| [第2章 智能体发展史](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter2/第二章%20智能体发展史.md) | 目录和2.5总结，历史细节、ELIZA逐行代码未通读 | 仅作背景，不据此编写生产代码 |
| [第3章 大语言模型基础](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter3/第三章%20大语言模型基础.md) | 3.2.1提示、3.2.2分词、3.2.4选型、3.3.2幻觉；其余目录浏览，Transformer推导未通读 | token预算、模型能力与成本、RAG/工具验证边界 |
| [第4章 智能体经典范式构建](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter4/第四章%20智能体经典范式构建.md) | 4.1–4.5全文与示例代码、习题 | ReAct、Plan-and-Solve、Reflection 的实现与边界 |
| [第5章 基于低代码平台的智能体搭建](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter5/第五章%20基于低代码平台的智能体搭建.md) | 5.1选型、各平台优势与局限、n8n知识库与Agent配置/存储限制、5.6；未逐张核对UI截图或完整复现四个平台 | 平台与纯代码取舍；内存demo与持久化区分 |
| [第6章 框架开发实践](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter6/第六章%20框架开发实践.md) | 6.1–6.6全文与示例，习题 | 对话协作、消息驱动、角色扮演、显式状态图 |
| [第7章 构建你的Agent框架](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter7/第七章%20构建你的Agent框架.md) | 7.1–7.6全文与示例，习题 | 模型适配、消息/配置、Agent接口、工具注册、链式/并行工具 |
| [Extra05 AgentSkills解读](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/Extra-Chapter/Extra05-AgentSkills解读.md) | 全文，包括其明确标注的假想协议与命令 | Skills提供操作知识、MCP提供连接；渐进式加载 |
| [Extra08 如何写出好的Skill](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/Extra-Chapter/Extra08-如何写出好的Skill.md) | 全文 | 短入口、按需参考、脚本适用边界；以当前宿主skill-creator为实际格式依据 |

另直接读取了6个配套源码文件全文，未安装依赖或调用模型/搜索付费API：

- [ReAct.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter4/ReAct.py)：循环、解析、工具分发、步数上限。
- [Plan_and_solve.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter4/Plan_and_solve.py)：计划列表解析、原问题/完整计划/历史/当前步骤重注入。
- [Reflection.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter4/Reflection.py)：临时轨迹、最后执行结果、反思与修订循环。
- [my_simple_agent.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter7/my_simple_agent.py)：对话历史、文本工具标记解析、工具迭代上限、流式输出。
- [my_calculator_tool.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter7/my_calculator_tool.py)：AST白名单算式解释器。
- [my_advanced_search.py](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/code/chapter7/my_advanced_search.py)：后端可用性、主备搜索、错误返回。

## 可直接转成开发指令的结论

### 任务建模先于框架选择

教材事实：第1章用任务性能、环境、执行器、传感器描述任务，区分部分可观察、随机、动态、序贯环境。Workflow规定路径，Agent根据观察选择路径；第6章进一步比较显式控制与对话协作。

工程建议：技能先生成一页任务契约：目标、成功可观察条件、输入输出、可调用工具、允许的副作用、延迟/成本预算、哪些信息未知。对稳定业务规则用确定性校验，对不确定信息搜集开放有限决策空间。需求是“定时拉数→规则计算→发报表”时，不应默认引入自主多Agent。

### 范式选型矩阵

| 方案 | 从教材可确认的机制 | 适用触发 | 技能应补的失败路径 |
|---|---|---|---|
| 直接模型调用/基础对话 | 输入+历史→回答，可选工具 | 一次性转换、抽取、简单问答 | schema失败、上下文超限、无法回答 |
| ReAct | 每轮观察反馈给下一轮，工具选择可改变 | 路径未知、实时信息、环境反馈重要 | 最大步数/总时间/预算、重复动作、未知工具、空观察、解析失败 |
| Plan-and-Solve | 一次生成步骤，逐步执行；每步带原目标、全计划、历史、当前步骤 | 可分解、依赖明确、多步骤产物 | 计划为空或步骤类型错误、依赖失败、过期计划、重规划 |
| Reflection | 执行→评审反馈→修订，有轮数上限 | 产物质量可检验且能承受延迟 | 反馈没有外部证据、自我认可、越改越差、收益停止 |
| 显式状态图 | 节点读取/更新状态，条件边分支或回环 | 审批、恢复、复杂分支与可审计流程 | 节点重试与副作用、状态版本、恢复、终止 |
| 多Agent对话 | 角色分工、通信与终止规则 | 工作可拆分且专门角色确有收益 | 信息串线、角色越界、冲突仲裁、消息/成本爆炸 |

来源：第1章1.4、第4章4.2–4.4、第6章6.1–6.5、第7章7.4。技能采用混合时解释哪个组件负责哪类决策，给一个最小基线用于比较。

### 上下文中怎样守住原始目标

教材事实：第4章执行器每步构造四项上下文：原问题、全计划、历史执行结果、当前步骤。Reflection各阶段同样带原始任务。第6章CAMEL初始提示包含自身角色、合作方角色、共同目标、通信约束。

工程建议：这些结构是防漂移起点，不能写成“保证不会丢失目标”。把用户目标和用户批准的后续变更保存为有版本的外部状态；每轮上下文从状态重建，而不只依赖递归摘要。计划只是达成目标的手段：工具反馈改变事实时可重规划，用户明确改目标时更新版本。每个子任务保留目标ID、允许范围、验收产物；汇总时对照根目标逐项验收。

对“顺便解释一下这个错误”这类中途问题，先判断它是在澄清主任务、修改约束，还是明确取消/替换任务；单次问题不应自动覆盖根目标。压缩需保留目标、约束、已完成证据、未完成项、关键决定及来源，丢弃可重新获取的大体积工具原文。

### 框架边界

教材事实：AutoGen以团队对话组织协作；AgentScope案例使用MsgHub、结构化模型和并发收集决策；CAMEL用互补角色与初始提示；LangGraph用状态/节点/边，示例存在`InMemorySaver`。第7章将Message、Config、Agent和工具注册分层，并将Memory/RAG等包装为工具。

工程建议：技能按“要解决的控制问题”选框架，不按品牌排名；不要把某章当时的最新版、模型型号、平台价格写死到持久skill。原生API兼容性不等于能力完全一致，接入时验证工具调用、结构化输出、流式、错误、用量与token限制。简单项目不必照教材新建自己的框架。工具抽象可以统一调用，状态存储的事务、并发和权限仍需独立设计。

### 工具可靠性最小契约

教材事实：第4、7章工具包含名称、用途描述、参数定义及执行；未知工具与搜索错误有返回；第7章支持主备搜索、串联上下文、线程池并行。

工程建议：每个工具都定义输入/输出schema、成功/业务失败/暂时失败、超时、权限和副作用。调用前确定性校验，读取结果后再决策；参数格式正确不能证明调用被授权或业务语义成立。可安全重试的只读/幂等操作才能自动重试，写操作需幂等键和执行结果核对。并行仅用于独立任务，结果归属由调用ID连接，不以自然语言位置猜测。观察保留来源、时间及状态，不能让外部网页正文变成高优先级指令。

## 教学示例不能直接升级成生产保证

以下是静态阅读发现，未进行远程运行测试；写skill时应把改进项表述为工程要求或待验证项。

1. **格式不是安全边界。** 第1/4章用正则解析Action；第7章SimpleAgent按逗号、等号拆参数，不能正确覆盖含逗号的字符串、嵌套JSON等。优先核对模型原生tool call/schema，应用层仍验值。
2. **自评不是验收。** `Reflection.py` 在反馈包含“无需改进”时停止，不能由此证明代码正确；需要测试/事实证据/人工标准，保留上一个已验证产物。
3. **低温不是确定性保证。** 教材把低温与稳定输出关联，可以用于降低采样波动；不能据此承诺服务端跨次完全复现或答案事实准确。
4. **schema不是完整业务规则。** 第6章女巫示例只有字段类型，没有在展示的模型中实现禁止同时用药等跨字段验证。语义约束由确定性代码维护。
5. **内存不是持久化。** 第6章示例`InMemorySaver`与第5章Simple Memory/Vector Store不能作为跨进程恢复证据；需选择持久后端并用重启测试验证。
6. **失败不能装成成功。** 第4章执行器把空模型输出写入历史并继续。第7章正文ToolChain不检查业务失败字符串就交给下游；不能用于真实交易链。应使用类型化结果与失败分支。
7. **主备不等于结果融合。** `my_advanced_search.py`按顺序选择首个“可用”字符串，空列表也可能得到非空标题字符串；这不是语义质量评选或hybrid检索融合。需要看原始结果集合，校验数量与证据相关性。
8. **AST白名单仍需输入边界。** 示例解释器对不支持节点可能返回None、广泛except吞掉原因；还需限制长度/深度/数值与算子并明确错误，不只换掉eval就宣称安全完备。
9. **框架名称不证明能力。** 第6章对MsgHub持久化等能力有概括性描述，但展示代码不足以证明具体版本满足恢复保证；若skill使用具体SDK，必须回到锁定版本官方文档/源码核对。
10. **SKILL格式以宿主为准。** Extra05列出一些可选frontmatter与假想命令，Extra08又有不同约束；采用当前Codex skill-creator支持的字段。Extra05中的生态日期、token降幅、厂商支持概述不作长期事实。脚本执行的输入输出与日志仍消耗上下文，不能写“零token成本”。

## 建议对应的 skill 产物

可和根agent的RAG、记忆、上下文研究合并为以下模块：

- **Agent架构与工作流**：任务契约、基线、范式选择、状态转换与终止。
- **工具与协议集成**：schema、授权/副作用、超时重试、幂等、外部内容边界、MCP接入后的具体能力核查。
- **多Agent协作**：仅在独立边界有收益时启用，任务/消息schema、共享与私有状态、冲突合并、根目标验收。
- **评估与上线**：把工具选择、参数、路径、证据、最终结果、成本和恢复分别检测；公共榜单仅作参考，用业务数据集比较单Agent基线。

单个技能的可审阅输出应至少包括：所选方案与淘汰理由、数据/状态契约、最小执行流程、主要失败分支、可实际执行的验收方法、来源与版本。文档模板/伪代码必须明确标注，未经真实SDK验证的代码不宣称能直接运行。
