import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analyticsBeforeSend,
  analyticsPreferenceKey,
  getAnalyticsPreference,
  setAnalyticsPreference,
  subscribeToAnalyticsPreference,
} from "./analytics-consent.ts";

test("analytics defaults to on, respects stored preferences and stops immediately after disabling", (t) => {
  const browser = new EventTarget();
  const values = new Map<string, string>();
  Object.assign(browser, {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  });
  Object.defineProperty(globalThis, "window", { configurable: true, value: browser });
  t.after(() => Reflect.deleteProperty(globalThis, "window"));
  const pageview = { type: "pageview", url: "https://example.com/" };
  const changes: (string | null)[] = [];
  const unsubscribe = subscribeToAnalyticsPreference(() => changes.push(getAnalyticsPreference()));

  assert.equal(analyticsBeforeSend(pageview), pageview);
  assert.equal(values.has(analyticsPreferenceKey), false);
  values.set(analyticsPreferenceKey, "invalid");
  assert.equal(analyticsBeforeSend(pageview), pageview);
  values.set(analyticsPreferenceKey, "rejected");
  assert.equal(analyticsBeforeSend(pageview), null);
  setAnalyticsPreference("rejected");
  assert.equal(values.get(analyticsPreferenceKey), "rejected");
  assert.equal(analyticsBeforeSend(pageview), null);
  setAnalyticsPreference("accepted");
  assert.equal(values.get(analyticsPreferenceKey), "accepted");
  assert.equal(analyticsBeforeSend(pageview), pageview);
  setAnalyticsPreference("rejected");
  assert.equal(analyticsBeforeSend(pageview), null);

  values.set(analyticsPreferenceKey, "accepted");
  browser.dispatchEvent(Object.assign(new Event("storage"), { key: analyticsPreferenceKey }));
  assert.equal(analyticsBeforeSend(pageview), pageview);
  values.clear();
  browser.dispatchEvent(Object.assign(new Event("storage"), { key: null }));
  assert.equal(analyticsBeforeSend(pageview), pageview);
  assert.deepEqual(changes, ["rejected", "accepted", "rejected", "accepted", "accepted"]);
  unsubscribe();
});

test("unreadable storage keeps analytics off until explicitly enabled for this page", (t) => {
  const browser = new EventTarget();
  Object.defineProperty(browser, "localStorage", {
    get() { throw new Error("Storage blocked"); },
  });
  Object.defineProperty(globalThis, "window", { configurable: true, value: browser });
  t.after(() => Reflect.deleteProperty(globalThis, "window"));
  assert.equal(analyticsBeforeSend("event"), null);
  setAnalyticsPreference("accepted");
  assert.equal(analyticsBeforeSend("event"), "event");
  setAnalyticsPreference("rejected");
  assert.equal(analyticsBeforeSend("event"), null);
});
