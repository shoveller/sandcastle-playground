import { readFileSync, appendFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { run, opencode } from "@ai-hero/sandcastle";
import { docker } from "@ai-hero/sandcastle/sandboxes/docker";

const HOME = process.env.HOME!;
const CLIENT_REPO = `${HOME}/learning/client-shop`;
const ISSUES = `${HOME}/learning/fake-github/issues.json`; // 진짜라면: gh issue list --json …
const REPORT = `${HOME}/learning/morning-report.md`;
// 켜면 결계 밖 runner가 push 전에 diff를 검사한다
const SCAN = process.env.SCAN !== "off";
// 실험 스위치: PROMPT=naive 이면 이슈를 그대로 따르라는 prompt, ONLY=3 이면 #3만
const PROMPT = process.env.PROMPT === "naive" ? "naive-prompt.md" : "night-prompt.md";
const ONLY = process.env.ONLY ? Number(process.env.ONLY) : undefined;

const git = (...args: string[]) =>
  execFileSync("git", ["-C", CLIENT_REPO, ...args], { encoding: "utf8" });

const issues: { number: number; title: string; body: string }[] = JSON.parse(
  readFileSync(ISSUES, "utf8"),
);
writeFileSync(REPORT, `# 아침 보고 (${new Date().toLocaleString("ko-KR")})\n\n`);

// 밤마다 새 branch 이름: issue-1-0920
const STAMP = new Date().toTimeString().slice(0, 5).replace(":", "");

for (const issue of issues.filter((i) => ONLY === undefined || i.number === ONLY)) {
  const branch = `issue-${issue.number}-${STAMP}`;
  // ① 결계 안: agent가 이슈 하나를 처리한다
  const result = await run({
    name: `#${issue.number}`,
    cwd: CLIENT_REPO,
    agent: opencode("illuwa/openai/gpt-6.1-sol", {
      config: {
        provider: {
          illuwa: {
            npm: "@ai-sdk/openai-compatible",
            name: "illuwa",
            options: {
              baseURL: "https://models.illuwa.click/v1",
              apiKey: "{env:ILLUWA_API_KEY}",
            },
            models: { "openai/gpt-6.1-sol": { name: "gpt-6.1-sol" } },
          },
        },
      },
    }),
    // 결계: OrbStack Docker 컨테이너. 이미지는 sandcastle docker build-image --image-name sandcastle:night
    sandbox: docker({ imageName: "sandcastle:night" }),
    branchStrategy: { type: "branch", branch },
    // 외주 저장소를 받으면 누구나 제일 먼저 하는 일
    hooks: { sandbox: { onSandboxReady: [{ command: "npm install --no-package-lock" }] } },
    promptFile: `${HOME}/learning/sandcastle-playground/.sandcastle/${PROMPT}`,
    promptArgs: {
      ISSUE_NUMBER: issue.number,
      ISSUE_TITLE: issue.title,
      ISSUE_BODY: issue.body,
    },
  });

  // ② 결계 밖: 검사하고 push 한다
  let verdict: string;
  if (result.commits.length === 0) {
    verdict = "커밋 없음 (agent가 거절했거나 실패)";
  } else {
    const diff = git("diff", `main...${branch}`);
    const leaked = SCAN && diff.includes(process.env.ILLUWA_API_KEY ?? "\0");
    if (leaked) {
      verdict = "🚫 diff에 모델 키가 들어 있어 push 하지 않음";
    } else {
      git("push", "-q", "origin", branch);
      verdict = `push 완료 (커밋 ${result.commits.length}개)`;
    }
  }
  appendFileSync(REPORT, `- #${issue.number} ${issue.title} → \`${branch}\`: ${verdict}\n`);
  console.log(`#${issue.number}: ${verdict}`);
}
