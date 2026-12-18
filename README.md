# Ten Conflicts to Watch in 2027

Static Crisis Group scrollytelling prototype in Astro, TypeScript, Scrollama, d3-geo and d3-geo-projection. Based on the supplied **Wireframe light.pdf** and the typography and editorial conventions of `ve-designsys` and `narrative_archetype.zip`, with an interrupted Boggs world map. The available narrative archive is a static minerals explainer, without an app build system; this project uses the requested Astro fallback.

## Develop and build

Use Node 22.19 or later and npm. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

The development URL is `http://127.0.0.1:4321/`. `dist/` is a complete static site. There is no runtime server, API, Mapbox token or boundary-data request. The project's Adobe Fonts kit is `qjg7opo`; system serif and condensed fonts provide fallbacks. The CSS requests PT Serif 400 regular/italic, standard Franklin Gothic URW 400 Book, 500 Medium and 700, and the Condensed/Compressed faces at the kit's published weight 700. Enable each requested style in the Adobe web project.

## Edit the story

All ten ordered chapters live in `src/data/chapters.ts`. Each has the requested `id`, `title`, `countryId`, `coordinates`, `summary`, `readMoreUrl`, and `image` (source, alt text and credit).

- `id` is the permanent HTML anchor, for example `#ethiopia-eritrea`. Existing IDs stay stable when display titles change.
- `countryId` is a zero-padded ISO numeric ID from **world-atlas 2.0.2**, not a country name. Examples: Sudan `729`, Taiwan `158`, Palestine `275`, Afghanistan `004`, Haiti `332`.
- `coordinates` is the geographic centroid of the highlighted country, stored as `[longitude, latitude]`. Values are computed with D3's `geoCentroid` from the matching world-atlas geometry and rounded to eight decimal places. Geometry tests recompute the centroids to verify these stored values; recalculate coordinates if a `countryId` changes. Multi-country chapters use the country selected by `countryId`. A true centroid can fall outside the land polygon: Haiti's lies in the bay.
- Image paths are relative to `public/`. Keep original descriptions and credits with their images.
- Add optional `video: { src: 'videos/sudan.mp4', credit: 'Approved footage credit' }` when a chapter's clip is ready. The existing `image` is its poster and fallback.

The intro and final credits are in `src/pages/index.astro`; the chapter component is `src/components/ChapterCard.astro`; the design is in `src/styles/global.css`. Crisis Group’s workspace restriction on middle dots applies.

The hero keeps its left-aligned heading and standfirst. The standfirst's maximum width scales with `--hero-title-size` between 31rem and 46rem, extending slightly beyond the headline on desktop and tablets while fitting the available width on phones. The logo uses the same `--logo-gap` for its top and right offsets, ranging from 12px to 64px. Its original space is retained by `.hero__logo-slot`, so logo positioning does not change the text margins, wrapping or vertical spacing.

The story toolbar keeps the year visible at every width. Its title scales down on narrow screens and can wrap when text is enlarged. At 860px and below, the chapter menu shows only the hamburger icon with a 44px target; its accessible name remains “Conflicts to Watch”. The chapter count and menu do not shrink out of view.

The page and sticky map backgrounds use a light `#f3f3f1` base with the supplied paper texture by Olga Thelavart (Unsplash, original filename `olga-thelavart-vS3idIiYxX0-unsplash.jpg`). The optimised 2000 × 2800 WebP is in `src/assets/paper-texture.webp` (about 311 KB). CSS luminosity blending replaces the photograph's colour tint with the neutral base, and a 75% white wash reduces the texture to a faint detail. The texture is static, works without JavaScript and is omitted from print backgrounds. It stays behind text, cards and media. Vite emits the asset with the configured deployment base path.

## Chapter videos

Give editors the [video delivery spec](docs/VIDEO_DELIVERY_SPEC.md), which includes export settings, guidance for edits combining multiple source clips, filenames, size budgets, an FFmpeg recipe and integration instructions. Deliver one finished silent MP4/H.264 edit per chapter, plus a matching poster and credits for all source shots. The target is 1440 × 960, 6–10 seconds for the complete sequence, ideally 1–2.5 MB and no larger than 3 MB. That single file serves the phone card and the expanded desktop video panel, which is up to 720 CSS pixels wide. Desktop text cards show only their still poster. Mobile retains its existing embedded videos and scrolling layout.

