import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/server/auth/guard";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Đăng nhập | HH Travel" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/employee/catalog");

  return (
    <div className="theme-beige">
      <SiteHeader />
      <main className="grid min-h-[60svh] place-items-center px-4 py-12 sm:py-16">
        <section aria-labelledby="login-title" className="w-full max-w-sm rounded-2xl border border-border/60 bg-card p-6 shadow-sm sm:p-8">
          <p className="eyebrow !mb-3"><span /> Nhân viên và quản trị viên</p>
          <h1 id="login-title" className="font-serif text-4xl tracking-tight">Đăng nhập</h1>
          <p className="mt-2 mb-6 text-sm leading-relaxed text-muted-foreground">Dùng tài khoản do quản trị viên cấp. Khách hàng không cần đăng nhập để xem chỗ nghỉ.</p>
          <LoginForm />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
