import { redirect } from "next/navigation";

/** The page moved into Settings; links and bookmarks to the old address land there, with their query. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = new URLSearchParams(Object.entries(await searchParams).flatMap(([key, value]) => (Array.isArray(value) ? value : value === undefined ? [] : [value]).map((v) => [key, v]))).toString();
  redirect(`/settings/billing${query ? `?${query}` : ""}`);
}
