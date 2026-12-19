#!/usr/bin/env bash
# Original, synthesised sound effects for the beach videos (no samples, no licences needed).
#   bash scripts/make-sfx-beach.sh   → public/sfx/beach/*.mp3
set -euo pipefail
cd "$(dirname "$0")/.."
O=public/sfx/beach
mkdir -p "$O"
F=(ffmpeg -nostdin -v error -y)
ENC=(-ac 1 -ar 44100 -c:a libmp3lame -b:a 128k)

# 1) Surf bed (90 s): deep rumble + slow swell, plus faint high hiss of distant foam.
"${F[@]}" -f lavfi -i "anoisesrc=color=brown:duration=90:seed=11:amplitude=0.9" \
  -f lavfi -i "anoisesrc=color=pink:duration=90:seed=12:amplitude=0.25" \
  -filter_complex "[0]lowpass=f=420,highpass=f=40,tremolo=f=0.11:d=0.45[a];[1]highpass=f=2500,lowpass=f=7000,tremolo=f=0.17:d=0.6,volume=0.35[b];[a][b]amix=inputs=2:normalize=0,afade=t=in:d=1.5,volume=0.9" \
  "${ENC[@]}" "$O/surf_bed.mp3"

# 2) Wave wash (3.4 s): swell builds, breaks, foam fizz fades out.
"${F[@]}" -f lavfi -i "anoisesrc=color=pink:duration=3.4:seed=21" \
  -f lavfi -i "anoisesrc=color=white:duration=3.4:seed=22" \
  -filter_complex "[0]lowpass=f=1400,highpass=f=60,afade=t=in:st=0:d=1.0:curve=qsin,afade=t=out:st=1.15:d=2.2:curve=exp[a];[1]highpass=f=2800,lowpass=f=9000,volume=0.35,adelay=900|900,afade=t=in:st=0.9:d=0.25,afade=t=out:st=1.2:d=2.1:curve=exp[b];[a][b]amix=inputs=2:normalize=0,atrim=0:3.4" \
  "${ENC[@]}" "$O/wave.mp3"

# 3) Tip tap (0.16 s): soft knock of the rod tip.
"${F[@]}" -f lavfi -i "aevalsrc='0.8*sin(2*PI*820*t)*exp(-55*t)+0.35*sin(2*PI*1640*t)*exp(-90*t)+0.25*(random(0)-0.5)*exp(-400*t)':s=44100:d=0.16" \
  "${ENC[@]}" "$O/tap.mp3"

# 4) Snap back (0.5 s): rod springs straight (airy swish with a low thump).
"${F[@]}" -f lavfi -i "anoisesrc=color=pink:duration=0.5:seed=31" -f lavfi -i "aevalsrc='0.7*sin(2*PI*95*t)*exp(-14*t)':s=44100:d=0.5" \
  -filter_complex "[0]bandpass=f=1800:w=1400,afade=t=in:d=0.06,afade=t=out:st=0.08:d=0.4:curve=exp[a];[a][1]amix=inputs=2:normalize=0" \
  "${ENC[@]}" "$O/snap.mp3"

# 5) Stamp (0.35 s): punchy thump + click.
"${F[@]}" -f lavfi -i "aevalsrc='0.9*sin(2*PI*(70+60*exp(-30*t))*t)*exp(-11*t)+0.4*(random(0)-0.5)*exp(-200*t)':s=44100:d=0.35" \
  "${ENC[@]}" "$O/stamp.mp3"

# 6) Correct (0.6 s): bright two-note chime.
"${F[@]}" -f lavfi -i "aevalsrc='0.45*sin(2*PI*988*t)*exp(-7*t)+0.4*sin(2*PI*1480*t)*exp(-6*t)*gte(t,0.08)':s=44100:d=0.6" \
  "${ENC[@]}" "$O/correct.mp3"

# 7) Countdown tick (0.12 s).
"${F[@]}" -f lavfi -i "aevalsrc='0.6*sin(2*PI*1250*t)*exp(-45*t)':s=44100:d=0.12" "${ENC[@]}" "$O/tick.mp3"

# 8) Reel ratchet (1.6 s): fast clicks, slowing down at the end.
"${F[@]}" -f lavfi -i "aevalsrc='0.5*sin(2*PI*3200*t)*exp(-900*mod(t,0.042))*(1-0.4*t/1.6)':s=44100:d=1.6" \
  -af "highpass=f=900,afade=t=out:st=1.3:d=0.3" "${ENC[@]}" "$O/reel.mp3"

# 9) Splash (0.6 s): fish strikes the bait.
"${F[@]}" -f lavfi -i "anoisesrc=color=white:duration=0.6:seed=41" \
  -af "highpass=f=700,lowpass=f=6000,afade=t=in:d=0.01,afade=t=out:st=0.05:d=0.55:curve=qsin,volume=0.8" "${ENC[@]}" "$O/splash.mp3"

# 10) Whoosh (0.45 s): cards / intro.
"${F[@]}" -f lavfi -i "anoisesrc=color=pink:duration=0.45:seed=51" \
  -af "highpass=f=500,lowpass=f=5000,afade=t=in:d=0.2:curve=qsin,afade=t=out:st=0.2:d=0.25:curve=qsin,volume=0.7" "${ENC[@]}" "$O/whoosh.mp3"

for f in "$O"/*.mp3; do printf '%-28s %s s  peak %s dB\n' "$(basename "$f")" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")" "$(ffmpeg -nostdin -i "$f" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')"; done
