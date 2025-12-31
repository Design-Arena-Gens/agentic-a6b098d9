import { NextRequest, NextResponse } from "next/server";
import { getOAuthClient } from "@/lib/google";
import { applyAuthCookie, type AuthTokens } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error) {
    const response = NextResponse.redirect(new URL("/", request.url));
    applyAuthCookie(response, null);
    response.cookies.set({
      name: "yt_error",
      value: "Authorization failed",
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 10,
    });
    return response;
  }

  if (!code) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  const response = NextResponse.redirect(new URL("/", request.url));
  applyAuthCookie(response, tokens as AuthTokens);
  response.cookies.set({
    name: "yt_success",
    value: "connected",
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 10,
  });
  return response;
}

