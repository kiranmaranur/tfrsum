
export interface UsersEntity {
  id: string | number; // Primary ID
  name: string;
}

export interface usersList {
  lastPwdChangeDt: string;
  empId: string;
  isBlocked: number;
  emailId: string;
  isSuperAdmin: number;
  mobileNo: string;
  userName: string;
  userId: number;
  lastAction: string;
  isDormant: number;
  isEditable: number;
  isLocked: number;
  lastUpdate: string;
  isDisabled: number;
  deptName:string;
  makerUserName: string;
  makerAction: number;
  failedAttempts: number;
  makerDateTime: string;
  pendingSince: number;
  forcePwdChange: number;
  parentId: number;
  makerUserId: number;
  makerEmpId: string;
  loginTime: string;
  makerUserRole: string;
  checkerAction: number;
  checkerUserName: string;
  checkerUserId: string;
  checkerDateTime: string;
  checkerUserRole: string;
  checkerRemarks: string;
  isSelected:boolean
}

export interface UserDetailsPending {
  
}

export class UserAuditResponseModel {
  actionOnUserId: number = 0;
  empId: string = '';
  actionTaken: string = '';
  actionPerformerName: string = '';
  actionPerformerRole: string = '';
  actionOnDt: Date|null = null;
  userName: string = '';
  actionPerformerId: number = 0;
}

export class BulkUserResponseModel {
  totalRecords: number = 0;
  filename: string = '';
  fileStatus: string = '';
  uploadedByUserName: string = '';
  failedRecords: number = 0;
  successRecords: number = 0;
  fileExtn: string = '';
  uploadedDate: Date | null = null;
  fileId: number = 0;
}

export class RoleListResponseModel{
  public roleId:number=0;
  public roleName:string="";
  public hasRole:number=0;
}