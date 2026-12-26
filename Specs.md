# Project Specs

## Purpose

- Provide a Lords Mobile migration kingdom filter tool with minimal setup.
- Primary usage is opening `index.html` directly after download.

## Version notifications

- Both views share the information button beside settings. Its native popover shows the running version, release history and manual refresh. The initial version is `v1.0.0`. Embedding the version in app.js supports direct file use.
- On startup, hourly while visible and on returning to a visible tab, read the public GitHub repository's first 100 tags without credentials or referrer. Reuse a successful result for one hour per origin. Manual refresh bypasses that cache. Compare stable `vMAJOR.MINOR.PATCH` tags numerically. Fetch release notes for the highest newer version, render up to 1,200 characters as plain text and link to GitHub. Missing notes still allow the notification. On a failed tag request, the Node and Lambda servers offer GitHub’s public tags.atom feed via GET /api/versions, cached for 60 seconds. When both sources fail, the history link and manual retry stay available.
- The update dot pulses until the panel displays that version. Reduced-motion mode uses a static dot. Store the last result and viewed tag under `lm_github_release_v1` and `lm_release_seen_v1`. The check sends no user selections.
- See `Agents.md` for thresholds and `node scripts/release-status.cjs` for release planning on public history.

## Runtime Modes

- Direct open (`file://`): UI can load, but API access may be restricted by browser security.
- Recommended API mode: run local proxy (`server.js`) with Node.js 24 or later and open `http://127.0.0.1:6080`.
- Docker image mode: build `Dockerfile` and run the Node.js 24 image with port `6080` exposed. The image defaults to `HOST=0.0.0.0` so it is independently runnable; the source-level default remains `127.0.0.1`.
- Docker Compose mode: run `docker compose up --build -d`. `compose.yaml` publishes `127.0.0.1:6080:6080` by default, uses `restart: unless-stopped`, and checks `GET /` with a Node healthcheck. Application source files are mounted read-only for live development updates.
- AWS Lambda mode: package the site files plus Lambda handler from `lambda-work/` and expose the Function URL as the single entrypoint.

## File Structure

- `index.html`: Single-page entry point.
- `styles.css`: Theme variables and UI styling.
- `app.js`: Client logic (theme, cache, fetch, filtering, paging, rendering, browser OCR helper).
- `kingdom-blocks.js`: Native IndexedDB storage for large live batches and named historical kingdom blocks, with atomic metadata/snapshot saving.
- `heatmap.js`: Build-free canvas renderer for themed horizontal/vertical ranking heatmaps, accessible fallback tables, tooltips, and pagination.
- `locales/*.json`: Language resource placeholders (19 files: en, ja, ko, zh-CN, zh-TW, fr, de, es, it, pt, ru, ar, tr, th, vi, id, ms, pl, uk).
- `server.js`: Local HTTP server and migration route.
- `migration-proxy.cjs` validates requests and forwards form data for both the local server and Lambda.
- `Dockerfile`: Standalone Node.js 24 Alpine image for the static site and API proxy.
- `.dockerignore`: Excludes development-only files from the standalone image build context.
- `compose.yaml`: Local Compose service with configurable loopback binding/ports, read-only live source mounts, restart policy, and healthcheck.
- `.nvmrc` / `.node-version`: Project-local Node.js version hint files pinned to major version 24.
- `lambda-work/`: AWS Lambda deployment work area (`lambda-handler.js`, `template.yaml`, packaging script, local build output).
- `assets/examples/ocr-reference-kingdoms.png`: OCR参考画像のホバープレビュー用ファイル。
- `lordsmobile-api-spec.md`: External API behavior memo.
- `Agents.md`: Project operating rules.

## Frontend Dependencies (CDN)

- Bulma `1.0.4`
- jQuery `3.7.1`
- Axios `1.8.4`
- Fuzzysort `3.1.0`
- Tesseract.js `7.x`
- Multiple Select `2.3.0`
- html2canvas `1.4.1`
- JSZip `3.10.1`
- Chart.js `4.4.8`
- Lucide `0.468.0`

## Theme System

- Theme is selected from a compact dropdown (`themeSelect`) aligned at the right side of the header.
- The header is shared by the filter page and ranking distribution page, so theme switching remains available on both views.
- Available themes: `ocean`, `ivory`, `forest`, `graphite`, `sunset`, `lavender`, `lagoon`, `rosewood`.
- Each theme defines a `$primary` in `hsl(...)` format in `app.js` config.
- On theme apply, `app.js` maps `$primary` to Bulma CSS variables (`--bulma-primary-*`, `--bulma-link-*`) and palette lightness steps.
- The theme selector text, border accent, and soft background tint also derive from the active theme's `$primary`, using a darker readable accent for the selected value.
- Additional theme variables in `styles.css` control panel/table/status coloring.
- Ranking heatmaps derive their sequential color scale from the selected theme's `$primary` (lightness capped at 42% for the darkest cells), and use the same theme surface/text/border tokens as other views. Changing Theme redraws existing chart data without fetching or writing migration caches.
- Button colors use Bulma palette variables (`--bulma-*-soft`, `--bulma-*-bold`, `--bulma-*-invert`, `--bulma-*-dark`) to keep contrast readable across themes.

