import { createAction, props } from '@ngrx/store';
import { MastersEntity } from './masters.models';

export const initMasters = createAction('[Masters Page] Init');

export const loadMastersSuccess = createAction(
  '[Masters/API] Load Masters Success',
  props<{ masters: MastersEntity[] }>()
);

export const loadMastersFailure = createAction(
  '[Masters/API] Load Masters Failure',
  props<{ error: any }>()
);
