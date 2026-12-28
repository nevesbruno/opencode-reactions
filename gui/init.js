'use strict';

const plugin = require("@opencode/plugin");
const uiBase = require("@opencode/ui");

const ui = Object.create(uiBase);
["col", "row", "box", "frame", "tooltip"].forEach(function (name) {
  ui[name] = function (props, children) {
    return uiBase[name](props, (children || []).filter(function (c) { return c !== null && c !== undefined && c !== false; }));
  };
});

const QUICK = ["👍", "❤️", "😂", "🎉", "🚀", "🔥", "✅", "❌", "💡"];
const counts = new Map();
const open = new Set();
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

module.exports = plugin.defineWindow(function (ctx) {
  const Server = ctx.GetService("Server");
  const changed = ctx.CreateSignal();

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
      const data = getCounts(messageId);
      const isOpen = open.has(messageId);
      const version = changed.Version() + "|" + messageId + "|" + (isOpen ? "1" : "0");
      return view.Memo("reactions-" + messageId, version, function () {
        const toggle = view.Handler(function () {
          if (open.has(messageId)) open.delete(messageId);
          else open.add(messageId);
          changed.Fire();
        });
        const hackIcon = ui.box({ w: 28, h: 24 }, [
          ui.image({ src: "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='10'/><circle cx='8' cy='9' r='1.5' fill='currentColor'/><circle cx='16' cy='9' r='1.5' fill='currentColor'/><path d='M8 15 Q12 19 16 15'/><path d='M18 5 L22 5 M20 3 L20 7'/></svg>"), w: 20, h: 20 }),
          ui.button({ text: " ", w: 28, h: 24, opacity: 0.01, pin: { top: 0, left: 0 }, onPress: toggle }),
        ]);
        if (!isOpen) {
          return hackIcon;
        }
        return ui.row({ gap: 4, align: "center", justify: "start", py: 2, wrap: true }, [hackIcon].concat(QUICK.map(function (emoji) {
          const count = data[emoji] || 0;
          return ui.button({
            text: emoji + (count ? " " + count : ""),
            size: "small",
            variant: count ? "primary" : "ghost-muted",
            w: 28,
            h: 24,
            px: 4,
            py: 2,
            onPress: view.Handler(function () {
              data[emoji] = (data[emoji] || 0) + 1;
              changed.Fire();
              try { Server.RpcAsync("reactions", "reactions", { sessionID: sessionId, messageID: messageId, emoji: emoji }); } catch (e) {}
              if (sessionId && messageId) {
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
                const p = attempt("prompt", function () { return Server.RequestAsync("POST", "/session/" + sid + "/prompt", { text: text }); })
                  .catch(function () { return attempt("api/prompt", function () { return Server.RequestAsync("POST", "/api/session/" + sid + "/prompt", { text: text }); }); })
                  .catch(function () { return attempt("prompt_async", function () { return Server.RequestAsync("POST", "/session/" + sid + "/prompt_async", { parts: [{ type: "text", text: text, synthetic: true }] }); }); })
                  .catch(function () { return attempt("api/prompt_async", function () { return Server.RequestAsync("POST", "/api/session/" + sid + "/prompt_async", { parts: [{ type: "text", text: text, synthetic: true }] }); }); })
                  .catch(function () { return attempt("message", function () { return Server.RequestAsync("POST", "/session/" + sid + "/message", { parts: [{ type: "text", text: text, synthetic: true }] }); }); });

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
            }),
          });
        })));
      });
    },
  });
});

