import type { JsonSchema } from "effect"
import { Rpc } from "@opencode/plugin/rpc"

const reportInput: JsonSchema.JsonSchema = {
  type: "object",
  properties: { event: { type: "string" }, detail: { type: "string" } },
  required: ["event"],
  additionalProperties: false,
}
const reactionsInput: JsonSchema.JsonSchema = {
  type: "object",
  properties: { sessionID: { type: "string" }, messageID: { type: "string" }, emoji: { type: "string" } },
  required: ["sessionID", "messageID", "emoji"],
  additionalProperties: false,
}
const listInput: JsonSchema.JsonSchema = {
  type: "object",
  properties: { sessionID: { type: "string" }, messageID: { type: "string" } },
  additionalProperties: false,
}
const output: JsonSchema.JsonSchema = {
  type: "object",
  properties: { ok: { type: "boolean" }, reactions: {} },
  required: ["ok"],
  additionalProperties: true,
}

export const Reactions = Rpc.define({
  id: "reactions",
  methods: {
    report: { input: reportInput, output },
    reactions: { input: reactionsInput, output },
    list: { input: listInput, output },
  },
  events: {},
})
