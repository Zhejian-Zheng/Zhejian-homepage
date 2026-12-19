"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "./components/language";
import { LocalizedDate, LocalizedPostSummary, LocalizedPostTitle } from "./blog/localizedPostText";
import { approvalNoteSlug, selectedBuildSlugs } from "./home-data";
import profileImg from "@/app/images/profile.webp";
import journeyImg from "@/app/images/world_exploring/mount-fuji.webp";
import verifiedClock from "@/app/images/sidecar/verified.png";
import reopenedClock from "@/app/images/sidecar/reopened.png";

export type HomePostPreview = {
	slug: string;
	title: string;
	summary: string;
	publishedAt: string;
};

const homeCopy = {
	en: {
		name: "Zhejian Zheng", alias: "郑哲坚", role: "Backend engineer & AI agent developer",
		intro: "I build distributed systems and Sidecar, an agent that uses Android apps. In both, I work on recovering from timeouts without writing the same data twice.",
		work: "View projects", notes: "Read blog", location: "Ningbo and Sydney",
		selected: "Selected projects", caseStudy: "Project notes",
		sidecar: "Sidecar follows plain-language instructions on Android. It logs the intended action before each tap, then checks the screen to verify the result.",
		timeout: "If a write times out, Sidecar asks for a human check. I simulated a timeout after a successful write. Resuming left just one entry.",
		architecture: "Architecture", test: "Test case",
		clock: "Set an alarm", device: "Google Clock on Android · One emulator run", compare: "Compare screenshots",
		set: "After setup", reopened: "Reopened",
		setResult: "The new 11:58 PM alarm is on.",
		reopenedResult: "11:58 PM stayed on. The 8:00 AM alarm stayed off.",
		orderFlow: "An Anchor program holds funds in escrow on Solana. A Kafka consumer uses idempotent writes to retry failed Postgres updates without duplicating events.",
		repoReview: "A code review agent indexes a repository and runs local checks. It ranks findings by risk and links each one to source files and verification commands.",
		lab: "Experiment", experiment: "What stopped the duplicate write?",
		experimentIntro: "I restored the same pending tool call three times. The model always replied “done”. Compare the recorded decisions to see what actually changed.",
		readExperiment: "Read the experiment", replay: "Local test replay", choose: "Choose a decision to see cumulative writes",
		explanations: ["Rejected. The tool never ran, even though the reply said “done”.", "Approved. The tool wrote draft D7 to the list and to SQLite.", "Approved again. The list grew, but SQLite skipped the duplicate primary key."],
		reply: "Scripted reply", writes: "List entries", rows: "SQLite rows",
		skillsIntro: "I keep the instructions I reuse when building and testing agents here.",
		skillsLink: "Explore Agent Skills", skillsTitle: "AI Agent Engineering",
		skillsBody: "Choose an architecture, test retrieval, check tool permissions or plan how to resume a task. Each skill includes its source and an install command.",
		latest: "Latest writing", allNotes: "All posts",
		about: "From Ningbo to Sydney",
		aboutBody: "I grew up in Ningbo and moved to Sydney at fifteen. I studied computer science at UNSW. Away from the screen, I like to keep a record of the places in between.",
		aboutLink: "More about me", contact: "Have a question about a project or a note?", contactLink: "Get in touch",
		footer: "Designed, built and written by Zhejian Zheng"
	},
	zh: {
		name: "郑哲坚", alias: "Zhejian Zheng", role: "后端工程师 · AI Agent 开发者",
		intro: "我做分布式后端，也在开发能操作 Android 应用的 Sidecar。我关心的是，超时后怎样恢复任务，才能避免重复写入。",
		work: "查看项目", notes: "阅读博客", location: "宁波与悉尼",
		selected: "精选项目", caseStudy: "项目记录",
		sidecar: "Sidecar 按自然语言指令操作 Android 应用。每次点击前，它先记录要做的事，操作后再读一次屏幕，核对结果。",
		timeout: "如果点了「保存」却迟迟没收到响应，Sidecar 会暂停，请人核对。我在测试里模拟了写入成功后超时的情况，恢复任务后仍然只有一条记录。",
		architecture: "架构笔记", test: "恢复测试",
		clock: "设置闹钟", device: "Google 时钟 · Android 模拟器单次实测", compare: "切换实测截图",
		set: "设置完成", reopened: "重开应用",
		setResult: "新设的 23:58 闹钟已开启。",
		reopenedResult: "23:58 仍然开启，原来的 08:00 闹钟保持关闭。",
		orderFlow: "用 Anchor 在 Solana 上托管资金。Kafka 消费者用幂等键写入 Postgres，写入失败后可以重放事件，避免重复记账。",
		repoReview: "让 Agent 为代码仓库建立索引，运行本地检查，再按风险排列审查结果。每条结论都附上文件位置和验证命令。",
		lab: "技术实验", experiment: "工具执行了两次，谁挡住了重复写入？",
		experimentIntro: "我把同一条待审批的工具调用恢复了三次，模型的预设回复都是「done」。切换审批记录，看看数据到底写了几次。",
		readExperiment: "阅读实验笔记", replay: "本地实验回放", choose: "选择审批记录，查看累计写入结果",
		explanations: ["拒绝后，工具没有执行。回复里的「done」并不能证明写入成功。", "第一次批准，工具把草稿 D7 分别写入列表和 SQLite。", "再次批准，列表多了一条。SQLite 检测到主键重复，跳过了这次插入。"],
		reply: "预设回复", writes: "列表条数", rows: "SQLite 行数",
		skillsIntro: "开发和测试 Agent 时，我把常用的工作步骤写成了可复用的指令。",
		skillsLink: "浏览 Agent Skills", skillsTitle: "AI Agent Engineering",
		skillsBody: "从选架构、测检索效果到检查工具权限、设计任务恢复，每个 Skill 都附有源文件和安装命令。",
		latest: "最新博客", allNotes: "全部文章",
		about: "从宁波到悉尼",
		aboutBody: "我在宁波长大，十五岁来到悉尼，后来在新南威尔士大学读计算机科学。离开屏幕，我也用照片记下沿途的风景。",
		aboutLink: "更多关于我", contact: "对项目或文章有疑问，欢迎来聊。", contactLink: "联系我",
		footer: "设计、开发与写作均由郑哲坚完成"
	}
} as const;

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
	return <span className="link-arrow" aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

