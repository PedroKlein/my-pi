---
name: demo-presentations
description: >
  Build reproducible product-demo videos from real browser workflows using Playwright for automation
  and capture, then Remotion for editorial pacing, cursor reconstruction, zooms, cards, and rendering.
  Use for product demos, feature walkthrough videos, browser-recorded presentations, silent demos,
  scripted UI recordings, Playwright-to-Remotion workflows, or requests to preview, capture, edit,
  render, or verify an application demonstration. Do NOT use for ordinary end-to-end tests,
  non-browser motion graphics, live presentations, or manual screen-recording advice.
---

# Demo Presentations

Treat a demo video as a reproducible product artifact, not a lucky screen recording. The browser flow,
editorial timeline, generated media, and verification evidence must all be rebuildable.

## Delivery state machine

```text
discovery grill → confirmed decision log → isolate → automate → smoke → headed preview → owner approval
      → capture → compose → owner review → final render → verify
```

Do not cross either approval boundary implicitly. A technically successful browser run is not approval
to capture, and a successful render is not approval of pacing or editorial text.

## 1. Run the discovery grill

Do not start with a storyboard or tool setup. First inspect the repository, existing scripts, product
language, and runnable application so factual questions are answered from evidence.

Then load the `grilling` skill when available and interview the owner one decision at a time. Use
`ask_user` with selectable options whenever the answer set is known, mark the recommended option,
and wait for the answer before opening the next branch. Never send a questionnaire containing
multiple unresolved decisions.

Before asking, search memory and classify the answer's lifetime. Ask session choices such as the
current story every run; reuse project choices such as brand and test environment; reuse user choices
such as preferred delivery format across repositories. Confirm a remembered choice when it materially
changes the deliverable, and persist only durable preferences the owner explicitly confirms.

Resolve this decision tree in dependency order:

1. **Audience and outcome** — who watches, with or without a presenter, and the one thing they should
   understand or do afterward.
2. **Story boundary** — the single workflow, must-show states, deliberate omissions, and whether a
   failure/recovery path is part of the story.
3. **Truth boundary** — which behavior must call real services, which boundaries may be deterministic,
   and which unstable features should be omitted rather than simulated.
4. **Data and environment** — synthetic fixtures, authentication, isolated state, reset strategy,
   network needs, and any privacy disclosure.
5. **Delivery** — target duration, aspect ratio, resolution, codec, audio/narration policy, language,
   brand treatment, and where the artifact will be used.
6. **Editorial taste** — pacing, cursor visibility, zoom intensity, cards, transitions, and examples
   the owner wants to emulate or avoid.
7. **Approval contract** — who approves the uninterrupted browser preview, editorial treatment, final
   text, and rendered artifact.

For each question, recommend an answer and explain the trade-off briefly. Follow dependencies: for
example, do not ask about caption styling until the owner decides whether narration or captions
exist. Continue until every branch that can alter implementation is resolved.

Return a compact decision log and testable acceptance criteria. Ask the owner to confirm shared
understanding before acting. Prefer one coherent scenario over feature coverage. If a feature is
unreliable and nonessential, omit it and record the limitation instead of staging a false success.

## 2. Isolate the demo

Use an existing app package only when video dependencies cannot affect production dependencies;
otherwise create a small standalone tooling package. Keep its lockfile local.

Before automation exists:

- allocate a dedicated synthetic database/account and a dedicated port;
- prove reset commands cannot target production or the developer's normal database;
- ignore raw captures, event sidecars, sampled frames, and rendered videos;
- keep source scripts, editorial timelines, and reproducible fixtures trackable;
- ensure logs contain stages and aggregate counts, never scenario identity or sensitive fields.

Start and stop only the server process owned by the demo run. Never kill processes by broad name
matching: it can terminate unrelated development sessions and corrupt persistent embedded databases.

## 3. Define one browser workflow

Implement one `runDemoFlow(page, options)`-style function and import it from smoke, preview, and
capture entry points. Keep environment policy outside the workflow:

| Mode | Browser | Media | External services | Purpose |
|---|---|---|---|---|
| smoke | headless | none | deterministic boundaries allowed | assert the complete product story |
| preview | headed | none | match the claim the video will make | human review of flow and pacing |
| capture | headless or headed | raw video + event sidecar | identical to approved preview | reproducible source footage |

Use accessible role/label locators and explicit state assertions. Coordinate clicks are acceptable
only for surfaces whose meaning is spatial, such as a map pin. Use readable typing, scrolling, and
pauses for preview/capture; keep those timings injectable so smoke stays fast.

Expose generic callbacks such as:

