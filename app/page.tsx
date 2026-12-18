import { siteMetadata } from "./site";
import type { Metadata } from "next";
import HomeClient, { type HomePostPreview } from "./home-client";
import { approvalNoteSlug, selectedBuildSlugs } from "./home-data";
import { postInfo } from "./blog/post-info";

export function generateMetadata(): Metadata {
	return siteMetadata(
		"Zhejian Zheng · 郑哲坚",
		"Software engineer and technical writer. Explore Sidecar, backend projects and a replay experiment with the OpenAI Agents SDK.",
		"郑哲坚，软件工程师与技术写作者。这里有 Sidecar、后端项目和用 OpenAI Agents SDK 重放审批快照的实验。"
	);
}

export default function Page() {
	const featured = new Set<string>([...selectedBuildSlugs, approvalNoteSlug]);
	const toPreview = ({ slug, title, summary, publishedAt, tags }: (typeof postInfo)[number]): HomePostPreview => ({
		slug,
		title,
		summary,
		publishedAt,
		tags
	});
	const selectedBuilds = selectedBuildSlugs
		.map((slug) => postInfo.find((post) => post.slug === slug))
		.filter((post): post is (typeof postInfo)[number] => Boolean(post))
		.map(toPreview);
	const latestNotes = postInfo.filter((post) => !featured.has(post.slug)).slice(0, 3).map(toPreview);

	return <HomeClient selectedBuilds={selectedBuilds} latestNotes={latestNotes} />;
}
