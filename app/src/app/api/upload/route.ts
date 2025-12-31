import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { Readable } from "stream";
import { getOAuthClient } from "@/lib/google";
import { applyAuthCookie, readTokens, type AuthTokens } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const tokens = await readTokens();

  if (!tokens?.access_token) {
    return NextResponse.json(
      { error: "Not authenticated with Google" },
      { status: 401 }
    );
  }

  const formData = await request.formData();
  const video = formData.get("video");
  const title = (formData.get("title") as string | null) ?? "Untitled Upload";
  const description =
    (formData.get("description") as string | null) ?? "Uploaded via agent";
  const tagsRaw = (formData.get("tags") as string | null) ?? "";
  const privacyStatus =
    (formData.get("privacyStatus") as string | null) ?? "private";

  if (!(video instanceof File)) {
    return NextResponse.json(
      { error: "Video file is required" },
      { status: 400 }
    );
  }

  const client = getOAuthClient();
  client.setCredentials(tokens);

  let freshTokens: AuthTokens = tokens;
  if (!tokens.expiry_date || tokens.expiry_date <= Date.now()) {
    try {
      const response = await client.refreshAccessToken();
      const credentials = response.credentials;
      freshTokens = {
        access_token: credentials.access_token ?? tokens.access_token,
        refresh_token: credentials.refresh_token ?? tokens.refresh_token,
        scope: credentials.scope ?? tokens.scope,
        token_type: credentials.token_type ?? tokens.token_type,
        expiry_date: credentials.expiry_date ?? tokens.expiry_date,
      };
      client.setCredentials(freshTokens);
    } catch (refreshError) {
      console.error("Token refresh failed", refreshError);
      return NextResponse.json(
        { error: "Authentication expired. Reconnect Google." },
        { status: 401 }
      );
    }
  }

  const youtube = google.youtube({
    version: "v3",
    auth: client,
  });

  const buffer = Buffer.from(await video.arrayBuffer());
  const media = Readable.from(buffer);
  const parts = ["snippet", "status"];

  const snippet: { title: string; description: string; tags?: string[] } = {
    title,
    description,
  };

  const tags = tagsRaw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (tags.length) {
    snippet.tags = tags;
  }

  try {
    const upload = await youtube.videos.insert({
      part: parts,
      requestBody: {
        snippet,
        status: {
          privacyStatus,
        },
      },
      media: {
        body: media,
      },
    });

    const response = NextResponse.json({
      videoId: upload.data.id,
      status: "uploaded",
    });
    applyAuthCookie(response, freshTokens);
    return response;
  } catch (error) {
    console.error("YouTube upload failed", error);
    return NextResponse.json(
      { error: "Upload failed", details: `${error}` },
      { status: 500 }
    );
  }
}