## Language System (i18n)

- Language is selected from a compact dropdown (`languageSelect`) in the header.
- The header is shared by the filter page and ranking distribution page, so language switching remains available on both views.
- Supported languages: `en`, `ja`, `ko`, `zh-CN`, `zh-TW`, `fr`, `de`, `es`, `it`, `pt`, `ru`, `ar`, `tr`, `th`, `vi`, `id`, `ms`, `pl`, `uk`.
- On first load, language defaults to browser preference (`ja*` => Japanese, otherwise English), then persists in `localStorage` key `lm_language_v1`.
- UI labels, placeholders, button text, status/error messages, tooltip text, and runtime notice are switched via dictionary values in `app.js` (`TRANSLATIONS`).
- For non-bundled languages, app loads `./locales/<code>.json` on language switch and merges `translations` keys onto English fallback text.
- Supported non-bundled locale files contain localized core UI labels (title, filter controls, primary actions, status labels) and ranking chart labels/actions/axis text so switching is visibly reflected across both main views before less-common fallback strings are needed.
- If locale file loading fails (e.g. direct `file://` restrictions in some browsers), app keeps working with fallback strings and still allows language selection.
- Result/status date-time text uses locale-aware formatting (`ja-JP` / `en-US`) based on current language.
- Document direction is switched to RTL only for Arabic (`ar`), otherwise LTR.
- Kingdom status labels are switched by language dictionary and used consistently in filter options and table rendering.
- Existing cache/saved-list data schema is unchanged by language switching.

## Data Fetch and Cache

- API call is POST `/api/migration` via local proxy.
- Request defaults: `num=90`, `status=0`, `order=1`.
- Each explicit request sends JSON to the same-origin proxy. It validates a positive integral M power, num 1–90, status 0–4 and order 1–2, then POSTs those four fields as multipart form data to IGG. Proxy timeout is 15 seconds and browser timeout is 20 seconds.
- Fetch up to 120 distinct powers in ascending order. Space requests by at least 250 ms. Retry transient network errors, HTTP 408/429 and 5xx twice, after 1 and 2 seconds or the longer upstream Retry-After. Delays over 30 seconds stop automatic retry. No automatic retry for invalid payloads, business errors or file mode.
- Accept code 0 and a nonempty data array. Reject duplicate or nonpositive kingdom IDs, invalid integer fields (rank 0–50, num 1–90, status 0–4), a count drop of at least 20% from the previous snapshot at that power, or an ID intersection at most 80% of the larger set compared with the first response in this batch. These are application safeguards, not guaranteed API limits.
- The live table and distribution both require compatible request parameters and timestamps younger than 24 hours. Historical blocks bypass expiry but still check the acquisition span. The app uses client receipt time as the observation time. A five-minute tolerance is an approximation, not a server-side snapshot guarantee.
- Cache storage:
  - Primary: `localStorage` (`lm_migration_cache_store_v1`) by power key.
  - Normalized kingdom rows are stored as compact `[kingdomId, rank, num, status]` tuples with a `tuple-v1` marker and expanded on read. Older object-row caches remain readable. Derived search text is rebuilt when rows are normalized, reducing storage use for wide power ranges such as `1.0-8.0B`.
  - The root `average` key stores up to eight ranges with `version=3`, `unit=M` and `method=band-midpoint-weighted-coherent-v3`. Signatures include source ranks, timestamps, expiry, compatibility and the allowed span. Older aggregates are rebuilt from unchanged source records. IndexedDB-backed and historical data keep derived averages in memory.
  - Legacy caches omit invalid ranks during normalization. New API responses must pass validation as a whole before publication.
  - The compatibility cookie `lm_migration_cache_v2` is updated for small results only, and cleared if the encoded snapshot exceeds 3900 characters.
  - Saved kingdom filter lists: `localStorage` (`lm_saved_kingdom_lists_v1`) with `name`, `value`, `updatedAt`.
  - Recent kingdom-list input history: `localStorage` (`lm_kingdom_input_history_v1`), separate from named saved lists, keeping the ten most recent distinct valid entries until cleared.
  - Selected language: `localStorage` (`lm_language_v1`).
  - Search-power input: `localStorage` (`lm_search_power_input_v1`), preserving the entered text independently of fetched data caches.
  - Historical kingdom blocks: IndexedDB `lm_migration_kingdom_blocks_v1`, separate `blocks` metadata and `snapshots` stores. Native browser storage adds no CDN dependency.