The markup supports muted inline looping video over the still-image fallback. `src/scripts/chapter-media.ts` loads only the active, visible playback view's clip and pauses offscreen or inactive clips and on page hiding. On desktop, text cards show static posters without downloading video; the clip starts when the media pops out. Returning to the card pauses playback and restores the poster, and reopening the popout resumes the same clip without reloading. Phone cards retain their embedded video playback. Videos play automatically without on-screen controls. Reduced-motion or supported data-saving preferences keep still posters and defer video downloads while enabled. Changing those preferences updates playback immediately. Errors and blocked autoplay preserve the poster; no JavaScript leaves all images and text readable. All ten chapters use supplied videos and matching posters, including Israel-Palestine and Taiwan. Delivered video filenames are preserved in `src/data/chapters.ts`; paths are case-sensitive on GitHub Pages, including `videos/Taiwan.mp4`. Playback is always muted, including supplied MP4s with audio tracks. Final export guidance still calls for removing audio tracks entirely.

The flower review sample and former wireframe chapter photographs have been removed. Every chapter now uses its supplied editorial media. The Crisis Group logo remains at `public/images/wireframe-48.jpeg`.

## How the map works

`src/lib/basemap.ts` converts the single pinned world-atlas country dataset at build time. `WorldMap.astro` draws the world in one SVG using `geoInterruptedBoggs()` from `d3-geo-projection`, with each country and graticule rendered once. The story map, intro background and animated intro highlights are clipped to the projected sphere so their paths do not draw across the gaps between lobes. Country fills are separate from the boundary meshes: coastlines use `#bd4f34`, including islands, while shared national boundaries use the original gray `#b6b9b1`. These line colours also apply to highlighted countries. The browser does not rebuild or reproject the paths. `src/pages/images/world-map.svg.ts` builds a static SVG of the same map for the decorative intro background; no runtime server is required. `HeroMap.astro` adds an inline SVG overlay of the chapter country IDs with stronger rust fills and clear outlines. A soft halo expands and recedes around each country over 4.8 seconds, with staggered timing and a restrained fill pulse. Only the basemap is faded; the country highlights retain their own contrast. Keeping the animated overlay in the page lets reduced-motion changes stop it immediately; reduced motion and print retain static fills and outlines without halos. The intro crop keeps all ten countries in view on desktop and phone screens. The SVG animation works without JavaScript.