// Cumulative counts from the article's ScriptedModel experiment. No tools run in the browser.
const trials = [
	{ en: "Reject", zh: "拒绝", writes: 0, rows: 0 },
	{ en: "Approve", zh: "批准", writes: 1, rows: 1 },
	{ en: "Approve again", zh: "重放再批准", writes: 2, rows: 1 }
] as const;

function ApprovalReplay() {
	const { language } = useLanguage();
	const copy = homeCopy[language];
	const [selected, setSelected] = useState(trials.length - 1);
	const { writes, rows } = trials[selected];
	return (
		<section className="home-feature" aria-labelledby="approval-title">
			<Link className="feature-link" href={`/blog/${approvalNoteSlug}`}>
				<span className="feature-topic">{copy.lab} · OpenAI Agents SDK</span>
				<h2 id="approval-title">{copy.experiment}</h2>
				<p>{copy.experimentIntro}</p>
				<span className="text-link">{copy.readExperiment}<Arrow /></span>
			</Link>
			<fieldset className="replay">
				<legend className="sr-only">{copy.choose}</legend>
				<div className="replay-heading"><span>{copy.replay}</span><code>{'post_review("D7")'}</code></div>
				<div className="replay-steps">
					{trials.map((trial, index) => (
						<label key={trial.en}>
							<input type="radio" name="approval-trial" checked={selected === index} onChange={() => setSelected(index)} />
							<span>{trial[language]}</span>
						</label>
					))}
				</div>
				<output aria-live="polite" aria-atomic="true">
					<span className="replay-result">
						<span>{copy.reply}<code>done</code></span>
						<span>{copy.writes}<code>{writes}</code></span>
						<span>{copy.rows}<code>{rows}</code></span>
					</span>
					<span className="replay-explanation">{copy.explanations[selected]}</span>
				</output>
			</fieldset>
		</section>
	);
}

function ClockEvidence() {
	const { language } = useLanguage();
	const copy = homeCopy[language];
	const [stage, setStage] = useState<"set" | "reopened">("reopened");
	const result = stage === "set" ? copy.setResult : copy.reopenedResult;
	return (
		<figure className="clock-evidence">
			<Image src={stage === "set" ? verifiedClock : reopenedClock} unoptimized alt={`${copy.clock} · ${copy[stage]}`} />
			<figcaption>
				<strong>{copy.clock}</strong>
				<span>{copy.device}</span>
				<fieldset>
					<legend className="sr-only">{copy.compare}</legend>
					{(["set", "reopened"] as const).map(key => (
						<label key={key}>
							<input type="radio" name="clock-stage" checked={stage === key} onChange={() => setStage(key)} />
							<span>{copy[key]}</span>
						</label>
					))}
				</fieldset>
				<output aria-live="polite">{result}</output>
			</figcaption>
		</figure>
	);
}

