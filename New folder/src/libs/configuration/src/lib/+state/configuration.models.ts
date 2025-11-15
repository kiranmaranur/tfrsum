/**
 * Interface for the 'Configuration' data
 */
export interface ConfigurationEntity {
  id: string | number; // Primary ID
  name: string;
}



export class ConstantList {
  constantId: number=0;
  constantName: string='';
  constantValue: string='';
  constantDesc: string='';
  appName: string='';
}

export class AuditResponseModel {
  actionOnUserId: number=0;
  empId: string='';
  actionTaken: string='';
  actionPerformerName: string='';
  actionPerformerRole: string='';
  actionOnDt: Date|null=null; 
  userName: string='';
  actionPerformerId: number=0;
}

//app-MFA-Config
export interface TwoFactorAuthDetailsList {
  isTwoFactorEnabled: number;
  isSms: number;
  isEditable: number;
  appName: string;
  isEmail: number;
  isOverride: number;
  amcId: number;
  isRestricted: number;
}