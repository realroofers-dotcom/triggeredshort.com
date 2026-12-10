/* BUILT 2026-12-10 · door-1a — THE DOOR INTO THE CHAT, on every page people land on.

   Mark, 10 Dec 2026: "when a user comes to the site they should be easy entry to the chatroom",
   "we need to build an email list from visitors", "We need to have a hot list".
   Cloudflare (24 h to Dec 10): /room 441, /attend 365, /meetings 345, /company 210, home 184 — most people
   never see the home page, so the door goes on every page, not only the front.

   WHAT IT DOES
   - A bar at the bottom: "Chat about NVDA" (or "Join the chat") and "Daily hot list".
   - Chat: not signed in -> pick a screen name, tick the one-line room rule, go. Same guest account and the
     same 365-day sign-in the rooms already use (localStorage k8_session, worker /api/guest). Signed in -> straight in.
   - Hot list: an email address -> /api/alerts/email. The room worker mails the list once a day (6 PM Eastern)
     with a one-click stop link.
   - On the room page itself (it has its own bar on phones) only the hot-list box is shown, inside #k8door-slot.
   - The x hides the bar for this visit.
   ONE MASTER: this file. Pages include <script src="/door.js?v=1a" defer></script>. */
(function () {
  if (window.__k8door) return; window.__k8door = 1;
  var ROOM = "https://triggeredshort-room.realroofers.workers.dev", SKEY = "k8_session";
  var qs = new URLSearchParams(location.search);
  var T = (qs.get("t") || qs.get("ticker") || qs.get("s") || qs.get("symbol") || "").trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, "").slice(0, 10);
  function sess() { try { return localStorage.getItem(SKEY) || ""; } catch (e) { return ""; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function post(path, body) {
    return fetch(ROOM + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); });
  }
  var roomHref = "/room" + (T ? "?t=" + encodeURIComponent(T) : "");

  var css = document.createElement("style");
  css.textContent =
    ".k8d{position:fixed;left:0;right:0;bottom:0;z-index:9000;background:#00208B;color:#fff;font:600 15px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;box-shadow:0 -4px 16px rgba(0,0,0,.25);padding:8px 10px calc(8px + env(safe-area-inset-bottom))}" +
    ".k8d .row{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:980px;margin:0 auto}" +
    ".k8d button,.k8d a.b{border:0;border-radius:10px;padding:10px 14px;font-weight:800;font-size:15px;line-height:1;font-family:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:7px}" +
    ".k8d .go{background:#FF4A00;color:#fff}.k8d .hl{background:#fff;color:#00208B}.k8d .x{background:transparent;color:#B9C3E8;padding:8px 10px;font-size:20px}" +
    ".k8d form{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:980px;margin:6px auto 0}" +
    ".k8d input[type=text],.k8d input[type=email]{border:0;border-radius:9px;padding:10px 12px;font-weight:600;font-size:15px;font-family:inherit;min-width:210px;color:#111}" +
    ".k8d label{font-weight:500;font-size:13px;line-height:1.3;font-family:inherit;color:#e8ecfb;display:flex;gap:6px;align-items:center;max-width:420px}" +
    ".k8d .msg{font-weight:600;font-size:14px;line-height:1.4;font-family:inherit;text-align:center;margin:6px auto 0;max-width:760px}" +
    ".k8d .hp{position:absolute;left:-9999px}" +
    ".k8slot{border:2px solid #00208B;border-radius:12px;padding:12px 14px;margin:12px 0;background:#f4f6fd;color:#00208B;font:600 15px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif}" +
    ".k8slot form{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.k8slot input{flex:1 1 200px;border:1px solid #B9C3E8;border-radius:9px;padding:10px 12px;font-weight:600;font-size:15px;font-family:inherit}" +
    ".k8slot button{border:0;border-radius:10px;padding:10px 14px;background:#00208B;color:#fff;font-weight:800;font-size:15px;font-family:inherit;cursor:pointer}" +
    "@media (max-width:640px){.k8d{padding-left:6px;padding-right:6px}.k8d .row{flex-wrap:nowrap;gap:5px;justify-content:space-between}.k8d .row>button,.k8d .row>a.b{flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:10px 6px;font-size:13.5px;gap:5px}.k8d .row>.x{flex:0 0 auto;padding:8px 6px}.k8d button,.k8d a.b{padding:10px 11px;font-size:14px}.k8d input[type=text],.k8d input[type=email]{min-width:0;flex:1 1 100%}}";
  document.head.appendChild(css);

  function hotForm(where) {
    return '<form data-k8="hot" autocomplete="on"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<input type="email" name="email" required placeholder="Your email" autocomplete="email" aria-label="Your email">' +
      '<button type="submit" class="' + (where === "slot" ? "" : "go") + '">Send me the hot list</button></form>';
  }
  function wireHot(root, done) {
    var f = root.querySelector('form[data-k8="hot"]'); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var b = f.querySelector("button"); b.disabled = true;
      post("/api/alerts/email", { email: f.email.value, website: f.website.value, where: location.pathname + (T ? " " + T : "") })
        .then(function (res) { b.disabled = false; done(res.ok ? (res.d.note || "Done.") : ((res.d && res.d.error) || "Please check the address.")); })
        .catch(function () { b.disabled = false; done("We could not save that just now. Try again in a minute."); });
    });
  }

  /* ---- the room page: only the hot-list box, inside the slot under the chat ---- */
  var slot = document.getElementById("k8door-slot");
  if (slot) {
    slot.className = "k8slot";
    slot.innerHTML = "<div>&#9993; Get the daily hot list: the rooms people are looking at most, once a day by email.</div>" + hotForm("slot");
    wireHot(slot, function (m) { slot.innerHTML = "<div>" + esc(m) + "</div>"; });
    return;
  }

  try { if (sessionStorage.getItem("k8door_x") === "1") return; } catch (e) {}
  var bar = document.createElement("div"); bar.className = "k8d"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Join the chat");
  var signedIn = !!sess();
  bar.innerHTML = '<div class="row">' +
    (signedIn
      ? '<a class="b go" href="' + roomHref + '">&#128172; ' + (T ? "Go to the " + esc(T) + " chat" : "Go to the chat") + '</a>'
      : '<button type="button" class="go" data-k8="chat">&#128172; ' + (T ? "Chat about " + esc(T) : "Join the chat") + '</button>') +
    '<button type="button" class="hl" data-k8="hot">&#9993; Daily hot list</button>' +
    '<button type="button" class="x" data-k8="x" aria-label="Hide this bar">&times;</button></div><div data-k8="panel"></div>';
  document.body.appendChild(bar);
  function pad() { document.body.style.paddingBottom = (bar.offsetHeight + 6) + "px"; }
  pad(); window.addEventListener("resize", pad);
  var panel = bar.querySelector('[data-k8="panel"]');
  function say(m) { panel.innerHTML = '<div class="msg">' + esc(m) + '</div>'; pad(); }

  bar.querySelector('[data-k8="x"]').addEventListener("click", function () {
    try { sessionStorage.setItem("k8door_x", "1"); } catch (e) {} bar.remove(); document.body.style.paddingBottom = "";
  });
  bar.querySelector('[data-k8="hot"]').addEventListener("click", function () {
    panel.innerHTML = hotForm("bar"); pad(); wireHot(panel, say); var i = panel.querySelector("input[type=email]"); if (i) i.focus();
  });
  var cb = bar.querySelector('[data-k8="chat"]');
  if (cb) cb.addEventListener("click", function () {
    panel.innerHTML = '<form data-k8="guest" autocomplete="off"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<input type="text" name="screen_name" required maxlength="24" placeholder="Pick a screen name" aria-label="Screen name">' +
      '<label><input type="checkbox" name="agree" required> I stick to facts and filings and disclose any position; my posts are marked unverified.</label>' +
      '<button type="submit" class="go">Join the chat</button></form>';
    pad();
    var f = panel.querySelector("form"); f.screen_name.focus();
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var b = f.querySelector("button"); b.disabled = true;
      post("/api/guest", { screen_name: f.screen_name.value, agree: f.agree.checked, website: f.website.value, t: T })
        .then(function (res) {
          b.disabled = false;
          if (!res.ok || !res.d.session) { say((res.d && res.d.error) || "Please pick another screen name."); setTimeout(function () { cb.click(); }, 2200); return; }
          try { localStorage.setItem(SKEY, res.d.session); } catch (err) {}
          location.href = roomHref;
        })
        .catch(function () { b.disabled = false; say("The chat isn't answering just now. Try again in a moment."); });
    });
  });
})();
