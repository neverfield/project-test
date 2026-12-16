import { Box, Button, Paper, Typography } from '@mui/material';
import { Component, type ErrorInfo, type ReactNode } from 'react';

export interface AppErrorBoundaryProps {
  children: ReactNode;
  onError?: (error: Error, displayMessage: string) => void;
  isProduction?: boolean;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  displayMessage: string;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      displayMessage: ''
    };
  }

  static getDerivedStateFromError(): Partial<AppErrorBoundaryState> {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const isProd = this.props.isProduction ?? import.meta.env.PROD;
    const displayMessage = isProd
      ? 'An error occurred.'
      : 'An error occurred. See console for details.';

    this.setState({ displayMessage });
    console.error('Unhandled application error:', error, errorInfo);
    this.props.onError?.(error, displayMessage);
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false, displayMessage: '' });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Box
          role="alert"
          data-testid="error-boundary-fallback"
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '50vh',
            p: 3
          }}
        >
          <Paper
            elevation={3}
            sx={{ p: 4, maxWidth: 480, textAlign: 'center' }}
          >
            <Typography variant="h5" component="h1" gutterBottom color="error">
              Something went wrong
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {this.state.displayMessage || 'An error occurred.'}
            </Typography>
            <Button variant="contained" onClick={this.handleReset}>
              Try again
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}
