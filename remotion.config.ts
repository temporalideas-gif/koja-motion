import {Config} from '@remotion/cli/config';

// Use a locally installed Chromium headless shell when provided
// (e.g. REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell).
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
Config.setVideoImageFormat('png');
Config.setPixelFormat('yuv420p');
Config.setConcurrency(2);
