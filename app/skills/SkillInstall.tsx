"use client";

import { useState } from "react";
import { useLanguage } from "../components/language";

const copy = {
	en: { label: "Install from your terminal", button: "Copy command", copied: "Copied", error: "Could not copy. Select and copy the command above." },
	zh: { label: "从终端安装", button: "复制命令", copied: "已复制", error: "复制失败，请选中上方命令手动复制。" }
} as const;

export default function SkillInstall({ command, compact = false }: { command: string; compact?: boolean }) {
	const { language } = useLanguage();
	const text = copy[language];
	const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

	async function handleCopy() {
		try {
			if (!navigator.clipboard) throw new Error("Clipboard is unavailable.");
			await navigator.clipboard.writeText(command);
			setStatus("copied");
		} catch (error) {
			console.error("Failed to copy skill installation command.", error);
			setStatus("error");
		}
	}

	return (
		<div className={`skill-install${compact ? " skill-install--compact" : ""}`} data-status={status}>
			<p className={compact ? "sr-only" : "field-meta"}>{text.label}</p>
			<div className="skill-install__command">
				<code title={command}>{command}</code>
				<button type="button" onClick={handleCopy} aria-label={text.button} title={status === "copied" ? text.copied : text.button}>{compact ? <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{status === "copied" ? <path d="m5 12 4 4L19 6" /> : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" /></>}</svg> : text.button}</button>
			</div>
			<p className={`skill-install__status${compact && status !== "error" ? " sr-only" : ""}`} role="status">{status === "copied" ? text.copied : status === "error" ? text.error : ""}</p>
		</div>
	);
}
