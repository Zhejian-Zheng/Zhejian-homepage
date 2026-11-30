# A2A 官方规范、SDK 与多 Agent 编排研究

核对日期：2026-11-30（Asia/Shanghai）。本记录为中英博客准备一手证据，不是已经运行的 A2A 服务或 SDK 示例。研究采用 GitHub 官方连接器读取正式 tag 的正文、proto、SDK 源码与迁移说明，并打开官方 `latest`、`dev`、`v1.0.0` 规范网页对照。没有安装 SDK、调用付费服务、发送外部消息或执行真实远程 Agent。

文中“规范事实”表示来源明文规定；“工程建议/推论”表示结合这些约束设计应用，不能冒充 A2A 内置功能。官方材料本身有若干不一致，见最后的冲突表。

## 1. 版本基线：固定规范 v1.0.1，线上协商写 1.0

| 对象 | 本次核实的版本和含义 | 一手来源与阅读位置 |
|---|---|---|
| A2A 正式规范 | GitHub `releases/latest` 返回 **v1.0.1**，非预发布；GitHub 发布于 2026-05-28。release body 标题中的 2026-05-26 是变更记录日期，不应混写成 GitHub 发布日期。修复包括 HTTP binding 优先 `application/a2a+json`、错误映射及 TaskStatus 值。 | [v1.0.1 release](https://github.com/a2aproject/A2A/releases/tag/v1.0.1)，读取发布元数据与完整 release body。 |
| 规范的权威类型 | 采用 **v1.0.1 tag 的 `specification/a2a.proto`**，不是搜索摘要或随时变化的 main。规范 §1.4 指定 proto 为数据对象及请求/响应的权威定义，SDK 等派生形式应由它生成。 | [§1.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#14-normative-content)、[固定 proto](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto)。 |
| Wire 协议版本 | interface 的 `protocolVersion`、请求的 `A2A-Version` 使用 **Major.Minor：`1.0`**；patch 不参与兼容协商。规范固定 v1.0.1，并不意味着 header 写 `1.0.1`。空版本按 0.3 解释；不支持的版本应返回 `VersionNotSupportedError`。 | [§3.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#36-versioning)，L706–745。 |
| Python SDK | 正式 latest 为 **v1.4.0**，2026-11-30 发布；README 声明实现 A2A **1.0**，并有 **0.3 compatibility mode**，JSON-RPC、HTTP+JSON、gRPC 的 client/server 均在兼容表中。SDK 版本 1.4.0 不等于协议 1.4。 | [v1.4.0 release](https://github.com/a2aproject/a2a-python/releases/tag/v1.4.0)、[README Compatibility](https://github.com/a2aproject/a2a-python/blob/v1.4.0/README.md#-compatibility)。 |
| JavaScript SDK | 正式 latest 为 **v1.3.0**，2026-09-29 发布；README 声明实现协议 v1.0.0，提供三种 transport，gRPC 为 Node.js only；0.3 兼容层需要 opt in。不能由 SDK 1.3.0 推定它实现协议 1.3。 | [v1.3.0 release](https://github.com/a2aproject/a2a-js/releases/tag/v1.3.0)、[README Compatibility](https://github.com/a2aproject/a2a-js/blob/v1.3.0/README.md#compatibility)、[v0.3 backward compatibility](https://github.com/a2aproject/a2a-js/blob/v1.3.0/README.md#v03-backward-compatibility)。 |

**不要把文档导航当 release 证明。** v1.0.1 tag 的规范顶部仍显示 Latest Released Version 1.0.0；[官方 v1.0.0 网页](https://a2a-protocol.org/v1.0.0/specification/)是旧的固定对照；[latest](https://a2a-protocol.org/latest/specification/)与 [dev](https://a2a-protocol.org/dev/specification/) 是可变化的文档地址。本次读取 main proto 时，`AgentInterface.url` 注释已改为 HTTP 用 HTTPS、gRPC 用 `hostname:port`；v1.0.1 tag 尚为不同表述。因此博客明确写“以 v1.0.1 / 协议 1.0 为核对基线”，不要宣称 dev 内容就是最近正式规范。证据：[v1.0.1 顶部](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#agent2agent-a2a-protocol-specification)、[tag interface](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L334-L355)、[main interface](https://github.com/a2aproject/A2A/blob/main/specification/a2a.proto#L334-L356)。

## 2. A2A 是什么，编排还需要什么

**规范事实：** A2A 是独立 Agent 系统之间的通信与互操作标准，允许发现能力、交换文本/文件/结构化数据、委派和追踪任务；对端可以隐藏其内部记忆、状态、工具和推理实现。规范分为数据模型、抽象操作、协议绑定三层，标准绑定包括 JSON-RPC、gRPC、HTTP+JSON。来源：[§1–1.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#1-introduction)。

**规范事实：** 官方对比将 A2A 描述为 Agent 间合作，将 MCP 描述为 Agent 连接工具与资源；同一 Agent 可对外用 A2A、对内用 MCP。这里不应进一步断言“所有 MCP 工具都无状态”或“两者绝不可能包装彼此”，官方也讨论了将 Agent 能力作工具式暴露的情况。来源：[A2A and MCP 正文](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/topics/a2a-and-mcp.md#agent2agent-protocol)、[组合示意与末尾讨论](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/topics/a2a-and-mcp.md#a2a--mcp-complementary-protocols-for-agentic-systems)。

**工程推论：** A2A 可充当跨团队、跨运行时、跨框架编排的通信边，但下列内容需要编排器、业务服务或执行平台实现：DAG/依赖拓扑、路由与计划、并发额度、分支汇合、全局截止时间、业务验收、跨 Agent 全局状态、持久 checkpoint、业务副作用去重与补偿、预算和人工审批策略。该边界来自规范的操作集合和单个 Task 模型，而不是声称规范禁止上述实现。来源：[§3.1 操作全集](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#31-core-operations)、[Task proto](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L163-L184)。

**有约束，不代替策略：** A2A 要求逐请求认证、鉴权及访问范围隔离，但“谁可读哪个订单、能否付款、是否需要审批”的授权模型由 Agent 自己决定。不能把“协议不内置业务授权策略”写成“协议不管安全”。来源：[§7.3–7.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#73-client-authentication-process)、[§13.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#131-data-access-and-authorization-scoping)。

## 3. AgentCard：发现、接口选择与身份是三件事

规范列出三种发现渠道：`https://{server_domain}/.well-known/agent-card.json`、受管理的注册表/目录、预先配置的 URL 或内容。AgentCard 是能力和接入需求清单，不自动证明 Agent 可信、已获授权或胜任某项任务。前一句为规范事实，后一句是根据认证和签名独立存在作出的工程判断。来源：[§8.1–8.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#8-agent-discovery-the-agent-card)、[§8.4 签名](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#84-agent-card-signing)、[§7](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#7-authentication-and-authorization)。

v1.0.1 的具体字段必须以 proto 为准：

- `supportedInterfaces` 对应 required 的 `supported_interfaces`；每项声明 `url`、`protocolBinding`、`protocolVersion`，可选 `tenant`。标准 binding 字符串为 `JSONRPC`、`GRPC`、`HTTP+JSON`。第一项优先；客户端选择兼容接口并使用对应 URL，不应把一个 URL 配上另一接口的 binding 或版本。若声明 tenant，每次请求必须带该值。来源：[AgentInterface/AgentCard L334–398](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L334-L398)、[§8.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#83-protocol-declaration-requirements)。
- `version` 是 **Agent 自身版本**；`supportedInterfaces[].protocolVersion` 才是协议版本。`skills` 是描述性能力集合，不是依靠名称就能强制执行的业务参数 schema。来源：[AgentCard L361–398](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L361-L398)、[AgentSkill L435–454](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L435-L454)。
- `securitySchemes` 声明方案细节，`securityRequirements` 声明联系 Agent 的要求。协议支持 API key、HTTP auth、OAuth2、OIDC、mTLS 等方案；凭证通过对应方案在带外取得，再放在请求 headers/metadata 等协议位置。AgentCard 本身不替客户端签发凭证。来源：[security 字段 L380–383](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L380-L383)、[SecurityRequirement/SecurityScheme L495–517](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L495-L517)、[§7.3–7.5](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#73-client-authentication-process)。
- 流式、推送、认证后扩展卡均为 capability；未声明支持时对应操作应报指定错误。扩展卡能力位在 `capabilities.extendedAgentCard`，不是旧版根字段 `supportsAuthenticatedExtendedCard`。来源：[capabilities proto L411–420](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L411-L420)、[§3.3.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#334-capability-validation)、[迁移 A.2.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#a22-breaking-change-extended-agent-card-field-relocated)。
- 签名和缓存有各自规则；AgentCard 可用 JWS，签名前按 JCS 及字段 presence 语义规范化；客户端应遵守 HTTP 缓存，过期可用 ETag 条件请求。不要将可选签名写成所有 AgentCard 必须存在的字段。来源：[§8.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#84-agent-card-signing)、[§8.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#86-caching)。

工程建议：编排器对卡片、接口、签名/证书、目标网络地址建立信任策略，按 skill 描述初筛后仍验证实际输出；`skills`、`contextId`、`tenant` 均不能替代权限检查。依据为前述发现、认证和逐操作鉴权规定。

## 4. 数据对象与四类 ID

| 对象/标识 | 精确用途 | 一手来源 |
|---|---|---|
| `Message` | 一次通信；客户端发给服务端为 `ROLE_USER`，服务端发给客户端为 `ROLE_AGENT`。调用方自身即使是另一个 Agent，也不是因此就把发送角色改为 ROLE_AGENT。消息含一个或多个 Part，可选 task/context 关联。 | [Role/Message proto L244–277](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L244-L277)。 |
| `Task` | 服务端管理的有状态工作单元；包括 `id`、`contextId`、`status`、artifacts、history、metadata。不是整个跨 Agent 工作流的全局事务。后一句是编排层推论。 | [Task L163–184](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L163-L184)。 |
| `Artifact` | Task 的交付产物，`artifactId` 在该 Task 内唯一，包含至少一个 Part；任务成果应放 Artifact，不能仅依赖 transient 状态 Message。简单交互允许直接 Message 响应。 | [Artifact L279–293](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L279-L293)、[§3.7](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#37-messages-and-artifacts)、[§3.1.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#311-send-message)。 |
| `Part` | content 为 oneof：`text`、`raw`、`url`、`data`；`raw` 在 JSON 中为 base64；`data` 是任意 JSON value；另有 mediaType、filename、metadata。v1.0 不再用旧的 `{kind:'text'}` discriminator 或 `file:{uri:...}` 包装。 | [Part L221–242](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L221-L242)、[A.2.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#a21-breaking-change-kind-discriminator-removed)。 |
| `messageId` | 消息创建方生成的消息标识。服务端 MAY 用它识别重复消息，但 Send Message 幂等不是普遍保证。 | [Message L260–262](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L260-L262)、[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)。 |
| `taskId` / `Task.id` | 服务端新建 Task 时生成；请求携带 taskId 时必须指向已有 Task。客户端不能用自拟 taskId 创建 Task。终态 Task 不再接受继续消息。 | [§3.4.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#342-task-identifier-semantics)、[§3.1.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#311-send-message)。 |
| `contextId` | 逻辑分组多个任务和消息；服务端可以用它管理会话状态，也可以有过期策略。它不是对端必然保留全部上下文的承诺，不是跨所有 Agent 自动共享的记忆。后一解释是对规范 MAY 语义的推论。 | [§3.4.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#341-context-identifier-semantics)。 |
| JSON-RPC `id` | 该次 RPC 请求/响应的关联标识，在 RPC envelope 中；不等于 Message/Task/Context 的 ID，也没有业务去重含义。后半句根据分层字段用途推论，不能用相同 RPC id 期待 exactly-once。 | [§9.3–9.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#93-base-request-structure)、[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)。 |

多轮关联规则：只给 taskId 时服务端推导 contextId；两者都给时必须匹配；仅给 contextId 可在该上下文中发起新任务。客户端不应把 Agent A 发的 ID 默认拿去当 Agent B 已存在的任务/会话。前两句为规范事实，最后一句为对服务端作用域的工程建议。来源：[§3.4.1–3.4.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#34-multi-turn-interactions)。

JSON 使用 camelCase 字段名；枚举用 proto 中的名字，例如 `ROLE_USER`、`TASK_STATE_COMPLETED`。Python protobuf 属性使用 snake_case，JS SDK 的枚举在程序内可为数字，不能据此把 raw JSON 写成旧字符串 `user`/`completed`。来源：[§5.5](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#55-json-field-naming-convention)、[Python 迁移 §2](https://github.com/a2aproject/a2a-python/blob/v1.4.0/docs/migrations/v1_0/README.md#2-types)、[JS 迁移 §1.3](https://github.com/a2aproject/a2a-js/blob/v1.3.0/docs/migration-guide.md#13-enums-are-now-numeric)。

## 5. SendMessage、流式、订阅和推送

### 默认调用并非必然“先返回 Task，再后台处理”

v1.0.1 的 `SendMessageConfiguration.return_immediately` 默认 false：操作必须等待 Task 到达终态或 interrupted 状态才返回，并包括最新状态/产物。设 true 才在创建 Task 后立即返回，后续用 GetTask、SubscribeToTask 或 webhook 追踪。返回直接 Message 时该配置无效；流式操作及推送配置也不受此开关控制。来源：[proto L143–160](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L143-L160)、[§3.2.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#322-sendmessageconfiguration)。Python v1.4.0 的实际实现亦以 `blocking = not params.configuration.return_immediately` 传入聚合器：[handler L421–446](https://github.com/a2aproject/a2a-python/blob/v1.4.0/src/a2a/server/request_handlers/default_request_handler.py#L421-L446)。

注意：同一规范 §3.1.1 和 §3.3.3 仍有“立即返回”的笼统旧表述。此处采用字段的具体 MUST 语义并交叉核对 SDK，不忽略该文档矛盾。

### 三种追踪渠道

- **GetTask polling**：获取当前 Task 状态、artifacts、按配置返回的 history。historyLength 未设置是服务器默认量，不保证全历史；0 表示不返回历史；正数是最大消息数。来源：[§3.1.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#313-get-task)、[§3.2.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#324-history-length-semantics)。
- **SendStreamingMessage / SubscribeToTask**：JSON-RPC 和 HTTP+JSON 使用 SSE，gRPC 使用 server streaming。message-only stream 只含一个 Message；task lifecycle stream 先 Task 快照，再 status/artifact updates。订阅已有非终态 Task 的第一条必须是当前 Task 快照，避免 GetTask 后再订阅之间的状态缺口。事件按生成顺序发送，单个 stream 关闭不应改变其他 stream 或 Task 生命周期。来源：[§3.1.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#312-send-streaming-message)、[§3.1.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#316-subscribe-to-task)、[§3.5.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#352-streaming-event-delivery)、[§9.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#91-protocol-requirements)、[§10.7](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#107-streaming)。
- **Push notifications**：Agent 向注册的 webhook POST `StreamResponse`（oneof task/message/statusUpdate/artifactUpdate）；接收者验证来源和 task ID、成功接收返回 2xx，并幂等处理。规范只要求至少尝试发送一次，重试可实现也可在失败阈值后停止；这不是保证客户端必收到的“至少一次成功交付”，更不是 exactly-once。来源：[§4.3.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#433-push-notification-payload)、[§13.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#132-push-notification-security)。

**恢复边界：** 规范没有在上述消息结构与操作中承诺一个通用、持久的事件 cursor/重放日志，也不能保证断线期间的所有状态 Message 会补发；history 也可能不保留所有消息。重连应获取当前 Task 或重新订阅取得快照，校验产物和任务状态。SDK 或扩展可以增加更强的恢复功能，但那需要单独约定和测试。依据：[§3.7 L758–764](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#37-messages-and-artifacts)、[StreamResponse 与事件 proto](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L295-L322)、[SubscribeToTask 输入](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L748-L755)。

**不要以 EOF 判定成功。** 正文不同章节对 interrupted 时流是否关闭有不同表述；无论如何，网络断线或关闭连接不等于 Task completed。应读取/检查 TaskState 再推进编排依赖，见 §6 及冲突表。

### 可用于博客的 wire 示例

以下是**协议格式示意，使用保留的 example.com 域名和假数据，并非可直接调用的服务**；不依赖 SDK 版本。`metadata.workflowRunId` 是应用自定义字段，不是 A2A 标准字段。路径、字段及枚举来源：[proto SendMessage](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L19-L42)、[SendMessageRequest](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L648-L659)、[§11.4 示例](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#114-requestresponse-format)。

```http
POST /message:send HTTP/1.1
Host: research.example.com
Content-Type: application/a2a+json
A2A-Version: 1.0
Authorization: Bearer <out-of-band-token>

{
  "message": {
    "messageId": "msg-research-001",
    "role": "ROLE_USER",
    "parts": [{"text": "请找出三份官方资料，并交付带来源的结构化证据。"}]
  },
  "configuration": {
    "acceptedOutputModes": ["application/json"],
    "returnImmediately": true
  },
  "metadata": {
    "workflowRunId": "run-20261130-001"
  }
}
```

对应初始结果可以是 `{"task":{"id":"server-task-7","contextId":"server-context-2","status":{"state":"TASK_STATE_SUBMITTED"}}}`。这是 Task 已建立的确认，不能冒充已经拿到证据产物。若在 AgentCard interface 中声明 tenant，需要相应带上 tenant，不能从示例省略推断服务不分租户。来源：[Task/TaskState](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L163-L208)、[AgentInterface tenant](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L344-L354)。

## 6. 终态、补充输入与任务内授权

规范 TaskState 的四个终态为 `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED`、`TASK_STATE_REJECTED`；`TASK_STATE_INPUT_REQUIRED` 和 `TASK_STATE_AUTH_REQUIRED` 是 interrupted，不是成功或终态。submitted/working 为处理中；unspecified 不能当完成。来源：[TaskState L187–208](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L187-L208)。

- **缺业务输入：** input-required 时用新的 messageId、相同 taskId/contextId 回答缺失信息；不应新开不相关 Task 丢掉关联。关联与继续方式为规范事实；“新的 messageId”遵循每条消息独立身份的工程建议。来源：[§3.4.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#343-multi-turn-conversation-patterns)、[Message 标识](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L260-L270)。
- **缺执行授权/凭证：** auth-required 可以是调用 API 需要 token，也可以是破坏性操作需要人工批准。Agent 必须使用 Task、改为该状态，并通常在状态 Message 中解释需求。凭证默认应通过带外机制接收，除非带外或 extension 已约定 in-band 机制。带外授权完成后 Agent 可以自行继续，不要求客户端一定再发 Message。客户端可发消息协商、更正或拒绝，也可继续订阅、推送或 polling。来源：[§7.6–7.6.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#76-in-task-authorization)。
- **不是 HTTP 401 的替代名字：** 入站 A2A 请求的客户端认证在协议层处理；auth-required 是已经跟踪的 Task 为执行后续动作而请求授权。二者可以发生在不同时间，修复方式也不同。依据：[§7.3–7.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#73-client-authentication-process)与 [§7.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#76-in-task-authorization)。
- **跨 Agent 授权链：** 规范允许一个正在执行 Task 的 Agent 将请求继续上报给自己的 client，并将自身 Task 设为 auth-required；这不自动完成审批，也不授权把 token 写进所有 Agent 的普通文本。带内流经多个 Agent 会暴露凭证；应绑定请求方、必要时加密，只让原始请求 Agent 可用/可读。来源：[§7.6.2–7.6.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#762-in-task-authorization-client-responsibilities)。

**工程建议：** 编排器将 interrupted 映射为“等待用户输入/授权”，暂停依赖它的节点，记录等待原因和期限，并保留后续恢复路径。不要把所有非 working 状态都当完成；不要把授权问题简单交给模型“猜一个答案继续”。

## 7. 取消、重试与隐私安全

**CancelTask 是尝试。** 规范明确不保证取消成功，例如任务已完成或当前阶段不可取消；可能返回 TaskNotCancelableError。重复 CancelTask 在协议语义上幂等，已经取消并清理的任务也可能返回 TaskNotFoundError。这不意味着付款、发信等已经发生的外部副作用会被撤销。后一句为协议未提供补偿事务的工程推论。来源：[§3.1.5](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#315-cancel-task)、[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)。JS 官方 README 要求 executor 自己实现 cancelTask 并在工作单元间检查取消：[Task cancellation](https://github.com/a2aproject/a2a-js/blob/v1.3.0/README.md#task-cancellation)。

**客户端断线不等于取消。** 规范说明 Task 与单条 stream 生命周期独立；Python v1.4.0 的默认 handler 在客户端断线时继续后台消费和持久化事件。示例不能把关闭浏览器、SSE Abort 或本地超时说成远端工作肯定停止。来源：[§3.5.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#352-streaming-event-delivery)、[Python handler L503–519](https://github.com/a2aproject/a2a-python/blob/v1.4.0/src/a2a/server/request_handlers/default_request_handler.py#L503-L519)。

**SendMessage 自动重试有重复工作风险。** messageId 去重为 MAY；同一个 messageId 重发不能当跨实现 exactly-once 保证。工程上需在有副作用的业务入口持久化业务幂等键与请求指纹，保存已执行结果；超时后先查询已有 task，再决定能否重试。messageId、RPC id、业务幂等键用途分别记录。依据：[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)。这些幂等实现是建议，不是新标准 API。

**流式产物需要正确合并。** artifact update 中 `append` 为 true 时追加到同 artifactId，`lastChunk` 表示这个 artifact 的最后一块，不等于整个 Task 完成。重复 webhook 不能简单再次追加产生双份文本；需要应用约定的事件身份/序号/去重策略，或重取当前快照纠偏。前两句为 proto 事实，后半为工程建议。来源：[TaskArtifactUpdateEvent L308–322](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L308-L322)、[§4.3.3 接收端幂等要求](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#433-push-notification-payload)。

规范安全约束可归纳为：生产使用加密传输；逐请求鉴权和按调用者范围限制 Get/List/Cancel/Subscribe/推送配置；不能把猜中 taskId/contextId 当权限；输入和附件需验证及限额；webhook 调用方应检查 URL 防 SSRF，接收方必须验证真实性；凭证按秘密管理，敏感日志不得随意输出，需数据保留和删除机制。来源：[§7.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#71-protocol-security)、[§13.1–13.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#13-security-considerations)。

**工程建议：** 只向下游 Agent 发送完成子任务必要的字段；外部 Agent 返回的自然语言、文件和 URL 作为不可信输入处理，不能自动转成高权限指令；artifact 跨 Agent 传递前继续检查 ACL、数据用途和有效期。这是根据最小化暴露和授权边界作出的应用设计，不声称 A2A 已实现提示注入防护或内容安全沙箱。依据仍为 §13 的输入验证、授权和隐私要求。

## 8. 多 Agent 编排的可落地设计（应用设计）

以下整个小节是设计建议，不是 A2A 内置工作流 API。示例：用户要求“写一篇有来源的技术文章”，编排器安排资料 Agent 和实现核对 Agent 并行工作，再让撰稿 Agent 汇总，最后评审 Agent 检查；不引入付费运行条件。

1. **计划与注册：** 将用户原始目标、有效修订、验收条件、预算、deadline、节点依赖持久化在编排器；AgentCard 只用于选可兼容的执行方。
2. **建立每条边：** 每个下游 Agent 由编排器作为 A2A client 调用。新任务不带自造 taskId；收到后保存 `(agent identity, interface URL/binding/version, tenant, taskId, contextId)`。额外的 `workflowRunId`、nodeId、attempt、业务幂等键是自定义应用状态。
3. **并行与汇合：** 编排器控制两个分支并发；分别追踪终态和产物。HTTP 200/Task submitted/stream EOF 都不能触发成功汇合；只有 completed 且产物通过约定 schema/来源验收才能放行。
4. **结构化交付：** 可用 `Part.data` 交付证据清单，约定自有 schemaVersion、来源 URL、读取时间、证据段落、限制；下游收到后校验 schema 与权限。A2A 只规定 Part 数据容器，不为该业务 schema 背书。
5. **暂停与恢复：** input-required 请求用户补资料；auth-required 走安全授权渠道。只暂停受依赖影响的节点，持久化等待原因；恢复使用原 Task 关联，终态后的新修改新建 Task，必要时 referenceTaskIds 指向旧任务。
6. **失败与取消：** 给每个节点设重试类别/次数及 deadline；遇超时先查服务端状态。撤销 workflow 时逐个请求 cancel 并记录实际结果；已发生的业务写入按自有补偿/人工处理策略收敛。
7. **恢复与审计：** 编排器重启后读取自身 checkpoint 及服务端 Task 快照，重建尚未完成的边；日志记录状态变化和映射，敏感内容脱敏。不能仅用 LLM 会话摘要重建副作用状态。

这些建议依赖且不超出前述规范约束：[多轮关联 §3.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#34-multi-turn-interactions)、[Task 与 Part proto](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L163-L242)、[幂等 §3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)、[授权 §7.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#76-in-task-authorization)。

## 9. SDK 与官方 sample 的真实版本陷阱

Python v1.0 迁移将 Pydantic 类型改成 protobuf 类，构造 Part、枚举、字段检查都变了；推荐 `a2a.client.create_client()`；`send_message()` 迭代得到 `StreamResponse`，用 `HasField('task')` 等判断。不要把旧的 `Part(root=TextPart(...))`、`Role.user`、tuple event 返回形式搬进新版本。来源：[Python 迁移 §2](https://github.com/a2aproject/a2a-python/blob/v1.4.0/docs/migrations/v1_0/README.md#2-types)、[§7–8](https://github.com/a2aproject/a2a-python/blob/v1.4.0/docs/migrations/v1_0/README.md#7-client-creating-a-client)。

JS 迁移移除旧 A2AClient、旧 JSON-RPC 类型层与 core 对象 kind 字段；用 ClientFactory；程序内部枚举为生成类型，raw JSON 仍须 ProtoJSON 字符串名。SDK 内部 `AgentExecutionEvent.kind` 是另一层 wrapper，不能因此声称所有 kind 都被删除。来源：[JS 迁移 §1–2](https://github.com/a2aproject/a2a-js/blob/v1.3.0/docs/migration-guide.md#1-data-model-changes)、[§3.4](https://github.com/a2aproject/a2a-js/blob/v1.3.0/docs/migration-guide.md#L365-L385)。

**官方 samples 也需要逐个核对。** 本次固定读取 `a2aproject/a2a-samples` main commit `b7a2a689ff3a86e756386aa488e3f7b02a355590`（2026-11-23）。`samples/python/hosts/multiagent/host_agent.py` L183–204 仍用 `Role.user`、`Part(root=TextPart(...))`、`TaskState.completed` 等旧形式；同目录 pyproject 仅限制 `a2a-sdk>=0.3.0`。因此仅复制 sample 再安装最新 SDK 1.4.0，并不能证明示例可运行。这里只做源码兼容性判断，没有实际运行后声称报了某个错误。来源：[host_agent.py 固定 commit](https://github.com/a2aproject/a2a-samples/blob/b7a2a689ff3a86e756386aa488e3f7b02a355590/samples/python/hosts/multiagent/host_agent.py#L183-L204)、[pyproject.toml](https://github.com/a2aproject/a2a-samples/blob/b7a2a689ff3a86e756386aa488e3f7b02a355590/samples/python/hosts/multiagent/pyproject.toml)。

博客选择：优先展示版本明确的 wire 格式和标为应用设计的编排伪代码；若给 SDK 可运行程序，必须另做锁版本、依赖安装、真实服务端/客户端互操作测试，并明确该次验证环境。

## 10. 建议的十项验收用例（尚未运行）

| # | 场景 | 可检查的期望与证据 | 类型及依据 |
|---|---|---|---|
| 1 | 卡片同时列出 0.3/1.0 与多个 binding | 客户端按兼容能力选对 interface URL、version、tenant；不支持 1.0 时明确失败或按显式配置降级，不能静默改变必需功能。记录所选 interface。 | 规范与应用策略：[§3.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#36-versioning)、[§8.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#83-protocol-declaration-requirements)。 |
| 2 | 慢任务分别省略/启用 returnImmediately | 默认等 terminal/interrupted；true 在 Task 建立后返回并随后可 Get/Subscribe；未通过仅测很快完成任务得出默认行为。记录时间线和状态。 | 规范：[proto L155–160](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L155-L160)。 |
| 3 | input-required 后补充信息 | 原 Task 继续；只给 taskId 能推导 contextId；伪造不匹配 contextId 必须被拒绝；新的业务步骤不复活终态 Task。 | 规范：[§3.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#34-multi-turn-interactions)、[§3.1.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#311-send-message)。 |
| 4 | auth-required 需要带外 OAuth/人工批准 | 普通文本回答不被误当授权；授权在安全渠道完成后可继续；客户端无需依赖必定收到一次后续 Message 才更新。保留审批事件与 TaskState 证据。 | 规范及自有审批策略：[§7.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#76-in-task-authorization)。 |
| 5 | SSE 工作中断线、随后重新订阅 | 订阅首条为当前 Task；不把断线/EOF 当 completed；用当前快照补状态，不要求协议保证逐条重放断线期间 transient Message。 | 规范：[§3.1.6](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#316-subscribe-to-task)、[§3.7](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#37-messages-and-artifacts)。 |
| 6 | 同一 SendMessage 超时重试、webhook 重复/乱时到达 | 明确服务端是否实现 messageId 去重；业务副作用最多执行一次依赖自有幂等存储；artifact append 不被重复应用，状态可经 GetTask 收敛。保留请求指纹及业务写入记录。 | 协议限制与应用设计：[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)、[§4.3.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#433-push-notification-payload)。 |
| 7 | cancel 与 completed 并发、在不可撤销写入后 cancel | 正确处理 canceled/TaskNotCancelableError 等结果；上游不承诺已撤销外部效果；重复 cancel 不多执行补偿。 | 规范与补偿设计：[§3.1.5](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#315-cancel-task)、[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)。 |
| 8 | 用户 B 取得用户 A 的 taskId/contextId，并 Get/List/Subscribe/Cancel | 所有路径均按授权范围检查，不能通过 ID、过滤参数或订阅泄露 A 的存在、状态、产物；webhook 也不越权。 | 规范：[§13.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#131-data-access-and-authorization-scoping)。 |
| 9 | webhook 指向内网地址、伪造通知、敏感日志 | URL 验证阻止 SSRF；接收端校验来源与 taskId；token/个人数据不进入未保护日志；卡片/产物不泄露未授权信息。 | 规范安全条款及具体实现策略：[§13.2–13.4](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#132-push-notification-security)。 |
| 10 | 两个并行分支，一个失败/暂停，编排器随后重启 | 不将 partial 当全部成功；仅在所需节点 completed 且产物验收通过后汇合；重启基于 checkpoint 和远端 Task 对账，已有业务写入不重做。 | 应用设计，依据：[Task proto](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L163-L208)、[§3.3.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#331-idempotency)、[§3.7](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#37-messages-and-artifacts)。 |

以上是将来实施时的验收计划，**不是本次已通过的十项测试**。本次只有资料阅读、字段/版本交叉核对和本地文档检查。

## 11. 官方材料冲突及本次取舍

| 冲突 | 原始证据 | 本次取舍 |
|---|---|---|
| 最新 release 已 v1.0.1，但规范顶端徽标仍称 Latest 1.0.0 | [v1.0.1 release](https://github.com/a2aproject/A2A/releases/tag/v1.0.1)、[规范顶部](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#agent2agent-a2a-protocol-specification) | 正式版本由 release 元数据确认，正文固定 tag；wire 写 1.0。 |
| §3.1.1/§3.3.3 笼统“立即返回”，§3.2.2/proto 默认阻塞 | [§3.1.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#311-send-message)、[§3.3.3](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#333-asynchronous-processing)、[proto L155–160](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L155-L160) | 使用具体字段 MUST 和 SDK 实现，不宣称所有 SendMessage 都立即返回。 |
| §3.1.2 流在 terminal 关闭，§11.7 写 terminal/interrupted，§7.6.1 又建议带外授权时维持活跃 stream | [§3.1.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#312-send-streaming-message)、[§11.7](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#117-streaming)、[§7.6.1](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#761-in-task-authorization-agent-responsibilities) | 博客不承诺所有 interrupted 都立刻断流；以 TaskState 区分完成/等待，关闭后用 Get/Subscribe 收敛。具体 SDK 行为另测。 |
| REST SubscribeToTask，proto HTTP annotation 为 GET，正文 §11.3.2 为 POST | [proto L74–82](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L74-L82)、[§11.3.2](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#1132-task-operations) | Python v1.4.0 和 JS v1.3.0 均同时注册 GET/POST；JS 注释明确解释此冲突。可用抽象 SubscribeToTask 名称；若给 HTTP 方法须注明所用 SDK。证据：[Python routes L83–89](https://github.com/a2aproject/a2a-python/blob/v1.4.0/src/a2a/server/routes/rest_routes.py#L83-L89)、[JS routes L370–396](https://github.com/a2aproject/a2a-js/blob/v1.3.0/src/server/express/rest_handler.ts#L370-L396)。 |
| 正文仍可见旧枚举/旧字段示例，但 §5.5 和 proto 已规范 ProtoJSON | [§5.5](https://github.com/a2aproject/A2A/blob/v1.0.1/docs/specification.md#55-json-field-naming-convention)、[Part/Role proto](https://github.com/a2aproject/A2A/blob/v1.0.1/specification/a2a.proto#L221-L277) | raw JSON 使用 camelCase、ROLE_USER、TASK_STATE_*、无旧 kind；不要无检查复制任一示例。 |
| samples 的旧类型和宽松依赖可能被最新 SDK 打破 | [固定 sample](https://github.com/a2aproject/a2a-samples/blob/b7a2a689ff3a86e756386aa488e3f7b02a355590/samples/python/hosts/multiagent/host_agent.py#L183-L204)、[其依赖](https://github.com/a2aproject/a2a-samples/blob/b7a2a689ff3a86e756386aa488e3f7b02a355590/samples/python/hosts/multiagent/pyproject.toml) | 使用对应迁移指南并锁版本；未经实际运行不标可运行。 |

## 12. 博客建议反例与叙述顺序

建议依次说明“一个跨团队委派场景 → A2A 负责的边界 → 卡片/任务/产物 → 一次真实 wire 调用 → 编排器如何并行、等待、恢复 → 版本与安全反例”。反例可直接使用本记录证据：

1. “接入 A2A，就自动获得 DAG、全局记忆和 exactly-once”——分别指出操作模型、contextId 的 MAY、SendMessage 去重的 MAY。
2. “SendMessage 永远立即返回 Task”——用 returnImmediately 默认 false 与字段级规范纠正。
3. “SSE 结束 / HTTP 200 / lastChunk=true 就算 workflow 成功”——分别区分连接、请求、artifact 与 Task 四个层次。
4. “input-required 和 auth-required 都把答案补回聊天就行”——区分业务输入和带外授权，展示审批链而不传播 token。
5. “拿 contextId 就能跨 Agent 自动共享上下文”——用 ID 作用域映射、显式最小信息传递及 ACL 解释。
6. “cancel 成功发出就代表一切撤销”——使用竞态和不可逆副作用场景。
7. “官方 sample + 最新安装命令一定可运行”——使用实际旧 sample/最新迁移对照，且清楚标明本次未运行。

以上叙述安排与反例写法属于编辑建议；相关事实已在各节附固定一手来源。
