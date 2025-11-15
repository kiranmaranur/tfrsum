import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[libAlphanumeric]',
})
export class AlphanumericDirective {
  // Allow only letters and numbers (no spaces)
  private regex: RegExp = /^[a-zA-Z0-9]*$/;

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event']) 
  onInputChange(event: Event): void {
    const input = this.el.nativeElement;
    const originalValue = input.value;
    const selectionStart = input.selectionStart || 0;

    // Remove all non-alphanumeric characters and convert to uppercase
    const cleanedValue = originalValue.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    if (originalValue !== cleanedValue) {
      // Calculate new cursor position
      const cleanedBeforeCursor = originalValue
        .slice(0, selectionStart)
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase();

      const newCursorPos = cleanedBeforeCursor.length;

      input.value = cleanedValue;

      // Set cursor position after cleaning
      setTimeout(() => {
        input.setSelectionRange(newCursorPos, newCursorPos);
      });

      // Trigger input event to notify Angular forms
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  @HostListener('keypress', ['$event']) 
  onKeyPress(event: KeyboardEvent): void {
    const char = event.key;
    if (!this.regex.test(char)) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event']) 
  onPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';
    if (!this.regex.test(pastedText.replace(/\s/g, ''))) {
      event.preventDefault();
    }
  }
}



// import { Directive, ElementRef, HostListener } from '@angular/core';



// @Directive({
//   selector: '[libAlphanumeric]',
// })
// export class AlphanumericDirective {
//   constructor(private el: ElementRef<HTMLInputElement>) {}

//   @HostListener('input', ['$event'])
//   onInputChange(event: Event): void {
//     const input = this.el.nativeElement;
//     const originalValue = input.value;
//     const selectionStart = input.selectionStart || 0;

//     // Remove all non-alphanumeric characters and convert to uppercase
//     const cleanedValue = originalValue.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

//     if (originalValue !== cleanedValue) {
//       // Calculate cleaned text before cursor to find new cursor position
//       const cleanedBeforeCursor = originalValue
//         .slice(0, selectionStart)
//         .replace(/[^a-zA-Z0-9]/g, '')
//         .toUpperCase();
//       const newCursorPos = cleanedBeforeCursor.length;

//       // Update value and cursor
//       input.value = cleanedValue;

//       setTimeout(() => {
//         input.setSelectionRange(newCursorPos, newCursorPos);
//       });

//       // Trigger input event for Angular forms
//       input.dispatchEvent(new Event('input'));
//     }
//   }
// }
