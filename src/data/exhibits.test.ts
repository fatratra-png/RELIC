import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { EXHIBITS, WINGS, filterExhibits } from "./exhibits.ts";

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

test("every collection is represented", () => {
  for (const w of Object.values(WINGS)) for (const c of w.collections) assert.ok(EXHIBITS.some((e) => e.collection === c), c);
});

test("every exhibit has a 3D piece and a portrait", () => {
  const source = { relics: readFileSync("src/components/three/Relics.tsx", "utf8"), heroes: readFileSync("src/components/three/Heroes.tsx", "utf8") };
  for (const e of EXHIBITS) {
    assert.ok(source[e.wing].includes(`"${e.id}": `), `no model for ${e.id}`);
    assert.ok(existsSync(`public/images/${e.id}.jpg`), `no portrait for ${e.id}`);
  }
});

test("filter by wing, collection and query", () => {
  assert.ok(filterExhibits(EXHIBITS, { wing: "heroes" }).every((e) => e.wing === "heroes"));
  assert.deepEqual(filterExhibits(EXHIBITS, { query: "rlc-re-002" }).map((e) => e.id), ["forge-heart"]);
  assert.deepEqual(filterExhibits(EXHIBITS, { query: "  ANDERSEN " }).map((e) => e.id), ["snow-queen"]);
  assert.equal(filterExhibits(EXHIBITS, { wing: "relics", collection: "Gentle Giants" }).length, 0);
  assert.equal(filterExhibits(EXHIBITS, {}).length, EXHIBITS.length);
});
