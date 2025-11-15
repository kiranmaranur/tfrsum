/**
 * Interface for the 'Masters' data
 */
export interface MastersEntity {
  id: string | number; // Primary ID
  name: string;
}


export class DepartmentListResponseModel {
  id: number = 0;
  deptName: string = '';
  deptDesc: string = '';
  parentId: number = 0;
  isEnable: boolean = true;
  makerUserId: string = '';
  makerEmpId: string = '';
  makerUserName: string = '';
  makerAction: string = '';
  makerDateTime:Date|null=null; // Can also be Date = new Date();
  pendingSince: number = 0;
  makerUserRole: string = '';
  checkerDateTime:Date|null=null;
  checkerRemarks:string='';
  checkerAction:number=0;

}
export interface UserDeptMstHistList {
  deptName: string;
  actionTaken: string;
  actionBy: string;
  actionOn: string
}

export class DepartmentListModel {
  deptName: string = '';
  deptDesc: string = '';
  isEditable: number = 0;
  isEnable: boolean = false;
  Id: number = 0;
  parentId: number = 0;
}