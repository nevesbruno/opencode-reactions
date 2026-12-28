'use strict';

const plugin = require("@opencode/plugin");
const uiBase = require("@opencode/ui");
const icons = require("./icon");

const ui = Object.create(uiBase);
["col", "row", "box", "frame", "tooltip"].forEach(function (name) {
  ui[name] = function (props, children) {
    return uiBase[name](props, (children || []).filter(function (c) { return c !== null && c !== undefined && c !== false; }));
  };
});

const QUICK = ["👍", "❤️", "😂", "🎉", "🚀", "🔥", "✅", "❌", "💡"];
const counts = new Map();
const loaded = new Set();

function getCounts(messageId) {
  if (!counts.has(messageId)) counts.set(messageId, {});
  return counts.get(messageId);
}

function copyText(text) {
  try {
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  } catch (e) {}
  return Promise.reject(new Error("clipboard unavailable"));
}

function notifyReaction(ctx, Server, sessionId, messageId, emoji) {
  if (!sessionId || !messageId) return;
  const text = "[reação] " + emoji + " na mensagem " + messageId;
  const sid = encodeURIComponent(sessionId);
  const trace = { sessionID: sessionId, messageID: messageId, emoji: emoji, text: text, attempts: [] };
  const attempt = function (name, fn) {
    return Promise.resolve(fn()).then(function (res) {
      const status = res && (res.status || res.code || (res.ok === false ? "not-ok" : "ok"));
      trace.attempts.push({ name: name, status: status });
      if (res && (res.ok === false || (res.status && res.status >= 400))) throw new Error(name + " status=" + res.status);
      return { name: name, res: res };
    }).catch(function (err) {
      trace.attempts.push({ name: name, error: String(err && (err.message || err)) });
      throw err;
    });
  };
  const body = {
    text: text,
    description: "Reação " + emoji,
    metadata: { source: "opencode-reactions", sessionID: sessionId, messageID: messageId, emoji: emoji },
    resume: true,
  };
  const p = attempt("synthetic", function () { return Server.RequestAsync("POST", "/api/session/" + sid + "/synthetic", body); });

  p.then(function (ok) {
    trace.ok = true;
    trace.used = ok && ok.name;
    const t = JSON.stringify(trace, null, 2);
    try { ctx.toast.show({ title: "Reação enviada", description: emoji + " · " + (trace.used || ""), actions: [{ label: "Copiar", run: function () { copyText(t); } }] }); } catch (e) {}
    try { Server.RpcAsync("reactions", "report", { event: "notify-ok", detail: t }); } catch (e) {}
  }).catch(function (err) {
    trace.ok = false;
    trace.error = String(err && (err.message || err));
    const t = JSON.stringify(trace, null, 2);
    try { ctx.toast.show({ variant: "error", title: "Reação não enviada", description: trace.error, actions: [{ label: "Copiar", run: function () { copyText(t); } }] }); } catch (e) {}
    try { Server.RpcAsync("reactions", "report", { event: "notify-failed", detail: t }); } catch (e) {}
  });
}

module.exports = plugin.defineWindow(function (ctx) {
  const Server = ctx.GetService("Server");
  const Popover = ctx.GetService("Popover");
  const changed = ctx.CreateSignal();

  function sendReaction(sessionId, messageId, emoji) {
    const data = getCounts(messageId);
    data[emoji] = (data[emoji] || 0) + 1;
    changed.Fire();
    try { Server.RpcAsync("reactions", "reactions", { sessionID: sessionId, messageID: messageId, emoji: emoji }); } catch (e) {}
    notifyReaction(ctx, Server, sessionId, messageId, emoji);
    try { Popover.Close(); } catch (e) {}
  }

  ctx.AddPopover({
    id: "reactions-picker",
    title: "Reagir",
    width: 244,
    render: function (view, props) {
      const d = (props && props.data) || {};
      const messageId = d.messageId || "";
      const sessionId = d.sessionId || "";
      const version = changed.Version() + "|" + messageId;
      return view.Memo("reactions-picker-" + messageId, version, function () {
        const data = getCounts(messageId);
        const rows = [];
        for (let i = 0; i < QUICK.length; i += 5) rows.push(QUICK.slice(i, i + 5));
        return ui.box({ p: 8, fill: "surface-1", border: "border-weak", borderWidth: 1, radius: 12 }, [
          ui.col({ gap: 4 }, rows.map(function (row, ri) {
            return ui.row({ key: "rr-" + ri, gap: 4, align: "center", justify: "start" }, row.map(function (emoji) {
              const count = data[emoji] || 0;
              const cellKey = "reaction-" + messageId + "-" + emoji;
              return ui.box({ key: cellKey + "-wrap", w: 40, h: 40 }, [
                ui.button({
                  key: cellKey,
                  text: emoji,
                  w: 40,
                  h: 40,
                  px: 0,
                  py: 0,
                  radius: 10,
                  variant: count ? "ghost" : "ghost-muted",
                  focusable: true,
                  label: "Reagir com " + emoji + (count ? " (" + count + ")" : ""),
                  onPress: view.Handler(function () { sendReaction(sessionId, messageId, emoji); }),
                }),
                count > 0 ? ui.box({ key: cellKey + "-badge", pin: { top: 1, right: 2 }, px: 4, py: 0, radius: 8, fill: "surface-3", border: "border-weak", borderWidth: 1 }, [
                  ui.text({ key: cellKey + "-count", text: String(count), size: "xsmall", tone: "muted" }),
                ]) : null,
              ]);
            }));
          })),
        ]);
      });
    },
  });

  ctx.AddSlot({
    id: "reactions",
    at: "session.message.footer",
    render: function (view, props) {
      const messageId = props && props.messageId ? props.messageId : "";
      const sessionId = props && props.sessionId ? props.sessionId : "";
      if (!messageId) return null;
      if (sessionId && !loaded.has(sessionId)) {
        loaded.add(sessionId);
        Promise.resolve(Server.RpcAsync("reactions", "list", { sessionID: sessionId }))
          .then(function (res) {
            const data = (res && (res.json || res.data || res)) || {};
            const reactions = data.reactions || data;
            if (reactions && typeof reactions === "object") {
              Object.keys(reactions).forEach(function (mid) {
                const m = reactions[mid];
                if (m && typeof m === "object") counts.set(mid, Object.assign({}, getCounts(mid), m));
              });
              changed.Fire();
            }
          })
          .catch(function () {});
      }
      const version = changed.Version() + "|" + messageId + "|" + (view.dark ? "d" : "l");
      return view.Memo("reactions-" + messageId, version, function () {
        const anchorKey = "reactions-anchor-" + messageId;
        const triggerKey = "reactions-trigger-" + messageId;
        const iconSrc = view.dark ? icons.dark : icons.light;
        const toggle = view.Handler(function () {
          try {
            Popover.Toggle({
              id: "reactions-picker",
              anchorKey: anchorKey,
              triggerKey: triggerKey,
              data: { sessionId: sessionId, messageId: messageId },
              side: "top",
              align: "start",
              gap: 6,
            });
          } catch (e) {}
        });
        return ui.box({ key: anchorKey, w: 28, h: 28, align: "center", justify: "center" }, [
          ui.image({ key: anchorKey + "-icon", src: iconSrc, w: 20, h: 20 }),
          ui.button({
            key: triggerKey,
            text: " ",
            w: 28,
            h: 28,
            opacity: 0.01,
            pin: { top: 0, left: 0 },
            onPress: toggle,
            label: "Reagir à mensagem",
            focusable: true,
          }),
        ]);
      });
    },
  });
});
