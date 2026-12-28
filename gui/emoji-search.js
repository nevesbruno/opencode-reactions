"use strict";

// Search helpers for the reaction emoji picker.
// Normalization matches the haystack stored in emoji-data.js (NFD + strip marks).

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[_:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(query) {
  const n = normalize(query);
  if (!n) return [];
  return n.split(" ").filter(Boolean);
}

function buildAll(categories) {
  const all = [];
  const seen = new Set();
  (categories || []).forEach(function (cat) {
    (cat.emojis || []).forEach(function (e) {
      if (seen.has(e)) return;
      seen.add(e);
      all.push(e);
    });
  });
  return all;
}

function matchEmoji(haystack, terms) {
  if (!terms.length) return true;
  const h = haystack || "";
  for (let i = 0; i < terms.length; i++) {
    if (h.indexOf(terms[i]) === -1) return false;
  }
  return true;
}

function search(query, categories, index) {
  const terms = tokens(query);
  if (!terms.length) return null; // null = no active search
  const all = buildAll(categories);
  const out = [];
  for (let i = 0; i < all.length; i++) {
    const emoji = all[i];
    const hay = (index && index[emoji]) || "";
    if (matchEmoji(hay, terms)) out.push(emoji);
  }
  return out;
}

module.exports = {
  normalize: normalize,
  tokens: tokens,
  search: search,
};
