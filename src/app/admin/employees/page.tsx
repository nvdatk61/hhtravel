import { listEmployees } from "@/server/employees";
import { setActiveAction } from "./actions";
import { CreateEmployeeForm, ResetPasswordForm } from "./forms";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const employees = await listEmployees();
  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">Nhân viên</h1>
      <CreateEmployeeForm />
      <ul className="divide-y rounded border">
        {employees.length === 0 && <li className="p-3 text-sm">Chưa có nhân viên.</li>}
        {employees.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <div>
              <div className="font-medium">{e.fullName}</div>
              <div className="text-sm text-gray-600">
                {e.username} · {e.isActive ? "Đang hoạt động" : "Đã khóa"}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ResetPasswordForm id={e.id} />
              <form action={setActiveAction}>
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="isActive" value={String(!e.isActive)} />
                <button className="text-sm underline">{e.isActive ? "Khóa" : "Mở khóa"}</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
