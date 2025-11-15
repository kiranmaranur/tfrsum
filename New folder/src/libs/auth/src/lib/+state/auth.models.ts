
export interface AuthEntity {
  id: string | number; // Primary ID
  name: string;
}

export interface UserInfo {
  appName: string;
  userName: string;
  userRole: string;
  accessToken: string;
  userId: number;
  currentRole?: string;
  tabList?: string[];
}

export interface Response {
  responseBody: any;
  iv: string;
  tag: string;
  data: any;
}

export interface LoginPayload {
  appName: string;
  browserToken: string;
  loginId: string;
  password: string;
}

export interface AzureLoginPayload {
  email: string;
  appName: string,
}

export interface UserData {
  passwordExpiryNotifyDays: number;
  empId: string;
  lastLoginDateTime: string;
  browserToken: string;
  emailId: string;
  mobileNo: string;
  forcePwdChange: number;
  userRoles: string;
  isRedisIntegration: string;
  tabList: string[];
  isEmailMandatory: string;
  dataDecryptFlag: string;
  sessionTimeOut: number;
  isOtpAuthEnable?: string;
  otpSize: number;
  otpExpireInSecondsInt: number;
  loginTrackerId: number;
  otpDeliveryChannel: string;
  isUnifiedOtpEnabled: string;
  IsTwoFactorEnabled: number;
  IsEmail: number;
  IsSms: number;
}

export interface profileInfoPayload {
  newMobileNo: string;
}

export interface profileInfoResponse {
  userInfo: {
    empId: string;
    appName: string;
    userName: string;
    userRole: string;
    accessToken: string;
    userId: string;
  };
  data: {
    dataDecryptFlag: string;
    browserToken: string;
    status: string;
  };
  ipAddress: string;
  browserToken: string;
  responseStatus: {
    message: string;
    statusCode: string;
    status: string;
  };
}


export interface UserInfo {
  empId: string;
  appName: string;
  userName: string;
  userRole: string;
  accessToken: string;
  userId: number;
}

export interface Data {
  browserToken: string;
  status: string;
}

export interface ResponseStatus {
  message: string;
  status: string;
  statusCode: string;
}

export interface ViewMessageResponse {
  userInfo: UserInfo;
  data: Data;
  responseStatus: ResponseStatus;
}
export interface ActionPayload {
  data: {
    id: string;
    messageType: string;
  };
}
export interface UserInfo {
  empId: string;
  appName: string;
  userName: string;
  userRole: string;
  accessToken: string;
  userId: number;
}

export interface Data {
  browserToken: string;
  status: string;
}

export interface serachResponse {
  userInfo: UserInfo;
  data: Data;
  responseStatus: ResponseStatus;
}

export interface VerifyOtpPayload{
  otp?: string;
  validateOtpFor?: string;
  loginTrackerId?:number
  isEmail ?: number
  isSms ?: number
  smsOtp?: string
  emailOtp?: string
}