import { appendFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { Plugin } from "@opencode/plugin"
import { Reactions } from "./rpc.js"

const LOG = fileURLToPath(new URL("../debug.log", import.meta.url))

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
    })
  },
})
