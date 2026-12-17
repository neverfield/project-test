import { faGithub, faMediumM } from '@fortawesome/free-brands-svg-icons';
import { faBook } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/animations';
import { RtlBox } from '../../core/i18n/RtlBox';
import { features } from './featureListData';

export function FeatureListPage() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <RtlBox sx={{ mb: 2.5 }}>
        <Typography
          variant="h4"
          component="h1"
          className="main-heading"
          sx={{ textTransform: 'uppercase', fontWeight: 400 }}
        >
          {t('anms.features.title')}
        </Typography>
      </RtlBox>

      <Grid container spacing={2.5} sx={{ alignItems: 'flex-end' }}>
        {features.map((feature) => {
          const featureName = t(feature.name);
          return (
            <Grid
              key={feature.name}
              size={{ xs: 12, md: 6, lg: 4 }}
              className={ROUTE_ANIMATIONS_ELEMENTS}
            >
              <Card sx={{ mb: 0.5 }}>
                <CardContent sx={{ pb: 1 }}>
                  <Box
                    sx={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      mb: 1
                    }}
                  >
                    <Typography variant="h6" component="h2">
                      {featureName}
                    </Typography>
                    {feature.version ? (
                      <Box
                        component="code"
                        sx={{
                          fontSize: '10px',
                          flexShrink: 0
                        }}
                      >
                        {feature.version}
                      </Box>
                    ) : null}
                  </Box>
                  <RtlBox>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ minHeight: { xs: 'auto', sm: 60 } }}
                    >
                      {t(feature.description)}
                    </Typography>
                  </RtlBox>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 1.5, pt: 0 }}>
                  {feature.github ? (
                    <IconButton
                      component="a"
                      href={feature.github}
                      rel="noopener noreferrer"
                      target="_blank"
                      color="inherit"
                      aria-label={`${featureName} GitHub`}
                      size="small"
                    >
                      <FontAwesomeIcon icon={faGithub} />
                    </IconButton>
                  ) : null}
                  <Button
                    component="a"
                    href={feature.documentation}
                    rel="noopener noreferrer"
                    target="_blank"
                    color="inherit"
                    size="small"
                    startIcon={<FontAwesomeIcon icon={faBook} />}
                    sx={{ textTransform: 'none' }}
                  >
                    {t('anms.features.documentation')}
                  </Button>
                  {feature.medium ? (
                    <Button
                      component="a"
                      href={feature.medium}
                      rel="noopener noreferrer"
                      target="_blank"
                      color="inherit"
                      size="small"
                      startIcon={<FontAwesomeIcon icon={faMediumM} />}
                      sx={{ textTransform: 'none' }}
                    >
                      {t('anms.features.guide')}
                    </Button>
                  ) : null}
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
}
