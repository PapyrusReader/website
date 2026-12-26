# Maintaining the Papyrus website

## Writing for readers

The homepage introduces Papyrus through what readers can do with their books.
Use the product overview and functional requirements in the client repository
(`docs/index.rst` and `docs/requirements/functional.rst`) to check the scope
of the copy. They cover library organization, search, imports, metadata,
reading, annotations, exports, goals, storage and sync.

Describe those features in the present tense. Keep release history in the
release notes and leave out speculative features such as AI tools and
audiobooks. Write in connected sentences without slogans, filler or
semicolons. When the heading already explains a section, go straight to
the content.

## Themes and artwork

The site uses the app's purple palette. On the first visit, `js/theme.js`
reads `prefers-color-scheme` before the stylesheet loads so the page opens
in the right theme. Once a visitor chooses a theme, `papyrus-theme` in local
storage takes precedence. The script maps older gold and purple preferences
to their light or dark equivalents.

The repository includes all the artwork needed to build the site. When
refreshing it, use the following sources.

| Asset | Source and use |
| --- | --- |
| Brand SVGs | Copy the light and dark logos from the client's `public/img/` into the website's `public/img/`. |
| Favicons | Use the emblem from `app/assets/images/logo-icon-light.svg` in the client repository. |
| Social preview | Export the light desktop library as `public/img/library-light.jpg` at 1920 × 1080. |

## Screenshot gallery

Copy both themes from the client’s `public/img/screenshots/` into the same
directory in this repository. Keep desktop images at 1920 × 1080 and mobile
images at 864 × 1872. Add new views to `screens` in `js/gallery.js` in the
order they should appear. Use `layout` for views available on one device only.

After replacing the originals, run `scripts/resize-screenshots.sh` with
`cwebp` installed and commit the generated WebPs and thumbnails. Both the
homepage and gallery use `srcset` so browsers can choose a size based on
the displayed width and pixel density. The gallery’s full-size link always
opens the original capture.

Check the preview and gallery in both themes. Open the gallery from the
preview, then try the thumbnails, arrow keys and swipes. Switch layouts on
a shared view and check that the same screen stays selected.

## Download links

The platform rows in `index.html` contain working links to a known client
release. Keep these links current for visitors who have disabled JavaScript
or cannot reach GitHub. Each row uses native `details` and `summary` elements
so it works from the keyboard. Browsers that support named groups close the
previous row when another opens.

On page load, `js/downloads.js` requests the latest published release from
`PapyrusReader/client`. The asset names and expected GitHub URLs are defined
in `js/services.js`. A successful lookup updates the release label and links,
hiding assets absent from that release. If GitHub is unavailable or rate
limits the request, the original links remain and the label reports that
the check failed.

Keep platform rows focused on the platform, architecture and available files.
Windows and Linux have direct downloads, Android has an app bundle and the
web row links to the app and its archive. The APK appears only when the
release includes one. Google Play testers use a separate opt-in link.

Put installation requirements and signing details in the client release's
installation instructions. Keep checksums, the release manifest and release
notes together below the platform rows, with full-width links on mobile.

## Search and sharing

Keep the homepage title, description, canonical URL, social preview and
JSON-LD in `index.html` consistent. The structured data describes both the
website and the free application, including Windows and Linux downloads
and browser access. Leave ratings and reviews out until genuine reviews
can be displayed.

The build copies `robots.txt` and `sitemap.xml` to the site root. The sitemap
lists the homepage and `/status/`. Add new public pages as they go live.
Section anchors and pages on the app and documentation domains belong
outside this sitemap.

After deploying changes to search metadata, submit
[the sitemap](https://papyrus-reader.com/sitemap.xml) in Google Search Console.
Inspect the homepage with **Test live URL** before choosing **Request indexing**.
Google determines when to crawl the page and how it appears in search results.

## Reviewing a change

Check both themes at widths of 320, 390, 720, 900, 1440 and 1920 pixels.
Try keyboard navigation and 200% zoom. With reduced motion enabled, verify
that navigation skips smooth scrolling. With JavaScript disabled, check
that the system theme, navigation, library preview and download links
remain usable.
