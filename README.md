# YouTube Hotkeys

A lightweight Chrome Extension that overrides default browser and YouTube hotkey behavior for consistent playback, speed, volume, and quality controls on YouTube, even when the player is not focused.

## Key Bindings Reference

| Key(s) | Action | Description |
| :--- | :--- | :--- |
| **`Spacebar`** | Play / Pause | Intercepts play/pause globally (prevents scrolling) and uses the player API. |
| **`[`** | Speed Down | Decreases playback speed by `0.25x` (minimum `0.25x`). |
| **`]`** | Speed Up | Increases playback speed by `0.25x` (maximum `16.0x`). |
| **`\`** | Reset Speed | Instantly resets video playback speed back to Normal (`1.0x`). |
| **`ArrowUp` / `ArrowDown`** | Volume Control | Increases or decreases the player volume. |
| **`ArrowLeft` / `ArrowRight`** | Video Seek | Seeks backward or forward in the video. |
| **`1` - `4`** | SD Quality | Sets resolution to `144p` (`1`), `240p` (`2`), `360p` (`3`), or `480p` (`4`). |
| **`5` - `8`** | HD Quality | Sets resolution to `720p` (`5`), `1080p` (`6`), `1440p` (`7`), or `2160p (4K)` (`8`). Auto-selects 60fps if available. |
| **`9`** | Highest Quality | Automatically sets resolution to the maximum available quality of the video. |
| **`0`** | Auto Quality | Toggles resolution back to YouTube's automatic quality adjustment. |

*Note: All number key controls apply exclusively to the **top-row digit keys** (`Digit0` - `Digit9`). Numpad keys are left untouched to allow native percentage-seeking.*
