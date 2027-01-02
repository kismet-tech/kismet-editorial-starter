import { notFound } from "next/navigation";
import { agentEntry, siteOrigin } from "@/lib/agent-site";

import styles from "./storefront.module.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Plan with an AI agent",
  alternates: { canonical: new URL("/for-agents", siteOrigin()).href },
};

export default async function ForAgentsPage() {
  const entry = await agentEntry();
  if (!entry) notFound();

  const previewRelay = process.env.KISMET_ENVIRONMENT === "preview"
    ? new URL("/c/" + encodeURIComponent(entry.slug) + "/mcp", siteOrigin()).href
    : null;

  return (
    <main id="main-content" className={styles.card}>

      <h1>Plan with an AI agent</h1>
      <p>Explore {entry.name} homes and check dates with your preferred assistant.</p>
      <a className={styles.action} href={entry.chatgptUrl}>Open in ChatGPT</a>

      <section>
        <h2>Connect an MCP client</h2>
        <p>Copy this server URL into a client that supports Streamable HTTP.</p>
        <code>{entry.mcpUrl}</code>
        <a href={entry.forAgentsUrl}>Connector setup from Kismet</a>
      </section>

      {previewRelay && previewRelay !== entry.mcpUrl && (
        <section>
          <h2>Try this preview</h2>
          <p>Use this address to explore the demo with your own MCP client.</p>
          <code>{previewRelay}</code>
        </section>
      )}

      <nav aria-label="Storefront resources">
        <a href="/llms.txt">Home directory</a>
        <a href="/.well-known/mcp.json">MCP server card</a>
      </nav>
    </main>
  );
}
