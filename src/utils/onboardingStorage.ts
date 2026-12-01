export const ONBOARDING_STORAGE_KEY = 'threatzone_onboarded';

export function getOnboardingComplete(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOnboardingComplete(): void {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
  } catch {
    /* ignore storage failures in restricted contexts */
  }
}

/** Reset onboarding — useful for "Restart tour" in header */
export function resetOnboarding(): void {
  try {
    localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch {
    /* ignore storage failures in restricted contexts */
  }
}
