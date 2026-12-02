"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAuth } from "../utils/authStorage";

const subscribe = () => () => {};

// Pages inside the guard only render in the browser for a signed-in caretaker,
// so they can read localStorage directly in their initial state.
export default function CaretakerGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  const [auth] = useState(() => getAuth());
  const allowed = auth?.role === "caretaker";

  useEffect(() => {
    if (!allowed) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [allowed, router, pathname]);

  if (!isBrowser || !allowed) {
    return (
      <main className="min-h-screen bg-slate-50 p-10 text-center text-slate-500">
        Loading...
      </main>
    );
  }

  return <>{children}</>;
}
