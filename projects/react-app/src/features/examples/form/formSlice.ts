import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export const FORM_KEY = 'EXAMPLES.FORM';

export interface ExampleFormData {
  autosave: boolean;
  username: string;
  password: string;
  email: string;
  description: string;
  requestGift: boolean;
  birthday: string;
  rating: number;
}

export interface FormState {
  form: ExampleFormData;
}

export function createEmptyFormData(): ExampleFormData {
  return {
    autosave: false,
    username: '',
    password: '',
    email: '',
    description: '',
    requestGift: false,
    birthday: '',
    rating: 0
  };
}

export const initialFormState: FormState = {
  form: createEmptyFormData()
};

const formSlice = createSlice({
  name: 'form',
  initialState: initialFormState,
  reducers: {
    updateForm(state, action: PayloadAction<{ form: ExampleFormData }>) {
      const next = action.payload.form;
      state.form = {
        ...next,
        password: '*'.repeat((next.password ?? '').length)
      };
    },
    resetForm() {
      return { form: createEmptyFormData() };
    }
  }
});

export const { updateForm, resetForm } = formSlice.actions;

export const formReducer = formSlice.reducer;

export const selectFormState = (state: {
  examples: { form: FormState };
}): FormState => state.examples.form;
