import {
  Brain, KeyRound, Users, MessageCircle, Mail, PenLine, SearchCheck, Images, Gauge, BookOpen, Target, SlidersHorizontal, Search, Tag, BadgeCheck, MapPin, ListChecks, UserMinus,
  Send, Reply, CalendarCheck, AtSign, Layers, ShieldCheck, FileText, Link2, UploadCloud, Heading, Gauge as Meter, RotateCcw, Image as Picture, Clapperboard, Share2, Unlink, Smartphone, Wrench, type LucideIcon,
} from "lucide-react";

/** One icon, one tint and the three things each member does (short, from the owner's content documents). */
export const AGENT_ART: Record<string, { icon: LucideIcon; tint: string; does: [LucideIcon, string][] }> = {
  "business-learning": { icon: Brain, tint: "#2563eb", does: [[BookOpen, "Reads up to 300 pages of your website"], [Target, "Learns what you sell, to whom and in what tone"], [SlidersHorizontal, "Uses your corrections in later work"]] },
  "keyword-research": { icon: KeyRound, tint: "#d97706", does: [[Search, "Finds searches worth writing about"], [Tag, "Shows where each keyword came from"], [BadgeCheck, "Never invents search numbers"]] },
  "lead-finding": { icon: Users, tint: "#ea580c", does: [[MapPin, "Finds businesses from public information"], [ListChecks, "Shows why each lead was chosen"], [UserMinus, "You remove anyone not to be contacted"]] },
  whatsapp: { icon: MessageCircle, tint: "#16a34a", does: [[Send, "Sends first messages in your sending hours"], [Reply, "Replies in the customer's language and follows up"], [CalendarCheck, "Books a Google Meet and sends reminders"]] },
  email: { icon: Mail, tint: "#dc2626", does: [[AtSign, "Emails leads from your own Gmail"], [Layers, "Templates, follow-ups and group emails"], [ShieldCheck, "Unsubscribe link in every email"]] },
  articles: { icon: PenLine, tint: "#7c3aed", does: [[FileText, "Researches, writes and quality-checks articles"], [Link2, "Writes in your tone and links your pages"], [UploadCloud, "Publishes after your approval"]] },
  "seo-check": { icon: SearchCheck, tint: "#15803d", does: [[Heading, "Checks titles, headings, links and keywords"], [Meter, "More than 20 checks, with a score"], [RotateCcw, "Sends a weak draft back, up to twice"]] },
  "images-and-social": { icon: Images, tint: "#a16207", does: [[Picture, "Makes article pictures"], [Clapperboard, "Turns an article into a Web Story"], [Share2, "Drafts social posts that you publish"]] },
  "website-audit": { icon: Gauge, tint: "#9333ea", does: [[Unlink, "Finds broken links and search problems"], [Smartphone, "Tests phone speed in a real Chrome browser"], [Wrench, "Says how to fix each problem"]] },
};
