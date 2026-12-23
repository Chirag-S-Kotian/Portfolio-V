"use client";

import { ExternalLink, GitFork, Search, Star } from "lucide-react";
import { useState } from "react";

export type Repo = {
  id: number;
  name: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  description: string | null;
  html_url: string;
};

export function RepoList({ repos }: { repos: Repo[] }) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const languages = Array.from(new Set(repos.map((r) => r.language).filter((l): l is string => !!l))).sort();
  const needle = query.trim().toLowerCase();
  const shown = repos.filter(
    (r) => (!language || r.language === language) && (!needle || `${r.name} ${r.description ?? ""}`.toLowerCase().includes(needle))
  );
  const field = "min-h-11 rounded border-2 border-input bg-card px-3 text-sm font-semibold text-card-foreground";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <label className={`${field} flex flex-1 basis-64 items-center gap-2`}>
          <Search className="size-4" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repositories"
            aria-label="Search repositories"
            className="w-full bg-transparent placeholder:text-muted-foreground focus:outline-none"
          />
        </label>
        {languages.length > 0 && (
          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language" className={field}>
            <option value="">All languages</option>
            {languages.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {shown.length === 0 ? "No repository matches. Clear the search or pick another language." : `${shown.length} of ${repos.length} repositories`}
      </p>
      <ul className="cargo grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((repo) => (
          <li key={repo.id}>
            <a
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hoist-in group block h-full rounded border bg-card text-card-foreground transition-colors hover:border-foreground"
            >
              <div className="flex h-full flex-col gap-3 p-5">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <span className="truncate">{repo.name}</span>
                  <ExternalLink className="size-4 shrink-0 opacity-50 group-hover:opacity-100" aria-hidden />
                </h2>
                {repo.description && <p className="line-clamp-3 text-sm text-muted-foreground">{repo.description}</p>}
                <p className="mt-auto flex items-center gap-4 text-sm font-semibold">
                  {repo.language && <span className="rounded-sm bg-muted px-2 py-0.5 text-xs">{repo.language}</span>}
                  <span className="ml-auto flex items-center gap-1">
                    <Star className="size-4" aria-label="Stars" />
                    {repo.stargazers_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork className="size-4" aria-label="Forks" />
                    {repo.forks_count}
                  </span>
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
