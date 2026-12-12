import Link from "next/link";
import { requireRole } from "@/server/auth/guard";
import { listAccommodationTypes, listAdminProperties } from "@/server/catalog";
import { deletePropertyAction, setPropertyStatusAction } from "./actions";
import { PropertyForm } from "./property-form";

export const metadata = { title: "Cơ sở lưu trú | HH Travel" };

export default async function AdminPropertiesPage() {
  await requireRole("ADMIN");
  const [properties, types] = await Promise.all([
    listAdminProperties(),
    listAccommodationTypes(),
  ]);

  return (
    <main className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Quản trị danh mục</p>
          <h1 className="text-2xl font-semibold">Cơ sở lưu trú</h1>
        </div>
        <Link href="/stays" className="text-sm underline">Xem trang công khai</Link>
      </header>

      <section aria-labelledby="property-list-title" className="grid gap-3">
        <h2 id="property-list-title" className="text-lg font-semibold">Danh sách cơ sở</h2>
        {properties.length === 0 ? (
          <p className="rounded-lg border border-border p-5 text-sm text-muted-foreground">Chưa có cơ sở lưu trú. Tạo cơ sở đầu tiên ở biểu mẫu bên dưới.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr><th className="p-3 font-medium">Tên nội bộ</th><th className="p-3 font-medium">Tên công khai</th><th className="p-3 font-medium">Tỉnh / thành</th><th className="p-3 font-medium">Sản phẩm</th><th className="p-3 font-medium">Trạng thái</th><th className="p-3 font-medium">Thao tác</th></tr>
              </thead>
              <tbody>
                {properties.map((property) => (
                  <tr className="border-t border-border" key={property.id}>
                    <td className="p-3"><Link className="font-medium underline" href={`/admin/properties/${property.id}`}>{property.internalName}</Link></td>
                    <td className="p-3">{property.publicName}</td>
                    <td className="p-3">{property.province}</td>
                    <td className="p-3">{property.productCount}</td>
                    <td className="p-3">{property.isActive ? "Đang hoạt động" : "Đã tạm ẩn"}</td>
                    <td className="p-3">
                      <div className="flex gap-3">
                        <form action={setPropertyStatusAction.bind(null, property.id, !property.isActive)}>
                          <button className="underline" type="submit">{property.isActive ? "Tạm ẩn" : "Kích hoạt"}</button>
                        </form>
                        <form action={deletePropertyAction.bind(null, property.id)}>
                          <button className="text-destructive underline" type="submit">Lưu trữ</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PropertyForm types={types} />
    </main>
  );
}
