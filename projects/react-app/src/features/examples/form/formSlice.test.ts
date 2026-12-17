import { describe, expect, it } from 'vitest';

import { createAppStore } from '../../../core/store/store';
import {
  FORM_KEY,
  createEmptyFormData,
  formReducer,
  initialFormState,
  resetForm,
  updateForm
} from './formSlice';
import type { ExampleFormData, FormState } from './formSlice';

describe('formSlice', () => {
  it('masks password on updateForm and clears state on resetForm', () => {
    const sample: ExampleFormData = {
      autosave: false,
      username: 'tester',
      password: 'secret-value',
      email: 'tester@example.com',
      description: 'Valid description over ten chars.',
      requestGift: true,
      birthday: '1995-05-15T00:00:00.000Z',
      rating: 7
    };

    const updated = formReducer(initialFormState, updateForm({ form: sample }));
    expect(updated.form.username).toBe('tester');
    expect(updated.form.password).toBe('*'.repeat(sample.password.length));

    const reset = formReducer(updated, resetForm());
    expect(reset.form).toEqual(createEmptyFormData());
  });

  it('persists and hydrates ANMS-EXAMPLES.FORM via localStorage', () => {
    const store = createAppStore();
    store.dispatch(
      updateForm({
        form: {
          autosave: false,
          username: 'migration_tester',
          password: 'password123',
          email: 'tester@example.com',
          description: 'Golden fixture description with more than ten chars.',
          requestGift: true,
          birthday: '1995-05-15T00:00:00.000Z',
          rating: 5
        }
      })
    );

    const raw = window.localStorage.getItem(`ANMS-${FORM_KEY}`);
    expect(raw).not.toBeNull();
    const persisted = JSON.parse(raw ?? '{}') as FormState;
    expect(persisted.form.username).toBe('migration_tester');
    expect(persisted.form.requestGift).toBe(true);

    const hydratedStore = createAppStore();
    expect(hydratedStore.getState().examples.form.form.username).toBe(
      'migration_tester'
    );
    expect(hydratedStore.getState().examples.form.form.email).toBe(
      'tester@example.com'
    );
  });
});