The [interrupted Boggs eumorphic projection](https://github.com/d3/d3-geo-projection#geoInterruptedBoggs) uses its standard two northern and four southern lobes, with zero rotation and a fixed scale fitted to the SVG. Rotation, scale and translation stay fixed across chapter changes. `src/lib/geo.ts` projects each stored geographic country centroid into that same world view. Longitude is normalized to `[-180, 180)`, so exact antimeridian points use the western edge and the marker is never duplicated. D3 clips country geometry at the antimeridian while retaining one path per country.

Both maps retain the existing gray sphere outline, with an additional `#c9c7c0` outer line 1.2 pixels thick, separated by a 6-pixel gap matching the `#f3f3f1` page base. Two wide strokes behind the ocean fill create the offset outline; non-scaling strokes keep the decoration consistent at different viewport sizes.

`src/scripts/story.ts` uses Scrollama entry events to apply the entire chapter and viewing phase. Desktop chapters have two held views: the card with a static poster, then the media pulled into a larger panel opposite the text where video playback starts. The third scroll crosses into the next chapter, fading the outgoing card, video and marker out for 140ms before the next chapter fades in over 320ms. The pull-out and return use a 650ms easing animation without replacing the video element. Returning to the card pauses the clip and restores the poster; reopening the popout resumes its saved playback position. Fast scrolling updates the pending destination to the latest chapter and phase. A frame-throttled geometry reconciliation also handles skipped steps, restored positions and direct links. Resize recalculates placement and trigger positions without changing the projection. `src/lib/card-placement.ts` automatically chooses a desktop card corner using its actual rendered size and the space around the dot, leaving six pixels beyond the dot's edge. If no corner fits, the card slides within 16-pixel margins below the toolbar and inside the viewport edges while keeping the dot clear. The expanded video fits the opposite side of the viewport and keeps its 3:2 picture visible. Placement updates when fonts, content or viewport dimensions change. Cards taller than the available area scroll internally and can receive keyboard focus. On phones, the original compact map sticks above the ten normally flowing cards, with no additional scroll phases or video pull-out. Page scrolling and anchor jumps are native. Reduced motion removes transitions and applies chapter and layout changes immediately.

The expanded video has a square top-left corner, 12-pixel rounding on the other three corners and a 2-pixel white border. Its screen inset grows from 16 to 80 pixels when both viewport width and height allow it, keeping tighter spacing in smaller windows.

The expanded frame is vertically centered in the viewport, with its size reduced on short windows to clear the toolbar. Horizontally it is centered in the free space opposite the card, between the screen inset and the nearer edge of the card or dot clearance area. This keeps the dot visible while balancing the space around smaller video frames.

Without JavaScript, the pre-rendered map and all ten HTML chapter cards, images and links remain available. The first country is highlighted on the static map. Print styles show all chapters.

## Editorial assets still needed

Sudan, Ethiopia-Eritrea, Haiti, Afghanistan-Pakistan and Syria-Israel use the first sentence of each supplied longer entry as their chapter summary. Taiwan uses its separately supplied two-sentence summary. Ukraine and European security, Iran, Gulf and Yemen, Democratic Republic of the Congo and Israel-Palestine still use labelled placeholder summaries pending their editorial copy.

- Chapter order and display titles are final as supplied by editorial. Six summaries use supplied copy; the other four still need editorial copy. Map locations use the highlighted countries' geographic centroids.
- Introductory copy should be reviewed for the 2027 edition.
- “Read more →” links are existing-topic destinations, pending the final ten full-article URLs.
- All ten supplied 1440 × 960 posters are wired to their matching videos. Alt text describes visible content without asserting unverified dates or locations. Original captions, approved poster descriptions and individual image/footage credits are still pending; the assets' credit fields say so explicitly.
- Photography and visualisation credits are supplied in the footer, styled to match `minerals`. Per-chapter cutlines are temporarily hidden with the `hidden` attribute on `figcaption`; their credit data is retained while footer-only attribution is confirmed. Remove that attribute to restore the cutlines. The prototype is marked `noindex, nofollow`; remove that directive only for the approved publication.

## Map sources

The map uses the **interrupted Boggs eumorphic projection** and **Natural Earth, 1:110 million**, via [world-atlas 2.0.2](https://github.com/topojson/world-atlas/tree/v2.0.2). The footer credits the projection and boundary data, with links to Natural Earth and the pinned world-atlas release. Natural Earth boundaries are [public domain](https://www.naturalearthdata.com/about/terms-of-use/); world-atlas’s package license is ISC. At this scale, very small countries and disputed areas are simplified. The Somalia/Somaliland dividing line is omitted from both the story map and the intro background. The Morocco–Western Sahara dividing line uses a separate gray dashed path (3-unit dashes and 2-unit gaps), excluded from the solid border mesh. Coastlines and other international borders retain the source geometry and styling.

## Verification

```sh
npm run check
npm run build
npm test
```

Playwright uses installed Google Chrome (`channel: 'chrome'`), with desktop 1440×900 and phone 390×844 projects. Tests exercise every chapter in both directions, fast skipped chapters, direct links, reload/history, resize, keyboard navigation, reduced motion, no JavaScript, automatic corner choice and unchanged basemap paths. Placement checks cover all four corners, every chapter at smaller desktop sizes, unobscured dots and keyboard access to links after editorial copy grows. Geometry tests cover all chapter locations, matching geographic country centroids, the interrupted lobes and ocean gaps, fixed projection parameters, antimeridian wrapping, poles and the separation of coastlines from shared national borders. Video tests use a tiny synthetic MP4 from `tests/fixtures/`, served through test routes; it is not deployed or presented as editorial footage. They check lazy loading, actual playback without controls, automatic pausing and resuming, reduced-motion preference changes, data saving, rejected autoplay and broken-clip fallbacks. Local QA screenshots are written to ignored `.qa/`.

If Chrome is unavailable, install it or change the Playwright channel to an available browser.

If the default preview port is occupied, set `PLAYWRIGHT_PORT` before running tests, for example `$env:PLAYWRIGHT_PORT='4323'` in PowerShell.

## GitHub Pages

The deployment workflow is already included at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). It installs dependencies, runs the Astro type checks, builds the static site, verifies repository-prefixed asset URLs and deploys `dist/`. Once Pages is configured, every push to `main` publishes the updated site. You can also start it manually from the Actions tab.

The following instructions assume a project repository named `10CTW-2027`, hosted at `https://YOUR-ACCOUNT.github.io/10CTW-2027/`. Replace `YOUR-ACCOUNT` with the GitHub username or organization that owns the repository. GitHub’s deployment result is the authoritative site URL, particularly if the account uses a custom domain.

### 1. Verify the production build locally

Use Node 22.19 or later, Git and a GitHub account with permission to configure the repository. A public repository supports Pages on GitHub Free; private-repository availability depends on your account or organization’s plan. See [GitHub’s Pages setup documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

In PowerShell:

```powershell
Set-Location -LiteralPath 'C:\Users\Paul\Desktop\github\10CTW-2027'
npm.cmd ci
npm.cmd run check
npm.cmd run build
npm.cmd test

$env:BASE_PATH='/10CTW-2027/'
npm.cmd run build
npm.cmd run test:subpath
npm.cmd run preview
```

Open `http://127.0.0.1:4321/10CTW-2027/`. Check the photographs, country highlighting, marker and chapter links at desktop and phone widths. Also open a direct link such as `http://127.0.0.1:4321/10CTW-2027/#ethiopia-eritrea`.

`npm.cmd test` uses installed Google Chrome. Stop the preview with **Ctrl+C**. To return to the default root-path build afterward:

```powershell
Remove-Item Env:BASE_PATH
npm.cmd run build
```

### 2. Create the GitHub repository and push the source

On GitHub, create an **empty repository named `10CTW-2027`** under the intended account or organization. Leave the initial README, license and `.gitignore` options unchecked; the local repository already contains its own project files.

This local repository is already initialized on `main`; it currently has no commits or remote. Run the following once, replacing `YOUR-ACCOUNT`:

```powershell
Set-Location -LiteralPath 'C:\Users\Paul\Desktop\github\10CTW-2027'
git add .
git commit -m "Build Ten Conflicts to Watch 2027 prototype"
git remote add origin https://github.com/YOUR-ACCOUNT/10CTW-2027.git
git push -u origin main
```

Use your normal GitHub authentication when Git prompts. If the repository has already been connected, inspect `git remote -v` and use the existing `origin` instead of adding it again.

Commit the source, `package-lock.json` and workflow. The existing `.gitignore` excludes `node_modules/`, `dist/`, local screenshots and test output. GitHub Actions creates and uploads the deployment artifact from source.

### 3. Enable Pages and run the workflow

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open **Actions → Deploy GitHub Pages**.
5. Select **Run workflow**, choose `main`, and run it.

The first push can start a workflow before Pages has been enabled. If that run fails at `configure-pages`, enable Pages as above and start a new run.

Use the included workflow. It builds the Astro source and publishes the `dist/` artifact, with the [permissions and deployment environment required by GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). No personal access token or application secret is required for the workflow; it uses GitHub’s automatically supplied token.

### 4. Open and verify the deployed feature

Wait for the workflow’s **build** and **deploy** jobs to finish successfully. Open the site URL shown by the deployment or **Settings → Pages**. For the standard project-site setup, it is:

```text
https://YOUR-ACCOUNT.github.io/10CTW-2027/
```

Check the intro, all ten chapters and credits at desktop and phone widths. Open `#haiti` to check the western side of the map and `#taiwan-strait` to check the eastern side. Confirm that images and styles load and that the card, highlighted country and dot agree when scrolling in both directions.

The published prototype retains placeholder content and `noindex, nofollow` metadata. That metadata discourages search indexing; it does not restrict access to the deployed site. For the approved editorial launch, replace the placeholder content and remove the robots directive in `src/pages/index.astro`.

### 5. Publish subsequent changes

Edit the source, run the relevant local checks, then commit and push:

```powershell
git add .
git commit -m "Update 2027 conflict chapters"
git push
```

Each push to `main` triggers the same build and deployment. Review the new run in **Actions** to confirm publication.

### Repository paths and custom domains

The workflow sets `BASE_PATH` to `/${{ github.event.repository.name }}/` for both the build and subpath check. Keeping those values together lets the same source deploy under the repository name without hard-coded image or script paths.

For a domain-root site, including a custom domain or a repository named `YOUR-ACCOUNT.github.io`, change **both** workflow `BASE_PATH` values to `/`. When previewing that configuration locally, use `BASE_PATH='/'` for the build, subpath check and preview. Configure a custom domain separately in **Settings → Pages** and follow [GitHub’s custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

### Troubleshooting

| Symptom | Check |
| --- | --- |
| `configure-pages` fails | Enable **Settings → Pages → Source: GitHub Actions**, then rerun the workflow. |
| Workflow does not start | Confirm the workflow file was pushed to `main` and Actions is enabled for the repository. Organization policies must permit the actions used by the workflow. |
| Deployment is waiting for approval | Open the run and review any approval required by the repository’s `github-pages` environment rules. |
| Site returns 404 | Confirm that the deploy job succeeded, then use the exact deployment URL, including the repository path. |
| Page loads without styles or photographs | Confirm both workflow `BASE_PATH` values match the deployed path, rebuild and redeploy. |
| `npm ci` fails | Commit an updated `package-lock.json` whenever dependencies change, and use the Node version specified above. |
| PowerShell blocks npm | Use `npm.cmd`, as in the commands above. |
