import { Logo as MenCraLogo } from "@/components/brand/MenCraLogo";

/** The MenCra lockup for the marketing pages (the drawing lives in components/brand/MenCraLogo.tsx). */
export function Logo({ className = "", tone = "dark", size = 32 }: { className?: string; tone?: "dark" | "light"; size?: number }) {
  return <MenCraLogo size={size} tone={tone} className={className} />;
}