```ts
onStage(stage)
onPointerAction({type, x, y, durationMs})
```

The workflow emits stage names and pointer geometry, not form values. Assert the final aggregate
state through the application's public API or UI so a visually plausible but failed flow cannot pass.

## 4. Preview before capture

Run the entire headed workflow continuously from a fresh isolated state. Confirm:

- the browser viewport equals the planned composition dimensions;
- every claimed feature works through the real UI;
- text entry, scrolling, and final holds are readable;
- optional live boundaries are reliable enough for capture;
- preview creates or modifies no media artifact.

If a required live dependency is unstable, stop and ask the owner to choose between retrying live,
replacing only that boundary with a disclosed deterministic contract, or omitting the feature. Never
silently weaken the truth boundary approved during discovery.

Stop at the approval gate. Record requested changes and repeat the preview after any story change.
Do not capture or begin editorial work until the owner explicitly approves the complete run.

## 5. Capture footage and timing together

Start a monotonic clock immediately before the shared workflow. Record the browser video and a JSON
sidecar in the same run. The sidecar should contain only generic stages plus pointer coordinates and
timing. Generate a small typed source timeline containing only the fields the composition consumes.

Browser recordings frequently omit the system cursor. Reconstruct it in Remotion from captured
pointer events instead of injecting a DOM cursor: application transforms, overlays, and browser video
capture can make an injected cursor disappear or drift.

Capture at the final output dimensions. Do not rely on upscaling a smaller browser recording; text and
map labels reveal scaling artifacts immediately.

## 6. Compose with a source/output time map

Keep editorial events in one timeline module. For every speed-up, trim, or inserted section, define a
piecewise `sourceFrameToOutputFrame()` mapping and apply it to cards, zooms, pointer moves, and click
ripples. Changing playback rate without remapping captured events is the common cause of cursor drift.
The mapping should preserve continuity at each boundary:

```ts
if (sourceFrame < fastStart) return sourceFrame;
if (sourceFrame < fastEnd) return fastStart + (sourceFrame - fastStart) / speed;
return fastStart + (fastEnd - fastStart) / speed + (sourceFrame - fastEnd);
```

Use deterministic frame-based animation. Favor restrained treatments:

- short opening and ending cards;
- one sentence per explanatory card;
- persistent disclosure when the scenario is synthetic;
- mild zoom centered on the actual interaction target;
- explicit accelerated-section labels;
- a high-contrast cursor with a brief click ripple.

Avoid crop masks, heavy dimming, decorative transitions, and constant camera movement unless the
brief requires them. The interface remains the subject; editorial effects should clarify, not compete.

Render short ranges covering every special treatment before the full video. Review them at normal
speed, then obtain approval for pacing, framing, and final text.

## 7. Verify the deliverable

A completed render is only a candidate artifact. Preserve command output and verify against the
current commit; mark evidence provisional when the working tree is dirty.

Required checks:

1. run application checks, demo-package type checking, and the fresh-state smoke flow;
2. perform a fresh full render using the documented command;
3. use `ffprobe` to assert codec, dimensions, frame rate, duration, and expected audio streams;
4. scan for black/missing-footage segments and inspect a beginning/middle/end contact sheet;
5. verify every generated artifact is ignored and untracked;
6. inspect dependency-file diffs for unrelated package churn;
7. scan tracked timelines and logs for scenario identity or sensitive fields;
8. document reset, server, smoke, preview, capture, studio, and render commands plus limitations.

Report the final path, evidence path, residual dependencies such as live APIs, and whether changes are
committed. Do not publish, upload, or commit the video without separate authorization.

## Failure rules

- **Never maintain separate smoke, preview, and capture stories.** They drift and invalidate approval.
- **Never simulate broken product behavior as successful footage.** The video becomes false evidence.
- **Never use fixed sleeps as the only synchronization.** Wait for observable UI/network state first;
  use delays only for viewer pacing.
- **Never capture real or production data.** Sanitizing the final edit cannot erase exposure in raw
  footage, browser caches, logs, or event files.
- **Never store form values in capture events.** Pointer geometry and generic stages are sufficient.
- **Never change playback speed without remapping the whole event timeline.** Cursor and annotations
  otherwise move at the wrong moment.
- **Never trust the render exit code as visual verification.** Missing footage, unreadable overlays,
  or bad crops can still encode successfully.
- **Never terminate unrelated servers during cleanup.** Use a dedicated port and track the exact child
  process started by the demo command.

When a current Playwright or Remotion API is uncertain, consult the installed package types and the
official documentation rather than copying a broad external skill. Remotion documentation pages are
available as Markdown by appending `.md` to their canonical documentation URL.
