import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCurrentRole, selectIsAuthenticated } from '../../+state/auth.selectors';
import { tap } from 'rxjs';


export const authGuard: CanActivateFn = (route, state) => {
  const store = inject(Store);
  const router: Router = inject(Router);
  let currentUser = ''

  return store.select(selectIsAuthenticated).pipe(
    tap((isAuthenticated) => {
      if (!isAuthenticated) {
        router.navigate(['/']);
        return false;
      }

      store.select(selectCurrentRole).subscribe((userRole)=> {
        if(userRole !== null){
          (currentUser = userRole)
        }})
      
      switch(currentUser){
        case 'TZ_UM-ADMIN':
          if(state.url !== '/admin/configuration' && state.url !== '/admin/file-history'){
            router.navigate(['/']);
            return false
          }
          break;
        
          case 'TZ_UM-MAKER':
            if(state.url === '/admin/configuration' || state.url === '/admin/file-history' || state.url === '/work-list'){
              router.navigate(['/']);
              return false
            }
            break;

            case 'TZ_UM-CHECKER':
              if(state.url === '/admin/configuration' || state.url === '/admin/file-history'){
                router.navigate(['/']);
                return false
              }
              break;

              case 'TZ_UM-READONLY':
                if(state.url !== '/swift-libraries'){
                  router.navigate(['/']);
                  return false
                }
                break;
      }
     return true;
    })
  );


};
