import { listPublicProperties } from "@/server/catalog";
import { EMPTY_CONTACT } from "@/lib/contact";
import { getPublicContact } from "@/server/pricing-admin";
import HomePage from "./home-page";

// Contact details and featured properties come from the database; refresh at most once a minute.
export const revalidate = 60;

export default async function Home() {
  const contact = await getPublicContact().catch(() => EMPTY_CONTACT);
  // Real properties with their real cover photos; those with a photo come first.
  const all = await listPublicProperties().catch(() => []);
  const stays = [...all].sort((a, b) => Number(Boolean(b.coverMediaId)) - Number(Boolean(a.coverMediaId))).slice(0, 6);
  return <HomePage contact={contact} stays={stays} />;
}
