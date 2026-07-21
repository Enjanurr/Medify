// components/ui/ErrorBanner.tsx
"use client";

interface ErrorBannerProps {
  error: string;
  onDismiss: () => void;
}

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  if (!error) return null;

  return (
    <div className="bg-red-50 border-b border-red-200 text-red-600 text-sm px-4 py-2 flex justify-between flex-shrink-0">
      <span>{error}</span>
      <button className="underline hover:text-red-800" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  );
}