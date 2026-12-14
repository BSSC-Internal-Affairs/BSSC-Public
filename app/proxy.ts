import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get("bssc_refresh")?.value;

  const isLogin = pathname === "/login";

  const isPublicRoute = publicRoutes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`)
  );

  const isProtectedRoute = protectedRoutes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`)
  );

  // 1. User memiliki token dan mencoba membuka /login
  if (isLogin && token) {
    return NextResponse.redirect(
      new URL("/dashboard", request.url)
    );
  }

  // 2. Protected route tanpa token
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  // 3. Public route
  //    - tanpa token → boleh
  //    - dengan token → boleh
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // 4. Login tanpa token
  if (isLogin) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|sw.js|icon.png|apple-icon.png).*)",
  ],
};
const publicRoutes = [
    "/home",
    "/about",
    "/organization-structure",
    "/contact",
    "/gallery",
    "/article"
]

const protectedRoutes = [
    "/dashboard/[division]/[subdivision]",
]