- Behavior:
  - On startup, missing/stale average aggregates are backfilled from existing snapshots without API requests. Fetches update averages; batch fetching aggregates once after the batch. Original snapshot timestamps, request plans, row data, and row serialization are unchanged by average backfill. If metadata persistence exceeds quota, the computed mean still renders and source caches are not evicted for average storage.
  - On load: restores the saved search-power input, including ranges and an intentionally empty field. When that input matches a valid cache, displays the newest matching cached result; without a saved input, restores the latest valid cache and uses its power as the starting input.
  - On power input change: if matching cache exists, renders immediately.
  - Normal fetch reuses the entire requested set only when every power is available and their oldest and newest timestamps are within five minutes. Otherwise it requests the set together. Forced fetch and individual/checked refresh always contact the API. Refresh also updates the currently displayed table if applicable.
  - Each new batch has a common `batchId` and individual `requestedAt` values. Results remain in memory until the entire batch passes validation. A failed or cancelled batch leaves previous data intact. Cancel and Resume are in the data settings tab. Retry/Resume continue the pending batch in this tab within five minutes of its first result, including retrying a failed save without new calls. After that interval they restart the batch. Reload or a different fetch discards pending work.
  - When the power input is a range such as `1.0-2.0B`, fetch runs in 100M steps and stores each power result in the same cache store. The input keeps the entered range after fetching while the table displays the latest result in that range.
  - The app serializes all selected powers together and publishes them with one localStorage update. A single-power update may discard expired entries under quota pressure. When a complete result cannot fit, the app stores the live snapshot in IndexedDB `lm_migration_live_v1` and changes the localStorage key to `{liveSnapshot: id}` only after the transaction commits. Failed saves retain the old snapshot. This storage is independent of historical blocks.
  - Range analysis reads the store once, indexes ranks by kingdom for each threshold and shares one calculation across all chart types and average backfill. Saving derived metadata may require an additional read.

## Historical Kingdom Blocks

- Block IDs use UUID v4. On LAN HTTP where `crypto.randomUUID()` is unavailable, the browser generates 16 random bytes with `crypto.getRandomValues()` and sets the UUID version and variant bits.

- A kingdom block is a group of migration kingdoms, not a deny/blocking list. It differs from saved kingdom-number filters: a historical block retains all fetched cache data at the time of saving, independent of the entered kingdom selection.
- The shared settings gear defaults to `ブロック`, with `データ取得` and, below 1024 px, `表示` tabs. Tabs support Arrow/Home/End and RTL. The body no-data action opens the acquisition tab directly. Wide screens retain language/Theme in the header; narrow screens put the same controls in the display tab.
- The block panel offers a source selector, an optional name and Save in a compact collapsible section, plus Delete for the selected historical block. Selecting an option immediately changes both views and closes settings; there is no separate Apply button. Saving creates a new UUID and does not change the displayed source or overwrite an existing block, including when names match.
- The live source uses its selector label alone. Historical blocks show counts and timestamps. Save help identifies browser storage and the success message names the saved block. Storage errors keep the recovery action.
- The block-name placeholder shows a default based on the oldest cached acquisition timestamp. Pressing Tab in the empty field fills that name and moves focus to Save so Enter completes the action. The timestamp is rounded down to the local hour (`YYYY-MM-DD HH:00`); typed names are kept unchanged. Clicking Save with an empty name uses the same default.
- Save requires at least one cached kingdom row, but no kingdom selection. It copies all available cached powers and rows, preserving original request plans and acquisition timestamps. Missing thresholds/kingdoms remain unavailable. Metadata derives the kingdom selection and power range from the cache, retains explicit group visibility flags for cached kingdoms, and records graph mode, sort order, save date/time, and kingdom/power counts. Source rows are compact tuples where possible.
- Metadata and snapshot data are committed/deleted in one IndexedDB transaction. Source snapshots are independent of the live localStorage cache and legacy cookie, and survive deletion/replacement of live powers. Saving or reading history never fetches migration data or prunes live caches. Full/unavailable storage is reported; failed transactions do not leave partial records or replace saved/live data. There is no automatic deletion of saved blocks.
- Historical data is read-only: it bypasses the live 24-hour expiry for viewing, computes derived averages only in memory, and rejects writes. Fetch/re-fetch controls are hidden and guarded in this mode. The cached-power list and both normal table/chart views remain available. A compact source bar states that the data is historical and offers a return to the live cache. Original acquisition dates remain visible in cache details.
- `block=<local UUID>` is an optional query parameter, preserved across both views, reload, and Back/Forward. Source changes add a history entry; ordinary graph/filter changes still replace the current entry. Unknown/deleted block IDs are explicitly reported and removed from the URL before returning to the live source. Rapid history changes ignore stale loads. Image export defers a browser-history source change until capture ends.
- Table PNGs and every historical chart PNG/ZIP page include the block name and save date/time. Normal exports retain their dimensions/layout; all chart export widths remain 2880 output pixels. Selecting/deleting a historical block does not overwrite the live cache.
- All records are stored in this browser/origin, including supported direct `file://index.html` use. A copied URL identifies a local record; it does not upload or share the snapshot with another browser. Clearing site storage removes saved blocks.

## Power Input

- Search power is entered in a free text input (`powerSelect`).
- A separate candidate dropdown (`powerCandidateSelect`) is provided for quick selection.
- In the main fetch controls, `powerSelect` and `powerCandidateSelect` are shown side by side on tablet/desktop widths.
- Accepted formats:
  - `{xxx.x}B` (up to one decimal place), e.g. `3.5B`
  - `{xxxx}M`, e.g. `3500M`
  - raw integer (treated as M), e.g. `3500`
