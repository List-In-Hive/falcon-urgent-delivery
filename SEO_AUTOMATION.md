# Falcon Urgent Delivery SEO automation

This file is the SEO part of the scheduled run on the 10th, 20th and 28th of every month. It runs **first**, before the blog steps in `BLOG_AUTOMATION.md`, in the same session: check the whole site, make **at most 3** small SEO improvements, publish them in their own commit, then go on to the blog. Nobody approves the run, so follow every rule here exactly. When something isn't covered, choose the safer option: change less, never more. No change is a good result when nothing needs one.

The SEO step must never delay or block the article. If it hits a problem it can't fix within the rules, it undoes its changes and the run continues with the blog.

The site is a Next.js app (`npm run build` builds it into `.next/`; the SEO check runs it with `next start`), deployed by Netlify from `main`. The live address is the `<loc>` addresses in the built sitemap (today **https://www.falconurgentdelivery.com**).

## What the SEO step may change

Only what search engines read: titles, descriptions, headings, image alt text, links between pages, structured data, the sitemap and robots rules.

| File | What may change |
| --- | --- |
| `app/**/page.tsx`, `app/layout.tsx` | the `metadata` export or `generateMetadata` (title, description, canonical, Open Graph), the wording of `h1` to `h3` headings (keep every element, class and component around the words), alt text values, and values inside structured data objects defined in the file |
| `lib/schema.ts` (structured data builders) | how titles and descriptions are put together, structured data fields |
| `lib/content.ts` (alt values only) | alt text values |
| `content/blog/*.md` (existing articles) | front matter `title`, `description` and `coverAlt`; the wording of `##` and `###` headings; image alt text; internal links (see the rules below) |
| `app/sitemap.ts`, `app/robots.ts` | which pages are listed or blocked |
| `content/seo-log.md` | the log of SEO changes (step 7) |

Never change anything else: no design, layout, styles, class names, components or page copy other than headings, and never `lib/pricing.ts`, `lib/payment-links.ts`, the order pages and their code, `lib/netlify-forms.ts`, `lib/validate.ts`, `lib/origin.ts`, `lib/site.ts`, `app/api/`, testimonials and the blog image drawings. Never touch images or image records, `package.json`, settings, `scripts/`, `BLOG_AUTOMATION.md`, this file, `content/blog-topics.md` or `content/blog-sources.md`. Never change a page's address, delete a page, article, section or working link, or add `noindex` to a page people should find. If an improvement needs a change outside this list, don't make it: list it under **Needs a person** in the log.

## Rules for the words

- **Facts:** use only what the site already says: the facts files listed in step 5 of `BLOG_AUTOMATION.md` and the page itself. Never add a price, rating, review count, award, guarantee, promise, service, service area, opening hours or credential that the page doesn't state.
- **Titles:** 30 to 65 characters as shown in the browser tab (the `<title>` the check reads), unique on the site, saying what the page is and, where it fits, the city. Articles also keep the title limit in `BLOG_AUTOMATION.md` step 6.
- **Descriptions:** 120 to 160 characters, unique, one or two plain sentences about what the reader gets on the page.
- **Headings:** one `h1` per page that says what the page is about. Change heading words only when the check finds a problem or the heading doesn't say what the section is.
- **Alt text:** what the image shows, under 125 characters, no "image of", no keyword lists.
- **Links between pages:** link words that already describe the target page, or add one short sentence that is true and fits where it goes. At most 2 new links in any one page per run, only to pages the check visited, and never in the first sentence of an article.
- **Structured data** must match what the page shows. Never add `AggregateRating` or `Review` data, and never add FAQ data for questions that aren't on the page.
- **Style:** write for people. US English, the site's voice, no keyword lists, no repeated phrases, no ALL CAPS, no emojis, no exclamation marks, no em dashes.
- **Stability:** don't reword, undo or redo anything that `content/seo-log.md` shows was changed in the last 60 days, unless the check now reports an error on it.

## Steps

### 1. Set up

```bash
npm ci
npm ci --prefix scripts/seo-audit
```

If `git commit` later asks who you are, run `git config user.name "Falcon Urgent Delivery blog"` and `git config user.email "hello@inspirovatecreatives.com"` in the repo.

### 2. Check this run hasn't already done SEO today

Get today's date in Los Angeles with `TZ=America/Los_Angeles date +%Y-%m-%d`. If `content/seo-log.md` already has a row with that date, skip to the blog steps and report "SEO already done today".

### 3. Check the site

```bash
npm run build
node scripts/seo-audit/audit.mjs --save before
```

The check serves the build locally, visits every page and lists **errors**, **warnings** and **opportunities** with the page each one is on. Read `content/seo-log.md` too: what earlier runs changed and what is waiting for a person. If the build or the check itself fails, report it and skip to the blog steps.

### 4. Choose up to 3 improvements

One improvement is one problem, fixed in one place or the same way everywhere it appears: for example, how the site name is added to titles (fixes every page at once), one page's title and description, or links added toward one article. Choose in this order:

1. Errors from the check.
2. Warnings, starting with a change that fixes many pages at once.
3. Opportunities: links toward articles that few pages link to, newest articles first, placed in the text of related articles or service pages.
4. Only if nothing above is left: one clear improvement you can see yourself, with a concrete reason you can write in the log (for example, a service page's title doesn't name the service or the city). Otherwise make no change.

Skip anything outside the allowed files or against the rules; note it under **Needs a person** in the log instead.

### 5. Make the changes

Keep each change small. Read the file and the page around it first, and follow the rules above. Don't reformat files or touch lines you aren't improving.

### 6. Check everything

```bash
npm run lint
npm run typecheck
npm run build
node scripts/seo-audit/audit.mjs --compare before
```

- All four must pass. The comparison must list your fixes and show **0 new** errors or warnings.
- `git diff` must show only the files and kinds of changes allowed above. Read every changed line once more against the facts and the rules for the words.

If something fails and you can't fix it within the rules, undo every SEO change (`git checkout -- .`, then `git status` must be clean), don't log or push anything, and report "No SEO changes" with the reason. Then go on to the blog.

### 7. Log the changes

Add one row to the **Changes** table in `content/seo-log.md`: today's Los Angeles date, each change (page, what changed, and why), and the check's counts before and after (errors / warnings). Update **Needs a person**: add what you found that the run may not fix (with the page and what a person should do), and remove items that are now fixed. Change nothing else in the file.

If you made no change, don't edit the log and don't commit anything.

### 8. Publish

```bash
git add FILES content/seo-log.md
git commit -m "SEO: SHORT SUMMARY"
git push origin HEAD:main
```

Add exactly the files you changed. `git status` must be clean afterwards. If the push is rejected because `main` moved, run `git pull --rebase origin main`, run step 6 again, then push.

Then follow `BLOG_AUTOMATION.md` from step 1. The SEO commit is already pushed, so the blog's own file checks see only the article's files.

### 9. Report

After the blog report, add:

- **SEO:** the check's counts before and after (errors / warnings / opportunities), then each change with its page and the reason; or **No SEO changes** and why.
- **Needs a person:** the open items from `content/seo-log.md`, or "nothing".
