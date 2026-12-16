# Technical QA (scripts/qa.ts)
Eye: 540,760,0 · generated 2026-12-16T16:24:27.402Z

## v1 — approved silent preview (frozen)
- Duration: 960 frames (32.00 s) · narrated: false
- Max gap between line points: 4.07 px (limit 8)
- Max per-frame shape change of the line body (first 70% of length, screen px): 74.4 at f111 (limit 60)
- Max per-frame motion of the free end (screen px): 213.9 at f275 (limit 260)
- Camera zoom range: 1.00–1.00 (allowed 1.00–1.50); max change 0.0000/frame (limit 0.02)
- Knot core inside safe stage area on all visible frames: yes
- Frames where some line passes into the caption zone (masked to invisible by the stage fade): 0
- Final knot hold (full opacity, geometry and camera static): A: 16 frames (0.53 s); B: 90 frames (3.00 s)
- Final turns: method A 11 (model 11), method B 5 (model 5)

### Scene boundaries
| Boundary | Frame | Max line displacement | Result |
|---|---|---|---|
| A01 → A02 | f90 | 0.00 px | OK |
| A02 → A03 | f150 | 0.00 px | OK |
| A03 → A04 | f270 | 0.00 px | OK |
| A04 → A05 | f330 | 0.00 px | OK |
| A05 → A06 | f420 | 0.00 px | OK |
| A06 → B01 | f480 | reset (method change, stage dip) | — |
| B01 → B02 | f540 | 0.00 px | OK |
| B02 → B03 | f630 | 0.00 px | OK |
| B03 → B04 | f750 | 0.00 px | OK |
| B04 → B05 | f810 | 0.00 px | OK |
| B05 → B06 | f900 | 0.00 px | OK |

### Topology at checkpoints
| Scene | Still | Frame | Canonical | Line/line | Line over hook | Hook over line | Turns |
|---|---|---|---|---|---|---|---|
| A01 | start | 0 | 0.0 | 0 | 0 | 0 | 0 |
| A01 | mid | 45 | 45.0 | 0 | 0 | 0 | 0 |
| A01 | end | 89 | 89.0 | 0 | 2 | 2 | 0 |
| A02 | start | 90 | 90.0 | 0 | 2 | 2 | 0 |
| A02 | mid | 120 | 120.0 | 0 | 2 | 2 | 0 |
| A02 | end | 149 | 149.0 | 1 | 2 | 3 | 0 |
| A03 | start | 150 | 150.0 | 1 | 2 | 3 | 0 |
| A03 | mid | 210 | 210.0 | 11 | 5 | 5 | 3 |
| A03 | end | 269 | 269.0 | 21 | 7 | 8 | 5 |
| A04 | start | 270 | 270.0 | 21 | 7 | 8 | 5 |
| A04 | mid | 300 | 300.0 | 33 | 10 | 11 | 8 |
| A04 | end | 329 | 329.0 | 45 | 13 | 14 | 11 |
| A05 | start | 330 | 330.0 | 45 | 13 | 14 | 11 |
| A05 | mid | 375 | 375.0 | 47 | 14 | 14 | 11 |
| A05 | end | 419 | 419.0 | 47 | 14 | 14 | 11 |
| A06 | start | 420 | 420.0 | 47 | 14 | 14 | 11 |
| A06 | mid | 450 | 450.0 | 47 | 14 | 14 | 11 |
| A06 | end | 479 | 479.0 | 47 | 14 | 14 | 11 |
| B01 | start | 480 | 480.0 | 0 | 0 | 0 | 0 |
| B01 | mid | 510 | 510.0 | 0 | 0 | 0 | 0 |
| B01 | end | 539 | 539.0 | 0 | 2 | 2 | 0 |
| B02 | start | 540 | 540.0 | 0 | 2 | 2 | 0 |
| B02 | mid | 585 | 585.0 | 0 | 2 | 2 | 0 |
| B02 | end | 629 | 629.0 | 1 | 2 | 2 | 0 |
| B03 | start | 630 | 630.0 | 1 | 2 | 2 | 0 |
| B03 | mid | 690 | 690.0 | 11 | 2 | 2 | 3 |
| B03 | end | 749 | 749.0 | 21 | 2 | 2 | 5 |
| B04 | start | 750 | 750.0 | 21 | 2 | 2 | 5 |
| B04 | mid | 780 | 780.0 | 23 | 2 | 2 | 5 |
| B04 | end | 809 | 809.0 | 26 | 2 | 2 | 5 |
| B05 | start | 810 | 810.0 | 26 | 2 | 2 | 5 |
| B05 | mid | 855 | 855.0 | 30 | 2 | 2 | 3 |
| B05 | end | 899 | 899.0 | 30 | 2 | 2 | 5 |
| B06 | start | 900 | 900.0 | 30 | 2 | 2 | 5 |
| B06 | mid | 930 | 930.0 | 30 | 2 | 2 | 5 |
| B06 | end | 959 | 959.0 | 30 | 2 | 2 | 5 |

