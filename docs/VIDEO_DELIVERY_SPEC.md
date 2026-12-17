# Chapter video delivery spec

For the editors of **Ten Conflicts to Watch in 2027**. These are web delivery targets for looping chapter videos shown in a desktop popout or a compact phone card, with still posters in the desktop text cards.

Deliver **one finished, silent MP4 edit and one matching poster per chapter**. Each video will combine several source clips into a single exported sequence, using cuts, transitions or a simple composite. The site plays that finished file as a loop. Assemble the shots and complete the creative edit before web compression; keep the editable timeline, source footage and high-quality edited master separately for future changes.

The duration, dimensions, bitrate and file-size limits below apply to the **entire exported chapter video**, including every shot and transition. The website needs one MP4 per chapter, with the full sequence already assembled.

## How readers see the video

On desktop, each chapter has three scroll actions:

1. The text card appears with a static poster beneath the copy. The video does not load or play yet.
2. Further scrolling pulls the media out into a larger panel on the opposite side of the text card and starts the video. Scrolling back to the card pauses the clip and restores the poster; reopening the popout resumes playback from the saved position.
3. The next scroll fades the card and video out as the following chapter appears.

The reader controls the pace with native scrolling. Keep the edit self-contained; its cuts do not need to match these scroll actions. Supply **one video and one poster for both viewing sizes**, with no separate expanded version. Mobile retains the existing compact sticky map and videos embedded in the normally scrolling cards.

## Export settings

| Setting | Delivery requirement |
| --- | --- |
| File/container | **MP4 (`.mp4`)** |
| Video codec | **H.264 / AVC**, Main profile, level **4.0** |
| Dimensions | **1440 × 960 px**, landscape, **3:2** aspect ratio |
| Smaller alternative | **1080 × 720 px**, same crop, when the source is small or the preferred export exceeds the budget. Do not upscale a small source. |
| Duration | **6–10 seconds for the complete edit**, including all shots and transitions; aim for **8 seconds total** |
| Frame rate | **24 fps, constant**, progressive, square pixels |
| Audio | **Remove the audio track entirely** |
| Colour | **SDR Rec.709, 8-bit, 4:2:0** (`yuv420p`). Convert HDR to SDR in the edit before web export. |
| Compression | VBR: **1.6 Mbps target, 2.4 Mbps maximum**. With x264, start at **CRF 25**, preset **slow**, with the same maximum bitrate. |
| Keyframes | Every **2 seconds** (48 frames at 24 fps), or more often at a cut |
| Web optimization | Enable **Fast Start / Web Optimized**, placing MP4 metadata at the beginning |
| Video file size | Aim for **1–2.5 MB per finished chapter video**; **3 MB maximum**, measured as 3,000,000 bytes |
| Poster | Matching **1440 × 960 JPEG** (**1080 × 720** with the smaller video alternative), same crop, using a representative frame from the finished edit, ideally its first frame; aim for **under 150 KB**, maximum **250 KB** |

The 1440-pixel width supports the expanded desktop panel at up to **720 CSS pixels wide** on a high-density display. The same video export serves existing phone/tablet cards up to 480 CSS pixels wide. Its matching still poster serves the 280–360 CSS-pixel desktop card and the fallback in every view. The expanded panel shows the full 3:2 picture; the compact desktop poster can crop vertically with `object-fit: cover`. Keep important subjects away from the edges throughout the edit and review the desktop poster, popout video and mobile card before delivery.

The size and bitrate figures above are this project's budget. CRF controls visual quality and does not guarantee a particular file size. At 1.6 Mbps, an eight-second silent edit is approximately 1.6 MB before container overhead. Aim for no more than about **25 MB across all ten finished videos**; the 3 MB individual ceiling allows exceptions, not a target for every chapter. Several source clips still share one chapter's file-size budget. Each chapter's video is downloaded once and reused when it enlarges.

MP4/H.264 is the required browser delivery format; MOV/ProRes files are suitable as masters, not as the web asset. A second WebM export is not needed for this implementation. See [MDN’s codec guidance](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs).

## Editing the sequence and loop

Build a short, coherent sequence from the selected clips. As a guide, use two or three readable shots, holding each for roughly two to four seconds within the total duration. Let the material determine the exact rhythm. Readers may see only part of the edit, and some will see only its poster, so the chapter must remain understandable from its HTML text and still image.

