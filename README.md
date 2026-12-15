# social_post

Personal site hosted on GitHub Pages (Jekyll, custom theme in `_layouts/`, `_includes/` and `assets/css/main.css`).

## Structure

| Path | Purpose |
|------|---------|
| `index.md` | Home page |
| `about/`, `focus/`, `writing/` | About, focus areas, writing index |
| `_posts/` | Published posts, named `YYYY-MM-DD-title.md` (front matter: `layout: post`, `title`, `summary`) |
| `_drafts/` | Unpublished drafts |
| `analysis/` | Private content plan (excluded from site) |
| `linkedin/` | LinkedIn versions of posts (excluded from site) |
| `assets/images/` | Images |

## Publish

1. Create a public repo under `akshay1410`. Name it `akshay1410.github.io` for the URL `https://akshay1410.github.io`.
2. Push this directory.
3. Repo Settings > Pages > Deploy from branch > `main` / root.

## Preview locally (optional)

```
bundle install
bundle exec jekyll serve --drafts
```
