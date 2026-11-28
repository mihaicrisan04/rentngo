import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { convexSkillsRepository, readKeptConvexSkills } from "./convex-skills";

const root = process.cwd();
const startMarker = "<!-- convex-ai-start -->";
const endMarker = "<!-- convex-ai-end -->";
const agentsPath = path.join(root, "AGENTS.md");
const aiStatePath = path.join(root, "convex/_generated/ai/ai-files.state.json");

function splitManagedSection(content: string) {
  const start = content.indexOf(startMarker);
  const end = content.indexOf(endMarker, start);
  if (start === -1 || end === -1) {
    throw new Error("AGENTS.md is missing the managed Convex section");
  }

  const sectionEnd = end + endMarker.length;
  return {
    before: content.slice(0, start),
    managed: content.slice(start, sectionEnd),
    after: content.slice(sectionEnd),
  };
}

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

async function updateGuidelinesAndAgentsSection() {
  const original = splitManagedSection(await readFile(agentsPath, "utf8"));
  run("bunx", ["convex", "ai-files", "update"]);

  const updated = splitManagedSection(await readFile(agentsPath, "utf8"));
  await writeFile(
    agentsPath,
    `${original.before}${updated.managed}${original.after}`,
  );
}

async function listPublishedConvexSkills() {
  const response = await fetch(
    `https://api.github.com/repos/${convexSkillsRepository}/contents/skills`,
  );
  if (!response.ok) {
    throw new Error(`Could not list ${convexSkillsRepository} skills`);
  }

  const entries = (await response.json()) as { name: string; type: string }[];
  return new Set(
    entries.filter((entry) => entry.type === "dir").map((entry) => entry.name),
  );
}

async function updateKeptConvexSkills() {
  const kept = await readKeptConvexSkills(root);
  const published = await listPublishedConvexSkills();
  const skills = kept.filter((skill) => published.has(skill));
  const unpublished = kept.filter((skill) => !published.has(skill));

  if (unpublished.length > 0) {
    console.warn(
      `No longer published upstream, keeping the local copy: ${unpublished.join(", ")}`,
    );
  }
  if (skills.length === 0) return;

  console.log(`Updating kept Convex skills: ${skills.join(", ")}`);
  run("bunx", [
    "skills@latest",
    "add",
    convexSkillsRepository,
    "--yes",
    "--copy",
    "--agent",
    "codex",
    ...skills.flatMap((skill) => ["--skill", skill]),
  ]);
}

async function recordInstalledSkillsVersion() {
  const response = await fetch("https://version.convex.dev/v1/version");
  if (!response.ok) {
    console.warn("Could not fetch the Convex agent skills version.");
    return;
  }

  const { agentSkillsSha } = (await response.json()) as {
    agentSkillsSha?: string;
  };
  if (!agentSkillsSha) return;

  const state = JSON.parse(await readFile(aiStatePath, "utf8"));
  state.agentSkillsSha = agentSkillsSha;
  await writeFile(aiStatePath, `${JSON.stringify(state, null, 2)}\n`);
}

await updateGuidelinesAndAgentsSection();
await updateKeptConvexSkills();
await recordInstalledSkillsVersion();

console.log(
  "Updated Convex AI files and kept skills without changing unmanaged repository policy.",
);
