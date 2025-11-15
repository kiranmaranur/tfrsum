import { createMask } from '@ngneat/input-mask';

export const currencyInputMask = createMask({
  alias: 'numeric',
  groupSeparator: '',
  digits: 2,
  digitsOptional: false,
  prefix: '',
  placeholder: '0',
  min: 0,
  allowMinus: false,
});

export const mobileNumberMask = createMask({
  alias: "9999999999"
  // alias: 'numeric',
  // placeholder: '',
  // min: 0,
  // allowMinus: false,
  // digits: 0,
  // regex: /^[0-9]{10}$/, 
});


export const numberInputMask = createMask({
  alias: 'numeric',
  placeholder: '',
  min: 0,
  allowMinus: false,
  digits: 0,
  regex: /^[0-9]*$/,
});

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
  allowMinus: false,
});

export const applicantLEINoInputMask = createMask({
  alias:'999900************99',
});


export const iFSCNoInputMask = createMask({
  alias:'AAAAA0******',
});

export const gSTIdentificationNumberInputMask = createMask({
  alias: "99**********9A9",
});



export const emailInputMask = createMask({
  alias: 'email',
  placeholder: '',
  pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  minLength: 11,
  maxLength: 200,
  allowMinus: false,
});

export const panInputMask = createMask({
  alias: 'alphanumeric',
  placeholder: '',
  mask: 'aaaaa9999a',
  minLength: 10,
  maxLength: 10,
  allowMinus: false,
  onBeforePaste: function(value: any) {
    return value.toUpperCase();
  },
  onKeyUp: function(e: any) {
    const inputElement = e.target as HTMLInputElement;
    inputElement.value = inputElement.value.toUpperCase();
  }
});

export function alphanumericInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9 ]/g, '');
  inputElement.value = (cleanedValue).toUpperCase();
  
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

export function test(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^d{4}00-[a-zA-Z0-9]{12}-\d{2}]/g, '');
  inputElement.value = cleanedValue;
}

export function panNo(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[A-Z]{5}[0-9]{4}[A-Z]{1}/g, '');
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

export function hypSlashNum(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^0-9/-]/g, '');
  inputElement.value = cleanedValue;
}

export function capAlphaNumInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  let cleanedValue = value.replace(/[^a-zA-Z0-9]/g, '');
  cleanedValue = cleanedValue.toUpperCase();
  inputElement.value = cleanedValue;
}

export function numInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^0-9]/g, '');
  inputElement.value = cleanedValue;
}



export function alphaNumHypSlashInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-/ ]/g, '');
  inputElement.value = cleanedValue;
}

export function alphaNumHypSlashWithoutSpaceInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-/]/g, '');
  inputElement.value = cleanedValue;
}
export function hypSlashDotCommaInput(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  const cleanedValue = value.replace(/[^a-zA-Z0-9-./,? ]/g, '');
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
  const cleanedValue = value.replace(/[^a-zA-Z0-9-,./ ]/g, '');
  // cleanedValue = cleanedValue.toUpperCase();
  inputElement.value = cleanedValue;
}

export function capAlpha(e: Event) {
  const inputElement = e.target as HTMLInputElement;
  const value = inputElement?.value || '';
  let cleanedValue = value.replace(/[^a-zA-Z]/g, '');
  cleanedValue = cleanedValue.toUpperCase();
  inputElement.value = cleanedValue;
}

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