- Use clean cuts or restrained dissolves between shots. Review every internal transition in both the phone card and enlarged desktop panel.
- Treat the final shot's return to the first shot as another edit. Matching first and last frames is useful when practical; a deliberate, clean cut between different shots can also work. Watch at least three repeats for a distracting jump or uneven rhythm.
- For layered or side-by-side composites, keep one clear focal point and a simple layout. Check that each subject remains readable in the small chapter card and holds up in the enlarged view.
- Avoid title cards, black frames, opening/closing fades, watermarks and burned-in captions. Chapter copy and credits are handled in HTML.
- Keep natural speed and avoid rapid cuts or flashing effects. Every shot and transition must work silently, without dialogue or audio cues.
- Reframe each source shot within the 3:2 timeline. Do not stretch a 16:9 shot into 3:2. Keep the intended subject within the smaller card crop throughout the edit.
- Deliver edge-to-edge rectangular video and poster files. The page adds 16-pixel rounded corners and a 3-pixel white border around the expanded desktop panel; keep that framing out of the exported assets.
- Normalize mixed source frame rates and colour in the editing timeline, then export the complete sequence at the delivery settings above.
- Check compression around cuts and dissolves, as well as on faces, fine detail and fast movement. Review the final encoded MP4, including its return to the opening shot.

## Captions and credits for multiple sources

Supply a short description of the finished sequence and a source list identifying **every shot**, including shots layered together in a composite. For each source, provide its time range in the final edit, original caption, date, location and footage credit. For example, identify which source appears at `00:00–00:03` and which appears at `00:03–00:08`; mark overlapping time ranges for layered footage.

Also supply one approved, combined footage-credit line covering all sources for the chapter's HTML caption. The current `video.credit` field accepts that combined line. Keep the detailed source list with the editorial handoff.

Per-chapter photo/video cutlines are temporarily hidden. Keep the poster and footage credit fields and detailed source list intact while footer-only attribution is being confirmed. The stored cutlines can be restored later.

Provide a separate description and credit for the selected poster frame. Its description becomes the accessible image text and should describe what is visible in that still.

## File names and handoff

Use the chapter slug exactly. Deliver the finished MP4 and poster together, plus the sequence description, shot-by-shot source list, combined footage credit and poster description/credit. Keep the filenames below for the single combined export, regardless of how many source clips it contains.

| Order | Chapter | Stable slug | Video | Poster |
| --- | --- | --- | --- | --- |
| 1 | Ukraine and European security | `ukraine` | `ukraine.mp4` | `ukraine-poster.jpg` |
| 2 | Iran, Gulf and Yemen | `iran` | `iran.mp4` | `iran-poster.jpg` |
| 3 | Sudan | `sudan` | `sudan.mp4` | `sudan-poster.jpg` |
| 4 | Ethiopia-Eritrea | `ethiopia-eritrea` | `ethiopia-eritrea.mp4` | `ethiopia-eritrea-poster.jpg` |
| 5 | DRC | `dr-congo` | `dr-congo.mp4` | `dr-congo-poster.jpg` |
| 6 | Haiti | `haiti` | `haiti.mp4` | `haiti-poster.jpg` |
| 7 | Afghanistan-Pakistan | `afghanistan-pakistan` | `afghanistan-pakistan.mp4` | `afghanistan-pakistan-poster.jpg` |
| 8 | Israel-Palestine | `israel-palestine` | `israel-palestine.mp4` | `israel-palestine-poster.jpg` |
| 9 | Syria-Israel | `syria` | `syria.mp4` | `syria-poster.jpg` |
| 10 | Taiwan | `taiwan-strait` | `taiwan-strait.mp4` | `taiwan-strait-poster.jpg` |

This is the final chapter order and set of display titles. Existing slugs stay stable when titles change; use the slug in `src/data/chapters.ts` for asset filenames and links. Editorial copy and final article URLs are still pending; current media deliveries are listed below. Map locations use the highlighted countries' geographic centroids.

All ten video/poster pairs are now wired in `src/data/chapters.ts`, using the delivered filenames below. Video paths are relative to `public/videos/`; poster paths are relative to `public/images/`. Preserve case when replacing these files, especially `Taiwan.mp4`. The table above remains the recommended naming scheme for future deliveries.

| Chapter | Delivered video | Poster |
| --- | --- | --- |
| Ukraine and European security | `ukraine_1.mp4` | `ukraine-poster.jpg` |
| Iran, Gulf and Yemen | `iran-yemen.mp4` | `iran-poster.jpg` |
| Sudan | `sudan_1.mp4` | `sudan-poster.jpg` |
| Ethiopia-Eritrea | `ethiopia-eritrea_1.mp4` | `ethiopia-eritrea-poster.jpg` |
| Democratic Republic of the Congo | `DRC-Uganda.mp4` | `dr-congo-poster.jpg` |
| Haiti | `haiti_1.mp4` | `haiti-poster.jpg` |
| Afghanistan-Pakistan | `Afgh-Pakistan_1.mp4` | `afghanistan-pakistan-poster.jpg` |
| Israel-Palestine | `israel-palestine.mp4` | `israel-palestine-poster.jpg` |
| Syria-Israel | `syria_1.mp4` | `syria-poster.jpg` |
| Taiwan | `Taiwan.mp4` | `taiwan-poster.jpg` |

