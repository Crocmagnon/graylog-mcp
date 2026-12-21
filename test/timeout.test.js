import assert from "node:assert/strict";
import { test } from "node:test";
import { startHarness } from "./helpers.js";

test("GRAYLOG_REQUEST_TIMEOUT_SECONDS bounds a slow request", async () => {
  const h = await startHarness({ GRAYLOG_REQUEST_TIMEOUT_SECONDS: "0.3" });
  try {
    const result = await h.callRaw("search", { query: "slow:test", streams: "s1" });
    const text = result.content[0].text;
    assert.ok(text.includes("timed out after 0.3s"), text);
    assert.ok(text.includes("Narrow the time range"), text);
  } finally {
    await h.close();
  }
});

test("an invalid timeout falls back to the default", async () => {
  const h = await startHarness({ GRAYLOG_REQUEST_TIMEOUT_SECONDS: "abc" });
  try {
    const search = await h.call("search", { query: "slow:test", streams: "s1" });
    assert.equal(search.returned, 0, "default timeout is long enough for the 2s mock delay");
  } finally {
    await h.close();
  }
});
