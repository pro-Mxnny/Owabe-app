import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) return response;

  const pendingCookies: Array<{
    name: string;
    value: string;
    options: Record<string, unknown>;
  }> = [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items) {
        items.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          pendingCookies.push({
            name,
            value,
            options: options as Record<string, unknown>,
          });
        });
        response = NextResponse.next({ request });
        pendingCookies.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Keep getUser() here so protected route decisions use a verified user.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  let destination: URL | null = null;

  if (pathname.startsWith("/dashboard") && !user) {
    destination = request.nextUrl.clone();
    destination.pathname = "/login";
    destination.search = "";
    destination.searchParams.set("next", pathname);
  } else if (pathname === "/login" && user) {
    destination = request.nextUrl.clone();
    destination.pathname = "/dashboard";
    destination.search = "";
  }

  if (destination) {
    const redirected = NextResponse.redirect(destination);
    pendingCookies.forEach(({ name, value, options }) => {
      redirected.cookies.set(name, value, options);
    });
    return redirected;
  }

  return response;
}
