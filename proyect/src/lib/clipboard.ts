/**
 * Writes text to the clipboard.
 *
 * Resolves `false` instead of throwing for every refusal: an insecure context
 * where `navigator.clipboard` is missing, a browser permission the user
 * declined, or a document that is not focused. The caller's feedback (the tick
 * and the toast) then follows one boolean instead of guessing from an error.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
