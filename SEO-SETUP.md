# Search Console and launch checklist

## Search Console verification

The Google-provided HTML verification file is already published at the site root. Add the root URL-prefix property below and click Verify using the HTML-file method. Alternatively, the renderer supports Google's HTML-tag method; it contains no guessed verification token.

1. Add `https://ahmed-becetti.vercel.app/` as a URL-prefix property in Google Search Console (or use the final custom domain if one is configured).
2. Choose **HTML tag** verification and copy the value of the `content` attribute from Google's supplied tag.
3. Set `googleSearchConsoleVerification` in `data/site.json` to that exact value, without adding HTML markup.
4. Run `npm run pack`, `npm run build` and `npm run test:site`; publish the updated site, then click **Verify** in Search Console.

Domain-property DNS verification is also supported and does not require a page token. Do not share Google account credentials or private recovery information.

## Submit the sitemap

After the site is publicly reachable, add `https://ahmed-becetti.vercel.app/sitemap.xml` under **Indexing → Sitemaps**. The sitemap includes the existing localized portfolio and privacy pages, plus the generated discovery index, project profiles, technology guides and their index in each language. The existing portfolio sections remain available.

`robots.txt` already references the sitemap. Canonicals, English/Arabic/French `hreflang`, Open Graph metadata, a `Person` profile and `SoftwareApplication` records are rendered in the static HTML. IndexNow is a separate protocol and does not replace Search Console verification or sitemap submission.

## Important

Search Console verification and sitemap submission can be prepared in the site, but Google controls crawling, indexing and search-result appearance. Submission is not a guarantee of immediate indexing or a particular ranking. If the production domain changes, update `data/site.json` and the sitemap/canonical settings before publishing.
