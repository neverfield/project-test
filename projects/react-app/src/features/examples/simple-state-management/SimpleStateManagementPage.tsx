import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import { useUsersModel } from './useUsersModel';
import type { User } from './useUsersModel';

const MIN_FIELD_LENGTH = 5;

interface UserFormValues {
  id: string;
  username: string;
  name: string;
  surname: string;
}

const EMPTY_USER_FORM: UserFormValues = {
  id: '',
  username: '',
  name: '',
  surname: ''
};

function getInitials(user: User): string {
  const first = user.name.trim().charAt(0).toUpperCase();
  const last = user.surname.trim().charAt(0).toUpperCase();
  return `${first}${last}` || user.username.charAt(0).toUpperCase();
}

export function SimpleStateManagementPage() {
  const { users, addUser, updateUser, removeUser } = useUsersModel();
  const { t } = useTranslation();

  const [formValues, setFormValues] = useState<UserFormValues>(EMPTY_USER_FORM);
  const [touched, setTouched] = useState({
    username: false,
    name: false,
    surname: false
  });
  const [submitted, setSubmitted] = useState(false);

  const isEdit = formValues.id.length > 0;

  const getFieldError = (value: string): string | undefined => {
    if (value.length === 0) {
      return t('anms.examples.simple-state-management.validator.required');
    }
    if (value.length < MIN_FIELD_LENGTH) {
      return t('anms.examples.simple-state-management.validator.minlength', {
        minlength: MIN_FIELD_LENGTH
      });
    }
    return undefined;
  };

  const usernameError = getFieldError(formValues.username);
  const nameError = getFieldError(formValues.name);
  const surnameError = getFieldError(formValues.surname);

  const handleReset = () => {
    setFormValues(EMPTY_USER_FORM);
    setTouched({ username: false, name: false, surname: false });
    setSubmitted(false);
  };

  const handleEditUser = (user: User) => {
    setFormValues({ ...user });
    setTouched({ username: false, name: false, surname: false });
    setSubmitted(false);
  };

  const handleRemoveUser = (id: string) => {
    removeUser(id);
    if (formValues.id === id) {
      handleReset();
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (usernameError || nameError || surnameError) {
      return;
    }

    if (isEdit) {
      updateUser({ ...formValues });
    } else {
      addUser({
        username: formValues.username,
        name: formValues.name,
        surname: formValues.surname
      });
    }
    handleReset();
  };

  return (
    <Container maxWidth="lg" sx={{ pb: 4 }}>
      <RtlBox sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          component="h1"
          className="main-heading"
          sx={{
            textTransform: 'uppercase',
            fontWeight: 400,
            fontSize: '2rem',
            mt: 2
          }}
        >
          {t('anms.examples.simple-state-management.title')}
        </Typography>
      </RtlBox>

      <Grid container spacing={4} className={ROUTE_ANIMATIONS_ELEMENTS}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <RtlBox>
            {users.map((user) => (
              <Card
                key={user.id}
                className={ROUTE_ANIMATIONS_ELEMENTS}
                sx={{ mb: 2 }}
              >
                <CardHeader
                  avatar={<Avatar>{getInitials(user)}</Avatar>}
                  title={`${user.name} ${user.surname}`}
                  subheader={`@${user.username}`}
                />
                <CardActions>
                  <Button size="small" onClick={() => handleEditUser(user)}>
                    Edit
                  </Button>
                  <Button
                    size="small"
                    onClick={() => handleRemoveUser(user.id)}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            ))}

            <Typography
              variant="h5"
              component="h2"
              sx={{ fontWeight: 400, mt: 3, mb: 2 }}
            >
              {isEdit
                ? t('anms.examples.simple-state-management.form.edit.title')
                : t('anms.examples.simple-state-management.form.add.title')}
            </Typography>

            <Box
              component="form"
              noValidate
              onSubmit={handleSubmit}
              onReset={(event) => {
                event.preventDefault();
                handleReset();
              }}
              sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              <TextField
                id="ssm-username-input"
                label={`${t('anms.examples.simple-state-management.username')}*`}
                variant="standard"
                fullWidth
                value={formValues.username}
                onChange={(event) =>
                  setFormValues((prev) => ({
                    ...prev,
                    username: event.target.value
                  }))
                }
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, username: true }))
                }
                error={Boolean(
                  (touched.username || submitted) && usernameError
                )}
                helperText={
                  touched.username || submitted ? usernameError : undefined
                }
              />

              <TextField
                id="ssm-name-input"
                label={`${t('anms.examples.simple-state-management.name')}*`}
                variant="standard"
                fullWidth
                value={formValues.name}
                onChange={(event) =>
                  setFormValues((prev) => ({
                    ...prev,
                    name: event.target.value
                  }))
                }
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                error={Boolean((touched.name || submitted) && nameError)}
                helperText={touched.name || submitted ? nameError : undefined}
              />

              <TextField
                id="ssm-surname-input"
                label={`${t('anms.examples.simple-state-management.surname')}*`}
                variant="standard"
                fullWidth
                value={formValues.surname}
                onChange={(event) =>
                  setFormValues((prev) => ({
                    ...prev,
                    surname: event.target.value
                  }))
                }
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, surname: true }))
                }
                error={Boolean((touched.surname || submitted) && surnameError)}
                helperText={
                  touched.surname || submitted ? surnameError : undefined
                }
              />

              <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
                <Button type="submit" variant="contained" color="primary">
                  {isEdit
                    ? t(
                        'anms.examples.simple-state-management.form.edit.submit'
                      )
                    : t(
                        'anms.examples.simple-state-management.form.add.submit'
                      )}
                </Button>
                <Button type="reset" color="error">
                  {t('anms.examples.simple-state-management.form.reset')}
                </Button>
              </Box>
            </Box>
          </RtlBox>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <RtlBox>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.simple-state-management.text1')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.simple-state-management.text2')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.simple-state-management.text3')}{' '}
              <code>@angular-extensions/model</code>
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.simple-state-management.text4')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.simple-state-management.text5')}{' '}
              <Link
                href="https://github.com/angular-extensions/model"
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('anms.examples.simple-state-management.text6')}
              </Link>
            </Typography>
            <Typography component="p">
              {t('anms.examples.simple-state-management.text7')}{' '}
              <code>ng add @angular-extensions/model</code> &amp;{' '}
              <code>
                ng g @angular-extensions/model:model examples/user --items
              </code>
            </Typography>
          </RtlBox>
        </Grid>
      </Grid>
    </Container>
  );
}
