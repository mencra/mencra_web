import Link from "next/link";
import { aiPrompt, ENDPOINT_PATH, EXPRESS_ROUTE, NEXT_ROUTE, PHP_ROUTE } from "@/lib/site-connect";

export const metadata = { title: "Connect your custom website", robots: { index: false, follow: true } };

const pre: React.CSSProperties = { background: "#14141f", color: "#e8e8f4", borderRadius: 14, padding: "14px 16px", fontSize: 12.5, lineHeight: 1.65, overflowX: "auto", whiteSpace: "pre-wrap" };

export default function ConnectGuide() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "56px 20px", lineHeight: 1.65, position: "relative", zIndex: 1 }}>
      <p><Link href="/dashboard/connect" style={{ textDecoration: "underline" }}>← Back to Connect</Link></p>
      <h1 style={{ fontSize: 30, margin: "18px 0 8px" }}>Connect your custom website</h1>
      <p>Next.js, Node, PHP or anything else that can receive a request. No password of your website is needed.</p>
      <ol style={{ paddingLeft: 20, listStyle: "decimal", margin: "18px 0" }}>
        <li>In MenCra open <b>Connect → Custom Website</b> and press <b>Show my secret</b>.</li>
        <li>Add it to your website as the environment variable <code>MENCRA_WEBHOOK_SECRET</code>.</li>
        <li>Add the endpoint <code>{ENDPOINT_PATH}</code> with the AI prompt or the code below, and deploy.</li>
        <li>Paste the endpoint address in MenCra and press <b>Test and connect</b>.</li>
      </ol>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>Prompt for an AI coding tool</h2>
      <pre style={pre}>{aiPrompt()}</pre>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>Next.js</h2>
      <pre style={pre}>{NEXT_ROUTE}</pre>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>Node / Express</h2>
      <pre style={pre}>{EXPRESS_ROUTE}</pre>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>PHP</h2>
      <pre style={pre}>{PHP_ROUTE}</pre>
    </main>
  );
}
