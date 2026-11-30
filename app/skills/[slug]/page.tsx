import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLanguage, siteMetadata } from "../../site";
import { agentSkills } from "../data";
import { getSkillDocuments } from "../source";
import SkillInstall from "../SkillInstall";

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props): Metadata {
	const skill = agentSkills.find(entry => entry.slug === params.slug);
	if (!skill) return {};
	return siteMetadata(`${skill.name[getLanguage()]} · Agent Skills`, skill.summary.en, skill.summary.zh);
}

export default async function SkillSourcePage({ params }: Props) {
	const skill = agentSkills.find(entry => entry.slug === params.slug);
	if (!skill) notFound();
	const language = getLanguage();
	const documents = await getSkillDocuments(skill.slug);
	const copy = language === "zh" ? {
		back: "返回 AI Agent Engineering", source: "技能源文件", files: "执行说明与参考文件",
		note: "技能正文目前以中文编写。下方直接展示本仓库中的文件，安装时会包含全部配套资料。",
		install: "在包含 skills/ 目录的本地仓库根目录执行。"
	} : {
		back: "Back to AI Agent Engineering", source: "Skill source", files: "Instructions & supporting files",
		note: "The skill instructions are currently written in Chinese. These are the files shipped in this repository; installation includes the supporting material.",
		install: "Run from the local repository root containing the skills/ directory."
	};

	return (
		<div className="field-page skills-page">
			<main id="main-content" tabIndex={-1} className="field-wrap">
				<header className="skill-source-header">
					<Link href="/skills#ai-agent-engineering" className="text-link">← {copy.back}</Link>
					<p className="field-meta">{copy.source} / {skill.slug}</p>
					<h1>{skill.name[language]}</h1>
					<p className="skills-lead">{skill.summary[language]}</p>
					<p className="skills-install-note">{copy.note}</p>
					<SkillInstall command={skill.installCommand} />
					<p className="skills-install-note">{copy.install}</p>
				</header>
				<section className="skill-source-files" aria-labelledby="source-files-title">
					<div className="section-heading"><h2 id="source-files-title">{copy.files}</h2></div>
					{documents.map(document => (
						<details key={document.name} className="field-panel skill-source-file" open={document.name === "SKILL.md"}>
							<summary>{document.name}</summary>
							<pre><code>{document.content}</code></pre>
						</details>
					))}
				</section>
			</main>
		</div>
	);
}
