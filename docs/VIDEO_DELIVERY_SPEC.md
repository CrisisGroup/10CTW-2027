# Chapter video delivery spec

For the editors of **Ten Conflicts to Watch in 2027**. These are project delivery targets for small looping chapter cards, not full-screen video masters.

Deliver one silent loop and one matching poster per chapter. Keep the high-quality original separately for future edits. The web deliverables should be ready to publish without further creative editing.

## Export settings

| Setting | Delivery requirement |
| --- | --- |
| File/container | **MP4 (`.mp4`)** |
| Video codec | **H.264 / AVC**, Main profile, level 3.1 |
| Dimensions | **960 × 640 px**, landscape, **3:2** aspect ratio |
| Smaller alternative | **720 × 480 px**, same crop, when the source is small or the preferred export exceeds the budget. Do not upscale a small source. |
| Duration | **6–10 seconds**; aim for **8 seconds** |
| Frame rate | **24 fps, constant**, progressive, square pixels |
| Audio | **Remove the audio track entirely** |
| Colour | **SDR Rec.709, 8-bit, 4:2:0** (`yuv420p`). Convert HDR to SDR in the edit before web export. |
| Compression | VBR: **0.8 Mbps target, 1.2 Mbps maximum**. With x264, start at **CRF 26**, preset **slow**, with the same maximum bitrate. |
| Keyframes | Every **2 seconds** (48 frames at 24 fps), or more often at a cut |
| Web optimization | Enable **Fast Start / Web Optimized**, placing MP4 metadata at the beginning |
| Video file size | Aim for **0.5–1.25 MB per clip**; **2 MB maximum**, measured as 2,000,000 bytes |
| Poster | Matching **960 × 640 JPEG**, same crop, ideally the first frame; aim for **under 100 KB**, maximum **150 KB** |

The 960-pixel width supports the current 280–360 CSS-pixel desktop cards and phone/tablet cards up to 480 CSS pixels wide. The card crops with `object-fit: cover`, and short desktop windows can crop vertically. Keep the important subject away from the edges and review the actual card preview before delivery.

The size and bitrate figures above are this project's budget. CRF controls visual quality and does not guarantee a particular file size. At 0.8 Mbps, an eight-second silent clip is approximately 0.8 MB before container overhead. Aim for no more than about **12.5 MB across all ten clips**; the 2 MB individual ceiling allows exceptions, not a target for every chapter.

MP4/H.264 is the required browser delivery format; MOV/ProRes files are suitable as masters, not as the web asset. A second WebM export is not needed for this implementation. See [MDN’s codec guidance](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs).

## Editing the loop

Choose one restrained shot: a slow camera move, drifting smoke, moving traffic or another small, readable motion. The clip should still make sense if the reader sees only its poster.

- Match the first and last frames as closely as practical. Watch at least three repeats for a distracting jump.
- Avoid title cards, black frames, opening/closing fades, watermarks and burned-in captions. Chapter copy and credits are handled in HTML.
- Keep natural speed and avoid rapid cuts or flashing effects. Select a shot that works silently, without dialogue or audio cues.
- Do not stretch a 16:9 shot into 3:2. Reframe/crop it in the editor and keep the intended subject within the smaller card crop.
- Supply a plain-language description, original caption, date, location and footage credit with each clip. The poster description is used as the accessible image text.

## File names and handoff

Use the chapter slug exactly. Deliver the video and poster together, plus their caption/credit metadata.

| Chapter slug | Video | Poster |
| --- | --- | --- |
| `sudan` | `sudan.mp4` | `sudan-poster.jpg` |
| `taiwan-strait` | `taiwan-strait.mp4` | `taiwan-strait-poster.jpg` |
| `syria` | `syria.mp4` | `syria-poster.jpg` |
| `myanmar` | `myanmar.mp4` | `myanmar-poster.jpg` |
| `dr-congo` | `dr-congo.mp4` | `dr-congo-poster.jpg` |
| `israel-palestine` | `israel-palestine.mp4` | `israel-palestine-poster.jpg` |
| `afghanistan-pakistan` | `afghanistan-pakistan.mp4` | `afghanistan-pakistan-poster.jpg` |
| `iran` | `iran.mp4` | `iran-poster.jpg` |
| `ukraine` | `ukraine.mp4` | `ukraine-poster.jpg` |
| `haiti` | `haiti.mp4` | `haiti-poster.jpg` |

The chapter list is still a draft. If editorial changes the slug, use the slug in the final `src/data/chapters.ts` file.

## FFmpeg recipe

These commands work as single lines in PowerShell or a macOS/Linux shell with FFmpeg installed. Start from an SDR Rec.709 master at least as large as the target crop. The first command centre-crops to 3:2; if the subject needs a different crop, make that editorial adjustment before running it.

```sh
ffmpeg -i "input.mov" -t 8 -map 0:v:0 -an -vf "fps=24,scale=960:640:force_original_aspect_ratio=increase,crop=960:640,setsar=1" -c:v libx264 -preset slow -crf 26 -profile:v main -level:v 3.1 -pix_fmt yuv420p -g 48 -maxrate 1200k -bufsize 2400k -movflags +faststart "sudan.mp4"
```

Create a poster from the encoded clip, so framing and colour match:

```sh
ffmpeg -ss 0 -i "sudan.mp4" -frames:v 1 -q:v 3 -update 1 "sudan-poster.jpg"
```

Inspect the result:

```sh
ffprobe -v error -show_entries stream=codec_name,codec_type,profile,level,width,height,pix_fmt,r_frame_rate,avg_frame_rate -show_entries format=duration,size -of json "sudan.mp4"
```

Expect one H.264 video stream, Main profile, level `31`, 960 × 640, `yuv420p`, frame rates `24/1`, and no audio stream. Check that the `size` value is at most `2000000`. FFmpeg's [x264 options](https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb) and [Fast Start documentation](https://ffmpeg.org/ffmpeg-formats.html#mov_002c-mp4_002c-ismv) explain the encoder and MP4 settings.

If an export is too large, first shorten it toward six seconds or choose a cleaner shot. Then try CRF 28 or the 720 × 480 alternative. Fine grain, water, smoke and fast camera movement can need more bitrate than a mostly static frame. Check small text, faces and the loop join after each export. Re-export a poster at lower JPEG quality if it exceeds 150 KB.

## Add a delivered clip to the site

Put MP4s in `public/videos/` and posters in `public/images/`. Update the matching object in `src/data/chapters.ts`:

```ts
image: {
  src: 'images/sudan-poster.jpg',
  alt: 'Describe the visible scene accurately.',
  credit: 'Approved poster credit.',
},
video: {
  src: 'videos/sudan.mp4',
  credit: 'Approved footage credit, date and location.',
},
```

Paths are relative to `public/`, without a leading slash. The site supplies the GitHub Pages repository prefix. Leave `video` out until the actual MP4 is present; the existing still remains a complete fallback. Keep the poster and footage descriptions consistent.

The active, visible card plays a muted inline loop. Other cards pause. Videos load on demand, and the page pauses them when hidden. A **Pause video / Play video** button gives readers control. Reduced-motion and supported data-saving preferences start with posters; readers can deliberately opt into playback. Browser autoplay rejection or a missing/unsupported clip leaves the poster visible. Without JavaScript, posters, text, credits and links remain readable. These behaviours account for browsers' [autoplay policies](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

After adding assets, run the build and the repository-subpath check described in the [README](../README.md#github-pages), then review the real clips on a phone as well as desktop. The export recipe was checked with a synthetic motion test; editorial footage still needs its own visual review.
