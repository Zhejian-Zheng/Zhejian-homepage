import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { headingId } from "./app/blog/headings";

export function useMDXComponents(components: MDXComponents): MDXComponents {
	return {
		h2: ({ children }) => { const id = headingId(children); return <h2 id={id}><Link className="heading-anchor" href={`#${id}`}>{children}</Link></h2>; },
		h3: ({ children }) => { const id = headingId(children); return <h3 id={id}><Link className="heading-anchor" href={`#${id}`}>{children}</Link></h3>; },
		...components
	};
}
