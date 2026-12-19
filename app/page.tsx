import { siteMetadata } from "./site";
import type { Metadata } from "next";
import HomeClient, { type HomePostPreview } from "./home-client";
import { postInfo } from "./blog/post-info";

export function generateMetadata(): Metadata {
	return siteMetadata(
		"Zhejian Zheng · 郑哲坚",
		"Backend engineer and AI agent developer. Explore Sidecar for Android, distributed systems and an OpenAI Agents SDK experiment.",
		"郑哲坚，后端工程师与 AI Agent 开发者。这里有 Android 项目 Sidecar、分布式系统实践和 OpenAI Agents SDK 实验。"
	);
}

export default function Page() {
	const latestNotes: HomePostPreview[] = postInfo.slice(0, 3).map(({ slug, title, summary, publishedAt }) => ({
		slug,
		title,
		summary,
		publishedAt
	}));

	return <HomeClient latestNotes={latestNotes} />;
}
