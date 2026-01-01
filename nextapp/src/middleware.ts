import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function setHeadersAndNextResponse(request: NextRequest) {
  const res = NextResponse.next();
  const pathname = request.nextUrl.pathname;
  res.headers.set("x-current-path", pathname);
  const next = request.nextUrl.searchParams.get("next");
  if (next) {
    res.headers.set("x-login-redirect", pathname);
  }
  return res;
}

export async function middleware(request: NextRequest) {
  return setHeadersAndNextResponse(request);
}

export const config = {
  matcher: [
    "/((?!_next).*)", // Excludes paths starting with /_next
  ],
};
