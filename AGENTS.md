# Project rules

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
