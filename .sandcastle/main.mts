import { run, opencode } from "@ai-hero/sandcastle";
import { seatbelt } from "@ai-hero/sandcastle/sandboxes/seatbelt";

// Blank template: customize this to build your own orchestration.
// Run this with: npx tsx .sandcastle/main.mts
// Or add to package.json scripts: "sandcastle": "npx tsx .sandcastle/main.mts"

await run({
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
  sandbox: seatbelt(),
  promptFile: "./.sandcastle/prompt.md",
});
