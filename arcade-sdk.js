// Devin Arcade SDK. Copy this file into your build and load it with <script src="arcade-sdk.js"></script>.
// Games run in a sandboxed frame with no access to the Arcade, so reports go to the portal page,
// which forwards them. Everything is optional: plays and session length are tracked without it.
// Values are reported by the player's browser and are shown to developers as "client-reported".
(function () {
  var inFrame = window.parent && window.parent !== window;
  var loads = 0;
  function send(type, value, data) {
    if (!inFrame) return;
    var msg = { arcade: 1, type: type };
    if (typeof value === "number" && isFinite(value)) msg.value = value;
    if (data !== undefined) msg.data = String(typeof data === "string" ? data : JSON.stringify(data)).slice(0, 500);
    window.parent.postMessage(msg, "*");
  }
  window.Arcade = {
    /** Report a score, for example when a run ends. */
    score: function (points) { send("score", Number(points)); },
    /** Report that the player finished the game or a level. */
    complete: function (label) { send("complete", undefined, label); },
    /** Report a custom event such as "level_2_reached". */
    event: function (name, value) { send("custom", typeof value === "number" ? value : undefined, name); },
    /** Report a handled error. Uncaught errors are reported automatically. */
    error: function (message) { send("error", undefined, message); },
    /** Save progress (any JSON value, up to 16,000 characters). Kept on the device, and on the player's account when signed in. */
    save: function (state) {
      if (inFrame) window.parent.postMessage({ arcade: 1, type: "save", data: JSON.stringify(state) }, "*");
    },
    /** Load saved progress. Resolves with the saved value, or null when there is none. */
    load: function () {
      return new Promise(function (resolve) {
        if (!inFrame) return resolve(null);
        var id = ++loads;
        function done(e) {
          var m = e.data;
          if (e.source !== window.parent || !m || m.arcade !== 1 || m.type !== "loaded" || m.id !== id) return;
          window.removeEventListener("message", done);
          try { resolve(typeof m.data === "string" ? JSON.parse(m.data) : null); } catch (_) { resolve(null); }
        }
        window.addEventListener("message", done);
        window.parent.postMessage({ arcade: 1, type: "load", id: id }, "*");
        setTimeout(function () { window.removeEventListener("message", done); resolve(null); }, 4000);
      });
    },
  };
  // Keys pressed in the game never reach the portal, so pass Escape on: it closes the portal's fullscreen view.
  window.addEventListener("keydown", function (e) { if (e.key === "Escape" && inFrame) window.parent.postMessage({ arcade: 1, type: "escape" }, "*"); });
  window.addEventListener("error", function (e) { send("error", undefined, (e.message || "error") + " @" + (e.filename || "").split("/").pop() + ":" + (e.lineno || 0)); });
  window.addEventListener("unhandledrejection", function (e) { send("error", undefined, "unhandled rejection: " + (e.reason && e.reason.message ? e.reason.message : e.reason)); });
})();
