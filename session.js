/* Save session / Open session for the Class Music Room toys.
   A session file holds every piece (pictures included) and the settings, so a
   class's line-up can be put away and brought back later, on any computer.
   Include it in a toy with:
   <script src="../session.js" data-app="draw-song" data-name="Draw a Song"
           data-pieces="drawsong-pieces" data-settings="drawsong-settings"></script> */
(function () {
  const me = document.currentScript;
  const APP = me.dataset.app, NAME = me.dataset.name || APP;
  const PIECES = me.dataset.pieces, SETTINGS = me.dataset.settings;

  const say = msg => { if (typeof window.toast === "function") window.toast(msg); else alert(msg); };
  const read = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } };
  const pad = n => String(n).padStart(2, "0");

  function saveSession() {
    const pieces = read(PIECES, []);
    if (!pieces.length) { say("There is nothing to save yet"); return; }
    const d = new Date();
    const data = { app: APP, savedAt: d.toISOString(), pieces, settings: read(SETTINGS, {}) };
    const name = `${APP}-session-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say(`Saved the line-up (${pieces.length}) to ${name} in Downloads`);
  }

  function openSession(file) {
    const r = new FileReader();
    r.onload = () => {
      let data;
      try { data = JSON.parse(r.result); } catch (e) { say("That file is not a saved session"); return; }
      if (!data || !Array.isArray(data.pieces)) { say("That file is not a saved session"); return; }
      if (data.app && data.app !== APP) { say(`That session is from a different toy (${data.app})`); return; }
      const now = read(PIECES, []);
      if (now.length && !confirm(`Replace the ${now.length} on screen now with the ${data.pieces.length} saved in this file?`)) return;
      const before = { p: localStorage.getItem(PIECES), s: localStorage.getItem(SETTINGS) };
      try {
        localStorage.setItem(PIECES, JSON.stringify(data.pieces));
        if (data.settings && typeof data.settings === "object") localStorage.setItem(SETTINGS, JSON.stringify(data.settings));
      } catch (e) {
        try {
          if (before.p === null) localStorage.removeItem(PIECES); else localStorage.setItem(PIECES, before.p);
          if (before.s === null) localStorage.removeItem(SETTINGS); else localStorage.setItem(SETTINGS, before.s);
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
      b.onclick = onclick;
      return b;
    };
    const save = make("btn-session-save", `Save every ${NAME} piece, pictures and all, to a file you can open later`, "Save session",
      "M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2v4h8V5H7zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", saveSession);
    const open = make("btn-session-open", "Open a saved session file", "Open session",
      "M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v1H7.4L5 17.5V6H3zm4.6 5H22l-2.8 8H4.8l2.8-8z", () => input.click());

    const after = document.getElementById("btn-print");
    if (after) { after.after(save); save.after(open); }
    else { const dock = document.querySelector(".dock") || document.body; dock.append(save, open); }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons); else addButtons();
})();
