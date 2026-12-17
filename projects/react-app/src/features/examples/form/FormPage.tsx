import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Container from '@mui/material/Container';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Slider from '@mui/material/Slider';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import { notifyInfo } from '../../../core/notifications/notificationsSlice';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import {
  createEmptyFormData,
  resetForm,
  selectFormState,
  updateForm
} from './formSlice';
import type { ExampleFormData } from './formSlice';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export function FormPage() {
  const dispatch = useAppDispatch();
  const storedFormState = useAppSelector(selectFormState);
  const { t } = useTranslation();

  const [values, setValues] = useState<ExampleFormData>(() => ({
    ...createEmptyFormData(),
    ...storedFormState.form
  }));
  const [touched, setTouched] = useState<FormTouchedState>(INITIAL_TOUCHED);
  const [submitted, setSubmitted] = useState(false);

  const applyChange = (patch: Partial<ExampleFormData>) => {
    const nextValues: ExampleFormData = { ...values, ...patch };
    setValues(nextValues);
    if (nextValues.autosave) {
      dispatch(updateForm({ form: nextValues }));
    }
  };

  const usernameError =
    values.username.trim().length === 0
      ? `${t('anms.examples.form.placeholder1')} ${t('anms.examples.form.error1')}`
      : undefined;

  const passwordError =
    values.password.length === 0
      ? `${t('anms.examples.form.placeholder2')} ${t('anms.examples.form.error1')}`
      : undefined;

  const emailError =
    values.email.trim().length === 0
      ? `${t('anms.examples.form.placeholder3')} ${t('anms.examples.form.error1')}`
      : !EMAIL_PATTERN.test(values.email.trim())
        ? `${t('anms.examples.form.placeholder3')} ${t('anms.examples.form.error2')}`
        : undefined;

  const birthdayError =
    values.birthday.trim().length === 0
      ? `${t('anms.examples.form.placeholder5')} ${t('anms.examples.form.error1')}`
      : undefined;

  const descriptionError =
    values.description.length === 0
      ? `${t('anms.examples.form.placeholder4')} ${t('anms.examples.form.error1')}`
      : values.description.length < 10
        ? `${t('anms.examples.form.placeholder4')} ${t('anms.examples.form.error3')} 10`
        : values.description.length > 1000
          ? `${t('anms.examples.form.placeholder4')} ${t('anms.examples.form.error4')} 1000`
          : undefined;

  const isFormValid =
    !usernameError &&
    !passwordError &&
    !emailError &&
    !birthdayError &&
    !descriptionError;

  const handleSave = () => {
    dispatch(updateForm({ form: values }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!isFormValid) {
      return;
    }
    handleSave();
    const prefix = values.requestGift
      ? t('anms.examples.form.text4')
      : t('anms.examples.form.text5');
    dispatch(notifyInfo(`${prefix} : ${t('anms.examples.form.text6')}`));
  };

  const handleReset = () => {
    setValues(createEmptyFormData());
    setTouched(INITIAL_TOUCHED);
    setSubmitted(false);
    dispatch(resetForm());
  };

  return (
    <Container maxWidth="lg" sx={{ pb: 4 }}>
      <RtlBox>
        <Typography
          variant="h4"
          component="h1"
          className="main-heading"
          sx={{
            textTransform: 'uppercase',
            fontWeight: 400,
            fontSize: '2rem',
            mt: 2,
            mb: 3
          }}
        >
          {t('anms.examples.form.title')}
        </Typography>

        <Box component="form" noValidate onSubmit={handleSubmit}>
          <Grid container sx={{ justifyContent: 'center' }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2
                    }}
                  >
                    <Typography
                      variant="h5"
                      component="h2"
                      sx={{ fontWeight: 400 }}
                    >
                      {t('anms.examples.form.subtitle1')}
                    </Typography>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={values.autosave}
                          onChange={(event) =>
                            applyChange({ autosave: event.target.checked })
                          }
                        />
                      }
                      label={t('anms.examples.form.autosave')}
                    />
                  </Box>

                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid
                      size={{ xs: 12, sm: 6 }}
                      className={ROUTE_ANIMATIONS_ELEMENTS}
                    >
                      <TextField
                        id="form-username"
                        label={t('anms.examples.form.placeholder1')}
                        variant="standard"
                        fullWidth
                        value={values.username}
                        onChange={(event) =>
                          applyChange({ username: event.target.value })
                        }
                        onBlur={() =>
                          setTouched((prev) => ({ ...prev, username: true }))
                        }
                        error={Boolean(
                          (touched.username || submitted) && usernameError
                        )}
                        helperText={
                          touched.username || submitted
                            ? usernameError
                            : undefined
                        }
                      />
                    </Grid>
                    <Grid
                      size={{ xs: 12, sm: 6 }}
                      className={ROUTE_ANIMATIONS_ELEMENTS}
                    >
                      <TextField
                        id="form-password"
                        label={t('anms.examples.form.placeholder2')}
                        type="password"
                        variant="standard"
                        fullWidth
                        value={values.password}
                        onChange={(event) =>
                          applyChange({ password: event.target.value })
                        }
                        onBlur={() =>
                          setTouched((prev) => ({ ...prev, password: true }))
                        }
                        error={Boolean(
                          (touched.password || submitted) && passwordError
                        )}
                        helperText={
                          touched.password || submitted
                            ? passwordError
                            : undefined
                        }
                      />
                    </Grid>
                  </Grid>

                  <Box sx={{ mb: 2 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
                    <TextField
                      id="form-email"
                      label={t('anms.examples.form.placeholder3')}
                      type="email"
                      variant="standard"
                      fullWidth
                      value={values.email}
                      onChange={(event) =>
                        applyChange({ email: event.target.value })
                      }
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, email: true }))
                      }
                      error={Boolean(
                        (touched.email || submitted) && emailError
                      )}
                      helperText={
                        touched.email || submitted ? emailError : undefined
                      }
                    />
                  </Box>

                  <Box sx={{ mb: 2 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
                    <TextField
                      id="form-birthday"
                      label={t('anms.examples.form.placeholder5')}
                      type="text"
                      variant="standard"
                      fullWidth
                      value={values.birthday}
                      onChange={(event) =>
                        applyChange({ birthday: event.target.value })
                      }
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, birthday: true }))
                      }
                      error={Boolean(
                        (touched.birthday || submitted) && birthdayError
                      )}
                      helperText={
                        touched.birthday || submitted
                          ? birthdayError
                          : undefined
                      }
                    />
                  </Box>

                  <Box sx={{ mb: 2 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
                    <TextField
                      id="form-description"
                      label={t('anms.examples.form.placeholder4')}
                      variant="standard"
                      fullWidth
                      multiline
                      minRows={3}
                      maxRows={10}
                      value={values.description}
                      onChange={(event) =>
                        applyChange({ description: event.target.value })
                      }
                      onBlur={() =>
                        setTouched((prev) => ({ ...prev, description: true }))
                      }
                      error={Boolean(
                        (touched.description || submitted) && descriptionError
                      )}
                      helperText={
                        (touched.description || submitted) && descriptionError
                          ? descriptionError
                          : `${values.description.length} / 1000`
                      }
                    />
                  </Box>

                  <Box sx={{ mb: 2 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
                    <Typography
                      component="label"
                      id="form-rating-label"
                      variant="body2"
                      sx={{ display: 'block', mb: 1 }}
                    >
                      {t('anms.examples.form.text2')}
                    </Typography>
                    <Slider
                      aria-labelledby="form-rating-label"
                      min={1}
                      max={10}
                      step={1}
                      marks
                      valueLabelDisplay="auto"
                      value={values.rating}
                      onChange={(_event, nextValue) => {
                        if (typeof nextValue === 'number') {
                          applyChange({ rating: nextValue });
                        }
                      }}
                    />
                  </Box>

                  <Box sx={{ mb: 3 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={values.requestGift}
                          onChange={(event) =>
                            applyChange({ requestGift: event.target.checked })
                          }
                        />
                      }
                      label={t('anms.examples.form.text1')}
                    />
                  </Box>

                  <Box
                    className="buttons"
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 2
                    }}
                  >
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      className={ROUTE_ANIMATIONS_ELEMENTS}
                    >
                      {t('anms.examples.form.send')}
                    </Button>
                    <Button
                      type="button"
                      variant="contained"
                      color="secondary"
                      disabled={values.autosave}
                      className={ROUTE_ANIMATIONS_ELEMENTS}
                      onClick={handleSave}
                    >
                      {t('anms.examples.form.save')}
                    </Button>
                    <Button
                      type="button"
                      variant="contained"
                      color="inherit"
                      className={ROUTE_ANIMATIONS_ELEMENTS}
                      onClick={handleReset}
                    >
                      {t('anms.examples.form.reset')}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </RtlBox>
    </Container>
  );
}
