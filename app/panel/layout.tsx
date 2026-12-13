import type { Metadata } from "next";
import Marco from "@/components/panel/Marco";

export const metadata: Metadata = {
  title: "Panel del instalador",
  robots: { index: false, follow: false },
};

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return <Marco>{children}</Marco>;
}