- Fetch also accepts power ranges such as `1.0-2.0B`, `1000-2000M`, or separated power lists; ranges are expanded in 100M steps.
- Input is normalized internally to M units for API/cache keys.
- Candidate dropdown includes:
  - built-in range (`100M` to `3.0B` in 100M steps)
  - power values found in local cache, including values above `3.0B`

## Filtering and Paging

- Text filter: fuzzy match (Fuzzysort), fallback to simple substring.
- Status filter: `all` or `0..4`.
- Kingdom filter input accepts:
  - Range: `1200-1250`
  - List: `1201 1203 1207`
  - Mixed delimiters: comma / space / tab, and `~` variants.
- Scroll filter: min/max numeric range.
- Paging: selectable page size (`30`, `50`, `100`) with prev/next controls, defaulting to `50`.

## UI States

- Status message area for waiting/loading/error/cache usage.
- Kingdom entry is always visible at the start of the kingdom-info body, before data loads or after returning from ranking. Its URL-synchronized field is independent of the optional filters/results. No-data guidance opens settings explicitly; fetch failures show the reason and a Retry action beside the field while preserving the input. Retry resumes the pending acquisition, preserving the original selection and refresh intent. Empty result cards are hidden. Secondary filters stay in a left-side desktop menu and a narrow-screen drawer only when data is available.
- A 40 px down-arrow beside each kingdom input opens a recent-list dropdown without moving nearby controls. The dropdown stays within the viewport, opens upward when there is more space above, and closes on outside click or Escape. Completed manual edits, OCR application, and named-list use add to the ten-entry local history. The ranking view shows reusable number lists from the same history beside its kingdom entry; applying a history item updates that view's kingdom selection. Selecting an entry immediately restores the field and its URL/filter state; clearing history does not remove named saved lists.
- The ranking kingdom controls include `一括オン` and `一括オフ` beside the label. These show or hide every selected kingdom without removing IDs, update tag pressed states and the `!` visibility markers in the URL, and remain disabled when there is no applicable change or while the chart is busy.
- Desktop layout uses a fluid-width shell so the left menu + main result area can expand across the viewport.
- On mobile/tablet narrow layouts (Bulma desktop breakpoint under `1024px`), the left menu stacks above the result area and is toggled with a drawer summary.
- Saved-list control rows collapse to single-column on medium/small widths to avoid button overlap.
- Kingdom status filter uses Multiple Select (`multiple-select`) over a native `select[multiple]`, showing a checkbox dropdown with search for statuses `1..4` only; labels are shown without numeric suffixes, and when none are selected, all statuses are included.
- The sidebar column is kept between about `19rem` and `22rem` on desktop and released to `max-width: 100%` on narrower widths.
- A visible gap is kept between the sidebar and main content on desktop, and between stacked blocks on narrower widths.
- Form controls and buttons use `width: 100%`, `min-width: 0`, and button text wrapping so labels do not push the side panel wider.
- OCR helper area:
  - OCR helper is a collapsible optional section in the secondary filter menu; applying it updates the always-visible kingdom entry at the start of the body.
  - OCR helper summary text is `画像から読み込む`.
  - `画像例` hover shows a bundled reference image preview.
  - `OCRをダウンロード` button preloads browser OCR resources.
  - image file input accepts multiple images.
  - OCR result text is shown in a readonly textarea.
  - extracted kingdom candidates can be applied to `kingdomRangeListInput`.
- Saved kingdom list area:
  - current kingdom filter text can be stored with a user-defined name.
  - saved lists can be selected/loaded/deleted later from localStorage.
  - selecting a saved list reflects its kingdom numbers directly into `kingdomRangeListInput`.
  - save controls are grouped as `現在の条件を保存`, and load/delete controls are grouped as `保存済みリストを使う` to keep the action flow clear on narrow widths.
  - within those groups, save name + save button and load + delete buttons are arranged horizontally where space allows, and the saved-list selector expands to the parent width.
  - layout is controlled with Bulma responsive classes (`columns` / `column` / `is-*-mobile|tablet` / `is-fullwidth`) rather than custom grid CSS.
  - controls in the kingdom filter section stay within the section frame without horizontal overflow.
