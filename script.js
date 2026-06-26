/**
 * Save Our Wildlife — script.js
 * Handles video toggle (play/hide), accessible state updates
 */

(function () {
  "use strict";

  // ── DOM references ──────────────────────────────────────────
  const video       = document.getElementById("wildlife-video");
  const toggleBtn   = document.getElementById("toggle-btn");
  const statusMsg   = document.getElementById("video-status");   // live region

  if (!video || !toggleBtn) return;   // guard: elements must exist

  // ── State ───────────────────────────────────────────────────
  let isHidden = false;   // tracks whether video is currently hidden

  // ── Helpers ─────────────────────────────────────────────────

  /**
   * Announce a message to screen readers via the ARIA live region.
   * @param {string} message
   */
  function announce(message) {
    if (statusMsg) {
      statusMsg.textContent = "";          // clear first so repeat msgs fire
      requestAnimationFrame(() => {
        statusMsg.textContent = message;
      });
    }
  }

  /**
   * Sync the button label and aria attributes to current state.
   */
  function updateButton() {
    if (isHidden) {
      toggleBtn.textContent   = "▶ Show & Play Video";
      toggleBtn.setAttribute("aria-pressed", "false");
      toggleBtn.setAttribute("aria-label",   "Show and play the wildlife video");
    } else if (video.paused) {
      toggleBtn.textContent   = "▶ Play Video";
      toggleBtn.setAttribute("aria-pressed", "false");
      toggleBtn.setAttribute("aria-label",   "Play the wildlife video");
    } else {
      toggleBtn.textContent   = "⏸ Hide Video";
      toggleBtn.setAttribute("aria-pressed", "true");
      toggleBtn.setAttribute("aria-label",   "Hide the wildlife video");
    }
  }

  // ── Core toggle logic ────────────────────────────────────────

  /**
   * Main click handler for the toggle button.
   *
   * Behaviour spec:
   *   • If video is hidden → show it and play
   *   • If video is visible and NOT playing → play it
   *   • If video is visible and IS playing → pause + hide
   */
  function handleToggle() {
    if (isHidden) {
      // Show and play
      video.hidden = false;
      isHidden = false;
      video.play().catch(() => {
        // Autoplay may be blocked; video is still visible
        announce("Video shown. Press play on the video controls to start.");
      });
      announce("Video is now playing.");
    } else if (video.paused) {
      // Already visible, just play
      video.play().catch(() => {
        announce("Playback blocked by browser. Use the video controls.");
      });
      announce("Video is playing.");
    } else {
      // Playing → pause and hide
      video.pause();
      video.hidden = true;
      isHidden = true;
      announce("Video hidden. Click the button to show and play again.");
    }

    updateButton();
  }

  // ── Event listeners ──────────────────────────────────────────

  toggleBtn.addEventListener("click", handleToggle);

  // Keep button label in sync if the user uses native video controls
  video.addEventListener("play",  updateButton);
  video.addEventListener("pause", updateButton);
  video.addEventListener("ended", () => {
    updateButton();
    announce("Video has ended.");
  });

  // ── Init ─────────────────────────────────────────────────────
  updateButton();

})();