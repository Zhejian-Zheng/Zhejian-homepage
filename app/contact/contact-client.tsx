"use client";

import { type FormEvent, useState } from "react";
import { useLanguage } from "../components/language";

const CONTACT_EMAIL = "zj.zheng1@gmail.com";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY = (process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "").trim();

type FormStatus = {
	type: "idle" | "success" | "error";
	message: string;
};

const contactCopy = {
	en: {
		title: "Open Channel",
		intro: "Have a question about a project or an idea for working together? Send me a note.",
		reasonsTitle: "Good reasons to write",
		reasons: ["Agent systems and LLM application engineering", "Backend or full-stack product collaboration", "Technical writing, code review, and engineering discussion"],
		channelsTitle: "Direct channels",
		email: "Email",
		github: "GitHub",
		linkedin: "LinkedIn",
		location: "Sydney, Australia · Ningbo, China",
		workMode: "Remote and hybrid collaboration",
		emailTitle: "Email me",
		formTitle: "Send a message",
		formIntro: "Tell me what you’re working on, where you’re stuck and what you’ve tried. A link to the project helps, too.",
		name: "Name",
		namePlaceholder: "Your name",
		emailPlaceholder: "you@example.com",
		message: "Message",
		messagePlaceholder: "What are you building, investigating, or deciding?",
		formNotConfiguredStatus: "The contact form is not configured. Use the email link instead.",
		success: "Message delivered. I will reply as soon as I can.",
		fallbackError: "The message could not be delivered. Please use the email link instead.",
		sending: "Sending...",
		submit: "Send message",
		response: "Typical response · 1–2 business days",
		footer: "Channel remains open for useful work and clear questions"
	},
	zh: {
		title: "保持联系",
		intro: "想聊聊某个项目、文章里的细节，或是一起做点什么？欢迎给我写信。",
		reasonsTitle: "适合联系我的事项",
		reasons: ["Agent 系统与 LLM 应用工程", "后端或全栈产品合作", "技术写作、代码审查与工程讨论"],
		channelsTitle: "直接联系方式",
		email: "邮箱",
		github: "GitHub",
		linkedin: "LinkedIn",
		location: "澳大利亚悉尼 · 中国宁波",
		workMode: "支持远程与混合协作",
		emailTitle: "给我发邮件",
		formTitle: "给我留言",
		formIntro: "可以说说你在做什么，遇到了什么问题，已经试过哪些办法。如果有项目链接，也可以一起发来。",
		name: "姓名",
		namePlaceholder: "你的名字",
		emailPlaceholder: "you@example.com",
		message: "消息",
		messagePlaceholder: "你正在构建、调查或决定什么？",
		formNotConfiguredStatus: "联系表单尚未配置，请使用邮箱链接。",
		success: "消息已送达，我会尽快回复。",
		fallbackError: "消息未能送达，请改用邮箱联系。",
		sending: "发送中...",
		submit: "发送消息",
		response: "通常回复时间 · 1–2 个工作日",
		footer: "欢迎有明确背景的问题与值得投入的合作"
	}
} as const;

