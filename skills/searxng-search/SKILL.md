---
name: searxng-search
description: Use local SearXNG for web discovery when broad search is needed and Brave/Perplexity keys are unavailable. Use for research tasks requiring multi-result web search.
---

# SearXNG Search

Use local SearXNG endpoint:
- Base URL: `http://127.0.0.1:8088`
- JSON search endpoint: `/search?q=<query>&format=json`

## Quick usage

```bash
bash scripts/search.sh "your query"
```

## Notes

- Returns multiple results (title/url/content snippets).
- Use for discovery, then follow with direct fetch/verification.
- Prefer official sources for final fact confirmation.
