"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap space-y-4 py-32 text-center">
      <h1 className="title">This page could not load</h1>
      <p className="text-muted-foreground">Please try again in a moment.</p>
      <button type="button" className="btn bg-primary text-primary-foreground" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
