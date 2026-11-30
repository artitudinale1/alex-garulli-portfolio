export const analyticsPreferenceKey = "portfolio-analytics";
type AnalyticsPreference = "accepted" | "rejected";

const preferenceChange = "portfolio-analytics-change";
let unsavedPreference: AnalyticsPreference | null = null;

export function getAnalyticsPreference(): AnalyticsPreference | null {
  if (unsavedPreference) return unsavedPreference;
  try {
    const value = window.localStorage.getItem(analyticsPreferenceKey);
    return value === "rejected" ? "rejected" : "accepted";
  } catch {
    // If storage cannot be read, we cannot rule out a saved opt-out.
    return null;
  }
}

export function subscribeToAnalyticsPreference(onChange: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === analyticsPreferenceKey || event.key === null) onChange();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onChange);
  window.addEventListener(preferenceChange, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onChange);
    window.removeEventListener(preferenceChange, onChange);
  };
}

export function setAnalyticsPreference(value: AnalyticsPreference): void {
  try {
    window.localStorage.setItem(analyticsPreferenceKey, value);
    unsavedPreference = null;
  } catch {
    unsavedPreference = value;
  }
  window.dispatchEvent(new Event(preferenceChange));
}

export function analyticsBeforeSend<T>(event: T): T | null {
  // The analytics script stays loaded after unmounting. Check the preference for every event.
  return getAnalyticsPreference() === "accepted" ? event : null;
}
