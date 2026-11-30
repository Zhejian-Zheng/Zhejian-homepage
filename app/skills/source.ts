import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { agentSkills } from "./data";

export type SkillDocument = { name: string; content: string };

export async function getSkillDocuments(slug: string): Promise<SkillDocument[]> {
	if (!agentSkills.some(skill => skill.slug === slug)) return [];
	const directory = path.join(process.cwd(), "skills", slug);
	const files = ["SKILL.md"];

	try {
		for (const folder of ["references", "assets", "agents"]) {
			const entries = await readdir(path.join(directory, folder), { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
				if (error.code === "ENOENT") return [];
				throw error;
			});
			for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
				if (entry.isFile() && /\.(md|json|yaml)$/.test(entry.name)) files.push(`${folder}/${entry.name}`);
			}
		}
		return await Promise.all(files.map(async name => ({ name, content: await readFile(path.join(directory, name), "utf8") })));
	} catch (error) {
		console.error(`Failed to read source files for skill ${slug}.`, error);
		throw error;
	}
}
