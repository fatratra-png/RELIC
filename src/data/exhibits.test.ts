import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { EXHIBITS, WINGS, filterExhibits, unredact } from "./exhibits.ts";

test("every exhibit has a unique id and catalogue number", () => {
  assert.equal(new Set(EXHIBITS.map((e) => e.id)).size, EXHIBITS.length);
  assert.equal(new Set(EXHIBITS.map((e) => e.catalog)).size, EXHIBITS.length);
});

test("related links and collections resolve", () => {
  const ids = new Set(EXHIBITS.map((e) => e.id));
  for (const e of EXHIBITS) {
    for (const r of e.related) assert.ok(ids.has(r), `${e.id} → ${r}`);
    assert.ok(!e.related.includes(e.id), `${e.id} relates to itself`);
    assert.ok(WINGS[e.wing].collections.includes(e.collection), `${e.id} collection ${e.collection}`);
  }
});

test("every forgotten collection is represented", () => {
  for (const c of WINGS.forgotten.collections) assert.ok(EXHIBITS.some((e) => e.collection === c), c);
});

test("filter by wing, collection and query", () => {
  assert.ok(filterExhibits(EXHIBITS, { wing: "forgotten" }).every((e) => e.wing === "forgotten"));
  assert.deepEqual(filterExhibits(EXHIBITS, { query: "rlc-fc-un-404" }).map((e) => e.id), ["object-404"]);
  assert.deepEqual(filterExhibits(EXHIBITS, { query: "  KABOSU " }).map((e) => e.id), ["doge"]);
  assert.equal(filterExhibits(EXHIBITS, { wing: "internet", collection: "The Unknown" }).length, 0);
  assert.equal(filterExhibits(EXHIBITS, {}).length, EXHIBITS.length);
});

test("redactions are masked", () => {
  assert.equal(unredact("a [[secret]] b [[x]]"), "a █████ b █████");
});

test("every real image is credited and served from /images", () => {
  for (const e of EXHIBITS.filter((x) => x.image)) {
    assert.match(e.image!.src, /^\/images\//, e.id);
    assert.ok(existsSync(`public${e.image!.src}`), `missing file for ${e.id}`);
    assert.ok(e.image!.author && e.image!.license && e.image!.source.startsWith("https://"), e.id);
  }
});
