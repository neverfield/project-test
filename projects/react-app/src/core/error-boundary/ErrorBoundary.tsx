import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

import { env } from '../config/env';
import { formatErrorNotificationMessage } from './errorFormat';

export interface ErrorBoundaryProps {
  children: ReactNode;
  onError?: (error: Error, displayMessage: string) => void;
  isProduction?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  displayMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      displayMessage: ''
    };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const isProduction = this.props.isProduction ?? env.production;
    const displayMessage = formatErrorNotificationMessage(isProduction);
    this.setState({ displayMessage });
    console.error(error, errorInfo);
    this.props.onError?.(error, displayMessage);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, displayMessage: '' });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      const message =
        this.state.displayMessage ||
        formatErrorNotificationMessage(
          this.props.isProduction ?? env.production
        );
      return (
        <Container maxWidth="sm" sx={{ py: 6 }}>
          <Paper elevation={3} sx={{ p: 4 }} role="alert">
            <Typography variant="h5" gutterBottom>
              {message}
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={this.handleReset}
              sx={{ mt: 2 }}
            >
              Try again
            </Button>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}
