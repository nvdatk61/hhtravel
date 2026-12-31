"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

/** "Đăng xuất" for signed-in staff, "Đăng nhập" otherwise. Client-side, so public pages stay cacheable. */
export function FooterAuthLink() {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  if (!session) return <Link href="/login">Đăng nhập</Link>;
  return (
    <button
      type="button"
      className="footer-link-button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        const { error } = await authClient.signOut();
        setPending(false);
        if (!error) router.refresh();
      }}
    >
      {pending ? "Đang đăng xuất…" : "Đăng xuất"}
    </button>
  );
}
