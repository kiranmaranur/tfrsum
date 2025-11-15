/**
 * Interface for the 'Role' data
 */
export interface RoleEntity {
  id: string | number; // Primary ID
  name: string;
}

export interface UserEntity {
  id: string | number; // Primary ID
  name: string;
}
export class RoleResponseModel {
  public userCount: number = 0;
  public roleId: number = 0;
  public appName: string = "";
  public roleName: string = "";
  public roleDescription: string = "";
  public isEditable:number=0;
}

export class UserListModel {
  public lastPwdChangeDt: string = '';
  public empId: string = '';
  public isBlocked: number = 0;
  public emailId: string = '';
  public isSuperAdmin: number = 0;
  public userName: string = '';
  public userId: number = 0;
  public password: string = '';
  public loginTime: string = '';
  public lastAction: string = '';
  public isEditable: number = 1;
  public isLocked: number = 0;
  public lastUpdate: string = '';
  public isDisabled: number = 0;
}

export class RoleWiseUserList {
  empId: string = '';
  userNameEmpId: string = '';
  hasRole: number = 0;
  userName: string = '';
  userId: number = 0;
}

export class UserRolesPendingResponseModel {
  makerUserId: number = 0;
  actionTaken: string = '';
  makerAction: number = 0;
  roleId: number[] = [];
  appName: string[] = [];
  makerDateTime: Date |null = null;
  userRoleGranted: string[] = [];
  pendingSince: number = 0;
  userName: string = '';
  userId: number = 0;
  userRoleRevoked: string[] = [];
  makerUserRole: string = '';
  isCheckBoxSelected:boolean=false;
  remarks:string=''
}

export class RoleHistoryAuditResponseModel {
  actionOnUserId: number=0;
  empId: string='';
  actionTaken: string='';
  actionPerformerName: string='';
  actionPerformerRole: string='';
  actionOnDt: Date|null=null; // or Date if you plan to parse it
  userName: string='';
  actionPerformerId: number=0;
}


export interface RoleMaster {
  roleId: number;
  roleName: string;
  roleDescription: string;
  appName: string;
  isEditable: number;  
  userCount: number;
}

export interface UserInfo {
  empId: string;
  appName: string;
  userName: string;
  userRole: string;
  accessToken: string;
  userId: number;
}

export interface ResponseStatus {
  message: string;
  statusCode: string;
  status: string;
}

export interface Data {
  browserToken: string;
  count: number;
  roleMasterList: RoleMaster[];
  status: string;
}

export interface rolesResposne {
  data: Data;
  responseStatus: ResponseStatus;
  userInfo: UserInfo;
}
