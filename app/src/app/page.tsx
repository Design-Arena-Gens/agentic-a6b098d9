import Link from "next/link";
import { cookies } from "next/headers";
import { UploadForm } from "@/components/UploadForm";
import { DisconnectButton } from "@/components/DisconnectButton";

export default async function Home() {
  const cookieStore = await cookies();
  const isConnected = Boolean(cookieStore.get("yt_tokens"));
  const success = cookieStore.get("yt_success")?.value;
  const error = cookieStore.get("yt_error")?.value;

  return (
    <div className="min-h-screen bg-neutral-100 py-16 font-sans text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6">
        <header className="flex flex-col gap-6 rounded-3xl bg-gradient-to-br from-blue-500 via-violet-500 to-indigo-500 p-10 text-white shadow-lg">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-blue-100">
                Agentic Uploader
              </p>
              <h1 className="mt-2 text-4xl font-bold leading-tight md:text-5xl">
                Automate YouTube uploads effortlessly
              </h1>
              <p className="mt-4 max-w-3xl text-base text-blue-100 md:text-lg">
                Connect your Google account, drop a video, and publish it to your channel without leaving this page.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 rounded-2xl bg-white/10 p-4 text-sm font-medium md:text-base">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs uppercase tracking-wide">
                Status
              </span>
              <span className="text-lg font-semibold">
                {isConnected ? "Connected to YouTube" : "Not connected"}
              </span>
              {isConnected ? (
                <DisconnectButton />
              ) : (
                <Link
                  href="/api/google/authorize"
                  className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50"
                >
                  Connect Google Account
                </Link>
              )}
            </div>
          </div>
          {(success || error) && (
            <div className="rounded-lg border border-white/30 bg-black/20 px-4 py-3 text-sm backdrop-blur">
              {success === "connected" && "Google account connected. You can start uploading."}
              {success === "disconnected" && "Disconnected from Google account."}
              {error === "Authorization failed" && "Authorization failed. Try connecting again."}
            </div>
          )}
        </header>

        <section className="flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">Upload a new video</h2>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
              Provide metadata, choose privacy level, and we&apos;ll handle the YouTube API for you. Large files may take a moment to stream.
            </p>
          </div>
          <UploadForm disabled={!isConnected} />
          {!isConnected && (
            <p className="text-sm text-orange-600">
              Connect your Google account above to enable uploads.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
