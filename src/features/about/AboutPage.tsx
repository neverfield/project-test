import ArticleIcon from '@mui/icons-material/Article';
import GroupsIcon from '@mui/icons-material/Groups';
import {
  alpha,
  Box,
  Button,
  Container,
  Link as MuiLink,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/routeAnimations';
import { resolveAssetUrl } from '../../core/router/basename';

const RESOURCE_LINKS = [
  {
    label: 'Material Theming',
    href: 'https://mui.com/material-ui/customization/theming/'
  },
  {
    label: 'React 19 Docs',
    href: 'https://react.dev/reference/react'
  },
  {
    label: 'Redux Toolkit',
    href: 'https://redux-toolkit.js.org/introduction/getting-started'
  },
  {
    label: 'Vite Guide',
    href: 'https://vite.dev/guide/'
  }
] as const;

const GET_STARTED_COMMANDS = [
  'git clone https://github.com/tomastrajan/angular-ngrx-material-starter.git new-project',
  'cd new-project',
  'npm install',
  'npm run dev'
] as const;

export default function AboutPage() {
  const { t } = useTranslation();
  const introBgUrl = resolveAssetUrl('assets/intro.jpg');
  const releaseButlerUrl = resolveAssetUrl('assets/release-butler.png');

  return (
    <Box data-testid="about-page" sx={{ mt: -3 }}>
      <Box
        sx={(theme) => ({
          position: 'relative',
          pt: { xs: 5, md: 10 },
          pb: { xs: 5, md: 7 },
          bgcolor: 'background.default',
          color: 'text.primary',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${introBgUrl})`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center top',
            backgroundSize: 'cover',
            opacity: theme.palette.mode === 'dark' ? 0.3 : 0.65,
            zIndex: 0
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '45%',
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(to bottom, ${alpha(theme.palette.background.default, 0)} 0%, ${theme.palette.background.default} 100%)`,
            zIndex: 0
          }
        })}
      >
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              textAlign: 'center',
              textTransform: 'uppercase',
              fontWeight: 500,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              mb: 4
            }}
          >
            {t('anms.title.long')}
          </Typography>

          <Box
            data-testid="about-actions"
            className="actions"
            sx={{ textAlign: 'center', mb: 5 }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ justifyContent: 'center', mb: 3 }}
            >
              <Button
                component={Link}
                to="/feature-list"
                variant="contained"
                color="primary"
                className={`actions-main ${ROUTE_ANIMATIONS_ELEMENTS}`}
                sx={{ px: 3, textTransform: 'uppercase' }}
              >
                {t('anms.menu.features')}
              </Button>
              <Button
                component={Link}
                to="/examples"
                variant="contained"
                color="secondary"
                className={`actions-main ${ROUTE_ANIMATIONS_ELEMENTS}`}
                sx={{ px: 3, textTransform: 'uppercase' }}
              >
                {t('anms.menu.examples')}
              </Button>
              <Button
                component={Link}
                to="/settings"
                variant="contained"
                color="error"
                className={`actions-main ${ROUTE_ANIMATIONS_ELEMENTS}`}
                sx={{ px: 3, textTransform: 'uppercase' }}
              >
                {t('anms.about.change-theme')}
              </Button>
            </Stack>

            <Typography
              variant="subtitle1"
              className={ROUTE_ANIMATIONS_ELEMENTS}
              sx={{ fontWeight: 700, mb: 2 }}
            >
              {t('anms.about.check-blogs')}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: 'wrap', justifyContent: 'center' }}
            >
              {RESOURCE_LINKS.map((item) => (
                <Button
                  key={item.label}
                  component="a"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  color="inherit"
                  size="small"
                  startIcon={<ArticleIcon fontSize="small" />}
                  className={ROUTE_ANIMATIONS_ELEMENTS}
                  sx={(theme) => ({
                    bgcolor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    '&:hover': {
                      bgcolor: theme.palette.action.hover
                    }
                  })}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>
          </Box>

          <Paper
            data-testid="about-get-started"
            className={`get-started ${ROUTE_ANIMATIONS_ELEMENTS}`}
            elevation={2}
            sx={{
              maxWidth: 700,
              mx: 'auto',
              p: { xs: 2.5, sm: 3.5 }
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 2 }}
            >
              {t('anms.about.get-started')}
            </Typography>
            <Stack spacing={1}>
              {GET_STARTED_COMMANDS.map((cmd) => (
                <Box
                  key={cmd}
                  component="code"
                  sx={(theme) => ({
                    display: 'block',
                    fontFamily: 'monospace',
                    fontSize: '0.9rem',
                    p: 1,
                    borderRadius: 1,
                    bgcolor:
                      theme.palette.mode === 'dark'
                        ? alpha(theme.palette.common.white, 0.06)
                        : alpha(theme.palette.common.black, 0.05),
                    overflowWrap: 'anywhere'
                  })}
                >
                  {cmd}
                </Box>
              ))}
            </Stack>
          </Paper>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 5 }}>
        <Box
          data-testid="about-follow-releases"
          className={`follow-releases ${ROUTE_ANIMATIONS_ELEMENTS}`}
          sx={{ maxWidth: 700, mx: 'auto', mb: 7 }}
        >
          <Typography
            variant="h5"
            component="h2"
            sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 2 }}
          >
            {t('anms.about.get-notified.title')}
          </Typography>
          <Typography variant="body1" sx={{ lineHeight: 1.8, mb: 3 }}>
            {t('anms.about.get-notified.follow')}{' '}
            <MuiLink
              href="https://www.twitter.com/releasebutler"
              target="_blank"
              rel="noopener noreferrer"
              color="secondary"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              Release Butler
            </MuiLink>{' '}
            {t('anms.about.get-notified.description')}
          </Typography>
          <Box
            component="img"
            src={releaseButlerUrl}
            alt="Release Butler tweet example"
            sx={{
              display: 'block',
              maxWidth: { xs: '100%', md: '80%' },
              height: 'auto',
              mx: 'auto',
              borderRadius: 1.5,
              boxShadow: 3
            }}
          />
        </Box>

        <Box
          data-testid="about-contributors"
          className={`contributors ${ROUTE_ANIMATIONS_ELEMENTS}`}
          sx={{ maxWidth: 700, mx: 'auto', mb: 4 }}
        >
          <Typography
            variant="h5"
            component="h2"
            sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 2 }}
          >
            {t('anms.about.contributors.title')}
          </Typography>
          <Typography variant="body1" sx={{ mb: 1.5 }}>
            {t('anms.about.contributors.description1')}
          </Typography>
          <Typography variant="body1" sx={{ mb: 1.5 }}>
            {t('anms.about.contributors.description2')}
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            {t('anms.about.contributors.description3')}
            <MuiLink
              href="https://github.com/tomastrajan/angular-ngrx-material-starter/issues"
              target="_blank"
              rel="noopener noreferrer"
              color="secondary"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              {t('anms.about.contributors.issues')}
            </MuiLink>
            {t('anms.about.contributors.description4')}
            <MuiLink
              href="https://github.com/tomastrajan/angular-ngrx-material-starter/blob/master/CONTRIBUTING.md"
              target="_blank"
              rel="noopener noreferrer"
              color="secondary"
              underline="hover"
              sx={{ fontWeight: 600 }}
            >
              {t('anms.about.contributors.guide')}
            </MuiLink>
            ...
          </Typography>
          <Button
            component="a"
            href="https://github.com/tomastrajan/angular-ngrx-material-starter/graphs/contributors"
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            color="secondary"
            startIcon={<GroupsIcon />}
          >
            {t('anms.about.contributors.title')}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
