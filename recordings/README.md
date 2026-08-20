# Recording the demo videos

Manual recordings of the iPhone running each checkpoint, stats panel visible.
One directory per video (`v0`..`v3`); save the QuickTime .mov inside it.

## Setup (once)

1. iPhone connected by USB, trusted.
2. Preview server running: `npm run start -- --port 8001` (or reuse the running one).
3. QuickTime Player → File → New Movie Recording → dropdown next to rec →
   select **iPhone** (shows the phone SCREEN, not the camera).

## Per video

```bash
./recordings/v0-baseline/record.sh
```

Each script:
1. checks out the right branch and rebuilds `bin/index.js`,
2. relaunches the app on the phone pointing at this Mac's preview,
3. prints the shot list — walk it with the stats panel open, QuickTime recording.

Save the recording into the same directory (`v0-baseline/v0.mov` etc.).

## Environment overrides

- `IOS_UDID` — phone identifier (default: the paired iPhone 16e)
- `PREVIEW_HOST` — default `http://<en0 IP>:8001`
