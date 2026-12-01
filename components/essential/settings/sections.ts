import { Bell, CreditCard, KeyRound, LifeBuoy, Palette, Shield, Terminal, UserCircle } from "@/components/icons";

export type SettingsSectionId = "profile" | "appearance" | "notifications" | "security" | "ai" | "developers" | "billing" | "help";
export type SettingsSectionInfo = { id: SettingsSectionId; title: string; description: string; icon: typeof Bell; href: string };
export type SettingsGroup = { id: string; label: string; sections: SettingsSectionInfo[] };

const section = (id: SettingsSectionId, title: string, description: string, icon: typeof Bell): SettingsSectionInfo => ({ id, title, description, icon, href: `/settings/${id}` });

/** The account's settings, in the order the rail lists them: one place, every section a page of its own under /settings. The account menu links into it; the older addresses (/profile, /ai, /billing) redirect here. */
export const settingsGroups: SettingsGroup[] = [
  {
    id: "account",
    label: "Account",
    sections: [
      section("profile", "Profile", "How collaborators see you.", UserCircle),
      section("security", "Security", "Two-factor sign-in and the devices you are signed in on.", Shield),
      section("notifications", "Notifications", "What TeXeR tells you about, in the app and by email.", Bell),
    ],
  },
  {
    id: "preferences",
    label: "Preferences",
    sections: [
      section("appearance", "Appearance", "Color mode and motion, on every device you sign in on.", Palette),
      section("ai", "AI", "Your API keys, the model Axya uses, and what it has used.", KeyRound),
      section("developers", "API and apps", "Keys for your own scripts, and the AI tools connected to your account.", Terminal),
    ],
  },
  {
    id: "plan",
    label: "Plan",
    sections: [section("billing", "Billing", "Your plan, usage, and invoices.", CreditCard)],
  },
  {
    id: "support",
    label: "Support",
    sections: [section("help", "Help", "Guides, shortcuts, and how to reach us.", LifeBuoy)],
  },
];

export const settingsSections = settingsGroups.flatMap((group) => group.sections);

/** The section an address belongs to, or none outside /settings. */
export function settingsSectionFor(pathname: string | null): SettingsSectionInfo | undefined {
  return settingsSections.find((entry) => pathname === entry.href || pathname?.startsWith(`${entry.href}/`));
}
