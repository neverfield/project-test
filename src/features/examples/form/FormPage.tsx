import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import { useNotifications } from '../../../core/notifications/useNotifications';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import {
  defaultFormValues,
  formReset,
  formUpdate,
  selectFormState,
  type ExampleForm
} from './formSlice';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DESCRIPTION_MIN_LENGTH = 10;
const DESCRIPTION_MAX_LENGTH = 1000;

interface FormTouchedState {
  username: boolean;
  password: boolean;
  email: boolean;
  birthday: boolean;
  description: boolean;
}

const INITIAL_TOUCHED: FormTouchedState = {
  username: false,
  password: false,
  email: false,
  birthday: false,
  description: false
};

interface FormErrors {
  username?: string;
  password?: string;
  email?: string;
  birthday?: string;
  description?: string;
}

export default function FormPage() {
  const { t } = useTranslation(['examples', 'main']);
  const dispatch = useAppDispatch();
  const notifications = useNotifications();
  const persistedForm = useAppSelector(selectFormState).form;

  const [values, setValues] = useState<ExampleForm>(() => ({
    ...defaultFormValues,
    ...persistedForm
  }));
  const [touched, setTouched] = useState<FormTouchedState>(INITIAL_TOUCHED);
  const [submitted, setSubmitted] = useState(false);

  const computeErrors = (formValues: ExampleForm): FormErrors => {
    const errors: FormErrors = {};

    if (formValues.username.trim().length === 0) {
      errors.username = `${t('anms.examples.form.placeholder1')} ${t('anms.examples.form.error1')}`;
    }

    if (formValues.password.length === 0) {
      errors.password = `${t('anms.examples.form.placeholder2')} ${t('anms.examples.form.error1')}`;
    }

    const emailTrimmed = formValues.email.trim();
    if (emailTrimmed.length === 0) {
      errors.email = `${t('anms.examples.form.placeholder3')} ${t('anms.examples.form.error1')}`;
    } else if (!EMAIL_PATTERN.test(emailTrimmed)) {
      errors.email = `${t('anms.examples.form.placeholder3')} ${t('anms.examples.form.error2')}`;
    }

    if (formValues.birthday.trim().length === 0) {
      errors.birthday = `${t('anms.examples.form.placeholder5')} ${t('anms.examples.form.error1')}`;
    }

    if (formValues.description.length === 0) {
      errors.description = `${t('anms.examples.form.placeholder4')} ${t('anms.examples.form.error1')}`;
    } else if (formValues.description.length < DESCRIPTION_MIN_LENGTH) {
      errors.description = `${t('anms.examples.form.placeholder4')} ${t('anms.examples.form.error3')} ${String(DESCRIPTION_MIN_LENGTH)}`;
    } else if (formValues.description.length > DESCRIPTION_MAX_LENGTH) {
      errors.description = `${t('anms.examples.form.placeholder4')} ${t('anms.examples.form.error4')} ${String(DESCRIPTION_MAX_LENGTH)}`;
    }

    return errors;
  };

  const errors = computeErrors(values);
  const isValid = Object.keys(errors).length === 0;

  const updateField = <K extends keyof ExampleForm>(
    field: K,
    nextValue: ExampleForm[K]
  ) => {
    const nextValues: ExampleForm = {
      ...values,
      [field]: nextValue
    };
    setValues(nextValues);
    if (nextValues.autosave) {
      dispatch(formUpdate({ form: nextValues }));
    }
  };

  const handleSave = () => {
    dispatch(formUpdate({ form: values }));
    notifications.info(t('anms.examples.form.save'));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (!isValid) {
      return;
    }

    dispatch(formUpdate({ form: values }));
    const giftMessage = values.requestGift
      ? t('anms.examples.form.text4')
      : t('anms.examples.form.text5');
    notifications.info(`${giftMessage} : ${t('anms.examples.form.text6')}`);
  };

  const handleReset = () => {
    setValues({ ...defaultFormValues });
    setTouched(INITIAL_TOUCHED);
    setSubmitted(false);
    dispatch(formReset());
  };

  const showError = (field: keyof FormTouchedState): boolean =>
    Boolean((touched[field] || submitted) && errors[field]);

  return (
    <Box data-testid="form-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{
          textTransform: 'uppercase',
          fontWeight: 500,
          mb: 3,
          textAlign: 'center'
        }}
      >
        {t('anms.examples.form.title')}
      </Typography>

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ maxWidth: 720, mx: 'auto' }}
      >
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
                mb: 2.5
              }}
            >
              <Typography variant="h5" component="h2" sx={{ fontWeight: 500 }}>
                {t('anms.examples.form.subtitle1')}
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={values.autosave}
                    onChange={(event) => {
                      updateField('autosave', event.target.checked);
                    }}
                    slotProps={{
                      input: { 'aria-label': t('anms.examples.form.autosave') }
                    }}
                  />
                }
                label={t('anms.examples.form.autosave')}
              />
            </Box>

            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2.5
                }}
              >
                <TextField
                  fullWidth
                  required
                  variant="standard"
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  label={t('anms.examples.form.placeholder1')}
                  value={values.username}
                  onChange={(event) => {
                    updateField('username', event.target.value);
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, username: true }));
                  }}
                  error={showError('username')}
                  helperText={showError('username') ? errors.username : ' '}
                  slotProps={{
                    htmlInput: { 'data-testid': 'form-username-input' }
                  }}
                />

                <TextField
                  fullWidth
                  required
                  type="password"
                  variant="standard"
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  label={t('anms.examples.form.placeholder2')}
                  value={values.password}
                  onChange={(event) => {
                    updateField('password', event.target.value);
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, password: true }));
                  }}
                  error={showError('password')}
                  helperText={showError('password') ? errors.password : ' '}
                  slotProps={{
                    htmlInput: { 'data-testid': 'form-password-input' }
                  }}
                />
              </Box>

              <TextField
                fullWidth
                required
                type="email"
                variant="standard"
                className={ROUTE_ANIMATIONS_ELEMENTS}
                label={t('anms.examples.form.placeholder3')}
                value={values.email}
                onChange={(event) => {
                  updateField('email', event.target.value);
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, email: true }));
                }}
                error={showError('email')}
                helperText={showError('email') ? errors.email : ' '}
                slotProps={{
                  htmlInput: { 'data-testid': 'form-email-input' }
                }}
              />

              <TextField
                fullWidth
                required
                type="date"
                variant="standard"
                className={ROUTE_ANIMATIONS_ELEMENTS}
                label={t('anms.examples.form.placeholder5')}
                value={values.birthday}
                onChange={(event) => {
                  updateField('birthday', event.target.value);
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, birthday: true }));
                }}
                error={showError('birthday')}
                helperText={showError('birthday') ? errors.birthday : ' '}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { 'data-testid': 'form-birthday-input' }
                }}
              />

              <TextField
                fullWidth
                required
                multiline
                minRows={3}
                maxRows={10}
                variant="standard"
                className={ROUTE_ANIMATIONS_ELEMENTS}
                label={t('anms.examples.form.placeholder4')}
                value={values.description}
                onChange={(event) => {
                  updateField('description', event.target.value);
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, description: true }));
                }}
                error={showError('description')}
                helperText={
                  showError('description')
                    ? errors.description
                    : `${String(values.description.length)} / ${String(DESCRIPTION_MAX_LENGTH)}`
                }
                slotProps={{
                  htmlInput: {
                    maxLength: DESCRIPTION_MAX_LENGTH,
                    'data-testid': 'form-description-input'
                  }
                }}
              />

              <Box className={ROUTE_ANIMATIONS_ELEMENTS}>
                <Typography
                  id="form-rating-label"
                  variant="body2"
                  color="text.secondary"
                  gutterBottom
                >
                  {t('anms.examples.form.text2')}
                </Typography>
                <Slider
                  aria-labelledby="form-rating-label"
                  data-testid="form-rating-slider"
                  value={values.rating}
                  min={1}
                  max={10}
                  step={1}
                  marks
                  valueLabelDisplay="auto"
                  onChange={(_event, nextValue) => {
                    if (typeof nextValue === 'number') {
                      updateField('rating', nextValue);
                    }
                  }}
                />
              </Box>

              <FormControlLabel
                className={ROUTE_ANIMATIONS_ELEMENTS}
                control={
                  <Checkbox
                    checked={values.requestGift}
                    onChange={(event) => {
                      updateField('requestGift', event.target.checked);
                    }}
                    slotProps={{
                      input: { 'aria-label': t('anms.examples.form.text1') }
                    }}
                  />
                }
                label={t('anms.examples.form.text1')}
              />

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ pt: 1 }}
              >
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  data-testid="form-send-button"
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                >
                  {t('anms.examples.form.send')}
                </Button>
                <Button
                  type="button"
                  variant="contained"
                  color="secondary"
                  fullWidth
                  disabled={values.autosave}
                  data-testid="form-save-button"
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  onClick={handleSave}
                >
                  {t('anms.examples.form.save')}
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  fullWidth
                  data-testid="form-reset-button"
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  onClick={handleReset}
                >
                  {t('anms.examples.form.reset')}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
