import { listHolidays } from "@/server/pricing-admin";
import { setHolidayActiveAction } from "./actions";
import { HolidayCreateForm, HolidayEditForm } from "./holiday-forms";
import { EditPanel } from "@/components/form";
import { secondaryButtonClass } from "@/components/ui-classes";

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
            <EditPanel
              editLabel={`Chỉnh sửa kỳ nghỉ ${h.name}`}
              actions={
                <form action={setHolidayActiveAction}>
                  <input type="hidden" name="id" value={h.id} />
                  <input type="hidden" name="isActive" value={String(!h.isActive)} />
                  <button type="submit" className={secondaryButtonClass}>
                    {h.isActive ? "Tắt" : "Bật"}
                  </button>
                </form>
              }
              form={
                <HolidayEditForm
                  id={h.id}
                  defaults={{ name: h.name, startDate: h.startDate, endDate: h.endDate }}
                />
              }
            >
              <h2 className="font-semibold">{h.name}</h2>
              <p className="text-sm text-muted-foreground">
                {h.startDate} – {h.endDate} · {h.isActive ? "Đang bật" : "Đang tắt"}
              </p>
            </EditPanel>
          </li>
        ))}
      </ul>
    </main>
  );
}
