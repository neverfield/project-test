import {
  alpha,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardHeader,
  Link,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import { UserProvider } from './UserContext';
import { useUsers, type User } from './userStore';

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

interface UserTouchedState {
  username: boolean;
  name: boolean;
  surname: boolean;
}

const INITIAL_TOUCHED: UserTouchedState = {
  username: false,
  name: false,
  surname: false
};

function getInitials(name: string, surname: string): string {
  const first = name.trim().charAt(0).toUpperCase();
  const last = surname.trim().charAt(0).toUpperCase();
  return `${first}${last}` || '?';
}

function SimpleStateManagementContent() {
  const { t } = useTranslation(['examples', 'main']);
  const { users, addUser, updateUser, removeUser } = useUsers();

  const [formValues, setFormValues] = useState<UserFormValues>(EMPTY_USER_FORM);
  const [touched, setTouched] = useState<UserTouchedState>(INITIAL_TOUCHED);
  const [submitted, setSubmitted] = useState(false);

  const isEdit = formValues.id.length > 0;

  const getFieldError = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return t('anms.examples.simple-state-management.validator.required');
    }
    if (trimmed.length < MIN_FIELD_LENGTH) {
      return t('anms.examples.simple-state-management.validator.minlength', {
        minlength: MIN_FIELD_LENGTH
      });
    }
    return undefined;
  };

  const usernameError = getFieldError(formValues.username);
  const nameError = getFieldError(formValues.name);
  const surnameError = getFieldError(formValues.surname);

  const showUsernameError = Boolean(
    (touched.username || submitted) && usernameError
  );
  const showNameError = Boolean((touched.name || submitted) && nameError);
  const showSurnameError = Boolean(
    (touched.surname || submitted) && surnameError
  );

  const handleReset = () => {
    setFormValues(EMPTY_USER_FORM);
    setTouched(INITIAL_TOUCHED);
    setSubmitted(false);
  };

  const handleEditUser = (user: User) => {
    setFormValues({ ...user });
    setTouched(INITIAL_TOUCHED);
    setSubmitted(false);
  };

  const handleRemoveUser = (id: string) => {
    removeUser(id);
    if (formValues.id === id) {
      handleReset();
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (usernameError || nameError || surnameError) {
      return;
    }

    const cleaned = {
      username: formValues.username.trim(),
      name: formValues.name.trim(),
      surname: formValues.surname.trim()
    };

    if (isEdit) {
      updateUser({ id: formValues.id, ...cleaned });
    } else {
      addUser(cleaned);
    }

    handleReset();
  };

  return (
    <Box data-testid="simple-state-management-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.simple-state-management.title')}
      </Typography>

      <Box
        className={ROUTE_ANIMATIONS_ELEMENTS}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
          gap: 4,
          alignItems: 'start'
        }}
      >
        <Box>
          <Stack spacing={2} sx={{ mb: 3 }} data-testid="ssm-user-list">
            {users.map((user) => (
              <Card
                key={user.id}
                data-testid="ssm-user-card"
                className={ROUTE_ANIMATIONS_ELEMENTS}
                variant="outlined"
              >
                <CardHeader
                  avatar={
                    <Avatar
                      sx={(theme) => ({
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText
                      })}
                    >
                      {getInitials(user.name, user.surname)}
                    </Avatar>
                  }
                  title={`${user.name} ${user.surname}`}
                  subheader={`@${user.username}`}
                />
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => {
                      handleEditUser(user);
                    }}
                  >
                    {t(
                      'anms.examples.simple-state-management.form.edit.submit'
                    )}
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      handleRemoveUser(user.id);
                    }}
                  >
                    {t('anms.examples.crud.tooltip.delete')}
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Stack>

          <Typography
            variant="h5"
            component="h2"
            data-testid="ssm-form-heading"
            sx={{ fontWeight: 500, mb: 2 }}
          >
            {isEdit
              ? t('anms.examples.simple-state-management.form.edit.title')
              : t('anms.examples.simple-state-management.form.add.title')}
          </Typography>

          <Box
            component="form"
            noValidate
            data-testid="ssm-user-form"
            onSubmit={handleSubmit}
          >
            <Stack spacing={2}>
              <TextField
                fullWidth
                required
                variant="standard"
                label={t('anms.examples.simple-state-management.username')}
                value={formValues.username}
                onChange={(event) => {
                  setFormValues((prev) => ({
                    ...prev,
                    username: event.target.value
                  }));
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, username: true }));
                }}
                error={showUsernameError}
                helperText={showUsernameError ? usernameError : ' '}
                slotProps={{
                  htmlInput: { 'data-testid': 'ssm-username-input' }
                }}
              />

              <TextField
                fullWidth
                required
                variant="standard"
                label={t('anms.examples.simple-state-management.name')}
                value={formValues.name}
                onChange={(event) => {
                  setFormValues((prev) => ({
                    ...prev,
                    name: event.target.value
                  }));
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, name: true }));
                }}
                error={showNameError}
                helperText={showNameError ? nameError : ' '}
                slotProps={{
                  htmlInput: { 'data-testid': 'ssm-name-input' }
                }}
              />

              <TextField
                fullWidth
                required
                variant="standard"
                label={t('anms.examples.simple-state-management.surname')}
                value={formValues.surname}
                onChange={(event) => {
                  setFormValues((prev) => ({
                    ...prev,
                    surname: event.target.value
                  }));
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, surname: true }));
                }}
                error={showSurnameError}
                helperText={showSurnameError ? surnameError : ' '}
                slotProps={{
                  htmlInput: { 'data-testid': 'ssm-surname-input' }
                }}
              />

              <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  data-testid="ssm-submit-button"
                >
                  {isEdit
                    ? t(
                        'anms.examples.simple-state-management.form.edit.submit'
                      )
                    : t(
                        'anms.examples.simple-state-management.form.add.submit'
                      )}
                </Button>
                <Button
                  type="button"
                  color="error"
                  data-testid="ssm-reset-button"
                  onClick={handleReset}
                >
                  {t('anms.examples.simple-state-management.form.reset')}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Box>

        <Stack spacing={2} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.simple-state-management.text1')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.simple-state-management.text2')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.simple-state-management.text3')}{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              React Context + useReducer
            </Box>
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.simple-state-management.text4')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.simple-state-management.text5')}{' '}
            <Link
              href="https://react.dev/learn/scaling-up-with-reducer-and-context"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.examples.simple-state-management.text6')}
            </Link>
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('anms.examples.simple-state-management.text7')}{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              createContext
            </Box>{' '}
            &amp;{' '}
            <Box
              component="code"
              sx={(theme) => ({
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.common.white, 0.08)
                    : alpha(theme.palette.common.black, 0.06)
              })}
            >
              useReducer
            </Box>
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}

export default function SimpleStateManagementPage() {
  return (
    <UserProvider>
      <SimpleStateManagementContent />
    </UserProvider>
  );
}
