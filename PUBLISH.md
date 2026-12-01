# Publish TokenLens — GitHub + Promotion Checklist

Name: **TokenLens**
Tagline: See your AI tokens live, like a Call button.
Repo name to use: `TokenLens` — github.com/Anuj-j96/TokenLens

## 1. Upload to GitHub (5 minutes)
1. On github.com, New repository > Name: `TokenLens`, Description: `Live token usage % for Muse, ChatGPT, Claude, Gemini and every AI — small floating pill, auto-tracking, no copy-paste, local only.`
2. Public, Add README — skip, you already have one. Add MIT License.
3. On your PC in the TokenLens folder:
```
git init
git add .
git commit -m "TokenLens v1.3.0 - auto-tracking, smooth drag, no copy-paste"
git branch -M main
git remote add origin https://github.com/Anuj-j96/TokenLens.git
git push -u origin main
```
4. On GitHub repo page: Settings > About > add topics: `chrome-extension`, `token-usage`, `chatgpt`, `claude`, `muse`, `gemini`, `ai-tools`, `productivity`
5. Add a screenshot: take a screenshot of the pill on muse.ai like the one you sent me (0.6% used), upload it to README. Add a 20-second screen recording if you can — drag the pill, chat, watch % rise.
6. Create a Release: Releases > Draft new release > Tag v1.3.0 > Title `TokenLens v1.3.0` > attach TokenLens.zip.

## 2. Chrome Web Store (for real users, $5 one-time)
1. developer.chrome.com, pay $5 developer fee once.
2. New item > upload TokenLens.zip > fill store listing: name TokenLens, description from README, category Productivity, screenshots 1280x800.
3. Takes 1-3 days to review. This is where most installs come from — link it in your GitHub README.

## 3. Where to promote — in this order
Do these in order, one post each, same screenshot + 20-sec video:

1. **Product Hunt** — producthunt.com/posts/new — Launch day, best for downloads. Post on Tuesday-Thursday morning IST / US evening. Title: TokenLens — See your AI token usage live.
2. **Hacker News — Show HN** — news.ycombinator.com/submit — Title: Show HN: TokenLens – live token % for every AI chat. Developers love this, no ads.
3. **Reddit** — r/ChatGPT, r/ClaudeAI, r/chrome_extensions, r/SideProject, r/opensource — Post the demo, not just a link. Say: I built this because Muse only shows % in its own app, I wanted it for all AIs. Follow each subreddit's self-promo rule (usually 1 post, no spam).
4. **X / Twitter** — Post the video, tag @ChatGPT, @Claude, @Muse. Use #BuildInPublic #ChromeExtension #AItools.
5. **LinkedIn** — Same video, story: I was at 0.6% and had no idea, so I built TokenLens.
6. **YouTube Shorts + Instagram Reels** — You already run this channel. 20-sec demo: open Muse, pill at 0.6%, type, % rises, drag it. Link GitHub in bio/description. This is your best traffic — your horror Shorts audience already trusts you.
7. **Dev.to + Hashnode** — Write: How I built TokenLens, why drag lagged and how requestAnimationFrame fixed it. Link GitHub at the end.
8. **Chrome Web Store + GitHub** — link each other. Add the Chrome Web Store link to GitHub README once live.

## 4. What NOT to do
- Do not claim exact token counts — providers do not expose them. Say estimate, always.
- Do not post the same link 5 times in one subreddit in one day — you will get banned.
- Do not pay for promotion until you have 10 real users telling you it works.

## 5. After launch
Watch GitHub Issues for: pill not showing on X site, wrong % on long chats, drag still laggy. Fix, bump version to 1.3.1, push, update Chrome Web Store.
