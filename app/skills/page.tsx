import type { Metadata } from "next";
import Link from "next/link";
import { getLanguage, siteMetadata } from "../site";
import { agentSkills } from "./data";
import SkillGrid from "./SkillGrid";

export function generateMetadata(): Metadata {
	return siteMetadata(
		"Agent Skills · Zhejian Zheng",
		"Agent skills designed by Zhejian Zheng. Browse use cases, source files, and terminal installation instructions for reusable coding workflows.",
		"郑哲坚设计的 Agent Skills：可复用的编程工作流程、使用场景、源文件与终端安装说明。"
	);
}

const skillsCopy = {
	en: {
		eyebrow: "Reusable workflows for coding agents",
		intro: "A home for the skills I design for coding agents. What they do, when to use them, and how to bring them into your own workflow.",
		browse: "Browse the collection", notes: "Read my agent notes",
		fileLabel: "Inside a skill", fileIntro: "A task, a workflow, and a way to check the result.",
		fileRows: [["01", "When to use it"], ["02", "Instructions to follow"], ["03", "Checks before completion"]],
		collection: "AI Agent Engineering", published: "available skills",
		collectionIntro: "Workflows for architecture, RAG, context, memory, tools, orchestration, evaluation and training. Written for this project from Hello Agents, official documentation and research papers, with references included in each skill.",
		emptyTitle: "No skills published yet.",
		emptyBody: "I’m putting together the first entries. Each skill will include a use case, a terminal installation command, a usage example, and a link to its source.",
		emptyLink: "Explore the engineering notes",
		installNote: "Run the installation command from the local repository root containing the skills/ directory.",
		guide: "From this page to your terminal",
		steps: [
			{ title: "Choose a skill", body: "Read its purpose, instructions, and source to see whether it fits the task you have in mind." },
			{ title: "Install from your terminal", body: "From the local repository root, run the skill’s command and choose your coding agent. It installs the instructions and supporting files together." },
			{ title: "Use it in your agent", body: "Open your coding agent and follow the skill’s usage example. It guides the agent through the workflow." }
		],
		footer: "Designed, built & written by Zhejian Zheng", home: "Home", contact: "Contact"
	},
	zh: {
		eyebrow: "为编程 Agent 设计的可复用流程",
		intro: "这里整理我为编程 Agent 设计的 Skills：它们能做什么、适合什么任务，以及如何融入你自己的工作流程。",
		browse: "浏览 Skills", notes: "阅读 Agent 工程笔记",
		fileLabel: "一个 Skill 的组成", fileIntro: "明确任务、执行流程，以及核对结果的方法。",
		fileRows: [["01", "什么时候使用"], ["02", "按什么步骤执行"], ["03", "完成前如何核验"]],
		collection: "AI Agent Engineering", published: "个可用 Skill",
		collectionIntro: "覆盖架构、RAG、上下文、记忆、工具、编排、评估和训练。结合 Hello Agents、官方文档与论文，为本项目编写整理；每个 Skill 的参考文件均保留来源。",
		emptyTitle: "首批 Skills 正在整理中。",
		emptyBody: "目前还没有发布的条目。每个 Skill 都会附上使用场景、终端安装命令、使用示例和源码链接。",
		emptyLink: "先看看工程笔记",
		installNote: "安装命令请在包含 skills/ 目录的本地仓库根目录执行。",
		guide: "从页面到你的终端",
		steps: [
			{ title: "选择合适的 Skill", body: "先阅读用途、执行说明和源码，确认它适合你手上的任务。" },
			{ title: "在终端安装", body: "在本地仓库根目录执行对应命令，再选择使用的编程 Agent。安装时会一并包含执行说明和参考文件。" },
			{ title: "在 Agent 中使用", body: "打开你的编程 Agent，参考 Skill 的使用示例调用，让它按照约定的流程完成任务。" }
		],
		footer: "设计、构建与写作 · 郑哲坚", home: "首页", contact: "联系"
	}
} as const;

export default function SkillsPage() {
	const language = getLanguage();
	const copy = skillsCopy[language];

	return (
		<div className="field-page skills-page">
			<main id="main-content" tabIndex={-1} className="field-wrap">
				<header className="skills-hero">
					<div>
						<p className="field-meta">{copy.eyebrow}</p>
						<h1 className="field-display">Agent Skills<span aria-hidden="true">.</span></h1>
						<p className="skills-lead">{copy.intro}</p>
						<div className="skills-actions"><Link href="#ai-agent-engineering" className="btn-primary">{copy.browse}<span aria-hidden="true">↓</span></Link><Link href="/blog#category-agents" className="text-link">{copy.notes}<span className="link-arrow" aria-hidden="true">↗</span></Link></div>
					</div>
					<aside className="field-panel skill-file" aria-label={copy.fileLabel}>
						<div className="skill-file__bar"><span>SKILL.md</span><span aria-hidden="true">[ + ]</span></div>
						<p className="skill-file__intro">{copy.fileIntro}</p>
						<ol>{copy.fileRows.map(([number, title]) => <li key={number}><span aria-hidden="true">{number}</span>{title}</li>)}</ol>
					</aside>
				</header>

				<section id="ai-agent-engineering" className="skills-collection" aria-labelledby="collection-title">
					<div className="section-heading"><h2 id="collection-title">{copy.collection}</h2><p className="field-meta">{String(agentSkills.length).padStart(2, "0")} {copy.published}</p></div>
					<p className="skills-section-intro">{copy.collectionIntro}</p>
					{agentSkills.length > 0 && <p className="skills-install-note">{copy.installNote}</p>}
					{agentSkills.length > 0 ? (
						<SkillGrid skills={agentSkills} />
					) : (
						<div className="field-panel skills-empty">
							<span className="skills-empty__mark" aria-hidden="true">[ + ]</span>
							<div><h3>{copy.emptyTitle}</h3><p>{copy.emptyBody}</p><Link href="/blog#category-agents" className="text-link">{copy.emptyLink}<span className="link-arrow" aria-hidden="true">→</span></Link></div>
						</div>
					)}
				</section>

				<section className="skills-guide" aria-labelledby="skills-guide-title">
					<div className="section-heading"><h2 id="skills-guide-title">{copy.guide}</h2></div>
					<ol className="skills-steps">{copy.steps.map((step, index) => <li key={step.title}><span className="field-meta" aria-hidden="true">0{index + 1}</span><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
				</section>

				<footer className="home-footer"><span><span className="ascii-signoff" aria-hidden="true">[ EOF ] </span>{copy.footer}</span><div><Link href="/">{copy.home}</Link><Link href="/contact">{copy.contact}</Link><a href="https://github.com/Zhejian-Zheng">GitHub <span aria-hidden="true">↗</span></a></div></footer>
			</main>
		</div>
	);
}
