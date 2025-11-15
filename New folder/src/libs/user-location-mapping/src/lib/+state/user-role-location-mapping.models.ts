/**
 * Interface for the 'UserRoleLocationMapping' data
 */
export interface UserRoleLocationMappingEntity {
  id: string | number; // Primary ID
  name: string;
}

export interface UserMappingPayload {
  empId: string;
  userId: string;
}
export interface UserRoleLocationMappingDTO {
  userName: string;
  emailId: string;
  message: string;
  browserToken: string;
  mappingDataList: MappingDataList[];
  locationMaster: LocationMaster[];
}
export interface MappingDataList {
  baseSolLocation: string;
  isGranted: string;
  roleName: string;
  baseSolId: string | undefined;
  otherSolLocation: string;
  userIdName: string;
  lastAction: string;
  lastUpdate: string ;
  id: number ;
  isEditable:any
  checkerAction:any;
  checkerRemarks:any
}
export interface UpdateData {
  baseSolLocation: string;
  otherSolLocation: string;
}
export interface LocationMaster {
  solId: string;
  solLocation: string;
  isBranch: boolean;
  catbId: string;
}
export interface SavePayload {
  empId: string;
  mappingDataList: MappingDataList[];
}
export interface UserRoleLocationDetails {
  actionTaken : string;
  actionBy : string;
  baseLocation : string;
  roleName : string;
  otherSolLocation : string;
  actionOn : string
}