### Captions
| Scene | Caption | On screen | Est. width (max 780) | Result |
|---|---|---|---|---|
| A01 | Masukkan senar | 3.00 s | ~502 px | OK |
| A02 | Bentuk loop | 2.00 s | ~394 px | OK |
| A03 | Mulai lilitan | 4.00 s | ~466 px | OK |
| A04 | Lanjutkan lilitan | 2.00 s | ~609 px | OK |
| A05 | Masukkan ujung | 3.00 s | ~502 px | OK |
| A06 | Tarik dan rapikan | 2.00 s | ~609 px | OK |
| B01 | Masukkan senar | 2.00 s | ~502 px | OK |
| B02 | Bentuk loop ganda | 3.00 s | ~609 px | OK |
| B03 | Buat lilitan | 4.00 s | ~430 px | OK |
| B04 | Masukkan ujung | 2.00 s | ~502 px | OK |
| B05 | Kencangkan simpul | 3.00 s | ~609 px | OK |
| B06 | Hasil akhir | 2.00 s | ~394 px | OK |

### Result
- NOTE (frozen reference, not changed): line body moves 74.4 screen px in one frame (f111)
- All checks passed.

## v2 — silent
- Duration: 1058 frames (35.27 s) · narrated: false
- Max gap between line points: 4.03 px (limit 8)
- Max per-frame shape change of the line body (first 70% of length, screen px): 53.4 at f122 (limit 60)
- Max per-frame motion of the free end (screen px): 212.9 at f367 (limit 260)
- Camera zoom range: 1.00–1.45 (allowed 1.00–1.50); max change 0.0187/frame (limit 0.02)
- Knot core inside safe stage area on all visible frames: yes
- Frames where some line passes into the caption zone (masked to invisible by the stage fade): 0
- Final knot hold (full opacity, geometry and camera static): A: 53 frames (1.77 s); B: 54 frames (1.80 s) (required 45–60 frames)
- Final turns: method A 11 (model 11), method B 5 (model 5)

### Scene boundaries
| Boundary | Frame | Max line displacement | Result |
|---|---|---|---|
| A01 → A02 | f90 | 0.00 px | OK |
| A02 → A03 | f180 | 0.00 px | OK |
| A03 → A04 | f300 | 0.00 px | OK |
| A04 → A05 | f381 | 0.00 px | OK |
| A05 → A06 | f471 | 0.00 px | OK |
| A06 → B01 | f578 | reset (method change, stage dip) | — |
| B01 → B02 | f638 | 0.00 px | OK |
| B02 → B03 | f764 | 0.00 px | OK |
| B03 → B04 | f884 | 0.00 px | OK |
| B04 → B05 | f944 | 0.00 px | OK |
| B05 → B06 | f1008 | 0.00 px | OK |

