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

function getCounts(messageId) {
  if (!counts.has(messageId)) counts.set(messageId, {});
  return counts.get(messageId);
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
      const data = getCounts(messageId);
      const isOpen = open.has(messageId);
      const version = changed.Version() + "|" + messageId + "|" + (isOpen ? "1" : "0");
      return view.Memo("reactions-" + messageId, version, function () {
        const toggle = view.Handler(function () {
          if (open.has(messageId)) open.delete(messageId);
          else open.add(messageId);
          changed.Fire();
        });
        const toggleBtn = ui.button({ icon: "plus", size: "small", variant: "ghost-muted", w: 24, h: 24, onPress: toggle });
        if (!isOpen) {
          return toggleBtn;
        }
        return ui.row({ gap: 4, align: "center", justify: "start", py: 2, wrap: true }, [toggleBtn].concat(QUICK.map(function (emoji) {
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
              try {
                Server.RpcAsync("reactions", "reactions", { sessionID: sessionId, messageID: messageId, emoji: emoji });
              } catch (e) {}
            }),
          });
        })));
      });
    },
  });
});

