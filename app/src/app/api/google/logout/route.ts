import { NextResponse } from "next/server";
import { applyAuthCookie } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ status: "disconnected" });
  applyAuthCookie(response, null);
  response.cookies.set({
    name: "yt_success",
    value: "disconnected",
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 10,
  });
  return response;
}

