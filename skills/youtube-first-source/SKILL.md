---
name: youtube-first-source
description: Run YouTube-first source collection for deep research topics. Use when Jeremy asks to gather YouTube evidence into research/<topic-slug>/youtube with scoring (90% relevance, 5% views, 5% comments), per-video takeaways/challenges/references, and one combined clean transcript file.
---

# Youtube First source

## Output path
- `/Users/stella/.openclaw/workspace/research/<topic-slug>/youtube/`

## Required outputs
- `youtube_source_report.md`
- `youtube_metadata.json`
- `youtube_transcript_full.txt` (single combined clean transcript)
- `youtube_full_report_question.md` (only if topic is a question)

## Run

```bash
python3 /Users/stella/.openclaw/workspace/skills/youtube-first-source/scripts/run_youtube_first_source.py \
  --topic "<topic text>" \
  --out "/Users/stella/.openclaw/workspace/research/<topic-slug>" \
  --min-videos 20
```

## Rules
- Score formula is fixed: `0.90*relevance + 0.05*views_norm + 0.05*comments_norm`.
- Include in report per video: title, one-click URL, publish date, key takeaways, argument challenges, and referenced links.
- Flag stale/overtime-risk videos.
- Use YouTube as first source only; final conclusions still require later primary/official validation.
