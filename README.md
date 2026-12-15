# social_post

Personal site hosted on GitHub Pages (Jekyll, custom theme in `_layouts/`, `_includes/` and `assets/css/main.css`).

## Structure

| Path | Purpose |
|------|---------|
| `index.md` | Home page |
| `writing/`, `topics/`, `framework/`, `about/` | Section pages |
| `_posts/` | Posts, named `YYYY-MM-DD-title.md` |
| `_drafts/` | Unpublished drafts |
| `_data/topics.yml` | Topic list (drives filters, topic page, post chips) |
| `_data/upcoming.yml` | Planned posts shown until real posts exist |
| `_layouts/`, `_includes/` | Templates; `_includes/control-plane.html` is the diagram |
| `assets/css/main.css`, `assets/js/site.js` | Styles and small scripts (theme, filter, TOC) |
| `analysis/` | Private content plan (excluded from site) |
| `linkedin/` | LinkedIn versions of posts (excluded from site) |

Post front matter:

```
---
layout: post
title: "Title"
summary: "One or two sentences."
topics: [agent-governance]
takeaways:
  - Key point one
  - Key point two
---
```

## Publish

1. Create a public repo under `akshay1410`. Name it `akshay1410.github.io` for the URL `https://akshay1410.github.io`.
2. Push this directory.
3. Repo Settings > Pages > Deploy from branch > `main` / root.

## Preview locally (optional)

```
bundle install
bundle exec jekyll serve --drafts
```
