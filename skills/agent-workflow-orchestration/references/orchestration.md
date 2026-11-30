# 编排、交接与恢复模式

## 自定义交接信封

```json
{
  "run_id": "run-17",
  "task_id": "research-1",
  "goal_revision": 3,
  "node_id": "source-b",
  "attempt": 1,
  "objective": "查证 B 产品的部署与费用信息",
  "constraints": ["结论附一手来源", "不执行购买"],
  "input_refs": ["artifact://requirements-v3"],
  "expected_output": "带来源与缺口说明的事实表",
  "allowed_tools": ["public-search", "public-fetch"],
  "budget": {"max_tool_calls": 8},
  "deadline": "2026-11-30T12:00:00Z"
}
```

这些字段是应用设计，预算数字仅作示例；服务端绑定身份、能力和资源范围。worker 返回 `status/artifact_refs/evidence_refs/unresolved/error`，主控校验当前版本、证据与成功条件后才提交节点成功。

## 并发归并

结果集合按节点 ID/尝试 ID 幂等合并；列表用稳定 ID 去重。计数器避免简单覆盖，应采用原子增量或从事件计算。模型生成文本冲突不要盲拼，保留来源并交给单一汇总节点仲裁。

用户 revision=4 取消 B 产品后，revision=3 的 worker 即使返回成功，也不能自动写回当前报告。可把其工件保存为历史证据，是否复用由当前任务范围和权限决定。

只取消 C 时，A/B 不必全部作废：主控比较子任务版本、输入 hash、当前约束、授权和验收条件，兼容才显式接纳为当前结果。对旧结果的兼容复用与旧 worker 直接覆盖当前状态是两件事。已经发出的外部操作独立对账，取消节点或改变根版本也不能删除未决操作记录。

读取共享存储不等于共享全部上下文。独立 Agent 的发现是候选证据；主控仍需核对跨来源冲突和根目标，不通过“多个 Agent 都同意”替代事实验证。

## 持久化和副作用边界

确定性或可重放计算可从 checkpoint 重算；外部写入需稳定操作 ID、外部幂等支持或对账。键在独立已提交步骤中生成，避免“生成随机键 → 写入外部 → 崩溃 → 生成新键重试”导致重复。

如系统采用事务 outbox，它解决本地状态与待投递事件的原子提交，消费端仍需去重。只有验证了具体服务的事务/幂等语义，才能描述实际保证，不能从架构名推出全链 exactly-once。

| 外部写状态 | 下一步 |
|---|---|
| outcome_unknown | 查询真实操作状态，进入 reconciling，不另建操作键 |
| committed | 核对资源归属、内容和目标版本，再关联已有工件 |
| not_committed | 只有后端明确证明未执行且支持安全重试时复用原键 |
| pending / still_unknown | 保留等待；无查询能力则人工核实，不把暂时查无结果当未执行 |

外部状态与任务成功分开：草稿存在但内容不满足当前目标，仍需修订和验收。

## 案例：三路研究后汇总

A、B、C 并行搜集，B 无来源，C 超时：

- 若全部必需：A 成功，B 待补证，C 按预算重试；根任务不能完成。
- 若允许部分报告：交付 A，B/C 明确缺口，不能生成不存在的来源。
- 用户取消 C：新 revision 取消 C 后续调度，在途结果视为旧范围；重新计算剩余成功条件。

验证最终报告中的每条引用可回查、B/C 缺口没有被隐藏、A 不因恢复重复执行副作用。流式/同步两个入口都要覆盖；生成器只有被实际消费才执行函数体。

## 来源

- [LangGraph Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)、[Fault tolerance](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)：持久状态、线程、重试和副作用边界。
- [Anthropic Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)：并行和动态主控/worker 模式。
- [Hello Agents 第十四章](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter14/第十四章%20自动化深度研究智能体.md)：研究计划、笔记、搜索与报告。教学正文与锁定源码存在顺序/并发差异，实际控制流要从源码和测试确认。

信封、归并规则和故障案例是工程综合，不依赖特定编排框架。
