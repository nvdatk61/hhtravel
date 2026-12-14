import { getAdminSettings } from "@/server/pricing-admin";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cài đặt | HH Travel" };

export default async function SettingsPage() {
  const settings = await getAdminSettings();
  return (
    <main className="grid gap-6">
      <header className="rounded-2xl border border-border/50 bg-card p-5 sm:p-7">
        <h1 className="text-3xl font-semibold tracking-tight">Cài đặt</h1>
        <p className="mt-2 text-sm text-muted-foreground">Quy tắc giá cuối tuần và thông tin liên hệ.</p>
      </header>
      <SettingsForm {...settings} />
    </main>
  );
}
