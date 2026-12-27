import type { JsonSchema } from "effect"
import { Rpc } from "@opencode/plugin/rpc"

const input: JsonSchema.JsonSchema = {
  type: "object",
  properties: { event: { type: "string" }, detail: { type: "string" } },
  required: ["event"],
  additionalProperties: false,
}

const output: JsonSchema.JsonSchema = {
  type: "object",
  properties: { ok: { type: "boolean" } },
  required: ["ok"],
  additionalProperties: false,
}

export const Reactions = Rpc.define({
  id: "reactions",
  methods: { report: { input, output } },
  events: {},
})
