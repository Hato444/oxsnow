import { connection } from "next/server";
import CommercialShowcase from "@/components/commercial/CommercialShowcase";
import { listPublished } from "@/lib/commercial/data";

export const instant = false;

export const metadata = {
  title: "Commercial & Coverage",
  description:
    "Free-to-watch brand films, demonstrations, sessions and events covered by Oxsnow Studio.",
  alternates: { canonical: "/commercial" },
};

export default async function CommercialPage() {
  await connection();
  let items = [];
  let unavailable = false;
  try {
    items = await listPublished();
  } catch (error) {
    unavailable = true;
    console.error("[commercial] page read failed:", error);
  }
  return <CommercialShowcase items={items} unavailable={unavailable} />;
}
