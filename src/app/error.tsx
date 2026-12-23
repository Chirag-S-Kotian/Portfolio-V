"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="py-24 text-center space-y-4">
      <h1 className="text-2xl font-bold">This page could not load</h1>
      <p className="text-muted-foreground">Please try again in a moment.</p>
      <button className="underline" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
