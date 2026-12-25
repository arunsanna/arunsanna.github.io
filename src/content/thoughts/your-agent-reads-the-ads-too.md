---
title: "Your agent reads the ads too"
date: "2026-12-25"
genre: ai
summary: "When an agent pulls a web page it also pulls ads, garbage and injections, so the page needs sanitizing before the agent uses it."
tags: [agents, prompt-injection, web]
---

When agents pull information from web pages, the page contains a lot of information, and some of it may be poison that needs sanitization.

Sometimes it is ads. Sometimes it is injections and things like that. Sometimes it is just a lot of garbage.

Cutting the page is not the fix. We should not cut anything. Download it, then clean it up:

1. Pull the document.
2. Go through the sanitization and cleanup.
3. Pull only what you need.