### Topology at checkpoints
| Scene | Still | Frame | Canonical | Line/line | Line over hook | Hook over line | Turns |
|---|---|---|---|---|---|---|---|
| A01 | start | 0 | 0.0 | 0 | 0 | 0 | 0 |
| A01 | mid | 45 | 45.0 | 0 | 0 | 0 | 0 |
| A01 | end | 89 | 89.0 | 0 | 2 | 2 | 0 |
| A02 | start | 90 | 90.0 | 0 | 2 | 2 | 0 |
| A02 | mid | 135 | 120.0 | 0 | 2 | 2 | 0 |
| A02 | end | 179 | 149.0 | 1 | 2 | 3 | 0 |
| A03 | start | 180 | 150.0 | 1 | 2 | 3 | 0 |
| A03 | mid | 240 | 210.0 | 11 | 5 | 5 | 3 |
| A03 | end | 299 | 269.0 | 21 | 7 | 8 | 5 |
| A04 | start | 300 | 270.0 | 21 | 7 | 8 | 5 |
| A04 | mid | 340 | 299.6 | 33 | 10 | 11 | 8 |
| A04 | end | 380 | 329.0 | 45 | 13 | 14 | 11 |
| A05 | start | 381 | 330.0 | 45 | 13 | 14 | 11 |
| A05 | mid | 426 | 375.0 | 47 | 14 | 14 | 11 |
| A05 | end | 470 | 419.0 | 47 | 14 | 14 | 11 |
| A06 | start | 471 | 420.0 | 47 | 14 | 14 | 11 |
| A06 | mid | 524 | 460.8 | 47 | 14 | 14 | 11 |
| A06 | end | 577 | 479.0 | 47 | 14 | 14 | 11 |
| B01 | start | 578 | 480.0 | 0 | 0 | 0 | 0 |
| B01 | mid | 608 | 510.0 | 0 | 0 | 0 | 0 |
| B01 | end | 637 | 539.0 | 0 | 2 | 2 | 0 |
| B02 | start | 638 | 540.0 | 0 | 2 | 2 | 0 |
| B02 | mid | 701 | 585.0 | 0 | 2 | 2 | 0 |
| B02 | end | 763 | 629.0 | 1 | 2 | 2 | 0 |
| B03 | start | 764 | 630.0 | 1 | 2 | 2 | 0 |
| B03 | mid | 824 | 690.0 | 11 | 2 | 2 | 3 |
| B03 | end | 883 | 749.0 | 21 | 2 | 2 | 5 |
| B04 | start | 884 | 750.0 | 21 | 2 | 2 | 5 |
| B04 | mid | 914 | 780.0 | 23 | 2 | 2 | 5 |
| B04 | end | 943 | 809.0 | 26 | 2 | 2 | 5 |
| B05 | start | 944 | 810.0 | 26 | 2 | 2 | 5 |
| B05 | mid | 976 | 842.0 | 28 | 2 | 2 | 4 |
| B05 | end | 1007 | 873.0 | 30 | 2 | 2 | 5 |
| B06 | start | 1008 | 900.0 | 30 | 2 | 2 | 5 |
| B06 | mid | 1033 | 925.0 | 30 | 2 | 2 | 5 |
| B06 | end | 1057 | 949.0 | 30 | 2 | 2 | 5 |

### Captions
| Scene | Caption | On screen | Est. width (max 780) | Result |
|---|---|---|---|---|
| A01 | Masukkan senar | 3.00 s | ~502 px | OK |
| A02 | Buat lengkungan | 3.00 s | ~538 px | OK |
| A03 | Mulai lilitan | 4.00 s | ~466 px | OK |
| A04 | Lanjutkan lilitan | 2.70 s | ~609 px | OK |
| A05 | Masukkan ujung | 3.00 s | ~502 px | OK |
| A06 | Tarik dan rapikan | 3.57 s | ~609 px | OK |
| B01 | Masukkan senar | 2.00 s | ~502 px | OK |
| B02 | Buat lengkungan ganda | 4.20 s | ~753 px | OK |
| B03 | Buat lilitan | 4.00 s | ~430 px | OK |
| B04 | Masukkan ujung | 2.00 s | ~502 px | OK |
| B05 | Kencangkan simpul | 2.13 s | ~609 px | OK |
| B06 | Hasil akhir | 1.67 s | ~394 px | OK |

### Result

- All checks passed.

## v2 — narrated (PLACEHOLDER audio)
- Duration: 1573 frames (52.43 s) · narrated: true
- Max gap between line points: 4.03 px (limit 8)
- Max per-frame shape change of the line body (first 70% of length, screen px): 53.4 at f181 (limit 60)
- Max per-frame motion of the free end (screen px): 212.9 at f579 (limit 260)
- Camera zoom range: 1.00–1.45 (allowed 1.00–1.50); max change 0.0148/frame (limit 0.02)
- Knot core inside safe stage area on all visible frames: yes
- Frames where some line passes into the caption zone (masked to invisible by the stage fade): 0
- Final knot hold (full opacity, geometry and camera static): A: 53 frames (1.77 s); B: 59 frames (1.97 s) (required 45–60 frames)
- Final turns: method A 11 (model 11), method B 5 (model 5)

