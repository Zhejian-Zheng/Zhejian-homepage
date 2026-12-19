import { siteMetadata } from "../site";
import type { Metadata } from "next";
import Link from "next/link";
import { LocalizedText } from "../components/language";
import NoteIndex from "./NoteIndex";

export function generateMetadata(): Metadata {
	return siteMetadata(
		"Notes · Zhejian Zheng",
		"Engineering notes on agents, recovery, memory, systems, and product decisions. Every note is published in English and Chinese.",
		"关于 Agent、恢复机制、记忆、系统与产品决策的工程笔记。每篇笔记都有英文和中文两个版本。"
	);
}

export default function BlogPage() {
	return (
		<div className="field-page blog-page">
			<main id="main-content" tabIndex={-1} className="blog-shell">
				<NoteIndex />

				<footer className="blog-footer">
					<div className="blog-footer__mark">
						<span className="brand-monogram" aria-hidden="true">z.</span>
						<Link href="#note-index"><LocalizedText en="Back to search" zh="返回搜索" /> ↑</Link>
					</div>
					<div className="blog-footer__links">
						<Link href="/"><LocalizedText en="Home" zh="首页" /></Link>
						<Link href="/about"><LocalizedText en="About" zh="关于" /></Link>
						<Link href="/contact"><LocalizedText en="Contact" zh="联系" /></Link>
					</div>
				</footer>
			</main>
		</div>
	);
}
