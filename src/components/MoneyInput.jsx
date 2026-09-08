import React, { useRef, useLayoutEffect, useImperativeHandle, forwardRef } from 'react';
import { digitsOnly, groupDigits, caretAfterDigits } from '../utils/format';

/* ============================================================
   AN AMOUNT, READ BACK IN THREES
   ------------------------------------------------------------
   The client types 44456400 and sees 44 456 400 as they go, so
   forty-four lakhs is never mistaken for four crores at the
   moment it matters. The separators are display only: `onChange`
   hands up plain digits, which is what every `Number()` in the
   plan, the film and the report already expects.

   The caret is counted in digits rather than characters, so a
   separator appearing to its left does not throw it to the end
   of the field mid-figure.
   ============================================================ */

function MoneyInput({ value, onChange, onKeyDown, className = 'input', ...rest }, outerRef) {
  const ref = useRef(null);
  const digitsBefore = useRef(null);

  /* The caller focuses the field the moment its question appears. */
  useImperativeHandle(outerRef, () => ref.current, []);

  const shown = groupDigits(value);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || digitsBefore.current === null) return;
    const at = caretAfterDigits(shown, digitsBefore.current);
    el.setSelectionRange(at, at);
    digitsBefore.current = null;
  });

  /** Leading zeros are dropped, so 0 then 85000 is not stored as 085000. */
  const emit = (text, caretDigits) => {
    digitsBefore.current = caretDigits;
    onChange(digitsOnly(text).replace(/^0+(?=\d)/, ''));
  };

  const handleChange = (e) => {
    const el = e.target;
    emit(el.value, digitsOnly(el.value.slice(0, el.selectionStart)).length);
  };

  /* Backspace against a separator takes the digit in front of it, rather
     than deleting a space the field puts straight back. */
  const handleKeyDown = (e) => {
    const el = e.target;
    const at = el.selectionStart;
    if (e.key !== 'Backspace' || at !== el.selectionEnd || at === 0) return;
    if (/\d/.test(el.value[at - 1])) return;
    e.preventDefault();
    const left = digitsOnly(el.value.slice(0, at));
    emit(left.slice(0, -1) + digitsOnly(el.value.slice(at)), Math.max(0, left.length - 1));
  };

  return (
    <input
      {...rest}
      ref={ref}
      className={className}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={shown}
      onChange={handleChange}
      onKeyDown={(e) => { handleKeyDown(e); if (!e.defaultPrevented) onKeyDown?.(e); }}
    />
  );
}

export default forwardRef(MoneyInput);
