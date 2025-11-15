import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[libAlphanumericOnly]',
})
export class AlphanumericOnlyDirective {
  // Allow only letters and spaces (no leading spaces)
  private regex: RegExp = /^[a-zA-Z ]*$/;

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event']) onInputChange(event: Event): void {
    const input = this.el.nativeElement;
    const originalValue = input.value;
    const selectionStart = input.selectionStart || 0;

    // Remove all invalid chars
    let cleanedValue = originalValue.replace(/[^a-zA-Z ]/g, '').toUpperCase();

    // Remove leading spaces
    cleanedValue = cleanedValue.replace(/^\s+/, '');

    if (originalValue !== cleanedValue) {
      input.value = cleanedValue;

      // Calculate new cursor position after cleaning
      const diff = originalValue
        .slice(0, selectionStart)
        .replace(/[^a-zA-Z ]/g, '')
        .replace(/^\s+/, '')
        .toUpperCase().length;

      setTimeout(() => {
        input.setSelectionRange(diff, diff);
      });

      // Re-dispatch input event for Angular to pick up changes
      input.dispatchEvent(new Event('input'));
    }
  }

  @HostListener('keypress', ['$event']) onKeyPress(event: KeyboardEvent): void {
    const char = event.key;

    // Prevent non-alphanumeric except space
    if (!this.regex.test(char)) {
      event.preventDefault();
      return;
    }

    // Prevent space if cursor is at position 0 (leading space)
    const input = this.el.nativeElement;
    const cursorPos = input.selectionStart || 0;
    if (char === ' ' && cursorPos === 0) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event']) onPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';

    // Prevent paste if contains invalid chars or leading spaces
    if (!this.regex.test(pastedText) || /^\s/.test(pastedText)) {
      event.preventDefault();
    }
  }
}
