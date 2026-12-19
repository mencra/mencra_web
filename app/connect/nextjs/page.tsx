import Link from "next/link";
import { aiPrompt, expressRoute, nextRoute, phpRoute } from "@/lib/site-connect";

export const metadata = { title: "Connect your custom website", robots: { index: false, follow: true } };

const SAMPLE = { account: "YOUR-ACCOUNT-ID", publicKey: "MENCRA-PUBLIC-KEY" };

const pre: React.CSSProperties = { background: "#14141f", color: "#e8e8f4", borderRadius: 14, padding: "14px 16px", fontSize: 12.5, lineHeight: 1.65, overflowX: "auto", whiteSpace: "pre-wrap" };

export default function ConnectGuide() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "56px 20px", lineHeight: 1.65, position: "relative", zIndex: 1 }}>
      <p><Link href="/dashboard/connect" style={{ textDecoration: "underline" }}>← Back to Connect</Link></p>
      <h1 style={{ fontSize: 30, margin: "18px 0 8px" }}>Connect your custom website</h1>
      <p>Next.js, Node, PHP or anything else that can receive a request. No password of your website is needed.</p>
      <ol style={{ paddingLeft: 20, listStyle: "decimal", margin: "18px 0" }}>
        <li>In MenCra open <b>Connect → Custom Website</b> and copy the prompt. It already contains your account ID.</li>
        <li>Give it to your developer or your AI coding tool, and deploy.</li>
        <li>Type your website address in MenCra and press <b>Test and connect</b>.</li>
      </ol>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>Prompt for an AI coding tool</h2>
      <pre style={pre}>{aiPrompt(SAMPLE)}</pre>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>Next.js</h2>
      <pre style={pre}>{nextRoute(SAMPLE)}</pre>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>Node / Express</h2>
      <pre style={pre}>{expressRoute(SAMPLE)}</pre>
      <h2 style={{ fontSize: 20, margin: "28px 0 10px" }}>PHP</h2>
      <pre style={pre}>{phpRoute(SAMPLE)}</pre>
    </main>
  );
}
