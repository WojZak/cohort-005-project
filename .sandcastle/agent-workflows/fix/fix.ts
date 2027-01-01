import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";
import { noSandbox } from "@ai-hero/sandcastle/sandboxes/no-sandbox";
import { claudeAgent, required } from "../shared/common";

// Like the implementer, the agent commits its own work and holds no GitHub
// token. The workflow steps after this one push and comment.
await sandcastle.run({
  name: "fix",
  agent: claudeAgent(),
  sandbox: noSandbox(),
  logging: { type: "stdout" },
  promptFile: path.join(import.meta.dirname, "prompt.md"),
  promptArgs: { BASE_REF: required("BASE_REF") },
});
