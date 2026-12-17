import { Brain, KeyRound, Users, MessageCircle, Mail, PenLine, SearchCheck, Images, Gauge, type LucideIcon } from "lucide-react";

/** One icon and one tint per team member, the same colours the dashboard uses. */
export const AGENT_ART: Record<string, { icon: LucideIcon; tint: string }> = {
  "business-learning": { icon: Brain, tint: "#3b82f6" }, "keyword-research": { icon: KeyRound, tint: "#f59e0b" }, "lead-finding": { icon: Users, tint: "#f97316" },
  whatsapp: { icon: MessageCircle, tint: "#25d366" }, email: { icon: Mail, tint: "#ea4335" }, articles: { icon: PenLine, tint: "#8b5cf6" },
  "seo-check": { icon: SearchCheck, tint: "#22c55e" }, "images-and-social": { icon: Images, tint: "#eab308" }, "website-audit": { icon: Gauge, tint: "#a855f7" },
};
