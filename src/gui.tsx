import { Schema } from "effect"
import { Plugin, SettingsPage, Store, Style, usePlugin } from "@opencode/plugin/gui"
import { Reactions } from "./rpc.js"
import css from "./styles.css?inline"

const VERSION = "0.1.0"
const ROOT_ATTR = "data-ocreactions"
const USER_MESSAGE_SELECTOR = '[data-component="user-message"][data-timeline-part-id]'
const ASSISTANT_PART_SELECTOR = '[data-component="text-part"]'
const QUICK = ["👍","❤️","😂","🎉","🚀"]

function storageKey(messageID: string) { return "opencode-reactions:" + messageID }

function load(messageID: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(storageKey(messageID))
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function save(messageID: string, data: Record<string, number>) {
  try { localStorage.setItem(storageKey(messageID), JSON.stringify(data)) } catch {}
}

function messageIDFor(el: Element): string | null {
  const partId = el.getAttribute("data-timeline-part-id")
  if (partId) return partId.split(":")[0]
  return null
}

function mountFor(el: Element): Element | null {
  // try nearby copy wrapper or parent
  const wrapper = el.querySelector('[data-slot="user-message-copy-wrapper"],[data-slot="text-part-copy-wrapper"]')
  if (wrapper) return wrapper
  return el.parentElement
}

function renderBar(container: HTMLElement, messageID: string) {
  container.innerHTML = ""
  const data = load(messageID)
  const bar = document.createElement("div")
  bar.className = "ocreactions-bar"
  for (const emoji of QUICK) {
    const count = data[emoji] || 0
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "ocreactions-btn" + (count > 0 ? " ocreactions-btn--active" : "")
    btn.textContent = emoji + (count > 0 ? " " + count : "")
    btn.addEventListener("click", (e) => {
      e.preventDefault()
      e.stopPropagation()
      const next = load(messageID)
      next[emoji] = (next[emoji] || 0) + 1
      save(messageID, next)
      renderBar(container, messageID)
    })
    bar.appendChild(btn)
  }
  container.appendChild(bar)
}

function inject(root: Element) {
  const targets: { el: Element; kind: string }[] = []
  root.querySelectorAll(USER_MESSAGE_SELECTOR).forEach((el) => targets.push({ el, kind: "user" }))
  root.querySelectorAll(ASSISTANT_PART_SELECTOR).forEach((el) => targets.push({ el, kind: "assistant" }))

  for (const { el } of targets) {
    if (el.getAttribute(ROOT_ATTR)) continue
    const messageID = messageIDFor(el)
    if (!messageID) continue
    const mount = mountFor(el)
    if (!mount) continue
    const container = document.createElement("div")
    container.className = "ocreactions"
    container.setAttribute(ROOT_ATTR, messageID)
    renderBar(container, messageID)
    mount.appendChild(container)
    el.setAttribute(ROOT_ATTR, "1")
  }
}

export default Plugin.define({
  setup(ctx) {
    ctx.add(Style, css)
    console.log("[ocreactions] setup v='0.1.0' platform=" + ctx.app.platform)

    const report = (event: string, detail?: string) => {
      void ctx.client.rpc(Reactions).report({ event, detail }).catch(() => {})
    }
    report("setup", "v=" + VERSION + " platform=" + ctx.app.platform)

    const timelineRoot = () => document.querySelector('[data-slot="session-timeline-scroll"]') as Element | null

    const run = () => {
      const root = timelineRoot()
      if (root) inject(root)
    }

    const observer = new MutationObserver(() => run())
    const bodyObserver = new MutationObserver(() => {
      const root = timelineRoot()
      if (root && !root.getAttribute("data-ocreactions-observed")) {
        root.setAttribute("data-ocreactions-observed", "1")
        observer.observe(root, { childList: true, subtree: true })
        run()
      }
    })
    bodyObserver.observe(document.body, { childList: true, subtree: true })
    run()

    return () => {
      observer.disconnect()
      bodyObserver.disconnect()
      document.querySelectorAll("[" + ROOT_ATTR + "]").forEach((el) => el.remove())
    }
  },
})
