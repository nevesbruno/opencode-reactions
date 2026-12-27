'use strict';

const plugin = require("@opencode/plugin");
const uiBase = require("@opencode/ui");

const ui = Object.create(uiBase);
["col", "row", "box", "frame", "tooltip"].forEach(function (name) {
  ui[name] = function (props, children) {
    return uiBase[name](props, (children || []).filter(function (c) { return c !== null && c !== undefined && c !== false; }));
  };
});

const ICONS = ["align-right","appearance","archive","arrow-down-to-line","arrow-left","arrow-right","arrow-undo-down","arrow-up","arrow-up-right","brain","branch","branch-out","bubble-5","bullet-list","check","check-small","checklist","chevron-double-right","chevron-down","chevron-grabber-vertical","chevron-left","chevron-right","circle-ban-sign","circle-ban-sign-bold","circle-check","circle-check-bold","circle-exclamation","circle-x","circle-xmark","clock","close","close-small","cloud-upload","code","code-lines","code-slash","collapse","comment","console","copy","cube","dash","dash-bold","discord","dot-grid","download","edit","edit-small-2","enter","expand","extensions","eye","file-document","file-tree","file-tree-active","filetree","fill-triangle-down","flask","folder","folder-add-left","fork","github","glasses","globe","graduation-cap","grid-plus","help","help-bold","info","keyboard","layout-bottom","layout-bottom-full","layout-bottom-partial","layout-left","layout-left-full","layout-left-partial","layout-right","layout-right-full","layout-right-partial","link","lock","magnifying-glass","magnifying-glass-menu","mcp","menu","minus","models","monitor","new-session","new-session-active","notifications","open-file","outline-arrow-left","outline-arrow-right","outline-arrow-to-corner-top-right","outline-arrow-up-right","outline-audio","outline-brain","outline-browser-annotate","outline-chevron-down","outline-chevron-right","outline-code-brackets","outline-console","outline-cookie","outline-copy","outline-dots","outline-expand","outline-eye","outline-eye-slash","outline-globe","outline-globe-plus","outline-hexagonal-warning","outline-list-changelog","outline-magnifier-minus","outline-magnifier-plus","outline-maximize","outline-pair","outline-photo","outline-quote","outline-reset","outline-rotate-clockwise","outline-share","outline-sliders","outline-square-arrow","outline-steer","outline-text","outline-trash","outline-undo","outline-video","outline-wave-audio","outline-worktree","outline-xmark","pencil-line","photo","plus","plus-small","post-skill","prompt","providers","refresh","reset","review","review-active","review-arrow-left","review-arrow-right","review-collapse-lines","review-expand-lines","review-split","review-unified","select-chevron","select-element","selector","server","settings-gear","share","shield","sidebar","sidebar-active","sliders","speech-bubble","split","square-arrow-top-right","status","status-active","stop","task","terminal","terminal-active","text-wrap","trash","unified","warning","warning-bold","waveform","window-analytics","window-cursor","workspace","workspace-isolated","workspace-new","xmark-small"];
const QUICK = ["👍", "❤️", "😂", "🎉", "🚀", "🔥", "✅", "❌", "💡"];
const counts = new Map();

function getCounts(messageId) {
  if (!counts.has(messageId)) counts.set(messageId, {});
  return counts.get(messageId);
}

module.exports = plugin.defineWindow(function (ctx) {
  const Server = ctx.GetService("Server");
  const Layout = ctx.GetService("Layout");
  const Sessions = ctx.GetService("Sessions");
  const Dialog = ctx.GetService("Dialog");
  const changed = ctx.CreateSignal();

  ctx.AddSlot({
    id: "reactions",
    at: "session.message.footer",
    render: function (view, props) {
      const messageId = props && props.messageId ? props.messageId : "";
      const sessionId = props && props.sessionId ? props.sessionId : "";
      if (!messageId) return null;
      const data = getCounts(messageId);
      const version = changed.Version() + "|" + messageId;
      return view.Memo("reactions-" + messageId, version, function () {
        return ui.row({ gap: 4, align: "center", justify: "start", py: 2, wrap: true }, QUICK.map(function (emoji) {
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
        }).concat([
          ui.button({
            text: "icons",
            size: "small",
            variant: "ghost-muted",
            w: 40,
            h: 24,
            px: 4,
            py: 2,
            onPress: view.Handler(function () {
              Dialog.Open("icons");
            }),
          }),
        ]));
      });
    },
  });

  ctx.AddDialog({
    id: "icons",
    title: "Ícones do host",
    size: "large",
    render: function (view) {
      return ui.row({ gap: 4, wrap: true, pad: 8 }, ICONS.map(function (name) {
        return ui.button({
          icon: name,
          help: name,
          size: "small",
          variant: "ghost-muted",
          w: 28,
          h: 28,
        });
      }));
    },
  });

  ctx.AddCommand({
    id: "icons",
    title: "Reactions: Ícones do host",
    description: "Abre a lista de ícones do host",
    group: "Sessão",
    section: "session",
    run: function () {
      Dialog.Open("icons");
    },
  });
});

