import type { Metadata } from "next";
import { DeveloperSettings } from "@/components/essential/settings/DeveloperSettings";

export const metadata: Metadata = { title: "API and apps" };

export default function Page() {
  return <DeveloperSettings />;
}