function SelectedProjects() {
	const { language } = useLanguage();
	const copy = homeCopy[language];
	return (
		<section id="selected-builds" className="work-section" aria-labelledby="projects-title">
			<div className="section-heading"><h2 id="projects-title">{copy.selected}</h2></div>
			<article className="sidecar-project">
				<div className="sidecar-copy">
					<h3>Sidecar</h3>
					<p>{copy.sidecar}</p>
					<p>{copy.timeout}</p>
					<div className="project-links">
						<Link href={`/blog/${selectedBuildSlugs.sidecar}`}>{copy.architecture}<Arrow /></Link>
						<a href="https://github.com/Zhejian-Zheng/sidecar">GitHub<Arrow diagonal /></a>
						<a href="https://github.com/Zhejian-Zheng/sidecar/blob/9a28e63/tests/test_harness.py#L69-L79">{copy.test}<Arrow diagonal /></a>
					</div>
				</div>
				<ClockEvidence />
			</article>
			<div className="project-grid">
				<article className="project-card">
					<h3>Solana OrderFlow</h3>
					<p>{copy.orderFlow}</p>
					<div className="project-links">
						<Link href={`/blog/${selectedBuildSlugs.orderFlow}`}>{copy.caseStudy}<Arrow /></Link>
					</div>
				</article>
				<article className="project-card">
					<h3>GitHub Repo Review Agent</h3>
					<p>{copy.repoReview}</p>
					<div className="project-links">
						<Link href={`/blog/${selectedBuildSlugs.repoReview}`}>{copy.caseStudy}<Arrow /></Link>
						<a href="https://github.com/Zhejian-Zheng/GitHub-Repo-Review-Agent">GitHub<Arrow diagonal /></a>
					</div>
				</article>
			</div>
		</section>
	);
}

export default function HomeClient({ latestNotes }: { latestNotes: HomePostPreview[] }) {
	const { language } = useLanguage();
	const copy = homeCopy[language];
	return (
		<div className="home-page">
			<main id="main-content" tabIndex={-1} className="home-main">
				<div className="field-wrap">
					<section className="home-hero">
						<div className="hero-copy">
							<h1 className="hero-title">{copy.name}<span lang={language === "zh" ? "en" : "zh-CN"}>{copy.alias}</span></h1>
							<p className="hero-byline">{copy.role}</p>
							<p className="hero-intro">{copy.intro}</p>
							<div className="hero-actions">
								<Link href="#selected-builds" className="btn-primary">{copy.work}</Link>
								<Link href="/blog#note-index" className="text-link">{copy.notes}</Link>
								<a href="https://github.com/Zhejian-Zheng" className="text-link">GitHub<Arrow diagonal /></a>
							</div>
						</div>
						<figure className="hero-portrait">
							<div className="portrait-image">
								<Image src={profileImg} alt={copy.name} fill priority sizes="(max-width: 719px) 100vw, (max-width: 1264px) 46vw, 552px" className="object-cover" />
							</div>
							<figcaption>
								<svg viewBox="0 0 56 12" width="56" height="12" fill="none" stroke="currentColor" aria-hidden="true">
									<circle cx="4" cy="8" r="2.5" /><path d="M7 8Q28 -5 49 8" strokeDasharray="3 3" /><circle cx="52" cy="8" r="2.5" />
								</svg>
								{copy.location}
							</figcaption>
						</figure>
					</section>

					<SelectedProjects />

					<ApprovalReplay />

					<section id="agent-skills" className="home-skills-section" aria-labelledby="home-skills-title">
						<div className="section-heading"><div><h2 id="home-skills-title">Agent Skills</h2><p>{copy.skillsIntro}</p></div><Link href="/skills" className="text-link">{copy.skillsLink}<Arrow /></Link></div>
						<Link href="/skills#ai-agent-engineering" className="field-panel field-record-link skills-teaser group">
							<div><h3>{copy.skillsTitle}</h3><p>{copy.skillsBody}</p></div>
							<div className="skills-teaser__file"><span className="field-meta">SKILL.md</span><span className="field-arrow" aria-hidden="true">↗</span></div>
						</Link>
					</section>

					<section id="latest-notes" className="notes-section">
						<div className="section-heading"><h2>{copy.latest}</h2><Link href="/blog#note-index" className="text-link">{copy.allNotes}<Arrow /></Link></div>
						<div className="note-list">{latestNotes.map(post => <Link key={post.slug} href={`/blog/${post.slug}`} className="note-row group"><span className="field-meta"><LocalizedDate date={post.publishedAt} /></span><div><h3><LocalizedPostTitle slug={post.slug} title={post.title} /></h3><p><LocalizedPostSummary slug={post.slug} summary={post.summary} /></p></div><Arrow diagonal /></Link>)}</div>
					</section>

					<section className="personal-section">
						<div className="personal-image"><Image src={journeyImg} alt={language === "zh" ? "落日下隔水远望的富士山" : "Mount Fuji across the water at sunset"} fill sizes="(max-width: 767px) 90vw, 480px" className="object-cover" /></div>
						<div><h2>{copy.about}</h2><p>{copy.aboutBody}</p><Link href="/about" className="text-link">{copy.aboutLink}<Arrow /></Link></div>
					</section>

					<section className="contact-section"><p>{copy.contact}</p><Link href="/contact" className="contact-cta">{copy.contactLink}<Arrow diagonal /></Link></section>
					<footer className="home-footer"><span><span className="ascii-signoff" aria-hidden="true">[ EOF ] </span>{copy.footer}</span><div><a href="https://github.com/Zhejian-Zheng">GitHub <Arrow diagonal /></a><a href="mailto:zj.zheng1@gmail.com">Email <Arrow diagonal /></a></div></footer>
				</div>
			</main>
		</div>
	);
}