All ten supplied videos and posters are 1440 × 960. The videos are approximately ten seconds; the website always mutes playback, including deliveries with audio tracks. The final delivery spec above still calls for no audio track. The former sample video and wireframe chapter stills have been removed. Combined footage credits and approved poster captions/descriptions remain pending; per-chapter cutlines stay hidden.

## FFmpeg recipe

These commands work as single lines in PowerShell or a macOS/Linux shell with FFmpeg installed. Start from the **finished, edited SDR Rec.709 master**, containing all shots and transitions, at least as large as the target crop. Set its final 6–10 second duration and 3:2 framing in the editing timeline before encoding. The command below compresses the complete master, preserving the edit's ending and loop join. It centre-crops to 3:2; complete any shot-specific reframing in the timeline first.

The examples use Ukraine, the first chapter. Substitute the corresponding stable slug from the delivery table for each other chapter.

```sh
ffmpeg -i "ukraine-edited-master.mov" -map 0:v:0 -an -vf "fps=24,scale=1440:960:force_original_aspect_ratio=increase,crop=1440:960,setsar=1" -c:v libx264 -preset slow -crf 25 -profile:v main -level:v 4.0 -pix_fmt yuv420p -g 48 -maxrate 2400k -bufsize 4800k -movflags +faststart "ukraine.mp4"
```

For the smaller alternative, change `scale=1440:960` to `scale=1080:720` and `crop=1440:960` to `crop=1080:720`. Keep the other settings and file-size ceiling, and extract its matching poster from that smaller encoded file.

Create a poster from the encoded clip, so framing and colour match:

```sh
ffmpeg -ss 0 -i "ukraine.mp4" -frames:v 1 -q:v 3 -update 1 "ukraine-poster.jpg"
```

The example selects the opening frame. Change `-ss 0` to a timestamp within the finished edit, such as `-ss 3`, if another frame represents the chapter more clearly. Check its poster description and credit against the source visible at that timestamp.

Inspect the result:

```sh
ffprobe -v error -show_entries stream=codec_name,codec_type,profile,level,width,height,pix_fmt,r_frame_rate,avg_frame_rate -show_entries format=duration,size -of json "ukraine.mp4"
```

Expect one H.264 video stream, Main profile, level `40`, 1440 × 960 (1080 × 720 for the smaller alternative), `yuv420p`, frame rates `24/1`, and no audio stream. Check that the duration matches the complete edited master and is within 6–10 seconds, and that the `size` value is at most `3000000`. FFmpeg's [x264 options](https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb) and [Fast Start documentation](https://ffmpeg.org/ffmpeg-formats.html#mov_002c-mp4_002c-ismv) explain the encoder and MP4 settings.

If an export is too large, simplify busy footage or transitions, try CRF 27, or use the 1080 × 720 alternative. If the sequence needs shortening toward six seconds, make that change in the timeline and preserve a complete final shot and intentional loop join. Fine grain, water, smoke and fast camera movement can need more bitrate than a mostly static frame. Check every cut, faces and the loop join in the enlarged panel after each export. Re-export a poster at lower JPEG quality if it exceeds 250 KB.

## Add a delivered clip to the site

Put MP4s in `public/videos/` and posters in `public/images/`. Update the matching object in `src/data/chapters.ts`:

```ts
image: {
  src: 'images/ukraine-poster.jpg',
  alt: 'Describe the selected poster frame accurately.',
  credit: 'Approved credit for the selected poster frame.',
},
video: {
  src: 'videos/ukraine.mp4',
  credit: 'Approved combined footage credit covering all sources in the edit.',
},
```

Paths are relative to `public/`, without a leading slash. The site supplies the GitHub Pages repository prefix. Leave `video` out until the finished MP4 is present; the existing still remains a complete fallback. Keep the poster and footage descriptions consistent. The current player already supports the combined edit as one video; no playlist or player change is required.

Desktop cards show only their still poster. The active, visible popout loads and plays a muted loop without on-screen controls, then fades out when the next chapter enters. Returning to the card pauses playback and restores the poster; reopening the popout resumes the same video element without downloading it again. Mobile keeps its existing embedded-card playback. Other chapters pause, and the page pauses videos when hidden. Reduced-motion and supported data-saving preferences keep still posters and defer video downloads while enabled; changing those preferences updates playback automatically in a playback view. Reduced motion also switches between desktop layouts without the pull-out animation. Browser autoplay rejection or a missing/unsupported clip leaves the poster visible in either size. Without JavaScript, posters, text, footer credits and links remain readable in the original article layout. These behaviours account for browsers' [autoplay policies](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

After adding assets, run the build and the repository-subpath check described in the [README](../README.md#github-pages), then review each finished edit on a phone and in both desktop views. Check every shot, internal transition, poster, combined credit and loop join. Scroll forward and backward through the pull-out transition and check that playback continues smoothly and the next chapter stops the previous video. The export settings were checked with synthetic motion footage; editorial composites still need their own visual review.
