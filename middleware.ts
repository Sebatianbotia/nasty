import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const publicPagePaths = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Saltar archivos estáticos y rutas de API completamente
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/api/") ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|css|js)$/)
  ) {
    return NextResponse.next();
  }

  // Solo actuar en rutas de PÁGINAS
  const isPublicPage = publicPagePaths.includes(pathname);
  const token = request.cookies.get("auth_token")?.value;

  // Sin cookie → redirigir a login (si no es página pública)
  if (!token) {
    if (!isPublicPage) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  // Verificar JWT
  let isValid = false;
  try {
    const key = new TextEncoder().encode(
      process.env.JWT_SECRET || "default_secret_key"
    );
    await jwtVerify(token, key);
    isValid = true;
  } catch {
    isValid = false;
  }

  if (!isValid && !isPublicPage) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("auth_token");
    return response;
  }

  if (isValid && pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
