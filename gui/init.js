"use strict";

const plugin = require("@opencode/plugin");
const uiBase = require("@opencode/ui");
const icons = require("./icon");
const emojiData = require("./emoji-data");
const emojiSearch = require("./emoji-search");

const ui = Object.create(uiBase);
["col", "row", "box", "frame", "tooltip"].forEach(function (name) {
  ui[name] = function (props, children) {
    return uiBase[name](props, (children || []).filter(function (c) { return c !== null && c !== undefined && c !== false; }));
  };
});

const CATEGORIES = emojiData.categories;
const SEARCH_INDEX = emojiData.search || {};
const KNOWN = new Set();
CATEGORIES.forEach(function (cat) {
  (cat.emojis || []).forEach(function (e) { KNOWN.add(e); });
});

// Most used (order): 👍 leads (~30% on Slack 2020), ❤️ ~8%, 😂 ~6%; rest aligned with GitHub/Slack top picks.
const SUGGESTIONS = ["👍", "❤️", "😂", "🎉", "🔥", "👀", "🚀", "✅"];

const counts = new Map();
const loaded = new Set();
const loading = new Set();
let activeCat = 0;
let activeMsg = null;

function getCounts(messageId) {
  if (!counts.has(messageId)) counts.set(messageId, {});
  return counts.get(messageId);
}

