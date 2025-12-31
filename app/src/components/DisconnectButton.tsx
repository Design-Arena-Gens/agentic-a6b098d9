"use client";

import { useState } from "react";

export function DisconnectButton() {
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        setLoading(true);
        try {
          await fetch("/api/google/logout", { method: "POST" });
          window.location.reload();
        } finally {
          setLoading(false);
        }
      }}
      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
      disabled={loading}
    >
      {loading ? "Removing…" : "Disconnect"}
    </button>
  );
}
