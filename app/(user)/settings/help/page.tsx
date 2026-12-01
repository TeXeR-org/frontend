import type { Metadata } from "next";
import { HelpSettings } from "@/components/essential/settings/HelpSettings";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return <HelpSettings />;
}