function toCount(value) {
  var n = typeof value === "number" ? value : 0;
  if (!isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

function normalizeCounts(value) {
  if (typeof value === "number") return { user: toCount(value), model: 0 };
  if (value && typeof value === "object") {
    return { user: toCount(value.user), model: toCount(value.model) };
  }
  return { user: 0, model: 0 };
}

function totalCounts(value) {
  var c = normalizeCounts(value);
  return c.user + c.model;
}

function mergeCounts(messageId, raw) {
  if (!raw || typeof raw !== "object") return false;
  var data = getCounts(messageId);
  var changedAny = false;
  Object.keys(raw).forEach(function (emoji) {
    if (!emoji) return;
    var incoming = normalizeCounts(raw[emoji]);
    var current = normalizeCounts(data[emoji]);
    var merged = {
      user: Math.max(current.user, incoming.user),
      model: Math.max(current.model, incoming.model),
    };
    if (!data[emoji] || current.user !== merged.user || current.model !== merged.model) changedAny = true;
    data[emoji] = merged;
  });
  return changedAny;
}

function copyText(text) {
  try {
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  } catch (e) {}
  return Promise.reject(new Error("clipboard unavailable"));
}

function messageTarget(ctx, sessionId, messageId) {
  try {
    const Timeline = ctx.GetService("Timeline");
    if (!Timeline || !Timeline.Turns) return "unknown";
    const turns = Timeline.Turns(sessionId) || [];
    let last = "";
    for (let i = 0; i < turns.length; i++) {
      const mid = turns[i] && turns[i].messageId;
      if (mid) last = mid;
    }
    if (!last) return "unknown";
    return last === messageId ? "current" : "previous";
  } catch (e) {
    return "unknown";
  }
}

function notifyReaction(ctx, Server, sessionId, messageId, emoji) {
  if (!sessionId || !messageId) return;
  const target = messageTarget(ctx, sessionId, messageId);
  const phrase = target === "current"
    ? "Reaction " + emoji + " to the current message"
    : target === "previous"
      ? "Reaction " + emoji + " to an earlier message"
      : "Reaction " + emoji;
  const promptLine = target === "current"
    ? "Reaction " + emoji + " to the current message (" + messageId + ")"
    : target === "previous"
      ? "Reaction " + emoji + " to an earlier message (" + messageId + ")"
      : "Reaction " + emoji + " on message " + messageId;
  const text = promptLine + "\nThe user reacted with " + emoji + ". Interpret the reaction in context:\n- If your last message asked a question or proposed an action, the reaction may be the answer; 👍 or ✅ usually mean \"yes, go ahead\". In that case, execute the action and report the result.\n- If there is no pending action, react briefly and naturally when it fits, including with just an emoji or a short reply.\n- Reply only if the message adds something to the user (an action, a result, information, or a genuine reaction). Otherwise, end the turn without generating a message, without filler text and without commenting on your own lack of reply.\n- To leave a reaction pill in the message footer instead of, or alongside, a short text reply, call the reaction tool with the emoji. It targets the current message by default; pass messageID to react to another message.\n- Reacting in a row after a reply that already received a reaction tends to turn into a loop; in that case, don't reply.";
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
    description: "Reaction",
    metadata: { source: "opencode-reactions", sessionID: sessionId, messageID: messageId, emoji: emoji },
    resume: true,
  };
  const p = attempt("synthetic", function () { return Server.RequestAsync("POST", "/api/session/" + sid + "/synthetic", body); });

  p.then(function (ok) {
    trace.ok = true;
    trace.used = ok && ok.name;
    const t = JSON.stringify(trace, null, 2);
    try { ctx.toast.show({ title: "Reaction", description: phrase, actions: [{ label: "Copy", run: function () { copyText(t); } }] }); } catch (e) {}
    try { Server.RpcAsync("reactions", "report", { event: "notify-ok", detail: t }); } catch (e) {}
  }).catch(function (err) {
    trace.ok = false;
    trace.error = String(err && (err.message || err));
    const t = JSON.stringify(trace, null, 2);
    try { ctx.toast.show({ variant: "error", title: "Reaction not sent", description: trace.error, actions: [{ label: "Copy", run: function () { copyText(t); } }] }); } catch (e) {}
    try { Server.RpcAsync("reactions", "report", { event: "notify-failed", detail: t }); } catch (e) {}
  });
  return p;
}

module.exports = plugin.defineWindow(function (ctx) {
  const Server = ctx.GetService("Server");
  const Popover = ctx.GetService("Popover");
  const changed = ctx.CreateSignal();
  const searchEditor = ctx.CreateEditor("");
  const refreshing = new Set();
  const refreshQueued = new Set();
  const refreshTimers = new Map();

  function runMessageRefresh(sessionId, messageId) {
    if (!sessionId || !messageId) return;
    const key = sessionId + "\n" + messageId;
    if (refreshing.has(key)) {
      refreshQueued.add(key);
      return;
    }
    refreshing.add(key);
    Promise.resolve(Server.RpcAsync("reactions", "list", { sessionID: sessionId, messageID: messageId }))
      .then(function (res) {
        const data = (res && (res.json || res.data || res)) || {};
        const reactions = data.reactions || data;
        if (reactions && typeof reactions === "object" && mergeCounts(messageId, reactions)) {
          changed.Fire();
        }
      })
      .catch(function () {})
      .finally(function () {
        refreshing.delete(key);
        if (refreshQueued.has(key)) {
          refreshQueued.delete(key);
          scheduleMessageRefresh(sessionId, messageId, 0);
        }
      });
  }

  function scheduleMessageRefresh(sessionId, messageId, delay) {
    if (!sessionId || !messageId) return;
    const key = sessionId + "\n" + messageId;
    if (refreshTimers.has(key)) {
      clearTimeout(refreshTimers.get(key));
      refreshTimers.delete(key);
    }
    const wait = typeof delay === "number" ? delay : 250;
    if (wait <= 0) {
      runMessageRefresh(sessionId, messageId);
      return;
    }
    refreshTimers.set(key, setTimeout(function () {
      refreshTimers.delete(key);
      runMessageRefresh(sessionId, messageId);
    }, wait));
  }

  function clearSearch() {
    try {
      if (searchEditor.Text()) searchEditor.SetText("");
    } catch (e) {}
  }

  function sendReaction(sessionId, messageId, emoji) {
    clearSearch();
    try { Popover.Close(); } catch (e) {}
    notifyReaction(ctx, Server, sessionId, messageId, emoji).then(function () {
      const data = getCounts(messageId);
      const current = normalizeCounts(data[emoji]);
      data[emoji] = { user: current.user + 1, model: current.model };
      changed.Fire();
      try {
        Promise.resolve(Server.RpcAsync("reactions", "reactions", { sessionID: sessionId, messageID: messageId, emoji: emoji })).catch(function () {});
      } catch (e) {}
    }).catch(function () {});
  }

  ctx.AddPopover({
    id: "reactions-picker",
    title: "Add reaction",
    width: 320,
    render: function (view, props) {
      const d = (props && props.data) || {};
      const messageId = d.messageId || "";
      const sessionId = d.sessionId || "";
      if (activeMsg !== messageId) {
        activeMsg = messageId;
        activeCat = 0;
        clearSearch();
        scheduleMessageRefresh(sessionId, messageId, 0);
      }
      const query = searchEditor.Text();
      const searching = emojiSearch.tokens(query).length > 0;
      const version = changed.Version() + "|" + messageId + "|" + activeCat + "|" + searchEditor.Version();
      return view.Memo("reactions-picker-" + messageId, version, function () {
        const data = getCounts(messageId);
        const cat = CATEGORIES[activeCat] || CATEGORIES[0];
        const results = searching ? emojiSearch.search(query, CATEGORIES, SEARCH_INDEX) : null;
        const list = searching ? (results || []) : ((cat && cat.emojis) || []);
        const cols = 6;
        const cell = 44;
        const rows = [];
        for (let i = 0; i < list.length; i += cols) rows.push(list.slice(i, i + cols));

        function emojiCell(emoji, keyBase, labelPrefix) {
          const count = totalCounts(data[emoji]);
          const cellKey = keyBase + "-" + emoji;
          return ui.box({
            key: cellKey,
            w: cell,
            h: cell,
            align: "center",
            justify: "center",
            radius: 10,
            fill: count ? "surface-2" : undefined,
            hover: "surface-3",
            press: "surface-4",
            role: "button",
            focusable: true,
            cursor: "pointer",
            label: labelPrefix + emoji + (count ? " (" + count + ")" : ""),
            onPress: view.Handler(function () { sendReaction(sessionId, messageId, emoji); }),
          }, [
            ui.text(emoji, { key: cellKey + "-glyph", size: 24 }),
            count > 0 ? ui.box({ key: cellKey + "-badge", pin: { top: 1, right: 2 }, px: 3, py: 0, radius: 7, fill: "surface-3", border: "border-weak", borderWidth: 1 }, [
              ui.text(String(count), { key: cellKey + "-count", size: 9, color: "text-weak" }),
            ]) : null,
          ]);
        }

        const suggestionCells = SUGGESTIONS.map(function (emoji) {
          const count = totalCounts(data[emoji]);
          const cellKey = "suggestion-" + messageId + "-" + emoji;
          return ui.box({
            key: cellKey,
            w: 34,
            h: 34,
            align: "center",
            justify: "center",
            radius: 8,
            fill: count ? "surface-2" : undefined,
            hover: "surface-3",
            press: "surface-4",
            role: "button",
            focusable: true,
            cursor: "pointer",
            label: "React with " + emoji + " (suggestion)" + (count ? " (" + count + ")" : ""),
            onPress: view.Handler(function () { sendReaction(sessionId, messageId, emoji); }),
          }, [
            ui.text(emoji, { key: cellKey + "-glyph", size: 22 }),
            count > 0 ? ui.box({ key: cellKey + "-badge", pin: { top: 0, right: 0 }, px: 3, py: 0, radius: 7, fill: "surface-3", border: "border-weak", borderWidth: 1 }, [
              ui.text(String(count), { key: cellKey + "-count", size: 9, color: "text-weak" }),
            ]) : null,
          ]);
        });

        const suggestions = !searching
          ? ui.col({ key: "suggestions", gap: 4 }, [
              ui.text("Most used", { key: "suggestions-label", size: 10, color: "text-muted" }),
              ui.row({ key: "suggestions-row", gap: 2, align: "center", justify: "start", w: 288 }, suggestionCells),
            ])
          : null;

        const catButtons = CATEGORIES.map(function (c, i) {
          const selected = !searching && i === activeCat;
          return ui.button({
            key: "cat-" + c.id,
            text: c.icon,
            w: 30,
            h: 28,
            px: 0,
            py: 0,
            radius: 7,
            variant: selected ? "secondary" : "ghost-muted",
            label: "Category: " + c.label,
            onPress: view.Handler(function () {
              activeCat = i;
              clearSearch();
              changed.Fire();
            }),
          });
        });

        const categories = !searching
          ? ui.box({ key: "cats-rail", w: 288, px: 2, py: 2, radius: 10, fill: "surface-2" }, [
              ui.row({ key: "cats", gap: 1, align: "center", justify: "start" }, catButtons),
            ])
          : null;

        const status = searching
          ? ui.row({ key: "search-status", gap: 6, align: "center", justify: "between", w: 288 }, [
              ui.text(list.length ? (list.length + " result" + (list.length === 1 ? "" : "s")) : "No emojis found", {
                key: "search-status-text",
                size: 11,
                color: list.length ? "text-weak" : "text-muted",
              }),
            ])
          : null;

        const grid = (!searching || list.length > 0)
          ? ui.virtualList({
              key: "grid-" + (searching ? "search" : cat.id),
              w: 288,
              h: 288,
              count: rows.length,
              estimatedRowHeight: 48,
              gap: 4,
              version: version,
              rowKey: function (index) {
                return (searching ? "s" : cat.id) + "-" + index;
              },
              renderRow: function (index) {
                const row = rows[index] || [];
                return ui.row({ key: "gr-" + (searching ? "s" : cat.id) + "-" + index, gap: 4, align: "center", justify: "start", h: cell }, row.map(function (emoji) {
                  return emojiCell(emoji, "reaction-" + messageId + "-" + (searching ? "s" : String(activeCat)) + "-" + index, "React with ");
                }));
              },
            })
          : ui.box({ key: "empty", w: 288, h: 288, align: "center", justify: "center" }, [
              ui.text("Try another name, category, or term.", { key: "empty-hint", size: 11, color: "text-muted" }),
            ]);

        return ui.box({ pad: 8, fill: "surface-1", border: "border-weak", borderWidth: 1, radius: 12, w: 304 }, [
          ui.col({ gap: 8 }, [
            ui.field({
              key: "reactions-search",
              editor: searchEditor,
              placeholder: "Search emoji (e.g. heart, cat, :smile)",
              label: "Search emoji",
              size: "small",
              clearable: true,
              icon: "magnifying-glass",
              w: 288,
            }),
            suggestions,
            categories,
            status,
            grid,
          ].filter(Boolean)),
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
      if (sessionId && !loaded.has(sessionId) && !loading.has(sessionId)) {
        loading.add(sessionId);
        Promise.resolve(Server.RpcAsync("reactions", "list", { sessionID: sessionId }))
          .then(function (res) {
            const data = (res && (res.json || res.data || res)) || {};
            const reactions = data.reactions || data;
            let changedAny = false;
            if (reactions && typeof reactions === "object") {
              Object.keys(reactions).forEach(function (mid) {
                const m = reactions[mid];
                if (m && typeof m === "object" && mergeCounts(mid, m)) changedAny = true;
              });
            }
            loaded.add(sessionId);
            if (changedAny) changed.Fire();
          })
          .catch(function () {})
          .finally(function () { loading.delete(sessionId); });
      }
      scheduleMessageRefresh(sessionId, messageId);
      const version = changed.Version() + "|" + messageId + "|" + (view.dark ? "d" : "l");
      return view.Memo("reactions-" + messageId, version, function () {
        const triggerKey = "reactions-trigger-" + messageId;
        const iconSrc = view.dark ? icons.dark : icons.light;
        const toggle = view.Handler(function () {
          try {
            clearSearch();
            scheduleMessageRefresh(sessionId, messageId, 0);
            Popover.Toggle({
              id: "reactions-picker",
              anchorKey: triggerKey,
              triggerKey: triggerKey,
              data: { sessionId: sessionId, messageId: messageId },
              side: "top",
              align: "start",
              gap: 6,
            });
            try { searchEditor.Focus(); } catch (e) {}
          } catch (e) {}
        });
        const reactions = getCounts(messageId);
        const pills = [];
        const emojis = Object.keys(reactions);
        for (let i = 0; i < emojis.length; i++) {
          const emoji = emojis[i];
          const c = normalizeCounts(reactions[emoji]);
          const origins = [];
          if (c.user > 0) origins.push({ id: "user", count: c.user, label: "You" });
          if (c.model > 0) origins.push({ id: "model", count: c.model, label: "Model" });
          for (let j = 0; j < origins.length; j++) {
            const origin = origins[j];
            const pillKey = "reaction-pill-" + messageId + "-" + emoji + "-" + origin.id;
            pills.push(
              ui.row({
                key: pillKey,
                h: 26,
                px: 8,
                gap: 4,
                radius: 13,
                fill: origin.id === "model" ? "surface-1" : "surface-2",
                border: "border-weak",
                borderWidth: 1,
                hover: "surface-3",
                press: "surface-4",
                role: "button",
                focusable: true,
                cursor: "pointer",
                align: "center",
                justify: "center",
                label: "React with " + emoji + " (" + origin.count + " from " + origin.label + ")",
                onPress: view.Handler(function () {
                  sendReaction(sessionId, messageId, emoji);
                }),
              }, [
                ui.text(emoji, { key: pillKey + "-glyph", size: 15 }),
                ui.text(String(origin.count), { key: pillKey + "-count", size: 11, color: "text-muted", tabular: true }),
                ui.text(origin.label, { key: pillKey + "-origin", size: 9, color: origin.id === "model" ? "text-weak" : "text-muted" }),
              ])
            );
          }
        }
        const trigger = ui.box({ key: triggerKey + "-box", w: 32, h: 32, align: "center", justify: "center" }, [
          ui.image({ key: triggerKey + "-icon", src: iconSrc, w: 24, h: 24 }),
          ui.button({
            key: triggerKey,
            text: " ",
            w: 32,
            h: 32,
            opacity: 0.01,
            pin: { top: 0, left: 0 },
            onPress: toggle,
            label: "Add reaction" }),
        ]);
        return ui.row({
          key: "reactions-row-" + messageId,
          h: 32,
          gap: 6,
          align: "center",
          justify: "start",
        }, [trigger].concat(pills));
      });
    },
  });

  try {
    Server.Connected.Connect(function (up) {
      if (up) {
        loaded.clear();
        changed.Fire();
      }
    });
  } catch (e) {}
});
