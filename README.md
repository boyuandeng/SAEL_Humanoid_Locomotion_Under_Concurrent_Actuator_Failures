# Symmetry-Aware Effective Learning for Humanoid Locomotion Under Concurrent Actuator Failures

[Project page](https://boyuandeng.github.io/SAEL_Humanoid_Locomotion_Under_Concurrent_Actuator_Failures/)

Open `index.html` directly or serve this directory as a static site. All paths are relative and all assets are local. On GitHub Pages use `main` and `/(root)` with branch deployment.

## Experiments

- Video I uses a web encode of the original anonymized comparison. The first failure and controller change precede the experiment clock by about 3 s. The clock starts 7.59 s into the movie. The clip ends about 18 s into a 20 s log. XY is an onboard estimate expressed in the initial horizontal coordinate frame.
- Video II plays independent simulation and hardware files side by side. F4 through F8 each have three hardware recordings. The case and trial selectors also cover all 15 controller logs for F4 through F8. Without a video pair the page shows the joint configurations and replays the logs. The chart uses unwrapped yaw relative to the initial sample. Per-command changes use the endpoints of each 3 s interval. The ± values in the trial summary use the sample standard deviation.
- Hardware clips are matched by filename and aligned to the experimental phases by observed motion. The camera and controller do not share a verified timecode. Use the logs for quantitative analysis.

## Data behind the charts

The 16 hardware runs each contain a protocol and joint map (`metadata.json`), timed events (`events.jsonl`), a roughly 50 Hz controller log (`trajectory.csv`) and run outcomes (`summary.json`). The log records onboard position and orientation, requested and applied commands, active failures and lock references. These are onboard estimates without an external position reference. The raw logs are kept outside the site.

[Web measurements](assets/measurements.js) contains only the fields used by the players.

| Experiment | Hardware logs | Web view |
| --- | --- | --- |
| Video I | One 20 s run, 997 samples | Relative yaw over time by default. The XY view highlights the last two seconds of the unsmoothed track. Both views use all 997 samples, with live values interpolated at playback time. |
| Video II | Three 12 s runs for each N from 2 to 6, 599 or 600 samples per run | Relative yaw resampled at 25 Hz, 301 points per run including both endpoints. All trials shows three traces and a per-command mean and sample SD while playing the first hardware trial. |

The four Video II phases are Stand, Forward, Rotation and Combined. Each run summary records five boundary poses and the displacement and heading change for each phase. The table on the site reports heading changes in degrees for each phase.

## Loading behavior

The opening comparison uses a small poster from the anonymized web copy. Playing or seeking attaches the video sources. The second player loads only the selected pair when it comes into view or a control is used. Changing trials keeps the simulation loaded and pauses both clips at the current experiment time. The method figure loads within 320 pixels of the viewport. Fonts use WOFF2 with a TrueType fallback.

## Media

To add a case, put the reviewed, anonymized real clips and one simulation in `media/`. Each stem should have an H.264 MP4 and a VP9 WebM alternative. A simulation may use a JPG poster when its case sets `poster` to true. Hardware previews use the anonymized video itself. Use a 12 s timeline with command changes at 3, 6 and 9 s, 720 × 1280 pixels and 30 fps. Update `assets/media.js` with the simulation stem and three real stems in trial order. Keep missing entries null. Serve only anonymized footage and derived telemetry. Check all posters and both video encodings before publishing.

DM Sans is distributed under the SIL Open Font License. See `assets/OFL.txt`.
