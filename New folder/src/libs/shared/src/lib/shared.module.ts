import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import en from '@angular/common/locales/en';
import { registerLocaleData } from '@angular/common';

//ant modules
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzNoAnimationModule } from 'ng-zorro-antd/core/no-animation';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzPageHeaderModule } from 'ng-zorro-antd/page-header';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { NzTimePickerModule } from 'ng-zorro-antd/time-picker';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzTimelineModule } from 'ng-zorro-antd/timeline';
import { NzAffixModule } from 'ng-zorro-antd/affix';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzCommentModule } from 'ng-zorro-antd/comment';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzCarouselModule } from 'ng-zorro-antd/carousel';
import { NzOutletModule } from 'ng-zorro-antd/core/outlet';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { en_US, NZ_I18N } from 'ng-zorro-antd/i18n';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzTreeSelectModule } from 'ng-zorro-antd/tree-select';

// icons and config
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NZ_CONFIG } from 'ng-zorro-antd/core/config';
import { antIcons, ngZorroConfig } from './ngZorroConfig';
import { UpperCaseDirective } from './directive/upperCase.directive';
import { SCurrencyPipe } from './currency/sCurrency/sCurrency.pipe';
import { AlphanumericOnlyDirective } from './directive/AlphanumericOnly.directive';
import { AlphanumericDirective } from './directive/alphanumeri/alphanumeric.directive';
import { CheckerRemarksComponent } from './components/checker-remarks/checker-remarks.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

registerLocaleData(en);

@NgModule({
  imports: [
    CommonModule,
    NzButtonModule,
    NzLayoutModule,
    NzInputModule,
    NzFormModule,
    NzImageModule,
    NzNoAnimationModule,
    NzTreeSelectModule,
    NzMenuModule,
    NzTableModule,
    NzModalModule,
    NzIconModule.forRoot(antIcons),
    NzTagModule,
    NzSpaceModule,
    NzDividerModule,
    NzToolTipModule,
    NzFlexModule,
    NzCardModule,
    NzBadgeModule,
    NzSelectModule,
    NzAlertModule,
    NzDropDownModule,
    NzModalModule,
    NzPageHeaderModule,
    NzGridModule,
    NzDescriptionsModule,
    NzTypographyModule,
    NzDatePickerModule,
    NzSpinModule,
    NzAutocompleteModule,
    NzTimePickerModule,
    NzRadioModule,
    NzCheckboxModule,
    NzListModule,
    NzAvatarModule,
    NzPageHeaderModule,
    NzDrawerModule,
    NzCollapseModule,
    NzOutletModule,
    NzCommentModule,
    NzAffixModule,
    NzStatisticModule,
    NzSwitchModule,
    NzTimelineModule,
    NzStepsModule,
    NzPopconfirmModule,
    NzCarouselModule,
    NzProgressModule,
    UpperCaseDirective,
    SCurrencyPipe,
    AlphanumericOnlyDirective,
    AlphanumericDirective,FormsModule,
    ReactiveFormsModule,
  ],
  exports: [
    NzButtonModule,
    NzLayoutModule,
    NzTreeSelectModule,
    NzInputModule,
    NzFormModule,
    NzImageModule,
    NzNoAnimationModule,
    NzMenuModule,
    NzSelectModule,
    NzTableModule,
    NzTagModule,
    NzSpaceModule,
    NzDividerModule,
    NzToolTipModule,
    NzFlexModule,
    NzCardModule,
    NzBadgeModule,
    NzAlertModule,
    NzDropDownModule,
    NzModalModule,
    NzPageHeaderModule,
    NzGridModule,
    NzDescriptionsModule,
    NzTypographyModule,
    NzDatePickerModule,
    NzSpinModule,
    NzAutocompleteModule,
    NzTimePickerModule,
    NzRadioModule,
    NzTabsModule,
    NzUploadModule,
    NzCheckboxModule,
    NzIconModule,
    NzListModule,
    NzAvatarModule,
    NzPageHeaderModule,
    NzDrawerModule,
    NzCollapseModule,
    NzOutletModule,
    NzCommentModule,
    NzAffixModule,
    NzStatisticModule,
    NzSwitchModule,
    NzTimelineModule,
    NzStepsModule,
    NzPopconfirmModule,
    NzCarouselModule,
    NzProgressModule,
    UpperCaseDirective,
    SCurrencyPipe,
    AlphanumericOnlyDirective,
    AlphanumericDirective,
  ],
  providers: [
    { provide: NZ_CONFIG, useValue: ngZorroConfig },
    { provide: NZ_I18N, useValue: en_US },
  ],
  declarations: [CheckerRemarksComponent],
})
export class SharedModule {}
