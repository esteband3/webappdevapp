"use client";
import { useEffect, useState } from "react";
import { getChildren, getChildRequests, getAttendance } from "../../utils/staffStorage";
export default function StaffHome() {
  const [stats, setStats] = useState({ children: 0, requests: 0, today: 0 });
  useEffect(() => { const today = new Date().toISOString().slice(0, 10); setStats({ children: getChildren().length, requests: getChildRequests().length, today: getAttendance().filter(a => a.date === today).length }); }, []);
  const cards = [['Children', stats.children, 'View child profiles'], ['Pending Requests', stats.requests, 'Review caretaker requests'], ['Today\'s Attendance', stats.today, 'Record or view attendance']];
  return <main className="mx-auto max-w-7xl px-6 py-10"><div className="mb-8"><h1 className="text-3xl font-bold text-slate-900">Welcome back, Staff Member!</h1><p className="mt-1 text-slate-500">Manage children, attendance, and requests.</p></div><div className="grid gap-5 sm:grid-cols-3">{cards.map(([title,value,desc])=><div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p><p className="mt-3 text-3xl font-bold text-slate-900">{value}</p><p className="mt-2 text-sm text-slate-500">{desc}</p></div>)}</div></main>;
}
