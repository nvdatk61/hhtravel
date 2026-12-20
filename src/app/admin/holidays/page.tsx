import { listHolidays } from "@/server/pricing-admin";
import { setHolidayActiveAction } from "./actions";
import { HolidayCreateForm, HolidayEditForm } from "./holiday-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kỳ nghỉ và lễ | HH Travel" };

export default async function HolidaysPage() {
  const holidays = await listHolidays();
  return (
    <main className="grid gap-7">
      <header className="rounded-2xl border border-border/50 bg-card p-5 sm:p-7">
        <h1 className="text-3xl font-semibold tracking-tight">Kỳ nghỉ và lễ</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Các khoảng ngày dùng giá ngày lễ. Các kỳ nghỉ đang bật không được trùng nhau. Giá ngày lễ
          của từng sản phẩm được nhập ở trang chi tiết cơ sở; nếu sản phẩm chưa có giá cho kỳ nghỉ
          thì dùng giá cuối tuần hoặc ngày thường.
        </p>
      </header>

      <HolidayCreateForm />

      <ul className="grid gap-3">
        {holidays.length === 0 && (
          <li className="rounded-xl border border-dashed border-border/70 bg-card p-6 text-sm text-muted-foreground">
            Chưa có kỳ nghỉ nào.
          </li>
        )}
        {holidays.map((h) => (
          <li key={h.id} className="rounded-xl border border-border/50 bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">{h.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {h.startDate} – {h.endDate} · {h.isActive ? "Đang bật" : "Đang tắt"}
                </p>
              </div>
              <form action={setHolidayActiveAction}>
                <input type="hidden" name="id" value={h.id} />
                <input type="hidden" name="isActive" value={String(!h.isActive)} />
                <button className="min-h-10 rounded-lg border border-border/60 px-3 text-sm font-medium hover:bg-accent/15">
                  {h.isActive ? "Tắt" : "Bật"}
                </button>
              </form>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium underline underline-offset-4">Chỉnh sửa</summary>
              <HolidayEditForm
                id={h.id}
                defaults={{ name: h.name, startDate: h.startDate, endDate: h.endDate }}
              />
            </details>
          </li>
        ))}
      </ul>
    </main>
  );
}
