// Run: node --test content/scripts/word-groups/*.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { chunkDistinct, groupSizes } from "./build-plan-full.mjs";

test("groupSizes gives groups of 6-8 words and keeps the rest unclaimed", () => {
  assert.deepEqual(groupSizes(5), { sizes: [], left: 5 });
  assert.deepEqual(groupSizes(7), { sizes: [7], left: 0 });
  assert.deepEqual(groupSizes(11), { sizes: [8], left: 3 });
  assert.deepEqual(groupSizes(14), { sizes: [7, 7], left: 0 });
  for (let n = 0; n < 60; n++) for (const s of groupSizes(n).sizes) assert.ok(s >= 6 && s <= 8, `n=${n} size ${s}`);
});

test("chunkDistinct never puts two parts of speech of one lemma in a group", () => {
  const keys = ["a:noun", "a:verb", "b:noun", "c:noun", "d:noun", "e:noun", "f:noun"];
  const { groups, left } = chunkDistinct(keys, [3, 3]);
  assert.deepEqual(groups, [["a:noun", "b:noun", "c:noun"], ["a:verb", "d:noun", "e:noun"]]);
  assert.deepEqual(left, ["f:noun"]);
});
