import { createMask } from '@ngneat/input-mask';

export const currencyInputMask = createMask({
  alias: 'numeric',
  groupSeparator: '',
  digits: 4,
  digitsOptional: false,
  prefix: '',
  min: 0,
  allowMinus: false,
});

export const numberInputMask = createMask({
  alias: 'numeric',
  placeholder: '',
  min: 0,
  allowMinus: false,
  digits: 0,
  regex: /^[0-9]*$/,
});

export function emailInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9@._%-]/g, '');
  const atCount = (cleanedValue.match(/@/g) || []).length;
  if (atCount > 1) {
    const parts = cleanedValue.split('@');
    inputElement.value = parts[0] + '@' + parts.slice(1).join('');
  } else {
    inputElement.value = cleanedValue;
  }
}

export const testInput = createMask({
  regex: /^[a-zA-Z0-9-,./ ]*$/,
  placeholder:''
});

export const percentageInputMask = createMask({
  alias: 'numeric',
  placeholder: '',
  suffix: ' %',
  min: 0,
  max: 100,
  digits: 2,
  digitsOptional: true,
});

export function alphanumericInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9 ]/g, '');
  inputElement.value = cleanedValue;
}

export function passwordValidation(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9!#$&]/g, '');
  inputElement.value = cleanedValue;
}

export function alphaNumInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9]/g, '');
  inputElement.value = cleanedValue;
}

export function alphanumericSpecInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-,./ ]/g, '');
  inputElement.value = cleanedValue;
}

export function hypSlashDotComaInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-,./ ]/g, '');
  inputElement.value = cleanedValue;
}

export function comaDotSlashInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9,./ ]/g, '');
  inputElement.value = cleanedValue;
  // return new RegExp(this.regexStr).test(e.key);
}

export function hypSlashDotInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-./ ]/g, '');
  inputElement.value = cleanedValue;
}

export function specAlphaNumericInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9()=:<>?,./;' ]/g, '');
  inputElement.value = cleanedValue;
}

export function alphaNumSlashInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9/ ]/g, '');
  inputElement.value = cleanedValue;
}

export function specialInput1(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9():<>?,./;'  ]/g, '');
  inputElement.value = cleanedValue;
}

export function alphaNumHyphenInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9- ]/g, '');
  inputElement.value = cleanedValue;
}

export function capAlphaNumInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  let cleanedValue = value.replace(/[^a-zA-Z0-9]/g, '');
  cleanedValue = cleanedValue.toUpperCase();
  inputElement.value = cleanedValue;
}

export function alphaNumHypSlashInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-/ ]/g, '');
  inputElement.value = cleanedValue;
}


export function hypSlashInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-/ ]/g, '');
  inputElement.value = cleanedValue;
}

export function capAlphaNumSpaceInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  let cleanedValue = value.replace(/[^a-zA-Z0-9-,./ ]/g, '');
  cleanedValue = cleanedValue.toUpperCase();
  inputElement.value = cleanedValue;
}

export function capAlpha(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  let cleanedValue = value.replace(/[^a-zA-Z]/g, '');
  cleanedValue = cleanedValue.toUpperCase();
  inputElement.value = cleanedValue;
}


