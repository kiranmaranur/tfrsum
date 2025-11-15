/**
 * Interface for the 'UserAuditTrial' data
 */
export interface UserAuditTrialEntity {
  id: string | number; // Primary ID
  name: string;
}

export class UserReportResponseModel {
  lastPwdChangeDt: string = '';
  empId: string = '';
  failedAttempts: number = 0;
  isBlocked: number = 0;
  emailId: string = '';
  isSuperAdmin: number = 0;
  userName: string = '';
  forcePwdChange: number = 0;
  userId: number = 0;
  secondLastPwd: string = '';
  currentPwd: string = '';
  loginTime: string = '';
  lastAction: string = '';
  lastPwd: string = '';
  isLocked: number = 0;
  lastUpdate: string = '';
  lastUnblockedDate: Date |null = null;
  isDisabled: number = 0;
  mobileNo:string='';
  deptName:string='';
  appName:string = '';
  solId:string ='' ;
  baseSolLocation:string = '';
  currentRole: string= ''
  logoutTime: string = ''
}


export class UserActionTrackerList {
  actionOnUserId: number=0;
  actionTaken: string='';
  actionPerformerRole: string='';
  actionOnDt: Date |null=null; 
  userName: string='';
  userId: string='';
  actionPerformerId: string='';
  formattedDate:string='';
}

export class UserRoleDetailListModel {
  empId: string = '';
  deptName: string = '';
  appName: string = '';
  isBlocked: string = '';
  roleGrantedDate: string = '';
  userDisabledDate: string = '';
  isDisabled: string = '';
  userRole: string = '';
  userName: string = '';
  userCreatedDate: string = '';
  solLocataion: string = '';
}

export class AllUserActivityReportListData {
  actionOnUserId: number = 0;
  actionTaken: string = '';
  actionPerformerRole: string = '';
  actionOnDt: string = '';
  Id: number = 0;
  userName: string = '';
  userId: string = '';
  actionPerformerId: string = '';
}

export interface UserRoleLocationDetails {
  actionTaken : string;
  actionBy : string;
  baseLocation : string;
  roleName : string;
  otherSolLocation : string;
  actionOn : string
}