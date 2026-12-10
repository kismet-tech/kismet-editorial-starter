/** Phase 3B agent surface: serve the Kismet agent connector brief locally.
 * Reference: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md
 * and SDK PR #117 (aiRobots/llmsTxt name the agent connector brief).
 * The brief content is the canonical shared brief (mcp.kismet.travel), vendored
 * so the demo serves it deterministically without a network dependency. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET() {
  const briefMarkdown = await readFile(join(process.cwd(), "src/content/muse-connector-brief.md"), "utf8");
  return new Response(briefMarkdown, {
    headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
