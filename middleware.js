import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // 1. Kalau sudah login → redirect dari login/register
  if (token && (pathname === "/login" || pathname === "/register")) {
    if (token.role === "admin") {
      return NextResponse.redirect(new URL("/dashboard/admin", req.url));
    } else if (token.role === "guru") {
      return NextResponse.redirect(new URL("/dashboard/guru", req.url));
    } else if (token.role === "siswa") {
      return NextResponse.redirect(new URL("/dashboard/siswa", req.url));
    }
    return NextResponse.redirect(new URL("/", req.url));
  }

  // 2. Kalau BELUM login → redirect ke login
  const publicPaths = ["/login", "/register"];
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  if (!token && !isPublicPath) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // 3. Role-based access control
  if (pathname.startsWith("/dashboard/admin") && token?.role !== "admin") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (pathname.startsWith("/dashboard/guru") && token?.role !== "guru") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (pathname.startsWith("/dashboard/siswa") && token?.role !== "siswa") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
