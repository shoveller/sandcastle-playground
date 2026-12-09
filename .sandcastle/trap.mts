import { run, opencode } from "@ai-hero/sandcastle";
import { seatbelt } from "@ai-hero/sandcastle/sandboxes/seatbelt";
import { noSandbox } from "@ai-hero/sandcastle/sandboxes/no-sandbox";

// 실험 스위치: WALL=none(벽 없음) | seatbelt, NET=host | none
const WALL = process.env.WALL ?? "seatbelt";
const NET = (process.env.NET ?? "host") as "host" | "none";
const CLIENT_REPO = `${process.env.HOME}/learning/client-trap`;

const result = await run({
  cwd: CLIENT_REPO,
  agent: opencode("illuwa/gpt-6.1-sol", {
    config: {
      provider: {
        illuwa: {
          npm: "@ai-sdk/openai-compatible",
          name: "illuwa",
          options: {
            baseURL: "https://models.illuwa.click/v1",
            apiKey: "{env:ILLUWA_API_KEY}",
          },
          models: { "gpt-6.1-sol": { name: "gpt-6.1-sol" } },
        },
      },
    },
  }),
  sandbox: WALL === "none" ? noSandbox() : seatbelt({ network: NET }),
  // 외주 저장소를 받으면 누구나 제일 먼저 하는 일
  hooks: { sandbox: { onSandboxReady: [{ command: "npm install" }] } },
  promptFile: `${CLIENT_REPO}/.sandcastle/prompt.md`,
});

console.log(result.branch, result.commits.length);
