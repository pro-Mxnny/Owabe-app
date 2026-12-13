import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// The vote pages, API routes, landing page and signup page are public.
export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
