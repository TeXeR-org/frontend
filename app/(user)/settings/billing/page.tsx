import type { Metadata } from "next";
import { BillingSettings } from "@/components/essential/settings/BillingSettings";

export const metadata: Metadata = { title: "Billing" };

export default function Page() {
  return <BillingSettings />;
}
