import { NextResponse } from "next/server";

// A quick check that sends visitors without a session cookie to the login page.
// The real check, against the database, is requireRole() in src/lib/session.js.
export function proxy(request) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/staff/:path*", "/caretaker/:path*", "/change-password", "/request-removal"],
};
