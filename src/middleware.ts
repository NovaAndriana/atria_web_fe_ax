import { auth } from "@/lib/auth/options";
import { NextResponse } from "next/server";

const privatePatterns = [
  /^\/dashboard($|\/)/,
  /^\/user($|\/)/,
  /^\/admin($|\/)/,
  /^\/settings($|\/)/,
  /^\/cart($|\/)/,
  /^\/checkout($|\/)/,
];

const isPrivateRoute = (pathname: string) => {
  if (pathname === "/") return false;
  return privatePatterns.some((pattern) => pattern.test(pathname));
};

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/assets")
  ) {
    return;
  }

  const isAuthenticated = !!req.auth;
  const isPrivate = isPrivateRoute(pathname);

  if (isAuthenticated && pathname === "/login") {
    return Response.redirect(new URL("/", req.nextUrl.origin));
  }

  if (!isAuthenticated && isPrivate) {
    return Response.redirect(new URL("/login", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
