const MAGNET_PREFIX = "magnet:?xt=urn:btih:"
const titleElement = document.querySelector(".postTitle")
const magnetLinkElement = document.querySelector("#magnetLink")
const torrentInfoElement = document.querySelector(".torrent_info")

if (!titleElement || !torrentInfoElement) {
	// Required DOM not present
	throw new Error("Required page elements not found")
}

let trackers = []
let infoHash = null

// Find rows more robustly
const rowElements = torrentInfoElement.querySelectorAll("tr, .row, div") // try common row selectors
for (const row of rowElements) {
	const nameText = row.children[0]?.textContent?.trim()
	const valueText = row.children[1]?.textContent?.trim()
	if (!nameText || !valueText) continue

	if (/^(Tracker:|Announce URL:)$/i.test(nameText)) {
		// handle multiple trackers in one cell (split on newlines or commas)
		for (const t of valueText.split(/\s*[\n,;]+\s*/)) {
			if (t) trackers.push(t.trim())
		}
	} else if (/^Info Hash:$/i.test(nameText)) {
		infoHash = valueText.trim()
		break
	}
}

if (!infoHash) {
	throw new Error("Info Hash not found")
}

// Deduplicate trackers
trackers = Array.from(new Set(trackers))

// Build magnet link safely: keep xt (hash) raw, encode dn and tr via URLSearchParams
const urlParams = new URLSearchParams()
const displayName = titleElement.textContent.trim()
if (displayName) urlParams.set("dn", displayName)
for (const t of trackers) urlParams.append("tr", t)

const magnetLink = MAGNET_PREFIX + encodeURIComponent(infoHash) + (urlParams.toString() ? "&" + urlParams.toString() : "")

// Insert visible magnet link
const anchor = document.createElement("a")
anchor.href = magnetLink
anchor.textContent = "Magnet Download"
anchor.target = "_blank"
anchor.rel = "noopener noreferrer"
anchor.setAttribute("aria-label", `Download magnet link for ${displayName || "this item"}`)

titleElement.parentNode.insertBefore(anchor, titleElement)

// Update existing magnet link if present
if (magnetLinkElement) magnetLinkElement.href = magnetLink