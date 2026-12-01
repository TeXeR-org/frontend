import type { Metadata } from "next";
import { ProfileSettings } from "@/components/essential/settings/ProfileSettings";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <ProfileSettings />;
}
