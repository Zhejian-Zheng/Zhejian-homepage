"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../components/language";
import type { AgentSkill } from "./data";
import SkillInstall from "./SkillInstall";

const copy = {
	en: { expand: "Expand", close: "Close details", useCase: "When to use it", usage: "Usage example", source: "Read the full source", newWindow: "opens in a new tab", install: "Run from the local repository root containing the skills/ directory." },
	zh: { expand: "展开", close: "关闭详情", useCase: "适用场景", usage: "使用示例", source: "阅读完整源码", newWindow: "在新标签页打开", install: "在包含 skills/ 目录的本地仓库根目录执行。" }
} as const;

function cardTransform(dialog: HTMLDialogElement, trigger: HTMLButtonElement | null): string {
	const card = trigger?.closest("article");
	if (!card) return "scale(.92)";
	const from = card.getBoundingClientRect();
	const to = dialog.getBoundingClientRect();
	const x = from.left + from.width / 2 - to.left - to.width / 2;
	const y = from.top + from.height / 2 - to.top - to.height / 2;
	const scale = Math.min(.95, from.width / to.width, from.height / to.height);
	return `translate(${x}px, ${y}px) scale(${scale})`;
}

export default function SkillGrid({ skills }: { skills: AgentSkill[] }) {
	const { language } = useLanguage();
	const text = copy[language];
	const [activeSkill, setActiveSkill] = useState<AgentSkill | null>(null);
	const dialogRef = useRef<HTMLDialogElement>(null);
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const animationRef = useRef<Animation | null>(null);
	const closingRef = useRef(false);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!activeSkill || !dialog) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		dialog.removeAttribute("data-closing");
		if (!dialog.open) dialog.showModal();
		dialog.querySelector<HTMLButtonElement>(".skill-detail__close")?.focus({ preventScroll: true });
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			animationRef.current = dialog.animate([
				{ opacity: 0, transform: cardTransform(dialog, triggerRef.current) },
				{ opacity: 1, transform: "none" }
			], { duration: 300, easing: "cubic-bezier(.22, 1, .36, 1)" });
		}
		return () => {
			animationRef.current?.cancel();
			document.body.style.overflow = previousOverflow;
		};
	}, [activeSkill]);

	function closeDetails() {
		const dialog = dialogRef.current;
		if (!dialog?.open || closingRef.current) return;
		closingRef.current = true;
		animationRef.current?.cancel();
		const finish = () => {
			closingRef.current = false;
			dialog.close();
		};
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			finish();
			return;
		}
		dialog.setAttribute("data-closing", "true");
		animationRef.current = dialog.animate([
			{ opacity: 1, transform: "none" },
			{ opacity: 0, transform: cardTransform(dialog, triggerRef.current) }
		], { duration: 200, easing: "cubic-bezier(.4, 0, 1, 1)" });
		void animationRef.current.finished.then(finish, finish);
	}

	return (
		<>
			<div className="skills-grid">{skills.map(skill => (
				<article key={skill.slug} className="field-panel skill-card" data-skill-slug={skill.slug} aria-labelledby={`skill-${skill.slug}`}>
					<div className="skill-card__body">
						<div className="skill-card__top"><p className="field-meta skill-card__slug">{skill.slug}</p><span className="skill-card__expand" aria-hidden="true">↗</span></div>
						<h3 id={`skill-${skill.slug}`}>{skill.name[language]}</h3>
						<p className="skill-card__summary">{skill.summary[language]}</p>
						<button type="button" className="skill-card__open" aria-label={`${text.expand} ${skill.name[language]}`} aria-haspopup="dialog" aria-controls="skill-detail" aria-expanded={activeSkill?.slug === skill.slug} onClick={event => {
							triggerRef.current = event.currentTarget;
							setActiveSkill(skill);
						}} />
					</div>
					<SkillInstall command={skill.installCommand} compact />
				</article>
			))}</div>

			<dialog ref={dialogRef} id="skill-detail" className="skill-detail" aria-labelledby="skill-detail-title" aria-describedby="skill-detail-summary" onKeyDown={event => {
				if (event.key !== "Tab") return;
				const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], [tabindex]")).filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0);
				const first = controls[0];
				const last = controls[controls.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last?.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first?.focus();
				}
			}} onCancel={event => {
				event.preventDefault();
				closeDetails();
			}} onClose={() => {
				setActiveSkill(null);
				triggerRef.current?.focus({ preventScroll: true });
			}} onClick={event => {
				if (event.target !== event.currentTarget) return;
				const rect = event.currentTarget.getBoundingClientRect();
				if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDetails();
			}}>
				{activeSkill && <div className="skill-detail__content">
					<header className="skill-detail__header">
						<p className="field-meta">{activeSkill.slug}</p>
						<button type="button" className="skill-detail__close" onClick={closeDetails} aria-label={text.close}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
						<h2 id="skill-detail-title">{activeSkill.name[language]}</h2>
						<p id="skill-detail-summary">{activeSkill.summary[language]}</p>
					</header>
					<dl><div><dt>{text.useCase}</dt><dd>{activeSkill.useCase[language]}</dd></div><div><dt>{text.usage}</dt><dd>{activeSkill.usage[language]}</dd></div></dl>
					<SkillInstall key={activeSkill.slug} command={activeSkill.installCommand} />
					<p className="skills-install-note">{text.install}</p>
					<a href={activeSkill.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link">{text.source}<span className="sr-only"> ({text.newWindow})</span><span className="link-arrow" aria-hidden="true">↗</span></a>
				</div>}
			</dialog>
		</>
	);
}
