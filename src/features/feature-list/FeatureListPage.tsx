import ArticleIcon from '@mui/icons-material/Article';
import GitHubIcon from '@mui/icons-material/GitHub';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import {
  alpha,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Container,
  IconButton,
  Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/routeAnimations';
import { FEATURES } from './featureListData';

export default function FeatureListPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" data-testid="feature-list-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.features.title')}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(3, 1fr)'
          },
          gap: 3
        }}
      >
        {FEATURES.map((feature) => {
          const title = feature.nameKey
            ? t(feature.nameKey)
            : (feature.name ?? '');

          return (
            <Card
              key={feature.id}
              data-testid={`feature-card-${feature.id}`}
              className={ROUTE_ANIMATIONS_ELEMENTS}
              elevation={2}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    mb: 1
                  }}
                >
                  <Typography variant="h6" component="h2">
                    {title}
                  </Typography>
                  {feature.version ? (
                    <Box
                      component="code"
                      data-testid={`feature-version-${feature.id}`}
                      sx={(theme) => ({
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 1,
                        color: theme.palette.text.secondary,
                        bgcolor:
                          theme.palette.mode === 'dark'
                            ? alpha(theme.palette.common.white, 0.08)
                            : alpha(theme.palette.common.black, 0.06),
                        flexShrink: 0
                      })}
                    >
                      {feature.version}
                    </Box>
                  ) : null}
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ minHeight: { sm: 48 } }}
                >
                  {t(feature.descriptionKey)}
                </Typography>
              </CardContent>

              <CardActions sx={{ px: 2, pb: 1.5, pt: 0, gap: 0.5 }}>
                {feature.github ? (
                  <IconButton
                    component="a"
                    href={feature.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    aria-label={`${title} GitHub`}
                  >
                    <GitHubIcon fontSize="small" />
                  </IconButton>
                ) : null}

                <Button
                  component="a"
                  href={feature.documentation}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  startIcon={<MenuBookIcon fontSize="small" />}
                >
                  {t('anms.features.documentation')}
                </Button>

                {feature.guide ? (
                  <Button
                    component="a"
                    href={feature.guide}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    startIcon={<ArticleIcon fontSize="small" />}
                  >
                    {t('anms.features.guide')}
                  </Button>
                ) : null}
              </CardActions>
            </Card>
          );
        })}
      </Box>
    </Container>
  );
}
