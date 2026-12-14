# Video playback fixture

`texture.mp4` is a synthetic, one-second moving test pattern, generated for browser tests. It is not editorial footage and is never included in the site's public assets.

Recreate with FFmpeg:

```sh
ffmpeg -f lavfi -i "testsrc2=size=96x64:rate=24" -t 1 -an -c:v libx264 -profile:v main -level:v 3.1 -crf 32 -pix_fmt yuv420p -movflags +faststart texture.mp4
```
