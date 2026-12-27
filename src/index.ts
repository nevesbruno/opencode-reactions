import { appendFileSync, readFileSync, writeFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"
import { Plugin } from "@opencode/plugin"
import { Reactions } from "./rpc.js"

const LOG = fileURLToPath(new URL("../debug.log", import.meta.url))
const STORE = fileURLToPath(new URL("../reactions.json", import.meta.url))

function loadStore() {
  try {
    if (!existsSync(STORE)) return {}
    return JSON.parse(readFileSync(STORE, "utf8"))
  } catch {
    return {}
  }
}

function saveStore(data) {
  try { writeFileSync(STORE, JSON.stringify(data, null, 2)) } catch {}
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
        const store = loadStore()
        store[sessionID] = store[sessionID] || {}
        store[sessionID][messageID] = store[sessionID][messageID] || {}
        store[sessionID][messageID][emoji] = (store[sessionID][messageID][emoji] || 0) + 1
        saveStore(store)
        return { ok: true }
      },
      list: async (input) => {
        const { sessionID, messageID } = input as { sessionID?: string; messageID?: string }
        const store = loadStore()
        if (sessionID && messageID) {
          return { ok: true, reactions: (store[sessionID] || {})[messageID] || {} }
        }
        if (sessionID) {
          return { ok: true, reactions: store[sessionID] || {} }
        }
        return { ok: true, reactions: store }
      },
    })
  },
})
