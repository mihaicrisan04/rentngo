import { readFile } from "node:fs/promises";
import path from "node:path";

export const convexSkillsRepository = "convex/agent-skills";
const convexSkillsSources = new Set([
  convexSkillsRepository,
  "get-convex/agent-skills",
]);

interface SkillsLock {
  skills: Record<string, { source: string }>;
}

export async function readKeptConvexSkills(root: string) {
  const lock = JSON.parse(
    await readFile(path.join(root, "skills-lock.json"), "utf8"),
  ) as SkillsLock;

  return Object.entries(lock.skills)
    .filter(([, entry]) => convexSkillsSources.has(entry.source))
    .map(([name]) => name)
    .sort();
}

export function isConvexSkillName(name: string) {
  return name === "convex" || name.startsWith("convex-");
}
