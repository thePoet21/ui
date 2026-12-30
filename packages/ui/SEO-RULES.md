# SEO rules

How to build a public website so that search engines can read it, list it and show it properly. Admin systems need only
section 6.

**Must** = the site is not ready without it. **Should** = do it unless there is a reason not to.
**[check]** = `poet-check --seo` tests this for you. The rest needs a person to look.

## 1. The page has its text before any script runs

- **Must:** the HTML the server sends already holds the page's heading, text and links. A React page that sends an empty
  `<div id="root"></div>` gives search engines and link previews almost nothing. Prerender it at build time, or render it on the server. **[check]**
- **Must:** pages made from a database (articles, events, products) get the same treatment, not only the fixed ones.
- **Must:** the prerendered text and the text people see are the same.
- **Should:** rebuild prerendered pages after large content changes, so the text does not go out of date.
- Links are real `<a href>` elements. A button that changes the page in a script is not a link to a search engine.
- Every page can be reached by a link from another page.

## 2. Each page describes itself

- **Must:** its own `<title>`: what the page is, then the site's name. The homepage puts the name first, then what the
  organisation does and where: "Lakeview Studio | Interior Design in Lilongwe". **[check]**
- **Must:** its own `<meta name="description">`: one or two plain sentences, about 150 characters. Search engines may show other text. **[check]**
- **Must:** one `<link rel="canonical">` with the full public address. **[check]**
- **Must:** one `h1` that says what the page is about, in words people would search for. A slogan does not do this.
- **Should:** `og:title`, `og:description`, `og:url`, `og:image` (1200 x 630, full address) and `twitter:card`, so shared links show a picture. **[check]**
- Set `lang` on `<html>`. Give images alt text that says what they show.

## 3. The site's name and icon in the results

Google chooses the name shown above the address. It cannot be forced, but these make the right one likely:

- **Must:** `WebSite` structured data on the homepage, at the root of the domain: **[check]**

  ```html
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Lakeview Studio",
    "alternateName": ["Lakeview"],
    "url": "https://www.example.com/"
  }
  </script>
  ```

- **Must:** the same name in `og:site_name`, the homepage title and the visible page. **[check]**
- **Must:** a square icon, larger than 48 x 48, linked with `<link rel="icon">` on the homepage, and a working `/favicon.ico`.
  A wide logo squeezed into a square cannot be read. **[check]**
- Tell the client that a new name or icon can take days or weeks to appear, even when everything is right.

## 4. Structured data

- **Should:** `Organization` (name, logo, address of the site, `sameAs` links to its social profiles), `BreadcrumbList` on inner
  pages, `Article` on articles, and `Event` on events with a date and a place.
- It only describes what is visible on the page. Never add ratings, reviews or facts that are not there.
- Test it with the [Rich Results Test](https://search.google.com/test/rich-results).

## 5. Addresses

- **Must:** one public address. `http` and the other of `www` or no `www` go to it with a 301, in one step. **[check]**
- **Must:** a page that does not exist returns status 404, not the homepage with status 200. Single-page apps get this wrong by default. **[check]**
- **Must:** an address that changes sends people to the new one with a 301.
- Use short, readable addresses: `/programs/drone-training`, not `/page?id=7`. No `#` addresses for public pages.
- Choose addresses with or without a final slash, and redirect the other. **[check]**

## 6. What may be listed

- **Must:** `robots.txt` exists, does not block CSS, scripts or images, and names every sitemap. **[check]**
- **Must:** `sitemap.xml` lists every public page by its canonical address, and pages from the database too. Leave out pages
  that redirect, are missing or are set to `noindex`. **[check]**
- `lastmod` is the date the page really changed, or is left out.
- **Must:** test sites, admin areas and private pages stay out of the results. Use a sign-in for anything private.
  `robots.txt` hides nothing: anyone can read it.
- To remove a page from the results, use `noindex` and do **not** block it in `robots.txt`. A blocked page is never read, so
  the `noindex` is never seen.
- **Must:** remove any `noindex` left from testing before launch. **[check]**

## 7. Speed and phones

- Aim for Google's "good" limits: main content within 2.5 s (LCP), response to a tap within 200 ms (INP), layout shift under 0.1 (CLS).
- Resize images to the size shown, use WebP or AVIF, and set `width` and `height`. Load images below the first screen with
  `loading="lazy"`, but never the main one at the top.
- Serve fonts from the site itself, only the weights used, with `font-display: swap`.
- The phone page holds the same text and links as the desktop page. Google reads the phone version.

## 8. Content

- Say who the organisation is, what it does and where, in words on the page. Text inside a picture does not count.
- One page for each thing people search for. Do not repeat the same text on several pages.
- Numbers and claims have a source the client can show. Remove the ones that do not.
- Hide a section from the menu until it has something in it.
- Do not repeat keywords, hide text or buy links. These can get a site removed from the results.

## 9. Going live

Check the live site, not only the build. List the homepage and one page of each kind:

```bash
npx poet-check https://www.example.com --routes /,/about,/articles/first-article --seo
```

It only reads pages. It compares the HTML the server sends with the finished page, reads `robots.txt` and the sitemaps, opens
up to 60 of the listed addresses, and tries an address that does not exist. Do not use it on a development server: `npm run dev`
sends empty pages and never returns 404, so it always fails there.

It does not test speed, whether the words are true or useful, or whether Google has listed the site. To look by hand:

```bash
curl -s https://www.example.com/ | grep -iE "<title|canonical|<h1|ld\+json|noindex"
```

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://www.example.com/no-such-page
```

The first shows the real title, address and heading, and no `noindex`. The second prints 404.

Then, with the client:

1. Add the site to [Google Search Console](https://search.google.com/search-console) from an account the organisation will keep.
2. Submit every sitemap and wait for "Success".
3. Request indexing for the homepage and the main pages, once each.
4. Add the site to [Bing Webmaster Tools](https://www.bing.com/webmasters), which can import it from Search Console.
5. Put the address on the organisation's social profiles, and ask partners to link to it. A new site with no links is hard to find,
   even by its own name.
6. Look again after a week: search `site:example.com`, and read the Pages report in Search Console.

Never promise a position or a date. Say what was done, what was checked and what is up to the search engine.

## Sources

- [Site names](https://developers.google.com/search/docs/appearance/site-names)
- [Favicons in search results](https://developers.google.com/search/docs/appearance/favicon-in-search)
- [JavaScript and search](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Blocking a page with noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Core Web Vitals](https://web.dev/articles/vitals)
