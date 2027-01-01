import { appendFileSync, readFileSync, writeFileSync, existsSync, openSync, closeSync, unlinkSync, renameSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"
import { Plugin } from "@opencode/plugin"
import { Reactions } from "./rpc.js"

const LOG = fileURLToPath(new URL("../debug.log", import.meta.url))
const STORE = process.env.QA_STORE || fileURLToPath(new URL("../reactions.json", import.meta.url))
const LOCK = STORE + ".lock"

type Origin = "user" | "model"
type Counts = { user: number; model: number }

function toCount(value: unknown): number {
  const n = typeof value === "number" ? value : 0
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.floor(n)
}

function normalizeCounts(value: unknown): Counts {
  if (typeof value === "number") return { user: toCount(value), model: 0 }
  if (value && typeof value === "object") {
    const raw = value as { user?: unknown; model?: unknown }
    return { user: toCount(raw.user), model: toCount(raw.model) }
  }
  return { user: 0, model: 0 }
}

function normalizeMessage(value: unknown): Record<string, Counts> {
  const out: Record<string, Counts> = {}
  if (!value || typeof value !== "object") return out
  for (const emoji of Object.keys(value as Record<string, unknown>)) {
    if (!emoji) continue
    out[emoji] = normalizeCounts((value as Record<string, unknown>)[emoji])
  }
  return out
}

function normalizeStore(value: unknown): Record<string, Record<string, Record<string, Counts>>> {
  const out: Record<string, Record<string, Record<string, Counts>>> = {}
  if (!value || typeof value !== "object") return out
  for (const sessionID of Object.keys(value as Record<string, unknown>)) {
    const messages = (value as Record<string, unknown>)[sessionID]
    if (!messages || typeof messages !== "object") continue
    out[sessionID] = {}
    for (const messageID of Object.keys(messages as Record<string, unknown>)) {
      out[sessionID][messageID] = normalizeMessage((messages as Record<string, unknown>)[messageID])
    }
  }
  return out
}

function loadStore() {
  try {
    if (!existsSync(STORE)) return {}
    return normalizeStore(JSON.parse(readFileSync(STORE, "utf8")))
  } catch {
    return {}
  }
}

function saveStore(data: unknown) {
  const tmp = STORE + ".tmp"
  try {
    writeFileSync(tmp, JSON.stringify(data, null, 2))
    renameSync(tmp, STORE)
  } catch {
    try { unlinkSync(tmp) } catch {}
  }
}

async function withLock(fn: () => Promise<unknown>) {
  const start = Date.now()
  while (true) {
    try {
      const fd = openSync(LOCK, "wx")
      closeSync(fd)
      break
    } catch (e) {
      if (Date.now() - start > 5000) throw e
      await new Promise((resolve) => setTimeout(resolve, 10))
    }
  }
  try {
    return await fn()
  } finally {
    try { unlinkSync(LOCK) } catch {}
  }
}

async function addReaction(sessionID: string, messageID: string, emoji: string, origin: Origin) {
  return await withLock(async () => {
    const store = loadStore()
    store[sessionID] = store[sessionID] || {}
    store[sessionID][messageID] = store[sessionID][messageID] || {}
    const counts = normalizeCounts(store[sessionID][messageID][emoji])
    counts[origin] += 1
    store[sessionID][messageID][emoji] = counts
    saveStore(store)
    return { counts, total: counts.user + counts.model }
  }) as Promise<{ counts: Counts; total: number }>
}

const reactionInput = {
  type: "object",
  properties: {
    emoji: { type: "string", description: "Emoji to react with." },
    messageID: { type: "string", description: "Target message ID. Defaults to the current message." },
  },
  required: ["emoji"],
  additionalProperties: false,
}

export default Plugin.define({
  id: "reactions",
  async setup(ctx) {
    await ctx.rpc.register(Reactions, {
      report: async (input) => {
        const { event, detail } = input as { event: string; detail?: string }
        const line = new Date().toISOString() + " " + event + " " + (detail ?? "")
        try { appendFileSync(LOG, line.trim() + "\n") } catch {}
        console.log("[ocreactions]", line.trim())
        return { ok: true }
      },
      reactions: async (input) => {
        const { sessionID, messageID, emoji } = input as { sessionID: string; messageID: string; emoji: string }
        const result = await addReaction(sessionID, messageID, emoji, "user")
        return { ok: true, count: result.total, user: result.counts.user, model: result.counts.model }
      },
      list: async (input) => {
        return await withLock(async () => {
          const { sessionID, messageID } = input as { sessionID?: string; messageID?: string }
          const store = loadStore()
          if (sessionID && messageID) {
            return { ok: true, reactions: (store[sessionID] || {})[messageID] || {} }
          }
          if (sessionID) {
            return { ok: true, reactions: store[sessionID] || {} }
          }
          return { ok: true, reactions: store }
        })
      },
    })

    await ctx.tool.transform((tools) => {
      tools.add({
        name: "reaction",
        description: "Add an emoji reaction to a message. It appears as a Model pill in the message footer; use it to acknowledge or respond without a chat reply.",
        input: reactionInput,
        async execute(input: any, context: any) {
          const emoji = typeof input?.emoji === "string" ? input.emoji.trim() : ""
          if (!emoji) throw new Error("emoji must be a non-empty string")
          const explicit = typeof input?.messageID === "string" ? input.messageID.trim() : ""
          const messageID = explicit || context.messageID
          if (!messageID) throw new Error("messageID is required when there is no current message")
          const sessionID = context.sessionID
          if (!sessionID) throw new Error("sessionID is unavailable")
          await addReaction(sessionID, messageID, emoji, "model")
          return { content: "Reacted with " + emoji + " on message " + messageID + "." }
        },
      })
    })
  },
})
