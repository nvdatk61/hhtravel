import { getPublicContact } from "@/server/pricing-admin";
import HomePage from "./home-page";

// Contact details come from Admin settings; refresh at most once a minute.
export const revalidate = 60;

export default async function Home() {
  const contact = await getPublicContact().catch(() => ({ hotline: "", facebookUrl: "" }));
  return <HomePage contact={contact} />;
}
