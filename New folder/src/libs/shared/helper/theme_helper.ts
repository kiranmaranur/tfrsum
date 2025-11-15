export class ThemeHelper {
    static getAvatarColor(userRole: string) {
        switch (userRole) {
          case 'TZ_UM-ADMIN':
            return 'violet';
          case 'TZ_UM-MAKER':
            return 'green';
          case 'TZ_UM-READONLY':
            return 'maroon';
          case 'COMPLIANCE':
            return 'maroon';
          case 'TZ_UM-CHECKER':
            return 'orange';
          default:
            return 'violet';
        }
      }
}