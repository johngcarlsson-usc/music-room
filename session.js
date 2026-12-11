/* Save session / Open session for the Class Music Room toys.
   A session file holds every piece (pictures included) and the settings, so a
   class's line-up can be put away and brought back later, on any computer.
   Include it in a toy with:
   <script src="../session.js" data-app="draw-song" data-name="Draw a Song"
           data-pieces="drawsong-pieces" data-settings="drawsong-settings"></script>
   Optional extras:
   data-what="song"    what to call the work in messages, for a toy that is not a line-up
   data-after="an-id"  put the buttons after this element (waits for it if needed)
   data-single         the data-pieces key holds one object, not a list
   data-allow-empty    let a session be saved even when there are no pieces
   A "session-save" event fires on window just before saving, so a toy can
   store anything it has not stored yet. */
(function () {
  const me = document.currentScript;
  const APP = me.dataset.app, NAME = me.dataset.name || APP;
  const PIECES = me.dataset.pieces, SETTINGS = me.dataset.settings;
  const WHAT = me.dataset.what, AFTER = me.dataset.after || "btn-print";
  const SINGLE = "single" in me.dataset, ALLOW_EMPTY = "allowEmpty" in me.dataset;

  /* for toys that have no toast of their own */
  let note, noteTimer;
  function ownToast(msg) {
    if (!note) {
      note = document.createElement("div");
      note.setAttribute("role", "status");
      note.style.cssText = "position:fixed;z-index:1000;left:50%;top:72px;transform:translateX(-50%);max-width:calc(100% - 32px);padding:8px 16px;border-radius:20px;background:rgba(40,40,40,.92);color:#fff;font:600 16px system-ui,sans-serif;text-align:center;pointer-events:none;transition:opacity .25s;opacity:0";
      document.body.appendChild(note);
    }
    note.textContent = msg; note.style.opacity = 1;
    clearTimeout(noteTimer); noteTimer = setTimeout(() => { note.style.opacity = 0; }, 2400);
  }
  const say = msg => { if (typeof window.toast === "function") window.toast(msg); else ownToast(msg); };
  const read = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } };
  const readPieces = () => { const v = read(PIECES, null); return v === null ? [] : SINGLE ? [v] : v; };
  const pad = n => String(n).padStart(2, "0");

  function saveSession() {
    window.dispatchEvent(new Event("session-save"));
    const pieces = readPieces();
    if (!pieces.length && !ALLOW_EMPTY) { say("There is nothing to save yet"); return; }
    const d = new Date();
    const data = { app: APP, savedAt: d.toISOString(), pieces, settings: SETTINGS ? read(SETTINGS, {}) : {} };
    const name = `${APP}-session-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say(`Saved the ${WHAT || `line-up (${pieces.length})`} to ${name} in Downloads`);
  }

  function openSession(file) {
    const r = new FileReader();
    r.onload = () => {
      let data;
      try { data = JSON.parse(r.result); } catch (e) { say("That file is not a saved session"); return; }
      if (!data || !Array.isArray(data.pieces)) { say("That file is not a saved session"); return; }
      if (data.app && data.app !== APP) { say(`That session is from a different toy (${data.app})`); return; }
      if (SINGLE && !(data.pieces[0] && typeof data.pieces[0] === "object")) { say("That file is not a saved session"); return; }
      const now = readPieces();
      const question = WHAT ? `Replace the ${WHAT} here now with what is saved in this file?` : `Replace the ${now.length} on screen now with the ${data.pieces.length} saved in this file?`;
      if (now.length && !confirm(question)) return;
      const before = { p: localStorage.getItem(PIECES), s: SETTINGS ? localStorage.getItem(SETTINGS) : null };
      try {
        localStorage.setItem(PIECES, JSON.stringify(SINGLE ? data.pieces[0] : data.pieces));
        if (SETTINGS && data.settings && typeof data.settings === "object") localStorage.setItem(SETTINGS, JSON.stringify(data.settings));
      } catch (e) {
        try {
          if (before.p === null) localStorage.removeItem(PIECES); else localStorage.setItem(PIECES, before.p);
          if (SETTINGS) { if (before.s === null) localStorage.removeItem(SETTINGS); else localStorage.setItem(SETTINGS, before.s); }
        } catch (e2) {}
        say("This browser is too full to open that session");
        return;
      }
      location.reload();
    };
    r.onerror = () => say("Could not read that file");
    r.readAsText(file);
  }

  function addButtons() {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json"; input.hidden = true;
    input.onchange = () => { if (input.files[0]) openSession(input.files[0]); input.value = ""; };
    document.body.appendChild(input);

    const make = (id, title, label, path, onclick) => {
      const b = document.createElement("button");
      b.className = "minor"; b.id = id; b.title = title;
      b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg><span class="label">${label}</span>`;
      b.type = "button";
      b.onclick = e => { onclick(); if (e.detail) b.blur(); };
      return b;
    };
    const save = make("btn-session-save", WHAT ? `Save the ${WHAT} to a file you can open later` : `Save every ${NAME} piece, pictures and all, to a file you can open later`, "Save session",
      "M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2v4h8V5H7zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", saveSession);
    const open = make("btn-session-open", "Open a saved session file", "Open session",
      "M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v1H7.4L5 17.5V6H3zm4.6 5H22l-2.8 8H4.8l2.8-8z", () => input.click());

    const place = after => { after.after(save); save.after(open); };
    const after = document.getElementById(AFTER);
    if (after) place(after);
    else if (me.dataset.after) { const wait = setInterval(() => { const el = document.getElementById(AFTER); if (el) { clearInterval(wait); place(el); } }, 200); }
    else { const dock = document.querySelector(".dock") || document.body; dock.append(save, open); }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons); else addButtons();
})();
