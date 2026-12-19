"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "../components/language";
import { selectedBuildSlugs } from "../home-data";
import { blogCategoryOrder } from "./categories";
import { categoryCopy } from "./category-copy";
import { getLocalizedTag, LocalizedDate } from "./localizedPostText";
import { postInfo, type PostInfo } from "./post-info";

const tags = Array.from(new Set(postInfo.flatMap(post => post.tags))).sort();
const searchablePosts = postInfo.map(post => ({
	post,
	text: [
		post.title, post.zh.title, post.summary, post.zh.summary,
		...post.tags, ...post.tags.map(tag => getLocalizedTag(tag, "zh"))
	].join(" ").toLowerCase()
}));

function ArticleRecord({ post }: { post: PostInfo }) {
	const { language } = useLanguage();
	const text = language === "zh" ? post.zh : post;
	return (
		<Link href={`/blog/${post.slug}`} id={post.slug === selectedBuildSlugs.sidecar ? "featured" : undefined} className="note-record">
			<div>
				<div className="note-record__meta">
					<time dateTime={post.publishedAt}><LocalizedDate date={post.publishedAt} /></time>
					<span>{post.tags.map(tag => getLocalizedTag(tag, language)).join(" · ")}</span>
				</div>
				<h3 className="note-record__title">{text.title}</h3>
				<p className="note-record__summary">{text.summary}</p>
			</div>
			<span className="link-arrow" aria-hidden="true">↗</span>
		</Link>
	);
}

export default function NoteIndex() {
	const { language } = useLanguage();
	const zh = language === "zh";
	const params = useSearchParams();
	const urlQuery = params.get("q") ?? "";
	const [query, setQuery] = useState(urlQuery);
	// Typing updates immediately. Back/forward and the Blog link can also change q.
	useEffect(() => setQuery(urlQuery), [urlQuery]);
	const tag = tags.find(value => value === params.get("tag")) ?? "";
	const category = blogCategoryOrder.find(key => key === params.get("category")) ?? "";
	const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	const matches = searchablePosts.filter(({ post, text }) =>
		(!tag || post.tags.includes(tag)) && terms.every(term => text.includes(term))
	);
	const groups = blogCategoryOrder.map(key => ({
		key,
		label: zh ? categoryCopy[key].titleZh : categoryCopy[key].titleEn,
		posts: matches.filter(({ post }) => post.category === key)
	}));
	const visibleGroups = groups.filter(group => group.posts.length && (!category || category === group.key));
	const total = visibleGroups.reduce((sum, group) => sum + group.posts.length, 0);
	const filtering = Boolean(query || tag || category);
	const count = (n: number) => zh ? `${n} 篇` : `${n} ${n === 1 ? "post" : "posts"}`;

	function updateFilters(changes: { q?: string; tag?: string; category?: string }) {
		const url = new URL(window.location.href);
		for (const [key, value] of Object.entries(changes)) {
			if (value) url.searchParams.set(key, value);
			else url.searchParams.delete(key);
		}
		if (changes.q !== undefined) setQuery(changes.q);
		if (url.hash) url.hash = "note-index";
		window.history.replaceState(null, "", url);
	}

	return (
		<section id="note-index" className="note-index" aria-labelledby="blog-title">
			<header className="index-head">
				<div>
					<h1 id="blog-title">{zh ? "工程笔记" : "Engineering notes"}</h1>
					<p>{zh ? "记录我在做 Agent、后端系统和产品时遇到的问题。" : "What I’ve learned building agents, backend systems and products."}</p>
				</div>
				<div className="index-search" role="search">
					<label>
						<span>{zh ? "搜索文章" : "Search posts"}</span>
						<input
							type="search" value={query}
							placeholder={zh ? "标题、摘要或标签" : "Title or tag"}
							onChange={event => updateFilters({ q: event.target.value })}
						/>
					</label>
					<label>
						<span>{zh ? "标签" : "Tag"}</span>
						<select value={tag} onChange={event => updateFilters({ tag: event.target.value })}>
							<option value="">{zh ? "全部标签" : "All tags"}</option>
							{tags.map(value => <option key={value} value={value}>{getLocalizedTag(value, language)}</option>)}
						</select>
					</label>
				</div>
			</header>
			<div className="index-filters">
				<div className="index-categories" role="group" aria-label={zh ? "按方向筛选" : "Filter by topic"}>
					<button type="button" aria-pressed={!category} onClick={() => updateFilters({ category: "" })}>
						{zh ? "全部" : "All"} <span>{matches.length}</span>
					</button>
					{groups.map(({ key, label, posts }) => (
						<button key={key} type="button" aria-pressed={category === key} onClick={() => updateFilters({ category: key })}>
							{label} <span>{posts.length}</span>
						</button>
					))}
				</div>
				<div className={filtering ? "index-status" : "sr-only"}>
					<span role="status">{tag && `${getLocalizedTag(tag, language)} · `}{count(total)}</span>
					{filtering && (
						<button type="button" onClick={() => updateFilters({ q: "", tag: "", category: "" })}>
							{zh ? "清除筛选" : "Clear filters"}
						</button>
					)}
				</div>
			</div>
			{!total && <p className="index-empty">{zh ? "没找到匹配的文章。试试其他关键词，或清除筛选条件。" : "No matching posts. Try a different keyword or clear your filters."}</p>}
			{visibleGroups.map(({ key, label, posts }) => (
				<section id={`category-${key}`} key={key} className="category-block" aria-labelledby={`category-title-${key}`}>
					<header className="category-head">
						<h2 id={`category-title-${key}`}>{label}</h2>
						<p>{zh ? categoryCopy[key].bodyZh : categoryCopy[key].bodyEn}</p>
					</header>
					<div className="note-list">
						{posts.map(({ post }) => <ArticleRecord key={post.slug} post={post} />)}
					</div>
				</section>
			))}
		</section>
	);
}
