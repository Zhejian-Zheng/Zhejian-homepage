import type { Language } from "../components/language";

type LocalizedText = Record<Language, string>;

export type AgentSkill = {
	slug: string;
	name: LocalizedText;
	summary: LocalizedText;
	useCase: LocalizedText;
	usage: LocalizedText;
	sourceUrl: string;
	installCommand: string;
};

// List only the owner's skills, with source links and installation commands that
// resolve locally until their files are published to the remote repository.
const skill = (entry: Omit<AgentSkill, "sourceUrl" | "installCommand">): AgentSkill => ({
	...entry,
	sourceUrl: `/skills/${entry.slug}`,
	installCommand: `npx skills add . --skill ${entry.slug}`
});

export const agentSkills: AgentSkill[] = [
	skill({
		slug: "agent-architecture",
		name: { en: "Agent Architecture", zh: "Agent 架构选型" },
		summary: { en: "Choose between a model call, a workflow, ReAct and plan execution, with a clear task contract.", zh: "从任务契约出发，选择单次模型调用、固定工作流、ReAct 或计划执行。" },
		useCase: { en: "Starting an agent application or deciding whether an existing workflow needs more autonomy.", zh: "开发新的 Agent 应用，或判断现有流程是否需要增加自主决策能力。" },
		usage: { en: "Use $agent-architecture to read the existing implementation and choose the simplest architecture that meets my task's success criteria.", zh: "使用 $agent-architecture，先读取现有实现，再根据任务的成功条件选择最小可行架构。" }
	}),
	skill({
		slug: "agent-rag-design",
		name: { en: "RAG Design", zh: "RAG 方案设计" },
		summary: { en: "Compare chunking, hybrid search, reranking, query transformations, parent-child retrieval and GraphRAG.", zh: "按问题选择分块、混合检索、重排、查询变换、父子块检索与 GraphRAG。" },
		useCase: { en: "Building document question answering or diagnosing missing evidence, wrong versions and weak retrieval.", zh: "构建文档问答，排查证据缺失、版本混淆和检索效果不佳。" },
		usage: { en: "Use $agent-rag-design to design and evaluate retrieval for manuals with error codes, tables, version history and access controls.", zh: "使用 $agent-rag-design，为包含错误码、表格、历史版本和访问权限的手册设计检索与对照评估。" }
	}),
	skill({
		slug: "agent-context-engineering",
		name: { en: "Context & Goal Management", zh: "上下文与目标保持" },
		summary: { en: "Persist goals and constraints, assemble context within budget, and verify compaction and recovery.", zh: "持久保存目标与约束，控制上下文预算，并校验压缩和中断恢复。" },
		useCase: { en: "Long tasks that lose early requirements, drift after summaries or need to resume across sessions.", zh: "长任务遗忘早期要求、摘要后偏离目标，或需要跨会话继续执行。" },
		usage: { en: "Use $agent-context-engineering to diagnose goal drift and test recovery after repeated compaction and a process restart.", zh: "使用 $agent-context-engineering，诊断目标漂移，并验证多次压缩和进程重启后的恢复。" }
	}),
	skill({
		slug: "agent-long-term-memory",
		name: { en: "Long-term Memory", zh: "对话长期记忆" },
		summary: { en: "Extract sourced memories from conversations, then reconcile, retrieve, correct and delete them.", zh: "从对话提取有来源的记忆，处理作用域、冲突、纠正、召回与删除。" },
		useCase: { en: "Personalization across sessions, with reliable speaker attribution, preference updates and forgetting.", zh: "实现跨会话个性化，同时正确区分说话主体、偏好更新与遗忘请求。" },
		usage: { en: "Use $agent-long-term-memory to distinguish stable preferences from one-off requests, quoted statements and corrections.", zh: "使用 $agent-long-term-memory，区分稳定偏好、一次性要求、引用他人和用户纠正。" }
	}),
	skill({
		slug: "agent-tools-and-mcp",
		name: { en: "Tools & MCP", zh: "工具与 MCP 集成" },
		summary: { en: "Define tool contracts and validate MCP discovery, results, permissions, retries and side effects.", zh: "定义工具契约，验证 MCP 发现、结果、权限、重试与副作用。" },
		useCase: { en: "Connecting external tools and handling pagination, timeouts, partial results and unknown write outcomes.", zh: "接入外部工具，处理分页、超时、部分结果以及结果未知的写入。" },
		usage: { en: "Use $agent-tools-and-mcp to inspect the real service API and implement a diagnosable tool integration with safe retries.", zh: "使用 $agent-tools-and-mcp，核对真实服务接口，实现可诊断且能安全重试的工具集成。" }
	}),
	skill({
		slug: "agent-workflow-orchestration",
		name: { en: "Workflow & Multi-agent Orchestration", zh: "工作流与多 Agent 编排" },
		summary: { en: "Design task states, worker handoffs, concurrent result merging, cancellation and durable recovery.", zh: "设计任务状态、协作交接、并发归并、取消与持久恢复。" },
		useCase: { en: "Tasks with dependencies, parallel workers, human input or external actions that must survive interruption.", zh: "任务存在依赖、并行协作、人工输入，或外部动作需要在中断后正确恢复。" },
		usage: { en: "Use $agent-workflow-orchestration to design a long-running research workflow and test cancellation, late results and crash recovery.", zh: "使用 $agent-workflow-orchestration，设计长程研究流程，验证取消、迟到结果和崩溃恢复。" }
	}),
	skill({
		slug: "agent-evaluation",
		name: { en: "Agent Evaluation", zh: "Agent 评估" },
		summary: { en: "Measure real task outcomes with versioned cases, graders, traces and repeated trials.", zh: "用版本化案例、评分器、轨迹和多次试验，衡量真实任务结果。" },
		useCase: { en: "Comparing agent changes, tracing failures and setting quality, cost and latency release thresholds.", zh: "比较 Agent 改动、追踪失败原因，并设定质量、成本和延迟门槛。" },
		usage: { en: "Use $agent-evaluation to build a representative task set, inspect actual artifacts and compare the candidate with a fixed baseline.", zh: "使用 $agent-evaluation，建立代表性任务集，检查实际工件，并与固定基线对照。" }
	}),
	skill({
		slug: "agent-training-optimization",
		name: { en: "Agent Training & Optimization", zh: "Agent 训练优化" },
		summary: { en: "Decide when SFT, preference optimization or RL is warranted, then define data, rewards and evaluation.", zh: "判断何时值得使用 SFT、偏好优化或 RL，并定义数据、奖励与验收。" },
		useCase: { en: "Evaluation points to a model policy bottleneck after retrieval, context and tool failures have been ruled out.", zh: "评测确认瓶颈来自模型策略，且已排除检索、上下文和工具故障。" },
		usage: { en: "Use $agent-training-optimization to assess whether training is justified and design a small experiment with isolated evaluation.", zh: "使用 $agent-training-optimization，判断是否需要训练，并设计带独立评测的小规模实验。" }
	})
];
