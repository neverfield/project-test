import { describe, expect, it } from 'vitest';
import {
  defaultFormValues,
  formInitialState,
  formReducer,
  formReset,
  formUpdate,
  selectFormState,
  type ExampleForm
} from './formSlice';

describe('formSlice', () => {
  const sampleForm: ExampleForm = {
    autosave: true,
    username: 'jdoe',
    password: 'secret-password',
    email: 'jdoe@example.com',
    description: 'Testing reactive form reducer behavior',
    requestGift: true,
    birthday: '1992-07-19',
    rating: 8
  };

  it('returns the default initial state for unknown actions', () => {
    const state = formReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(formInitialState);
  });

  it('updates form fields and masks password with asterisks', () => {
    const state = formReducer(
      formInitialState,
      formUpdate({ form: sampleForm })
    );

    expect(state.form).toEqual({
      ...sampleForm,
      password: '*'.repeat(sampleForm.password.length)
    });
    expect(selectFormState({ examples: { form: state } })).toEqual(state);
  });

  it('resets form state back to empty defaults', () => {
    const populated = formReducer(
      formInitialState,
      formUpdate({ form: sampleForm })
    );
    const reset = formReducer(populated, formReset());

    expect(reset).toEqual({ form: defaultFormValues });
  });
});