### Scene boundaries
| Boundary | Frame | Max line displacement | Result |
|---|---|---|---|
| A01 → A02 | f149 | 0.00 px | OK |
| A02 → A03 | f303 | 0.00 px | OK |
| A03 → A04 | f512 | 0.00 px | OK |
| A04 → A05 | f593 | 0.00 px | OK |
| A05 → A06 | f718 | 0.00 px | OK |
| A06 → B01 | f888 | reset (method change, stage dip) | — |
| B01 → B02 | f1002 | 0.00 px | OK |
| B02 → B03 | f1132 | 0.00 px | OK |
| B03 → B04 | f1287 | 0.00 px | OK |
| B04 → B05 | f1401 | 0.00 px | OK |
| B05 → B06 | f1523 | 0.00 px | OK |

### Topology at checkpoints
| Scene | Still | Frame | Canonical | Line/line | Line over hook | Hook over line | Turns |
|---|---|---|---|---|---|---|---|
| A01 | start | 0 | 0.0 | 0 | 0 | 0 | 0 |
| A01 | mid | 74 | 49.3 | 0 | 0 | 0 | 0 |
| A01 | end | 148 | 89.0 | 0 | 2 | 2 | 0 |
| A02 | start | 149 | 90.0 | 0 | 2 | 2 | 0 |
| A02 | mid | 226 | 141.3 | 1 | 2 | 3 | 0 |
| A02 | end | 302 | 149.0 | 1 | 2 | 3 | 0 |
| A03 | start | 303 | 150.0 | 1 | 2 | 3 | 0 |
| A03 | mid | 407 | 224.3 | 13 | 5 | 6 | 4 |
| A03 | end | 511 | 269.0 | 21 | 7 | 8 | 5 |
| A04 | start | 512 | 270.0 | 21 | 7 | 8 | 5 |
| A04 | mid | 552 | 299.6 | 33 | 10 | 11 | 8 |
| A04 | end | 592 | 329.0 | 45 | 13 | 14 | 11 |
| A05 | start | 593 | 330.0 | 45 | 13 | 14 | 11 |
| A05 | mid | 655 | 377.7 | 47 | 14 | 14 | 11 |
| A05 | end | 717 | 419.0 | 47 | 14 | 14 | 11 |
| A06 | start | 718 | 420.0 | 47 | 14 | 14 | 11 |
| A06 | mid | 803 | 446.0 | 47 | 14 | 14 | 11 |
| A06 | end | 887 | 479.0 | 47 | 14 | 14 | 11 |
| B01 | start | 888 | 480.0 | 0 | 0 | 0 | 0 |
| B01 | mid | 945 | 518.0 | 0 | 2 | 2 | 0 |
| B01 | end | 1001 | 539.0 | 0 | 2 | 2 | 0 |
| B02 | start | 1002 | 540.0 | 0 | 2 | 2 | 0 |
| B02 | mid | 1067 | 585.1 | 0 | 2 | 2 | 0 |
| B02 | end | 1131 | 629.0 | 1 | 2 | 2 | 0 |
| B03 | start | 1132 | 630.0 | 1 | 2 | 2 | 0 |
| B03 | mid | 1209 | 689.7 | 11 | 2 | 2 | 3 |
| B03 | end | 1286 | 749.0 | 21 | 2 | 2 | 5 |
| B04 | start | 1287 | 750.0 | 21 | 2 | 2 | 5 |
| B04 | mid | 1344 | 793.8 | 28 | 2 | 2 | 5 |
| B04 | end | 1400 | 809.0 | 26 | 2 | 2 | 5 |
| B05 | start | 1401 | 810.0 | 26 | 2 | 2 | 5 |
| B05 | mid | 1462 | 842.1 | 28 | 2 | 2 | 4 |
| B05 | end | 1522 | 873.0 | 30 | 2 | 2 | 5 |
| B06 | start | 1523 | 900.0 | 30 | 2 | 2 | 5 |
| B06 | mid | 1548 | 925.0 | 30 | 2 | 2 | 5 |
| B06 | end | 1572 | 949.0 | 30 | 2 | 2 | 5 |

