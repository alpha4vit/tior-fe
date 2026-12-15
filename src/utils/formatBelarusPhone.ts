import type { KeyboardEvent } from "react";

/**
 * Belarusian phone formatter: +375 (XX) XXX-XX-XX
 * Accepts raw/pasted input, normalizes 375/80 prefixes, formats progressively.
 */

const PREFIX_375 = "375";
const TRUNK_80 = "80";
const LOCAL_LEN = 9;

/** Extract up to 9 local digits, stripping country/trunk prefixes. */
function localDigits(input: string): string {
  let d = input.replace(/\D/g, "");
  if (d.startsWith(PREFIX_375)) {
    d = d.slice(PREFIX_375.length);
  } else if (d.startsWith(TRUNK_80) && d.length > LOCAL_LEN) {
    d = d.slice(TRUNK_80.length);
  }
  return d.slice(0, LOCAL_LEN);
}

/** Progressive formatter — returns "" for empty input. */
export function formatBelarusPhone(input: string): string {
  const d = localDigits(input);
  if (!d) return "";
  if (d.length <= 2) return `+375 (${d}`;
  if (d.length <= 5) return `+375 (${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 7)
    return `+375 (${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5)}`;
  return `+375 (${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5, 7)}-${d.slice(
    7
  )}`;
}

/** True when all 9 local digits (+375 prefix = 12 digits total) are present. */
export function isValidBelarusPhone(formatted: string): boolean {
  return localDigits(formatted).length === LOCAL_LEN;
}

/**
 * Backspace guard: if the formatted value ends with a separator
 * (`)`, `-`, space), also drop the preceding digit so deletion never sticks.
 * Wire as onKeyDown on the controlled input.
 */
export function handleBelarusPhoneKeyDown(
  e: KeyboardEvent<HTMLInputElement>
): void {
  if (e.key !== "Backspace") return;
  const el = e.currentTarget;
  const val = el.value;
  if (/[)\-\s]$/.test(val) && localDigits(val).length > 0) {
    e.preventDefault();
    const digits = localDigits(val).slice(0, -1);
    const nativeSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set;
    const synthetic = new Event("input", { bubbles: true });
    // Rebuild via native setter so React onChange fires with new value
    if (nativeSetter) {
      nativeSetter.call(el, formatBelarusPhone(digits));
      el.dispatchEvent(synthetic);
    }
  }
}
