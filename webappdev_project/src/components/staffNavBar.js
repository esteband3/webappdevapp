"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuth, getAuth } from "../utils/authStorage";
import { useState } from "react";

export default function StaffNavBar() {
  const pathname = usePathname(); const router = useRouter(); const [user] = useState(() => getAuth());
  const links = [["Home", "/staff"], ["Requests", "/staff/requests"], ["Children", "/staff/children"], ["Attendance", "/staff/attendance"], ["Payments", "/staff/payments"]];
  return <nav className="bg-red-700 text-white shadow-md"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4"><Link href="/staff" className="mr-4"><div className="font-bold">Smart Children</div><div className="text-xs text-red-100">Staff Portal</div></Link><div className="flex flex-wrap items-center gap-1">{links.map(([label, href]) => <Link key={href} href={href} className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-red-800 ${pathname === href ? "bg-red-800" : ""}`}>{label}</Link>)}{user && <span className="mx-2 hidden text-sm text-red-100 md:inline">{user.name}</span>}<button onClick={() => { clearAuth(); router.push("/login"); }} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800">Log Out</button></div></div></nav>;
}
