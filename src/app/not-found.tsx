import Link from "next/link";

export const metadata = { title: "Không tìm thấy trang | HH Travel" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6 text-center">
      <p className="eyebrow justify-center"><span /> 404</p>
      <h1 className="font-serif text-4xl tracking-tight">Không tìm thấy trang này</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Đường dẫn có thể đã thay đổi, hoặc chỗ nghỉ này hiện không còn hiển thị.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link className="inline-flex min-h-12 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90" href="/stays">Xem chỗ nghỉ</Link>
        <Link className="inline-flex min-h-12 items-center rounded-md border border-border px-5 text-sm font-medium hover:bg-muted/10" href="/">Về trang chủ</Link>
      </div>
    </main>
  );
}
