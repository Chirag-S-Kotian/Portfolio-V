














## Content

All content comes from the admin. Set these where the site is built and run:

| Variable | What it is |
|---|---|
| `SITE_URL` | this site's public origin |
| `CONTENT_API_URL` | the admin's `/api/public/v1/content` |
| `MEDIA_BASE_URL` | public address of the media bucket |
| `REVALIDATE_SECRET` | same value as the admin's; lets a save refresh the site |

If the admin is unreachable, a running site keeps its last content and a build uses
`src/data/content.snapshot.json`. Refresh that file with `npm run snapshot`.
Deploy the admin first: this site needs its media bucket.
