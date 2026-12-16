import { Box, Container, CssBaseline, Typography } from '@mui/material';

export function App() {
  return (
    <>
      <CssBaseline />
      <Container maxWidth="md">
        <Box
          component="main"
          sx={{
            py: 8,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 2
          }}
        >
          <Typography variant="h4" component="h1">
            React Material Starter
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Milestone 1 toolchain scaffold ready.
          </Typography>
        </Box>
      </Container>
    </>
  );
}
