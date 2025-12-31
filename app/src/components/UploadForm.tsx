"use client";

import { useState } from "react";

type UploadResponse =
  | { status: "idle" }
  | { status: "uploading" }
  | { status: "error"; message: string }
  | { status: "success"; videoId: string };

export function UploadForm({ disabled }: { disabled: boolean }) {
  const [response, setResponse] = useState<UploadResponse>({ status: "idle" });

  return (
    <form
      className="mt-8 flex w-full max-w-2xl flex-col gap-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      onSubmit={async (event) => {
        event.preventDefault();
        if (disabled) return;
        const formData = new FormData(event.currentTarget);
        const file = formData.get("video");
        if (!file || !(file instanceof File)) {
          setResponse({ status: "error", message: "Choose a video file." });
          return;
        }
        setResponse({ status: "uploading" });
        try {
          const result = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });
          if (!result.ok) {
            const data = await result.json().catch(() => null);
            throw new Error(data?.error ?? "Upload failed");
          }
          const data = (await result.json()) as { videoId: string };
          setResponse({ status: "success", videoId: data.videoId });
          event.currentTarget.reset();
        } catch (error) {
          setResponse({
            status: "error",
            message:
              error instanceof Error ? error.message : "Unexpected error.",
          });
        }
      }}
    >
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Video File
        </label>
        <input
          type="file"
          name="video"
          accept="video/*"
          required
          disabled={disabled || response.status === "uploading"}
          className="mt-2 w-full cursor-pointer rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Title
          </label>
          <input
            type="text"
            name="title"
            placeholder="My YouTube Upload"
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-blue-400"
            disabled={disabled || response.status === "uploading"}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Privacy
          </label>
          <select
            name="privacyStatus"
            defaultValue="private"
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-blue-400"
            disabled={disabled || response.status === "uploading"}
          >
            <option value="private">Private</option>
            <option value="unlisted">Unlisted</option>
            <option value="public">Public</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Description
        </label>
        <textarea
          name="description"
          rows={4}
          placeholder="Tell viewers about your video..."
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-blue-400"
          disabled={disabled || response.status === "uploading"}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Tags (comma separated)
        </label>
        <input
          type="text"
          name="tags"
          placeholder="tutorial, coding, nextjs"
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-blue-400"
          disabled={disabled || response.status === "uploading"}
        />
      </div>

      <button
        type="submit"
        disabled={disabled || response.status === "uploading"}
        className="flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-blue-300"
      >
        {response.status === "uploading" ? "Uploading…" : "Upload to YouTube"}
      </button>

      {response.status === "error" && (
        <p className="text-sm text-red-500">{response.message}</p>
      )}

      {response.status === "success" && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
          Uploaded successfully. View on{" "}
          <a
            className="font-semibold underline"
            href={`https://studio.youtube.com/video/${response.videoId}/edit`}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube Studio
          </a>
          .
        </div>
      )}
    </form>
  );
}

