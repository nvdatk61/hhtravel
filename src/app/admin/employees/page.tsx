import { listEmployees } from "@/server/employees";
import { setActiveAction } from "./actions";
import { CreateEmployeeForm, ResetPasswordForm } from "./forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nhân viên | HH Travel" };

export default async function EmployeesPage() {
  const employees = await listEmployees();
  const activeCount = employees.filter((employee) => employee.isActive).length;

  return (
    <main className="grid gap-7">
      <header className="rounded-2xl border border-border/50 bg-card p-5 sm:p-7">
        <p className="text-sm font-medium text-muted-foreground">Quản lý quyền truy cập</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Nhân viên</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Tạo tài khoản, đặt lại mật khẩu và quản lý trạng thái truy cập của đội ngũ.
        </p>
      </header>

      <section aria-label="Tóm tắt nhân viên" className="grid gap-3 sm:grid-cols-2">
        <Summary label="Tổng tài khoản" value={employees.length} />
        <Summary label="Đang hoạt động" value={activeCount} />
      </section>

      <CreateEmployeeForm />

      <section className="grid gap-4" aria-labelledby="employee-list-title">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="employee-list-title" className="text-xl font-semibold">Danh sách tài khoản</h2>
            <p className="mt-1 text-sm text-muted-foreground">Mật khẩu chỉ được thay đổi bởi quản trị viên.</p>
          </div>
          <p className="shrink-0 text-sm text-muted-foreground">{employees.length} tài khoản</p>
        </div>

        {employees.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-card p-6">
            <h3 className="font-semibold">Chưa có tài khoản nhân viên</h3>
            <p className="mt-1 text-sm text-muted-foreground">Mở biểu mẫu ở trên để tạo tài khoản đầu tiên.</p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {employees.map((employee) => (
              <li key={employee.id}>
                <article className="grid gap-4 rounded-xl border border-border/50 bg-card p-4 sm:p-5 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{employee.fullName}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${employee.isActive ? "bg-primary/10 text-primary" : "bg-muted/20 text-muted-foreground"}`}>
                        {employee.isActive ? "Đang hoạt động" : "Đã khóa"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">Tên đăng nhập: {employee.username}</p>
                  </div>
                  <div className="flex flex-col gap-3 border-t border-border/40 pt-3 sm:flex-row sm:items-center lg:border-0 lg:pt-0">
                    <ResetPasswordForm id={employee.id} />
                    <form action={setActiveAction}>
                      <input type="hidden" name="id" value={employee.id} />
                      <input type="hidden" name="isActive" value={String(!employee.isActive)} />
                      <button className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border/60 px-3 text-sm font-medium transition-colors hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" type="submit">
                        {employee.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                      </button>
                    </form>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-xl border border-border/50 bg-card px-4 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{new Intl.NumberFormat("vi-VN").format(value)}</p>
    </article>
  );
}
