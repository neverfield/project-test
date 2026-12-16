import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  alpha,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useEffect, useRef, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../../core/animations/routeAnimations';
import { useAppDispatch, useAppSelector } from '../../../core/store/hooks';
import { selectStockMarket, stockMarketRetrieve } from './stockMarketSlice';

export default function StockMarketPage() {
  const { t } = useTranslation(['examples', 'main']);
  const dispatch = useAppDispatch();
  const stocks = useAppSelector(selectStockMarket);
  const initialSymbolRef = useRef(stocks.symbol);

  useEffect(() => {
    dispatch(stockMarketRetrieve({ symbol: initialSymbolRef.current }));
  }, [dispatch]);

  const handleSymbolChange = (event: ChangeEvent<HTMLInputElement>) => {
    dispatch(stockMarketRetrieve({ symbol: event.target.value }));
  };

  return (
    <Box data-testid="stock-market-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.examples.stocks.title')}
      </Typography>

      <Box
        className={ROUTE_ANIMATIONS_ELEMENTS}
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr',
            lg: '3fr 4fr 4fr'
          },
          gap: 4,
          alignItems: 'start'
        }}
      >
        <Box>
          <Box
            component="form"
            autoComplete="off"
            onSubmit={(event) => {
              event.preventDefault();
            }}
            sx={{ mb: 2 }}
          >
            <TextField
              fullWidth
              variant="standard"
              label={t('anms.examples.stocks.symbol')}
              value={stocks.symbol}
              onChange={handleSymbolChange}
              slotProps={{
                htmlInput: {
                  'data-testid': 'stock-symbol-input'
                }
              }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {t('anms.examples.stocks.description')} GOOGL, FB, AAPL, NVDA, AMZN,
            TWTR, SNAP, TSLA...
          </Typography>
        </Box>

        <Box>
          {stocks.loading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                py: 4
              }}
            >
              <CircularProgress
                data-testid="stock-loading-spinner"
                aria-label="Loading stock data"
              />
            </Box>
          ) : null}

          {stocks.stock ? (
            <Card data-testid="stock-card">
              <CardContent>
                <Box
                  data-testid="stock-title"
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 1,
                    mb: 0.75
                  }}
                >
                  <Typography
                    variant="h5"
                    component="h2"
                    sx={{ fontWeight: 500 }}
                  >
                    {stocks.stock.symbol}
                  </Typography>
                  <Typography variant="h5" component="span">
                    {stocks.stock.last} {stocks.stock.ccy}
                  </Typography>
                </Box>

                <Box
                  data-testid="stock-change"
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    color: stocks.stock.changeNegative
                      ? 'error.main'
                      : stocks.stock.changePositive
                        ? 'success.main'
                        : 'text.secondary',
                    mb: 2
                  }}
                >
                  {stocks.stock.changePositive ? (
                    <ArrowDropUpIcon
                      data-testid="stock-caret-up"
                      fontSize="small"
                    />
                  ) : null}
                  {stocks.stock.changeNegative ? (
                    <ArrowDropDownIcon
                      data-testid="stock-caret-down"
                      fontSize="small"
                    />
                  ) : null}
                  <Typography variant="subtitle2" component="span">
                    {stocks.stock.change} ({stocks.stock.changePercent}%)
                  </Typography>
                </Box>

                <Typography
                  variant="body1"
                  data-testid="stock-exchange"
                  sx={{ textAlign: 'center' }}
                >
                  {stocks.stock.exchange}
                </Typography>
              </CardContent>
            </Card>
          ) : null}

          {stocks.error ? (
            <Box
              data-testid="stock-error-state"
              sx={{
                textAlign: 'center',
                p: 2.5
              }}
            >
              <WarningAmberIcon
                color="error"
                sx={{ fontSize: 48, mb: 1.5 }}
                aria-hidden="true"
              />
              <Typography variant="body1" color="text.secondary">
                {t('anms.examples.stocks.error1')}{' '}
                <Box component="span" sx={{ fontWeight: 700 }}>
                  {stocks.symbol}
                </Box>{' '}
                {t('anms.examples.stocks.error2')}
              </Typography>
            </Box>
          ) : null}
        </Box>

        <Stack spacing={2} className={ROUTE_ANIMATIONS_ELEMENTS}>
          <Typography variant="body2" color="text.secondary">
            {t('anms.examples.stocks.text1')}{' '}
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
              HTTP
            </Box>{' '}
            {t('anms.examples.stocks.text2')}{' '}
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
              Redux Toolkit
            </Box>{' '}
            {t('anms.examples.stocks.text3')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('anms.examples.stocks.text4')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('anms.examples.stocks.text5')}{' '}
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
              cancelActiveListeners
            </Box>
            .
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('anms.examples.stocks.text6')}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}