- Result area is shown in the right column with pager, empty state, table, and cache info.
- Result toolbar includes a button to export the currently displayed table page as a formatted PNG image.
- Result toolbar includes a `グラフに表示` button that navigates to the ranking distribution page with the current power selection and kingdom filter reflected in the ranking URL when available.
- The ranking distribution page uses `/ranking`, with display options exclusively in query parameters, for example `/ranking?power=500M-3.0B&kingdom=1234,!1235&tab=heatmap-h&sort=average-desc`. Legacy `/ranking/<power-selection>/<kingdom-ids>` links remain readable and are normalized to the query format.
- Both views share the compact header: Japanese title `Lordsmobile 移民ツール` (English `Lordsmobile Migration Tool`), an expanding two-segment navigation for `王国情報` / `ランキング分布図`, language/Theme controls, and one 32 px data-settings gear at the far right. Below 1024 px the same language/Theme controls move inside the settings popup, keeping only title/help, gear, and navigation in the header; selections and event handlers are retained across resizing. The selected segment moves with a short transition; reduced-motion preferences disable the animation. Navigation segments expand into spare horizontal space and wrap into a full-width row on narrower screens. Current view is exposed with aria-current.
- The distribution card has no duplicate title, explanation, or back button. Kingdom entry comes first, followed by the power range, graph tabs, sort, and image export. An empty-state instruction explains entering a kingdom ID with Enter. Export is disabled until at least one visible chart is drawn. The toolbar contains graph tabs, a shared sort selector, and image export. Tabs/select/export share a 40 px height and aligned centers. The four graph tabs divide the available width equally, with longer labels wrapping as needed. Sort and export have stable columns; the sort selector is visible and usable in all four graph modes. Changing graph mode never moves or resizes the tabs or export button at the same viewport width. Below 1024 px tabs use the first full-width row, with sort/export on the second row. A stable scrollbar gutter prevents mode-dependent horizontal shifts. The four tabs retain tablist/tab/tabpanel semantics and Arrow/Home/End keyboard behavior.
- Both views place the common header 8 px from the top, with a 12 px gap below and responsive 12–24 px side gutters. Framework section/column margins do not introduce extra outer whitespace. Ranking card padding is compact; search filters use border-box sizing and shrinkable grid tracks to remain within their frame at 320 CSS px. Tables and heatmaps scroll within their own panels.
- The ranking distribution page lists cached powers, accepts either multiple cached selections or a direct power/range input, and accepts one or more kingdom IDs.
- Distribution inputs sit immediately above the full-width graph. Power selection and kingdom tags each receive half the desktop row; below 900 px they stack at full width. On desktop both controls are 40 px high; on phones the power control uses a row for the two editable bounds and a second full-width row for the slider, with non-overlapping ticks recalculated on resize. There is no render button or visible/total-count message. Valid input changes update charts and the URL automatically, with brief debouncing for typing/dragging. Incomplete or invalid typing retains the last valid graph; explicit invalid entries report an error. Operational/error messages are shown only when needed.
- The kingdom input is a single-line tag field fixed at 40 CSS px high, with compact 20 px tag visuals and horizontal scrolling inside the field. At narrow widths or with a coarse pointer, tag controls have 32 px-high hit regions, the delete target is at least 32×32 px, the number target is at least 44 px wide, and their hit regions have an 8 px gap. The 40 px field height is retained. The text entry grows into the width remaining after tags and has a minimum editing width instead of a fixed width. Each number is a visibility toggle (`aria-pressed`); its separate × button removes it from the list. Off tags remain available, muted/struck through, and use a leading `!` in the `kingdom` query parameter (for example `1266,!1414`). The trailing entry accepts one or more IDs or `!IDs`, commits on Enter/comma/space/slash or leaving the field, and deduplicates additions. Backspace in an empty entry removes the last tag. Invalid entries show an error without changing the selection. Legacy numeric URLs keep every kingdom visible. Visibility applies to all four graph types and image exports, survives tab/sort/Theme/language changes and reload, and does not fetch or overwrite source cache data. All tags may be off; they remain usable to restore visibility, and export is disabled until a kingdom is visible. Removing the last tag clears the charts; IDs can then be added again. Toggling updates the current history entry and preserves power, tab, sort, unrelated query parameters, and hash. Entry/toggle/remove controls are disabled during fetch/export. There is no separate row of kingdom buttons or success/count message. Tag numbers and × controls use pure black or pure white, chosen by measured background contrast independently for on/off backgrounds and recalculated with Theme changes.
- The power control combines editable lower/upper text fields (M/B units) with a dual-thumb range slider. Each bound also has visible previous/next threshold buttons; one click moves that bound by one adjacent cached threshold without crossing the other bound. Slider bounds are the minimum/maximum cached powers; values snap to cached thresholds. Logarithmic positions give lower-power bands more room (for a 100M–8B domain, 100M–1B occupies about 53% of the track). Direct entry, arrow buttons, and slider values stay synchronized. Arrow keys move one cached threshold; Shift+Arrow/Page keys move five; Home/End move to bounds without crossing thumbs. At a domain or crossing limit only the affected arrow direction is disabled; all range controls are disabled with fewer than two cached thresholds or during busy/image-export states. Valid changes redraw automatically, never fetch.
- Selection is shared through URLs across both views: ranking uses `/ranking?power=<range>&kingdom=<ids>&tab=<type>&sort=<order>`; kingdom info uses the same query on `/`. Paths identify the page; power, kingdom selection, graph type, and sort are optional query state. Direct `file://index.html` use retains its filename and uses `view=ranking|kingdom` to identify the view. OCR apply, saved-list selection/load, and manual kingdom edits synchronize the search URL immediately. Navigation uses the latest URL selection, preserves range, !-prefixed off kingdoms, tab, sort, unrelated query values, and hash, and restores selections after reload/Back/Forward without fetching. Explicit new kingdom selections replace prior visibility flags. Commas and ! remain readable in query values; legacy %2C links still parse. Fetch/cache restore preserves the kingdom filter while resetting other filters, so obtaining data does not lose OCR/saved-list selections.
- A single native-details settings popup in the shared header groups historical blocks, acquisition, and narrow-screen display preferences into tabs. The acquisition tab contains search power (single/range), power candidates, fetch, re-fetch, and a cached-power refresh checklist. Each cache row has its own refresh button; the checklist supports checking all, clearing checks, checking caches that match the search-power input, and refreshing all checked rows. Refresh checks do not change chart power selection or fetch automatically. The bulk refresh button is disabled when nothing is checked. Chart power selection stays in a separate collapsible control beside the chart range slider. The settings popup starts closed even without cache so it cannot cover the primary kingdom entry. The inline no-data guidance opens it on request. Successful fetches close it and refresh both views. Checklist updates keep the settings open. Only explicit acquisition actions and their retries call the migration API. Escape, outside click/focus, the gear, or the close control closes the popup. It floats without moving the graph; on mobile it stays within viewport edges and scrolls internally. With viewport height at most 500 px it starts at fixed 12 px insets, uses at most viewport height minus 24 px, and locks background scrolling while open. The settings heading is sticky with an explicit strong foreground color. All settings openings lock background scrolling and keep focus out of text entry until the user chooses an input; the body action is excluded from outside-click/focus dismissal.
- Ranking distribution uses cached data only. Selected powers or direct ranges are expanded to 100M steps between the minimum and maximum power, and each 100M band is shown in the chart. The chart accepts up to 500 thresholds. A pair more than five minutes apart is unavailable. The data model marks every band as `exact`, `minimum`, or `unavailable`. With positive ranks at both thresholds, a band is exact only when the current rank is greater than or equal to the next rank, and its count is `current.rank - next.rank`; an inverted positive pair is unavailable. When the current rank is API `0` (out of rank, 51st or lower) and the next rank is a valid positive rank, the band is a lower bound of `max(0, 51 - next.rank)` and is displayed with `≥`; a next rank above 50 is invalid and unavailable. `0→0`, positive→`0`, missing caches, and absent kingdom rows are unavailable. Exact unchanged bands are genuine `0` and remain visually distinct from unavailable bands. The same states, lower-bound counts, and unavailable hatching are used by bar/line charts, both heatmaps, accessible tables, tooltips, and PNG/ZIP exports; line segments/points do not imply observations through unavailable bands. Sort order and the common Y-axis use the numeric lower-bound values.
- The bar and line ranking charts are rendered by Chart.js. Each entered kingdom ID is rendered as a separate chart, so three or more distribution charts can be displayed together. Its power and kingdom selection is reflected in the `power` and `kingdom` query parameters so the same cached chart can be reopened repeatedly. Legacy path selections are also parsed on direct open. Chart and sort selections are synchronized to URL query parameters: `tab=bar|line|heatmap-h|heatmap-v` and `sort=kingdom-asc|kingdom-desc|total-desc|total-asc|average-desc|average-asc`. Tab/sort changes update the current history entry (no extra Back-button entries), and page reload/bookmarks restore both values before drawing. Missing or unrecognized values fall back to `bar` and `kingdom-asc` and are normalized into the URL even without cached data. Navigation from search carries the current chart/sort selection. Rendering new power/kingdom inputs canonicalizes those selections into query parameters, removes stale plural aliases (`powers`, `kingdoms`), and preserves unrelated query parameters and hashes. URL restoration performs no migration fetch or cache writes.
- `王国別` (heatmap-h) combines kingdoms as rows and 100M power bands as columns, sorted by the selected kingdom order, with an integrated summary column at the right showing player totals and average power together, a filled total bar with the average-power marker overlaid on the same track. `パワー帯別` (heatmap-v) puts kingdoms in columns and power bands in rows, with higher power at the top. Japanese graph tabs are `棒`, `折れ線`, `王国別`, and `パワー帯別`; a compact active-name line gives the full name, such as `王国別ヒートマップ`. All four graph modes share a sort dropdown with six options: kingdom ID ascending (default), kingdom ID descending, full-range total descending/ascending, and average power descending/ascending. Selected option text uses short labels such as `王国番号 ↑` / `平均パワー ↓`, with full descriptive aria-label/title values. Unknown totals and averages are always placed last for their respective sort keys, in either direction. Totals ties use kingdom ID ascending. The selected order is kept across all four graph modes, Theme, and language changes and is applied globally before panel/image splitting; it never reorders power bands or changes their counts. Bar/line panels use the same kingdom order as the heatmaps, independently of the input tag order. PNG/ZIP exports preserve this order, with bar/line ZIPs split into five-kingdom groups only after the complete selection is sorted. The dropdown is disabled during fetch/export. Heatmaps are drawn with local plain canvas code; no extra CDN dependency is required.
- Heatmap kingdom labels use `K` plus at least four zero-padded digits (`K0001`, `K0123`, `K1550`); longer IDs are preserved. Horizontal row labels are left-aligned with a monospaced font. Vertical labels, accessible table labels, tooltips, and PNG exports use the same padded format.
- Average power is an estimate from confirmed bands only: sum of each exact 100M band's midpoint power times its player count, divided by the total exact player count in the selected range. Lower-bound bands, missing caches/kingdoms, rank-0 endpoints, inverted ranks, and unavailable bands are excluded. Labels and notes state that the result uses confirmed bands; a range with no confirmed players has a null (unavailable) average rather than zero. Results are stored in M units and displayed in B with two decimals.
- Average comparison markers are read-only number-line-style bars, without circular dots. Bar/line charts draw a solid vertical bar at the kingdom's average power. Horizontal heatmaps use thin 1 CSS px vertical bars spanning the full kingdom-row height over the distribution, with the outline clipped inside the row; the summary track retains its short vertical markers; vertical heatmaps use short horizontal bars at the corresponding power row. The horizontal summary combines totals and average power in one `範囲内合計` column, with a `人数 / 平均パワー` subheading, paired numeric values, and a common-range comparison track below each pair. Markers use the selected Theme and are included in fixed-resolution PNG/ZIP exports; paged exports retain the full-range average and track scale.
- Heatmaps preserve the same exact/minimum/unavailable band states and lower-bound counts as bar/line. Unavailable bands (missing threshold cache, missing kingdom row, `0→0`, positive→`0`, or inverted positive ranks) use gray cells with diagonal hatching; a genuine exact zero is white; minimum cells and totals show `≥`. Their common legend and cell tooltip show the lower-bound marker or unavailability. Canvas fallback tables expose each kingdom/band value to assistive technology. Range totals use the two endpoint ranks, including when an interior threshold is missing. A lower endpoint of rank 0 and a positive upper endpoint give a minimum. Two zero ranks remain unavailable. With a missing endpoint, only a positive lower bound from the widest observed subrange is shown. An asterisk flags a lower bound with unavailable bands.
- The chart checks all observed ranks for each kingdom, including across gaps. Increasing positive ranks, positive to zero, or observations spanning more than five minutes suppress the combined total and mean. Locally valid bands remain visible. When the endpoints share a batch ID, older unrelated intermediate observations outside that time window are omitted so they cannot corrupt a fresh endpoint total. Comma-separated endpoints such as `1.0B,8.0B` require only two lookups for a range total. Missing intermediate bands are never interpolated.
- Bar and line subtitles, heatmap summaries, accessible descriptions and image exports indicate the number of players in the mean, confirmed bands and issues such as time gaps, expired data, missing data or rank reversals. Horizontal heatmaps use 40 px rows. Vertical heatmaps show the sample counts and issue indicators below the columns.
- Heatmaps use a common maximum count/color scale and average-comparison power scale across all kingdoms and export pages. The horizontal summary reserves a compact 160 CSS px column (12 px side padding) so the distribution retains more width. It shows a filled player-total bar below the paired numbers, with the average-power vertical marker centered on the same track. Bar length uses the total-player scale; marker position uses the selected power-range scale. Total bars share the largest full-range kingdom total as their scale across every display/export page, retain Theme colors, and have zero length for zero players. The on-screen heatmap combines the complete kingdom and power-band selection into one panel, including ranges such as 1.0–10.0B. H横 image pages retain every power band and split only kingdom rows when the rendered height would exceed about 5000 output pixels. H縦 image pages retain every power band and split only kingdom columns when the fixed 1440 CSS px canvas cannot keep about 16 CSS px per column. When H縦 has many bands, only export row height is compacted to stay within the same 5000-pixel height; screen row height remains 20 CSS px. A single-page export downloads one PNG directly. Multi-page heatmaps render all pages first, then expose numbered individual PNG links near the status; they never create a ZIP and do not leave partial links after a failed page. The saved block source label height is included in the height budget. Total-based sorting and displayed totals always use the full selected power range. Wide canvases scroll inside their panel on narrow screens. The on-screen canvas uses the complete available panel width (minimum 900 CSS px with internal scrolling on small screens), updates after resizing, and omits the duplicate canvas title/description to keep the data near the controls. Export retains its full title/description and fixed resolution.
- Ranking distribution text contrast prioritizes readability: heading notes, field labels, chart axis labels/ticks, and chart status text use strong foreground colors rather than muted styles.
- When multiple ranking charts are displayed, their Y-axis maximum is shared across all charts as the largest plotted count plus 1 so kingdom distributions can be compared on the same scale.
- Ranking chart panels use equal heights with an 18rem minimum and a viewport-aware height calculation that leaves room for the header and action row before fitting two charts comfortably on a desktop viewport.
- The ranking distribution page includes a button to save currently displayed charts via html2canvas. Bar/line export remains one PNG for 1–4 kingdoms, or a ZIP of PNGs grouped by 5 kingdoms for 5 or more. Heatmaps export one combined PNG whenever the complete selection fits the fixed-height/width budget; larger selections expose numbered individual PNG links, with H横 split by kingdom rows and H縦 split by kingdom columns while retaining all power bands in every image. The pages are rendered completely before links are shown, and a failed capture leaves no incomplete result. All ranking exports keep a fixed width of 1440 CSS px and captureScale=2 (2880 output pixels), independent of viewport width. Filenames include `bar`, `line`, `heatmap-h`, or `heatmap-v` and multi-image parts are numbered.
- During chart export, graph tabs, Theme/language, ranking inputs, refresh/render, and back navigation are disabled; they recover on success or failure. Temporary canvases/DOM are destroyed after capture. Displaying, switching, recoloring, translating, and exporting charts never fetch migration data or rewrite fetched snapshot data. Average metadata may be added or refreshed when necessary, without changing the original snapshot contents; explicit fetch/refresh actions retain their existing behavior.
- Both the search page and ranking distribution page include a shared floating `先頭へ戻る` button (up-arrow icon) that appears after scrolling down and smoothly returns to the top when clicked.
- Exported images use a decorated summary-card layout; when the current page has 20 or more rows, the exported image splits the table into left/right columns for easier scanning.
- Image export rendering uses fixed capture scale and fixed export widths, so output resolution/clarity is consistent regardless of the current display size or browser zoom.
- Ranking chart image export renders charts into an off-screen virtual DOM with fresh canvases before capture, avoiding stretched output from viewport-dependent chart sizing.
- Exported image summary chips include the power used for the currently displayed fetched data.
- Result table stays inside the result column with horizontal scrolling when the available width is narrower than the table minimum.
- Result table headers support client-side sorting for `王国番号`, `必要巻物`, `王国状態`, and `ランク`; sorting is applied to the full filtered result set before pagination.
- The `ランク` header includes a small `!` tooltip trigger; on hover/focus it explains that `0はランク外です`.
- Result table shows status labels without numeric suffixes.
- Result metadata header merges total fetched count and display status into one line (fetched/filter/display range).
- Cache usage note is shown as a compact small text line above the table area when results are visible (e.g. `キャッシュを利用しました（YYYY/MM/DD HH:MM:SS の取得結果）。`).
- Empty state when no rows match.
- Theme-aware table colors including head/stripe/hover and text contrast.
- The help button opens a native popover by click/tap/keyboard and exposes its expanded state. Escape, a second press, or an outside click dismisses it. At widths up to 640 px it uses the available viewport width minus 12 px side margins; at larger widths it is capped at 448 px and its position is clamped to the viewport. Its height is bounded and it scrolls internally if needed. Inactive popovers are hidden from layout flow and do not introduce page overflow.
- Changing graph mode retains the current scroll offset and the tab row viewport position. If a shorter chart would clamp the scroll position, the ranking page retains only enough minimum height to preserve that offset. It clears the minimum height at the page top or when re-entering ranking. Scroll anchoring inside the chart group is disabled during replacements; keyboard tab changes use preventScroll.

