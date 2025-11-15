import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { UserInfo } from '../../+state/auth.models';
import { selectBrowserToken, selectUser } from '../../+state/auth.selectors';
import * as forge from 'node-forge';
import dayjs from 'dayjs';
import { ConfigService } from '../configSetting/config.service';

@Injectable({
  providedIn: 'root',
})
export class EncryptionService {
  user$: Observable<UserInfo | null>;
  browserToken$: Observable<string | null>;

  constructor(private store: Store,private appConfig: ConfigService) {
    this.user$ = this.store.select(selectUser);
    this.browserToken$ = this.store.select(selectBrowserToken);
  }
  encryptApiRequest(data: any) {
    const token = dayjs().format('YYYYMMDDHHmmss');
    const payload = {
      data: {
        ...data,
        browserToken: token,
      },
    };
    this.user$
      .subscribe((user) => {
        if (user) {
          data = {
            ...payload,
            userInfo: user,
          };
        }
      })
      .unsubscribe();
    if (this.appConfig.get('isRequestEncrypted')) {
      // console.log(data);
      return this.encrypt(data);
    } else {
      return { ...data };
    }
  }

  encryptFormDataRequest(data: any) {
    const formData: any = data.formData;
    let requestdata: any = data.requestdata;
    // this.browserToken$
    //   .subscribe((token) => {
    //     if (token) {
    //       requestdata={...requestdata,browserToken: token};
    //     }
    //   })
    //   .unsubscribe();
    const token = dayjs().format('YYYYMMDDHHmmss');
    requestdata = {
      ...data.requestdata,
      browserToken: token,
    };

    this.user$
      .subscribe((userInfo) => {
        if (userInfo) {
          requestdata = { ...requestdata, userInfo };
        }
      })

      .unsubscribe();
    // requestdata = {
    //           ...requestdata,
    //       };
    formData.append('requestData', JSON.stringify(requestdata));
    formData.append('fileExtension', data.requestdata.data.fileExtension);
    formData.append('actionFlag', data.requestdata.data.actionFlag);
    formData.append('fileName', data.requestdata.data.fileName);

    // if (process.env['TZ_UM_REQ_ENCRYPT']) {
    //   const encryptedData = this.encrypt(requestdata);
    //   formData.append('iv', encryptedData['iv']);
    //   formData.append('salt', encryptedData['tag']);
    //   formData.append('data', encryptedData['requestBody']);
    //   formData.append('requestData', JSON.stringify(encryptedData));
    // } else {
    // formData.append('iv', '');
    // formData.append('salt', '');
    //   formData.append("requestData", JSON.stringify({
    //     userInfo: {
    //         appName: requestdata.userInfo.appName,
    //         userName: requestdata.userInfo.userName,
    //         userRole: requestdata.userInfo.userRole,
    //         accessToken: requestdata.userInfo.accessToken,
    //         userId: requestdata.userInfo.userId
    //     },
    //     data: {
    //         fileName: requestdata.fileName,
    //         actionFlag: requestdata.actionFlag,
    //         fileExtension: requestdata.fileExtension
    //     }
    // }));
    // formData.append('userId',requestdata.userInfo.userId);
    // formData.append('userName',requestdata.userInfo.userName);
    // formData.append('userRole',requestdata.userInfo.userRole);
    // formData.append('accessToken',requestdata.userInfo.accessToken);
    // formData.append('appName',requestdata.userInfo.appName);
    // formData.append('requestData',requestdata);

    // formData.append('messageType',requestdata.messageType);
    // formData.append('name',requestdata.name);
    // formData.append('action',requestdata.action);
    // formData.append('transactionType',requestdata.transactionType);
    // }

    return formData;
  }
  //   encryptFormDataRequest(formData: any) {
  //     const token = dayjs().format('YYYYMMDDHHmmss');

  //     let requestdata: any = {
  //         browserToken: token
  //     };

  //     // Get user info
  //     this.user$
  //         .subscribe((userInfo) => {
  //             if (userInfo) {
  //                 requestdata = { ...requestdata, userInfo };
  //             }
  //         })
  //         .unsubscribe();

  //     // Now get fileName from formData
  //     // const file = formData.get('file') as File;

  //     // let fileName = '';
  //     // if (file && file.name) {
  //     //     fileName = file.name;
  //     // }

  //     // Now prepare your data
  //     const data = {
  //         fileName: 'fileName',
  //         actionFlag: 'uploadToCreate',
  //         fileExtension: '.xlsx'
  //     };

  //     // Add data to requestdata
  //     requestdata = {
  //         ...requestdata,
  //         data: data
  //     };

  //     // Now clear the extra fields — remove fileName/actionFlag/fileExtension from FormData if they exist
  //     // formData.delete('fileName');
  //     // formData.delete('actionFlag');
  //     // formData.delete('fileExtension');

  //     // Append requestData as string
  //     formData.append(
  //         'requestData',
  //         JSON.stringify({
  //             userInfo: requestdata.userInfo,
  //             data: requestdata.data
  //         })
  //     );

  //     return formData;
  // }

  encrypt(plainText: string | undefined) {
    const ivtemp = forge.random.getBytesSync(16);
    const iv = forge.util.bytesToHex(ivtemp);
    const datas = JSON.stringify(plainText);
    const key = 'lzbmDmAQdbYtPnahuVkeOWYbHfdSzy8V';
    const cipher = forge.cipher.createCipher('AES-GCM', key);
    cipher.start({
      iv: iv,
      additionalData: 'nvn',
      tagLength: 128,
    });
    cipher.update(forge.util.createBuffer(datas, 'utf8'));
    cipher.finish();
    const encrypted = cipher.output;
    const encodedB64 = forge.util.encode64(encrypted.data);
    const tag = cipher.mode.tag;
    const tagB64 = forge.util.encode64(tag.data);
    const trasmitmsg = encodedB64;
    return { iv: iv, requestBody: trasmitmsg, tag: tagB64 };
  }

  decryptApiResponse(data: any) {
    if (data.responseBody !== null && this.appConfig.get('isResponseEncrypted')) {
      return this.decrypt(data.iv, data.responseBody, data.tag);
    } else {
      // console.log('RESPONSE::::::::::>', data);
      return JSON.stringify(data);
    }
  }

  decrypt(iv: string, transmitMsg: string, tag: string) {
    const key = 'lzbmDmAQdbYtPnahuVkeOWYbHfdSzy8V';
    const keyString = key;
    const ivString = iv;
    const ivBytes = forge.util.createBuffer(ivString, 'utf8').getBytes();
    const additionalData = forge.util.createBuffer(tag, 'utf8').getBytes();
    const tagBytes = forge.util.createBuffer(atob(tag));
    const decipher = forge.cipher.createDecipher('AES-GCM', keyString);
    decipher.start({
      iv: ivBytes,
      additionalData: additionalData,
      tag: tagBytes,
      tagLength: 128,
    });
   decipher.update(forge.util.createBuffer(forge.util.decode64(transmitMsg)));
    decipher.finish();
    const decrypted = decipher.output;
    return decrypted.data;
  }
}
