/**
 * Interface for the 'UserReport' data
 */
export interface UserReportEntity {
  id: string | number; // Primary ID
  name: string;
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
export interface userWiseSolIdReportList {
  solId :string;
  roleName: string;
  branchName : string;
  userName : string;
  userId: string;
  status: string
}
