import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ExampleForm {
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
  form: ExampleForm;
}

export const FORM_STORAGE_KEY = 'EXAMPLES.FORM';

export const defaultFormValues: ExampleForm = {
  autosave: false,
  username: '',
  password: '',
  email: '',
  description: '',
  requestGift: false,
  birthday: '',
  rating: 0
};

export const formInitialState: FormState = {
  form: { ...defaultFormValues }
};

const formSlice = createSlice({
  name: 'form',
  initialState: formInitialState,
  reducers: {
    formUpdate(state, action: PayloadAction<{ form: ExampleForm }>) {
      const { form } = action.payload;
      state.form = {
        ...form,
        password: '*'.repeat(form.password.length)
      };
    },
    formReset() {
      return {
        form: { ...defaultFormValues }
      };
    }
  }
});

export const { formUpdate, formReset } = formSlice.actions;
export const formReducer = formSlice.reducer;

export interface FormSliceRootState {
  examples: {
    form: FormState;
  };
}

export const selectFormState = (state: FormSliceRootState): FormState =>
  state.examples.form;
