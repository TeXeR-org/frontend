import { SettingsFrame } from "@/components/essential/settings/SettingsShell";

/** Every settings section shares one frame: the Settings title and the rail of sections stay while only the section beside them changes. */
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsFrame>{children}</SettingsFrame>;
}