export default function ContactContent() {
	const { language } = useLanguage();
	const copy = contactCopy[language];
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!WEB3FORMS_ACCESS_KEY) {
			setStatus({ type: "error", message: copy.formNotConfiguredStatus });
			return;
		}

		const form = event.currentTarget;
		const formData = new FormData(form);
		formData.append("access_key", WEB3FORMS_ACCESS_KEY);
		formData.append("subject", "New message from Zhejian homepage");
		formData.append("from_name", "Zhejian Homepage Contact Form");
		formData.append("replyto", String(formData.get("email") ?? ""));

		try {
			setIsSubmitting(true);
			setStatus({ type: "idle", message: "" });
			const response = await fetch(WEB3FORMS_ENDPOINT, { method: "POST", body: formData });
			const result = await response.json().catch(() => null);

			if (!response.ok || result?.success !== true) {
				throw new Error(result?.message ?? copy.fallbackError);
			}

			form.reset();
			setStatus({ type: "success", message: copy.success });
		} catch (error) {
			setStatus({ type: "error", message: error instanceof Error ? error.message : copy.fallbackError });
		} finally {
			setIsSubmitting(false);
		}
	};

	const channels = [
		{ label: copy.email, value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, external: false },
		{ label: copy.github, value: "@Zhejian-Zheng", href: "https://github.com/Zhejian-Zheng", external: true },
		{ label: copy.linkedin, value: language === "zh" ? "郑哲坚" : "Zhejian Zheng", href: "https://www.linkedin.com/in/zhejian-zheng-9a5563312/", external: true }
	];

	return (
		<div className="field-page contact-page">

			<main id="main-content" tabIndex={-1} className="field-wrap">
				<header className="grid gap-8 border-b border-white/15 pb-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
					<h1 className="field-display text-6xl font-semibold leading-none sm:text-8xl">{copy.title}</h1>
					<p className="text-base leading-7 text-slate-300">{copy.intro}</p>
				</header>

				<div className="grid gap-10 py-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
					<div className="space-y-10">
						<section>
							<p className="field-meta text-secondary">{copy.reasonsTitle}</p>
							<ul className="mt-5 border-b border-white/15">
								{copy.reasons.map((reason, index) => (
									<li key={reason} className="grid grid-cols-[36px_1fr] border-t border-white/15 py-4 text-sm leading-6 text-slate-300">
										<span className="font-mono text-xs text-accent">0{index + 1}</span>
										{reason}
									</li>
								))}
							</ul>
						</section>

						<section>
							<p className="field-meta text-secondary">{copy.channelsTitle}</p>
							<div className="mt-5 border-b border-white/15">
								{channels.filter(channel => WEB3FORMS_ACCESS_KEY || channel.external).map((channel) => (
									<a
										key={channel.label}
										href={channel.href}
										target={channel.external ? "_blank" : undefined}
										aria-label={channel.external ? `${channel.label} (${language === "zh" ? "在新窗口打开" : "opens in a new window"})` : undefined}
										rel={channel.external ? "noreferrer" : undefined}
										className="group field-record-link flex items-center justify-between gap-4 border-t border-white/15 py-4"
									>
										<div>
											<p className="field-meta">{channel.label}</p>
											<p className="mt-1 break-all text-sm text-field-paper">{channel.value}</p>
										</div>
										<span className="field-arrow" aria-hidden="true">↗</span>
									</a>
								))}
							</div>
							<div className="mt-5 border-l-2 border-accent pl-4">
								<p className="text-sm text-field-paper">{copy.location}</p>
								<p className="mt-1 text-sm text-slate-400">{copy.workMode}</p>
							</div>
						</section>
					</div>

					<section className={`field-panel self-start p-6 sm:p-8${WEB3FORMS_ACCESS_KEY ? "" : " order-first lg:order-none"}`}>
						<h2 className="field-display text-3xl font-semibold">{WEB3FORMS_ACCESS_KEY ? copy.formTitle : copy.emailTitle}</h2>
						<p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">{copy.formIntro}</p>

						{WEB3FORMS_ACCESS_KEY ? (
							<form onSubmit={handleSubmit} className="mt-8 space-y-5">
								<input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
								<div className="grid gap-5 sm:grid-cols-2">
									<label className="space-y-2">
										<span className="field-meta text-slate-300">{copy.name}</span>
										<input name="name" type="text" required className="field-input" placeholder={copy.namePlaceholder} />
									</label>
									<label className="space-y-2">
										<span className="field-meta text-slate-300">{copy.email}</span>
										<input name="email" type="email" required className="field-input" placeholder={copy.emailPlaceholder} />
									</label>
								</div>
								<label className="block space-y-2">
									<span className="field-meta text-slate-300">{copy.message}</span>
									<textarea name="message" required rows={7} className="field-input resize-none" placeholder={copy.messagePlaceholder} />
								</label>

								{status.message && (
									<p className={`border-l-2 px-4 py-3 text-sm ${status.type === "success" ? "border-secondary bg-secondary/10 text-green-100" : "border-rose-400 bg-rose-400/10 text-rose-100"}`} role="status">
										{status.message}
									</p>
								)}

								<div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
									<button type="submit" disabled={isSubmitting} className="btn-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.12em] disabled:cursor-not-allowed disabled:opacity-40">
										{isSubmitting ? copy.sending : copy.submit}
									</button>
									<p className="field-meta">{copy.response}</p>
								</div>
							</form>
						) : (
							<div className="mt-6">
								<a className="text-lg text-primary underline underline-offset-4 break-words" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
								<p className="mt-4 text-sm text-slate-400">{copy.response}</p>
							</div>
						)}
					</section>
				</div>

				<footer className="site-footer border-t border-white/15">{copy.footer}</footer>
			</main>
		</div>
	);
}
