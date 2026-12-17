import {
  faCaretDown,
  faCaretUp,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useEffect, useRef } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/animations';
import { RtlBox } from '../../../core/i18n/RtlBox';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import { retrieveStock, selectStockMarket } from './stockMarketSlice';

export function StockMarketPage() {
  const dispatch = useAppDispatch();
  const stocks = useAppSelector(selectStockMarket);
  const theme = useTheme();
  const { t } = useTranslation();

  const initialSymbolRef = useRef(stocks.symbol);

  useEffect(() => {
    dispatch(retrieveStock({ symbol: initialSymbolRef.current }));
  }, [dispatch]);

  const handleSymbolChange = (event: ChangeEvent<HTMLInputElement>) => {
    dispatch(retrieveStock({ symbol: event.target.value }));
  };

  const handleSymbolKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement;
    if (target.value !== stocks.symbol) {
      dispatch(retrieveStock({ symbol: target.value }));
    }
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
          {t('anms.examples.stocks.title')}
        </Typography>
      </RtlBox>

      <Grid container spacing={4} className={ROUTE_ANIMATIONS_ELEMENTS}>
        <Grid size={{ xs: 12, md: 6, lg: 3 }}>
          <RtlBox>
            <Box
              component="form"
              autoComplete="off"
              onSubmit={(event) => event.preventDefault()}
              sx={{ mb: 2 }}
            >
              <TextField
                id="stock-symbol-input"
                label={t('anms.examples.stocks.symbol')}
                variant="standard"
                fullWidth
                value={stocks.symbol}
                onChange={handleSymbolChange}
                onKeyUp={handleSymbolKeyUp}
              />
            </Box>
            <Typography component="p" variant="body1">
              {t('anms.examples.stocks.description')} GOOGL, FB, AAPL, NVDA,
              AMZN, TWTR, SNAP, TSLA...
            </Typography>
          </RtlBox>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }} offset={{ lg: 1 }}>
          <RtlBox>
            {stocks.loading && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                <CircularProgress aria-label="Loading stock" />
              </Box>
            )}

            {stocks.stock && (
              <Card>
                <CardContent>
                  <Typography
                    variant="h5"
                    component="h2"
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      mb: 1
                    }}
                  >
                    {stocks.stock.symbol}{' '}
                    <span>
                      {stocks.stock.last} {stocks.stock.ccy}
                    </span>
                  </Typography>
                  <Typography
                    component="p"
                    className={
                      stocks.stock.changeNegative ? 'negative' : undefined
                    }
                    sx={{
                      color: stocks.stock.changeNegative
                        ? theme.palette.error.main
                        : '#3d8b40',
                      fontWeight: 500,
                      mb: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75
                    }}
                  >
                    {stocks.stock.changePositive && (
                      <FontAwesomeIcon icon={faCaretUp} />
                    )}
                    {stocks.stock.changeNegative && (
                      <FontAwesomeIcon icon={faCaretDown} />
                    )}
                    <span>
                      {stocks.stock.change} ({stocks.stock.changePercent}%)
                    </span>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stocks.stock.exchange}
                  </Typography>
                </CardContent>
              </Card>
            )}

            {stocks.error && (
              <Box
                component="p"
                className="error-state"
                sx={{
                  textAlign: 'center',
                  color: theme.palette.error.main,
                  py: 2
                }}
              >
                <FontAwesomeIcon icon={faExclamationTriangle} size="3x" />
                <br />
                <br />
                <span>
                  {t('anms.examples.stocks.error1')}{' '}
                  <Box
                    component="span"
                    className="symbol"
                    sx={{ fontWeight: 700 }}
                  >
                    {stocks.symbol}
                  </Box>{' '}
                  {t('anms.examples.stocks.error2')}
                </span>
              </Box>
            )}
          </RtlBox>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <RtlBox>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.stocks.text1')} <code>HTTP</code>{' '}
              {t('anms.examples.stocks.text2')} <code>@ngrx/effects</code>{' '}
              {t('anms.examples.stocks.text3')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.stocks.text4')}
            </Typography>
            <Typography component="p" sx={{ mb: 1.5 }}>
              {t('anms.examples.stocks.text5')} <code>.switchMap</code>.
            </Typography>
            <Typography component="p">
              {t('anms.examples.stocks.text6')}
            </Typography>
          </RtlBox>
        </Grid>
      </Grid>
    </Container>
  );
}
