import { faMediumM } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/animations';
import { env } from '../../core/config/env';
import { RtlBox } from '../../core/i18n/RtlBox';
import { contributors } from './contributors';

const BLOG_LINKS = [
  {
    label: 'Material Theming',
    href: 'https://medium.com/@tomastrajan/the-complete-guide-to-angular-material-themes-4d165a9d24d1'
  },
  {
    label: 'Angular Cli Tips',
    href: 'https://medium.com/@tomastrajan/6-best-practices-pro-tips-for-angular-cli-better-developer-experience-7b328bc9db81'
  },
  {
    label: 'Ngrx Typescript Tips',
    href: 'https://medium.com/@tomastrajan/object-assign-vs-object-spread-in-angular-ngrx-reducers-3d62ecb4a4b0'
  },
  {
    label: 'App Loading Style',
    href: 'https://medium.com/@tomastrajan/how-to-style-angular-application-loading-with-angular-cli-like-a-boss-cdd4f5358554'
  }
] as const;

export function AboutPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const bgDefault = theme.palette.background.default;

  return (
    <Box>
      <Box
        className="background"
        sx={{
          pt: { xs: 5, sm: 10 },
          position: 'relative',
          color: theme.palette.text.primary,
          backgroundColor: bgDefault,
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${env.introBg})`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center top',
            backgroundSize: 'cover',
            opacity: 0.7,
            zIndex: 0
          }
        }}
      >
        <Box
          className="gradient"
          sx={{
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '51%',
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(to bottom, ${alpha(bgDefault, 0)} 0%, ${bgDefault} 100%)`,
              zIndex: 0
            }
          }}
        >
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Typography
              variant="h2"
              component="h1"
              sx={{
                textAlign: 'center',
                fontSize: { xs: '2.25rem', sm: '3rem' },
                fontWeight: 400,
                textTransform: 'uppercase',
                lineHeight: 1.15
              }}
            >
              {t('anms.title.long')}
            </Typography>

            <Box
              className="actions"
              sx={{
                textAlign: 'center',
                my: { xs: 5, md: 6 },
                mx: { xs: 0, md: 6 },
                position: 'relative',
                zIndex: 1
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 1.25
                }}
              >
                <Button
                  component={Link}
                  to="/feature-list"
                  variant="contained"
                  color="primary"
                  className={`actions-main ${ROUTE_ANIMATIONS_ELEMENTS}`}
                  sx={{
                    textTransform: 'uppercase',
                    px: 3,
                    py: 0.75,
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  {t('anms.menu.features')}
                </Button>
                <Button
                  component={Link}
                  to="/examples"
                  variant="contained"
                  color="secondary"
                  className={`actions-main ${ROUTE_ANIMATIONS_ELEMENTS}`}
                  sx={{
                    textTransform: 'uppercase',
                    px: 3,
                    py: 0.75,
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  {t('anms.menu.examples')}
                </Button>
                <Button
                  component={Link}
                  to="/settings"
                  variant="contained"
                  color="error"
                  className={`actions-main ${ROUTE_ANIMATIONS_ELEMENTS}`}
                  sx={{
                    textTransform: 'uppercase',
                    px: 3,
                    py: 0.75,
                    width: { xs: '100%', sm: 'auto' }
                  }}
                >
                  {t('anms.about.change-theme')}
                </Button>
                <Box
                  component="a"
                  href="https://www.buymeacoffee.com/tomastrajan"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ display: 'inline-flex', alignItems: 'center' }}
                >
                  <Box
                    component="img"
                    className={ROUTE_ANIMATIONS_ELEMENTS}
                    src="https://cdn.buymeacoffee.com/buttons/v2/default-red.png"
                    alt="Buy Me A Coffee"
                    height={42}
                    loading="lazy"
                    sx={{ display: 'block' }}
                  />
                </Box>
              </Box>

              <Box
                component="span"
                className={ROUTE_ANIMATIONS_ELEMENTS}
                sx={{
                  display: 'inline-block',
                  fontWeight: 'bold',
                  pt: 2.5,
                  pb: 3,
                  px: 1.25
                }}
              >
                {t('anms.about.check-blogs')}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 1.25
                }}
              >
                {BLOG_LINKS.map((blog) => (
                  <Button
                    key={blog.label}
                    component="a"
                    href={blog.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    color="inherit"
                    className={ROUTE_ANIMATIONS_ELEMENTS}
                    startIcon={<FontAwesomeIcon icon={faMediumM} />}
                    sx={{
                      textTransform: 'none',
                      backgroundColor: theme.palette.background.paper,
                      color: theme.palette.text.primary,
                      width: { xs: '100%', sm: 'auto' },
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover
                      }
                    }}
                  >
                    {blog.label}
                  </Button>
                ))}
              </Box>
            </Box>

            <Box
              className={`get-started ${ROUTE_ANIMATIONS_ELEMENTS}`}
              sx={{
                maxWidth: 700,
                mx: 'auto',
                py: 5,
                letterSpacing: '0.01px',
                overflowWrap: 'break-word',
                position: 'relative',
                zIndex: 1
              }}
            >
              <RtlBox>
                <Typography
                  variant="h5"
                  component="h2"
                  sx={{
                    fontSize: '1.5em',
                    textTransform: 'uppercase',
                    fontWeight: 400,
                    mb: 2
                  }}
                >
                  {t('anms.about.get-started')}
                </Typography>
              </RtlBox>
              <Box
                sx={{
                  '& code': {
                    fontSize: '0.9em',
                    display: 'inline-block',
                    wordWrap: 'break-word',
                    whiteSpace: 'normal',
                    mb: 1.25
                  }
                }}
              >
                <code>
                  git clone
                  https://github.com/tomastrajan/angular-ngrx-material-starter.git
                  new-project
                </code>
                <br />
                <code>cd new-project</code>
                <br />
                <code>npm install</code>
                <br />
                <code>npm start</code>
              </Box>
            </Box>
          </Container>
        </Box>
      </Box>

      <Container maxWidth="lg">
        <Box
          className={`follow-releases ${ROUTE_ANIMATIONS_ELEMENTS}`}
          sx={{ maxWidth: 700, mx: 'auto', mb: 7.5 }}
        >
          <RtlBox>
            <Typography
              variant="h5"
              component="h2"
              sx={{
                fontSize: '1.5em',
                textTransform: 'uppercase',
                fontWeight: 400,
                mb: 2
              }}
            >
              {t('anms.about.get-notified.title')}
            </Typography>
            <Typography
              component="p"
              sx={{
                lineHeight: '40px',
                backgroundColor: bgDefault,
                '& a': {
                  color: theme.palette.secondary.main,
                  borderBottom: '3px solid',
                  textDecoration: 'none',
                  '&:hover': {
                    color: theme.palette.secondary.dark
                  }
                }
              }}
            >
              {t('anms.about.get-notified.follow')}{' '}
              <a
                href="https://www.twitter.com/releasebutler"
                rel="noopener noreferrer"
                target="_blank"
              >
                Release Butler
              </a>{' '}
              {t('anms.about.get-notified.description')}
            </Typography>
          </RtlBox>

          <Box
            component="img"
            src={env.releaseButler}
            alt="Release Butler tweet example"
            sx={{
              display: 'block',
              maxWidth: { xs: '100%', md: '80%' },
              mx: 'auto',
              mt: 2.5,
              borderRadius: '5px',
              boxShadow:
                '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)'
            }}
          />
        </Box>
      </Container>

      <Container maxWidth="lg">
        <RtlBox
          className={`contributors ${ROUTE_ANIMATIONS_ELEMENTS}`}
          sx={{ maxWidth: 700, mx: 'auto', mb: 7.5 }}
        >
          <Typography
            variant="h5"
            component="h2"
            sx={{
              fontSize: '1.5em',
              textTransform: 'uppercase',
              fontWeight: 400,
              mb: 2
            }}
          >
            {t('anms.about.contributors.title')}
          </Typography>
          <Typography component="p" sx={{ mb: 1.5 }}>
            {t('anms.about.contributors.description1')}
          </Typography>
          <Typography component="p" sx={{ mb: 1.5 }}>
            {t('anms.about.contributors.description2')}
          </Typography>
          <Typography
            component="p"
            sx={{
              mb: 3,
              '& a': {
                color: theme.palette.secondary.main,
                borderBottom: '3px solid',
                textDecoration: 'none',
                '&:hover': {
                  color: theme.palette.secondary.dark
                }
              }
            }}
          >
            {t('anms.about.contributors.description3')}
            <a
              href="https://github.com/tomastrajan/angular-ngrx-material-starter/issues"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.about.contributors.issues')}
            </a>
            {t('anms.about.contributors.description4')}
            <a
              href="https://github.com/tomastrajan/angular-ngrx-material-starter/blob/master/CONTRIBUTING.md"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('anms.about.contributors.guide')}
            </a>
            ...
          </Typography>

          <Box
            className="contributors-wrapper"
            sx={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}
          >
            {contributors.map((contributor) => (
              <Box
                key={contributor.url}
                component="a"
                className="contributor"
                href={contributor.url}
                rel="noopener noreferrer"
                target="_blank"
                sx={{
                  m: 1,
                  width: 100,
                  display: 'inline-block',
                  textAlign: 'center',
                  textDecoration: 'none',
                  color: theme.palette.text.primary,
                  '&:hover': {
                    color: theme.palette.secondary.main
                  }
                }}
              >
                <Box
                  component="img"
                  src={contributor.avatar}
                  alt=""
                  loading="lazy"
                  sx={{
                    borderRadius: '50%',
                    width: 100,
                    height: 100,
                    objectFit: 'cover',
                    border: `5px solid ${bgDefault}`,
                    boxShadow:
                      '0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 1px 5px 0 rgba(0, 0, 0, 0.12)'
                  }}
                />
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    pt: 1.25,
                    lineHeight: '16px',
                    fontSize: '0.875rem'
                  }}
                >
                  {contributor.name}
                </Box>
              </Box>
            ))}
          </Box>
        </RtlBox>
      </Container>
    </Box>
  );
}
