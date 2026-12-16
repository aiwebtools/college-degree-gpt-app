# Project rules

- Use the existing dialog for the welcome video, request unmuted playback with an explicit user-tap fallback, and defer the homepage tutorial until dismissal to avoid overlapping audio.
- Scope expanded-menu luminous borders to the navigation container so PDF and accordion controls retain the same unmistakable action boundaries without altering other screens.
- Start shared portal audio inside the click gesture and reserve an opener-free tab before delayed navigation; keep confetti above the overlay and fall back to same-tab navigation when popups are blocked.

- Keep button glow and glass depth in shared UI styles with semantic color tokens; use interaction-only motion and honor reduced-motion preferences to avoid slowing lesson playback.

- Keep non-accreditation and self-learning notices visible across navigation, homepage sections, sign-in, chat, and every catalog entry; degree simulations must never imply institutional enrollment or awarded qualifications.

- Keep public PDF lessons in a typed, owner-approved catalog separate from private chats; public downloads must never expose student conversations.
- Use the existing accordion and input controls for the searchable lesson catalog in the navigation menu, avoiding a duplicate library system.
- Keep Lovable AI as the primary chat provider and fall back to the Bionic API (via `BIONIC_API_KEY` and `BIONIC_BASE_URL`, text-only without the image tool) only when Lovable AI returns a credit/limit error, showing the ChatGPT version fallback only if Bionic also fails.
- Use a single device-speech hook with incremental sentence consumption and explicit cancellation for credit-free lesson playback; this avoids inference charges and repeated streaming text.
- Throttle chat stream rendering and memoize individual message rows; this keeps the composer responsive in long classes.
- Open `/chat` as a new conversation and restore saved lessons only through explicit thread selection; cancel stale history reads to prevent cross-thread flashes.
- Keep the original teaching prompt verbatim and append presentation guidance separately; this preserves the owner's operating instructions.
- Route every catalog course PDF through the shared course-download button so acknowledgement and pacing stay consistent; keep the separate open-source prompt download outside that course-only flow.
- Use the same bounded text context on the client and in chat so whole-class exports stay complete without sending artwork to the model.
- Render model SVG as sanitized image data only, never live markup, so Bionic can illustrate lessons without an image API.
- Keep the meSpeak encoding patch when updating speech dependencies because its legacy comment bytes break the preview loader.

- Import owner-approved Drive degrees with the server-side import script, validate file checksums, and stage CDN pointers outside the repo until completion; never expose connector credentials to visitors.
- Keep the complete Drive source inventory and content checksums alongside the static degree catalog so duplicate files are accounted for and distinct editions stay searchable.
- Traverse approved degree subfolders and exclude publishing covers and records from lesson listings; these are not self-study lessons.
