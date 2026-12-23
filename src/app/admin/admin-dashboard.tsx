import { StatusBadge } from "@/components/status-badge";
import Link from "next/link";
import { getAdminOverview } from "@/server/catalog";
import { ArrowUpRightIcon } from "@/components/icons";

type AdminOverviewData = Awaited<ReturnType<typeof getAdminOverview>>;

const numberFormat = new Intl.NumberFormat("vi-VN");
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "short",
});

export function AdminDashboard({ data }: { data: AdminOverviewData }) {
  const metrics = [
    {
      label: "Cơ sở lưu trú",
      ...data.properties,
      href: "/admin/properties",
      caption: "Hồ sơ trong danh mục",
    },
    {
      label: "Sản phẩm",
      ...data.products,
      href: "/admin/properties",
      caption: "Thuộc các cơ sở đang hoạt động",
    },
    {
      label: "Tài khoản nhân viên",
      ...data.employees,
      href: "/admin/employees",
      caption: "Tài khoản có quyền truy cập",
    },
  ];

  return (
    <main className="grid gap-8">
      <header className="flex flex-col gap-6 rounded-3xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">
            HH Travel · Vận hành
          </p>
          <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
            Tổng quan quản trị
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/80">
            Theo dõi danh mục lưu trú, sản phẩm và quyền truy cập của đội ngũ tại một nơi.
          </p>
        </div>
        <Link
          href="/admin/properties"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-3 rounded-full bg-background px-5 text-sm font-medium !text-foreground transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Mở danh mục <ArrowUpRightIcon size={16} className="rotate-45" />
        </Link>
      </header>

      <section aria-label="Chỉ số vận hành" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <article key={metric.label} className="flex min-h-48 flex-col justify-between rounded-2xl border border-border/30 bg-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">{metric.label}</h2>
                <p className="mt-4 font-mono text-4xl font-medium tracking-tight text-foreground">
                  {numberFormat.format(metric.total)}
                </p>
              </div>
              <span className="rounded-full bg-accent/15 px-3 py-1.5 text-xs font-medium text-foreground">
                {numberFormat.format(metric.active)} hoạt động
              </span>
            </div>
            <div className="mt-6 flex items-end justify-between gap-3">
              <p className="text-sm text-muted-foreground">{metric.caption}</p>
              <Link
                href={metric.href}
                className="shrink-0 text-sm font-medium underline decoration-accent underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Xem <span className="sr-only">{metric.label.toLowerCase()}</span>
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <article className="rounded-2xl border border-border/30 bg-card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Lối tắt
          </p>
          <h2 className="mt-2 font-serif text-2xl text-foreground">Tác vụ thường dùng</h2>
          <div className="mt-5 grid gap-3">
            <QuickLink
              href="/admin/properties"
              title="Cơ sở lưu trú"
              description="Tạo cơ sở, cập nhật thông tin và trạng thái"
            />
            <QuickLink
              href="/admin/employees"
              title="Tài khoản nhân viên"
              description="Quản lý quyền truy cập và tài khoản đội ngũ"
            />
          </div>
        </article>

        <article className="rounded-2xl border border-border/30 bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Danh mục
              </p>
              <h2 className="mt-2 font-serif text-2xl text-foreground">Cập nhật gần đây</h2>
            </div>
            <Link href="/admin/properties" className="text-sm font-medium underline decoration-accent underline-offset-4">
              Tất cả cơ sở
            </Link>
          </div>

          {data.recentProperties.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-border/50 p-5">
              <p className="font-medium">Danh mục đang trống</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Tạo cơ sở lưu trú đầu tiên để bắt đầu quản lý sản phẩm.
              </p>
              <Link href="/admin/properties" className="mt-4 inline-flex text-sm font-medium underline decoration-accent underline-offset-4">
                Thêm cơ sở <ArrowUpRightIcon size={16} className="ml-1.5 inline rotate-45" />
              </Link>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-border/30">
              {data.recentProperties.map((property) => (
                <li key={property.id}>
                  <Link
                    href={`/admin/properties/${property.id}`}
                    className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{property.publicName}</p>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{property.province}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 text-xs text-muted-foreground">
                      <span>{numberFormat.format(property.productCount)} sản phẩm</span>
                      <StatusBadge active={property.isActive} inactiveLabel="Tạm ẩn" />
                      <time dateTime={property.updatedAt.toISOString()}>{dateFormat.format(property.updatedAt)}</time>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </main>
  );
}

function QuickLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-xl border border-border/30 p-4 transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span>
        <span className="block font-medium text-foreground">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{description}</span>
      </span>
      <ArrowUpRightIcon size={18} className="shrink-0 rotate-45 text-primary" />
    </Link>
  );
}
