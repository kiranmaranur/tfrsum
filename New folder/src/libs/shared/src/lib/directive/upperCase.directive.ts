import { Directive, ElementRef, EventEmitter, HostListener, Output, Renderer2 } from '@angular/core';

@Directive({
  selector: '[libUpperCase]',
})
export class UpperCaseDirective {
    @Output() valueChange = new EventEmitter<string>();

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const inputElement = this.el.nativeElement as HTMLInputElement;
    // Remove non-alphanumeric characters except space, convert to uppercase
    const cleanedValue = inputElement.value.replace(/[^a-zA-Z0-9 ]/g, '').toUpperCase();
    // Update the input's value via Renderer2
    this.renderer.setProperty(inputElement, 'value', cleanedValue);
    // Emit the cleaned value
    this.valueChange.emit(cleanedValue);
  }
}
