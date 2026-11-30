# 工具契约与故障案例

## 自定义结果封装

以下是应用层观察结构，不是 MCP 标准结果结构。MCP 的内容块和 `structuredContent` 可映射到这里：

```json
{
  "status": "partial",
  "data": {"items": [{"id": "doc-1", "title": "操作手册"}]},
  "error": {"code": "UPSTREAM_TIMEOUT", "retryable": true, "outcome": "read_only"},
  "source": {"service": "manual-search", "version": "v1"},
  "observed_at": "2026-11-30T10:00:00Z",
  "next_cursor": "opaque-cursor",
  "truncated": false
}
```

`partial` 指只有一部分请求完成；分页不一定是部分失败。游标应不可伪造，绑定身份、查询和有效期。`retryable` 只是建议，调用器还需检查剩余预算和副作用语义。

| 类别 | 调用器动作 |
|---|---|
| VALIDATION | 按字段修正一次或返回缺失输入，防止无效参数循环 |
| PERMISSION | 停止此动作并反馈缺的授权，不切换到未授权后端 |
| NOT_FOUND / EMPTY | 区分资源不存在、无权限隐藏和检索无匹配，按服务契约展示 |
| RATE_LIMIT / TRANSIENT | 安全时按重试预算、退避和 Retry-After 重试 |
| CONFLICT | 重新读取当前资源版本，重算变更，比较后再提交 |
| UNKNOWN_OUTCOME | 先查外部执行状态；不可幂等且无法对账时转人工处理 |
| INTERNAL | 保存 trace 和脱敏诊断，返回可理解的失败，不暴露凭据 |

## 写入工具

同一个操作意图具有稳定 `operation_id`，在调用前提交持久状态，重试始终复用；参数或目标版本改变则是新操作。外部服务不支持幂等时，采用预先分配资源 ID、唯一约束、对账或人工处理等实际可行方案，不能仅在本地写个键就宣称 exactly-once。

对编辑工具要求 expected revision/ETag，先读取再提交；冲突时回读。mtime+size 只能作弱变更信号，不能普遍替代内容版本。创建草稿、提交交易和对外发布分别定义权限与状态，不能用同一个“成功”混过去。

## 案例：天气与景点服务

景点查询成功，天气接口超时：返回景点的真实来源与天气暂不可用，规划中保留天气假设。不能构造占位坐标/天气作为真实结果。重试只针对天气请求，避免重复创建已成功的行程记录。

验证至少检查外部调用计数、输入参数、实际状态、结果来源与错误分类，而非仅匹配一句“请求失败”。

## 来源

- [MCP 2025-11-25 Tools 规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)：工具发现、调用、schema、结果与错误。接入时重新核对服务实际协商版本。
- [Anthropic Writing effective tools](https://www.anthropic.com/engineering/writing-tools-for-agents)：工具边界、返回信息、分页、错误及真实任务评估。
- [LangGraph Fault tolerance](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)：重试边界、至少一次执行及持久幂等键。
- [Hello Agents 第十章](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter10/第十章%20智能体通信协议.md)：协议概念与教学包装。其 A2A/ANP 示例包含模拟，不当作互操作合规证明。

上面的统一观察结构、错误分类和案例是工程设计。协议说明与 SDK 实现分开核对。
