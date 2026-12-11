// src/components/useCountedAction.js
// useActionState that also counts the answers, so a form can use the count as its key.
// React resets a form after its action; a <select> then falls back to its first option, not
// to the value kept after an error. Building the form again with the count as key fixes that.
"use client";

import { useActionState } from "react";

export function useCountedAction(action) {
  const [state, formAction] = useActionState(async (prev, form) => {
    const result = await action(prev, form);
    return { ...(result ?? {}), round: (prev?.round ?? 0) + 1 };
  }, null);
  return [state, formAction, state?.round ?? 0];
}
