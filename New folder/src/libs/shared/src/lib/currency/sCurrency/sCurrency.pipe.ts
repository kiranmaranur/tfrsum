import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sCurrency',
})
export class SCurrencyPipe implements PipeTransform {
  transform(val: any) {
    if(val !== null || val !== undefined || val !== '' || val !== '-'){
      const numericValue = typeof val === 'string' ? Number(val) : val;
      if (isNaN(numericValue)) {
        return '-';
      }
      const returnedValue =  numericValue.toFixed(2)
      return returnedValue
      // return new Intl.NumberFormat('en-IN', {
      //   style: 'decimal',
      //   minimumFractionDigits: 2,
      //   maximumFractionDigits: 2,
        
      // }).format(numericValue);
    }else{
      return "-"
    }
  }
}
