import { NextResponse } from "next/server";

// A quick check that sends visitors without a session cookie to the login page.
// The real check, against the database, is requireRole() in src/lib/session.js.
// Each area has its own cookie, so one browser can hold one sign-in per role.
const AREAS = ["admin", "staff", "caretaker"];

export function proxy(request) {
  const area = request.nextUrl.pathname.split("/")[1];
  const signedIn = AREAS.filter((role) => request.cookies.has(`session_${role}`));
  if (signedIn.length === 0) return NextResponse.redirect(new URL("/login", request.url));
  // Someone signed in with a different role is sent back to their own area.
  if (AREAS.includes(area) && !signedIn.includes(area)) {
    return NextResponse.redirect(new URL(`/${signedIn[0]}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/staff/:path*", "/caretaker/:path*", "/change-password", "/request-removal"],
};
