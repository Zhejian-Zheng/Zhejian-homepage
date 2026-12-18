"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AsciiTrace from "./components/AsciiTrace";
import { useLanguage } from "./components/language";
import { LocalizedDate, LocalizedPostSummary, LocalizedPostTitle, LocalizedTag } from "./blog/localizedPostText";
import { approvalNoteSlug } from "./home-data";
import profileImg from "@/app/images/profile.webp";
import journeyImg from "@/app/images/world_exploring/mount-fuji.webp";

export type HomePostPreview = {
	slug: string;
	title: string;
	summary: string;
	publishedAt: string;
	tags: string[];
};

const homeCopy = {
	en: {
		name: "Zhejian Zheng", alias: "郑哲坚", role: "Software engineer and technical writer",
		intro: "I build backend systems and Sidecar, an agent that uses Android apps. If it taps Save and the screen stays still, is it safe to tap again?",
		work: "View projects", notes: "Read notes", location: "Ningbo and Sydney",
		experiment: "What stopped a duplicate review?",
		experimentIntro: "I restored the same checkpoint three times. Two approvals put two entries in a list and just one row in SQLite.",
		readExperiment: "Read the experiment", replay: "Local test replay", choose: "Inspect a recorded decision",
		reply: "Scripted reply", writes: "List entries", rows: "SQLite rows",
		selected: "Selected projects", caseStudy: "Project notes",
		skillsIntro: "I keep the instructions I reuse when building and testing agents here.",
		skillsLink: "Explore Agent Skills", skillsTitle: "AI Agent Engineering",
		skillsBody: "Choose an architecture, test retrieval, check tool permissions or plan how to resume a task. Each skill includes its source and an install command.",
		latest: "More engineering notes", allNotes: "All notes",
		about: "From Ningbo to Sydney",
		aboutBody: "I grew up in Ningbo and moved to Sydney at fifteen. I studied computer science at UNSW. Away from the screen, I like to keep a record of the places in between.",
		aboutLink: "More about me", contact: "Have a question about a project or a note?", contactLink: "Get in touch",
		footer: "Designed, built and written by Zhejian Zheng"
	},
	zh: {
		name: "郑哲坚", alias: "Zhejian Zheng", role: "软件工程师与技术写作者",
		intro: "我写后端，也在做 Sidecar，一个能操作 Android 应用的 Agent。它点了「保存」却没看到结果，能不能再点一次？",
		work: "看项目", notes: "读笔记", location: "宁波与悉尼",
		experiment: "工具执行了两次，谁来去重？",
		experimentIntro: "我从同一份快照恢复了三次，先拒绝，再分别批准两次。列表里有两条相同的记录，SQLite 里只有一行。",
		readExperiment: "阅读实验笔记", replay: "本地实验回放", choose: "选择一条审批记录查看结果",
		reply: "预设回复", writes: "列表条数", rows: "SQLite 行数",
		selected: "精选项目", caseStudy: "项目记录",
		skillsIntro: "开发和测试 Agent 时，我把常用的工作步骤写成了可复用的指令。",
		skillsLink: "浏览 Agent Skills", skillsTitle: "AI Agent Engineering",
		skillsBody: "从选架构、测检索效果到检查工具权限、设计任务恢复，每个 Skill 都附有源文件和安装命令。",
		latest: "更多工程笔记", allNotes: "全部笔记",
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
				<span className="feature-topic">OpenAI Agents SDK</span>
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
				<output className="replay-result" aria-live="polite" aria-atomic="true">
					<span>{copy.reply}<code>done</code></span>
					<span>{copy.writes}<code>{writes}</code></span>
					<span>{copy.rows}<code>{rows}</code></span>
				</output>
			</fieldset>
		</section>
	);
}

function ProjectCard({ post, featured = false }: { post: HomePostPreview; featured?: boolean }) {
	const { language } = useLanguage();
	const copy = homeCopy[language];
	return (
		<Link href={`/blog/${post.slug}`} className={`project-card group${featured ? " project-featured" : ""}`}>
			{featured && <div className="project-visual" aria-hidden="true">
				<div className="project-wordmark">Sidecar<span>伴行</span></div>
				<AsciiTrace />
			</div>}
			<div className="project-description">
				<div className="project-meta"><span><LocalizedTag tag={post.tags[0]} /></span><Arrow diagonal /></div>
				<h3><LocalizedPostTitle slug={post.slug} title={post.title} /></h3>
				<p><LocalizedPostSummary slug={post.slug} summary={post.summary} /></p>
				<div className="project-bottom"><span>{copy.caseStudy}</span><span className="project-tags">{post.tags.slice(1, 3).map(tag => <span key={tag}><LocalizedTag tag={tag} /></span>)}</span></div>
			</div>
		</Link>
	);
}

export default function HomeClient({ selectedBuilds, latestNotes }: { selectedBuilds: HomePostPreview[]; latestNotes: HomePostPreview[] }) {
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
								<a href="#selected-builds" className="btn-primary">{copy.work}</a>
								<Link href="/blog#note-index" className="text-link">{copy.notes}</Link>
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

					<ApprovalReplay />

					<section id="selected-builds" className="work-section">
						<div className="section-heading"><h2>{copy.selected}</h2></div>
						<div className="project-grid">{selectedBuilds.map((post, index) => <ProjectCard post={post} featured={index === 0} key={post.slug} />)}</div>
					</section>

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
