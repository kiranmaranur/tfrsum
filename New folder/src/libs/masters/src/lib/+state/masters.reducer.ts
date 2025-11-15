import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as MastersActions from './masters.actions';
import { MastersEntity } from './masters.models';

export const MASTERS_FEATURE_KEY = 'masters';

export interface MastersState extends EntityState<MastersEntity> {
  selectedId?: string | number; // which Masters record has been selected
  loaded: boolean; // has the Masters list been loaded
  error?: string | null; // last known error (if any)
}

export interface MastersPartialState {
  readonly [MASTERS_FEATURE_KEY]: MastersState;
}

export const mastersAdapter: EntityAdapter<MastersEntity> =
  createEntityAdapter<MastersEntity>();

export const initialMastersState: MastersState = mastersAdapter.getInitialState(
  {
    // set initial required properties
    loaded: false,
  }
);

const reducer = createReducer(
  initialMastersState,
  on(MastersActions.initMasters, (state) => ({
    ...state,
    loaded: false,
    error: null,
  })),
  on(MastersActions.loadMastersSuccess, (state, { masters }) =>
    mastersAdapter.setAll(masters, { ...state, loaded: true })
  ),
  on(MastersActions.loadMastersFailure, (state, { error }) => ({
    ...state,
    error,
  }))
);

export function mastersReducer(
  state: MastersState | undefined,
  action: Action
) {
  return reducer(state, action);
}
