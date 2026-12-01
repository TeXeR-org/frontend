import type { Metadata } from "next";
import { AiSettings } from "@/components/essential/settings/AiSettings";

export const metadata: Metadata = { title: "AI" };

export default function Page() {
  return <AiSettings />;
}
