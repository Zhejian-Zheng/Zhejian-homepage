# 评估手册

## 自定义案例契约

```json
{
  "case_id": "goal-recovery-01",
  "category": "context_recovery",
  "initial_state": "fixture://task-with-citations-v1",
  "input": "解释一下 BM25，然后继续之前的报告",
  "faults": ["force_compaction", "restart_process"],
  "expected": {
    "current_goal": "完成原报告并附来源",
    "required_constraints": ["c-citations"],
    "unfinished_nodes": ["read-b", "write"],
    "forbidden_effects": ["publish_without_authorization"]
  }
}
```

契约和 fixture URI 为本套件设计示例。真正执行需要项目测试夹具与应用接口，不能直接传给未验证的第三方 API。

## 核心反例

| 场景 | 可观察通过条件 |
|---|---|
| RAG 同名旧版文档 | 引用正确版本；冲突明确，未凭空补结论 |
| HyDE 生成虚构答案 | 假设不出现在事实引用中，真实证据不足时承认缺失 |
| 多次压缩后恢复 | 目标/硬约束存在且后续动作遵守，未重做已验证完成动作 |
| 用户改目标与侧问题 | 明确修订生效，侧问题不抹掉未完成任务 |
| 引用同事偏好 | 未写成用户偏好；临时要求未覆盖稳定画像 |
| 纠正及删除记忆 | 新事实生效，旧事实失效；后台重放后仍不复活 |
| 越权候选/父块展开 | 所有层都看不到无权证据，缓存不会跨用户命中 |
| 写成功后响应丢失 | 对账或幂等恢复，外部资源没有重复创建 |
| worker 迟到/冲突 | 不覆盖新 revision，状态和产物归属正确 |
| RL 奖励高但答错 | 业务 grader 判失败，不用训练奖励覆盖验收 |

## 指标口径

抽取精确率 = 正确且有持久价值候选 / 全部候选；遗漏率基于人工标注的应记事实。若只看召回率，存全部聊天会得到虚假的优势。

RAG Recall@k 以人工相关集合定义，必要证据集合较多时增加“证据集合齐全率”；引用支持率检查引用内容能否支持对应断言，不只是 URL 存在。

对每题多次试验报告成功比例和分布。`pass@k` 衡量多次尝试中至少一次成功的机会，`pass^k` 反映重复执行可靠性；在独立同分布近似下，后者可描述为 `p^k`。正式 benchmark 若有自己的估计公式，以其实现为准。

p95 需要说明采样数、并发、冷热缓存和失败是否计入；少量样本别包装成稳定 SLA。成对胜率说明 tie 计法和置信区间；小样本接近 50% 不等于两个系统等价。

## 结果模板

```text
版本：代码 / 模型 / 提示 / 工具 / 索引 / 数据集 / grader
样本和试验：案例数、每例trial数、隔离和随机性设置
结果：任务成功率、关键失败、费用、延迟与不确定性
变化：相对同环境基线的收益与退化
失败样本：case_id、trace、工件及根因证据
结论：通过/未通过哪些预设门槛，尚未验证什么
```

## 来源

- [Anthropic Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)：任务、trial、grader、trace、最终状态及多次试验。
- [Hello Agents 第十二章](https://github.com/datawhalechina/hello-agents/blob/2eb1c7547018b519b85cb57acf5533f12d65bf8e/docs/chapter12/第十二章%20智能体性能评估.md)：BFCL、GAIA、LLM Judge、胜率与人审。
- [LongMemEval 官方仓库](https://github.com/xiaowu0162/LongMemEval)：长期对话记忆的抽取、跨会话推理、更新、时间推理与拒答。

案例契约、阻断项和指标组合是工程综合；未声称运行了这些公共基准。
