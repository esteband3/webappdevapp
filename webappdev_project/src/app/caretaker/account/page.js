"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CaretakerAccountPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/caretaker?tab=account");
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
      <div className="text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-red-700 border-r-transparent align-[-0.125em]"></div>
        <p className="mt-4 text-sm font-medium">Loading Caretaker Account...</p>
      </div>
    </main>
  );
}