### Captions
| Scene | Caption | On screen | Est. width (max 780) | Result |
|---|---|---|---|---|
| A01 | Masukkan senar | 4.97 s | ~502 px | OK |
| A02 | Buat lengkungan | 5.13 s | ~538 px | OK |
| A03 | Mulai lilitan | 6.97 s | ~466 px | OK |
| A04 | Lanjutkan lilitan | 2.70 s | ~609 px | OK |
| A05 | Masukkan ujung | 4.17 s | ~502 px | OK |
| A06 | Tarik dan rapikan | 5.67 s | ~609 px | OK |
| B01 | Masukkan senar | 3.80 s | ~502 px | OK |
| B02 | Buat lengkungan ganda | 4.33 s | ~753 px | OK |
| B03 | Buat lilitan | 5.17 s | ~430 px | OK |
| B04 | Masukkan ujung | 3.80 s | ~502 px | OK |
| B05 | Kencangkan simpul | 4.07 s | ~609 px | OK |
| B06 | Hasil akhir | 1.67 s | ~394 px | OK |

### Narration
| Scene | Cue | Start | Expected | Length | End ≤ limit | Gap to next | Peak after gain | Note | Result |
|---|---|---|---|---|---|---|---|---|---|
| A01 | threadStart | 12 | 12 | 4.30 s | 141 ≤ 141 | 14 | -2.5 dBFS | PLACEHOLDER | OK |
| A02 | pullStart | 155 | 155 | 4.67 s | 295 ≤ 295 | 11 | -2.5 dBFS | PLACEHOLDER | OK |
| A03 | wrapStart | 306 | 306 | 6.60 s | 504 ≤ 504 | 11 | -2.5 dBFS | PLACEHOLDER | OK |
| A04 | wrapStart | 515 | 515 | 2.30 s | 584 ≤ 585 | 14 | -2.5 dBFS | PLACEHOLDER | OK |
| A05 | tuckStart | 598 | 598 | 3.73 s | 710 ≤ 710 | 9 | -2.5 dBFS | PLACEHOLDER | OK |
| A06 | tightStart | 719 | 719 | 5.37 s | 880 ≤ 880 | 17 | -2.5 dBFS | PLACEHOLDER | OK |
| B01 | threadStart | 897 | 897 | 3.23 s | 994 ≤ 994 | 14 | -2.5 dBFS | PLACEHOLDER | OK |
| B02 | swingStart | 1008 | 1008 | 3.87 s | 1124 ≤ 1124 | 11 | -2.5 dBFS | PLACEHOLDER | OK |
| B03 | wrapStart | 1135 | 1135 | 4.80 s | 1279 ≤ 1279 | 11 | -2.5 dBFS | PLACEHOLDER | OK |
| B04 | tuckStart | 1290 | 1290 | 3.43 s | 1393 ≤ 1393 | 12 | -2.5 dBFS | PLACEHOLDER | OK |
| B05 | tightStart | 1405 | 1405 | 3.67 s | 1515 ≤ 1515 | 8 | -2.5 dBFS | PLACEHOLDER | OK |
| B06 | start | 1523 | 1523 | 1.10 s | 1556 ≤ 1565 | — | -2.5 dBFS | PLACEHOLDER | OK |

### Result

- All checks passed.

## Rendered mix: test-narrated-placeholder.mp4
- Peak: -5.5 dBFS (limit -0.5) — OK

| Scene | Planned start (frame, + clip lead-in) | Detected onset | Δ frames | Result |
|---|---|---|---|---|
| A01 | 12.0 | 12.0 | 0.0 | OK |
| A02 | 155.0 | 155.0 | 0.0 | OK |
| A03 | 306.0 | 306.0 | 0.0 | OK |
| A04 | 515.0 | 515.0 | 0.0 | OK |
| A05 | 598.0 | 598.0 | 0.0 | OK |
| A06 | 719.0 | 719.0 | 0.0 | OK |
| B01 | 897.0 | 897.0 | 0.0 | OK |
| B02 | 1008.0 | 1008.0 | 0.0 | OK |
| B03 | 1135.0 | 1135.0 | 0.0 | OK |
| B04 | 1290.0 | 1290.0 | 0.0 | OK |
| B05 | 1405.0 | 1405.0 | 0.0 | OK |
| B06 | 1523.0 | 1523.0 | 0.0 | OK |

## Summary
All automated checks passed. Flagged topology (VERIFICATION.md) still needs human review.