## OCR Helper

- Browser OCR behavior is inspired by `ogwata/ndlocr-lite-web-ai`, but implemented in this project without a build step.
- OCR runs client-side through CDN-loaded `tesseract.js`.
- First OCR preparation downloads language/model assets in the browser cache.
- OCR candidate extraction targets 4-5 digit numbers. When OCR drops spaces and returns one continuous digit run whose length is a multiple of 4, the run is split into 4-digit kingdom candidates before validation.
- 5-digit candidates are resolved to either the leading 4 digits or trailing 4 digits, choosing the side closer to neighboring accepted candidates; when only one side of context exists, that side is used as the hint.

## Constraints

- No build step required for frontend operation.
- Local JS/CSS files must be referenced by relative paths from `index.html`.
- External libraries should be loaded via CDN.
- When using the local proxy or a Node-based deployment/runtime for `server.js`, Node.js 24 or later is required.
- `server.js` reads `HOST` when set and otherwise binds to `127.0.0.1`; `PORT` continues to default to `6080`. The container image sets `HOST=0.0.0.0` for container networking, while Compose also sets `HOST=0.0.0.0` explicitly.
- Compose interpolates `BIND_IP` (host listen address, default `127.0.0.1`), `HOST_PORT` (host port, default `6080`), and `CONTAINER_PORT` (the `server.js` port inside the container, default `6080`). It mounts only application files plus `locales/` and `assets/` read-only at `/app`; frontend/source asset edits are visible after a browser reload without rebuilding, while edits to `server.js` or `migration-proxy.cjs` need `docker compose restart migration-tool`. Changes to `Dockerfile`, the base image, or Compose configuration require `docker compose up --build -d`.
- Lambda deployment assets are maintained separately under `lambda-work/` so the direct-open frontend flow remains unchanged.

## Verification

- `node --test tests/*.unit.cjs` covers transport, proxy validation, storage and range consistency. `tests/data-integrity.spec.js` exercises failed and cancelled requests, storage fallback, time gaps, missing thresholds and unknown totals in Chromium.

- Playwright E2E covers representative non-English locale switching (`fr`, `ko`, `zh-CN`, `ar`) and checks document language, direction, title, and primary action labels after switching.
- `docker compose config` must parse the Compose definition, including configurable host/container ports, read-only application mounts, the restart policy, and healthcheck.
- `docs/heatmap-regression.md` records pre-change chart specifications and the regression checklist. Heatmap E2E tests use isolated seeded caches, prohibit migration API calls/cache writes, and verify counts, missing data, tabs/keyboard, themes, locales, mobile layout, real PNG dimensions, ZIP contents, and export failure cleanup.
