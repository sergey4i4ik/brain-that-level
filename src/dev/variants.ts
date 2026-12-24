// Dev only: side-by-side comparisons (sound variants and the like). A module registers a choice
// with devChoice(); DevPickerScene shows its options as a row of words across the top of the
// screen: tap one to pick it (and hear or see it at once, through preview). The pick is kept in
// localStorage, so it survives a reload. In a production build the default is always used.

export interface DevChoice {
  name: string;
  options: readonly string[];
  value: string;
  preview?: (value: string) => void;
}

const choices: DevChoice[] = [];
const listeners = new Set<() => void>();
const storageKey = (name: string) => `dev.choice.${name}`;

/** Registers a choice and returns a getter for the current pick. */
export function devChoice<T extends string>(name: string, options: readonly T[], fallback: T, preview?: (value: T) => void): () => T {
  if (!import.meta.env.DEV) return () => fallback;
  const saved = localStorage.getItem(storageKey(name)) as T | null;
  const choice: DevChoice = {
    name,
    options,
    value: saved && options.includes(saved) ? saved : fallback,
    preview: preview as ((value: string) => void) | undefined,
  };
  choices.push(choice);
  listeners.forEach((l) => l());
  return () => choice.value as T;
}

export function devChoices(): readonly DevChoice[] {
  return choices;
}

export function pickDevChoice(choice: DevChoice, value: string) {
  choice.value = value;
  localStorage.setItem(storageKey(choice.name), value);
  choice.preview?.(value);
  listeners.forEach((l) => l());
}

/** Called whenever choices are added or picked. Returns the unsubscribe function. */
export function onDevChoices(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
