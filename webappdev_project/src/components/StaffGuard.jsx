"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAuth } from "../utils/authStorage";
export default function StaffGuard({ children }) {
  const router = useRouter(); const pathname = usePathname();
  useEffect(() => { const auth = getAuth(); if (!auth || auth.role !== "staff") router.replace(`/login?next=${encodeURIComponent(pathname)}`); }, [router, pathname]);
  return <>{children}</>;
}
