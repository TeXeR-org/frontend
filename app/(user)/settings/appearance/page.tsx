import type { Metadata } from "next";
import { AppearanceSettings } from "@/components/essential/settings/AppearanceSettings";

export const metadata: Metadata = { title: "Appearance" };

export default function Page() {
  return <AppearanceSettings />;
}
