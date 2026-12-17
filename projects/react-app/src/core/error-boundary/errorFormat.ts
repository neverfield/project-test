export function formatErrorNotificationMessage(isProduction: boolean): string {
  let displayMessage = 'An error occurred.';
  if (!isProduction) {
    displayMessage += ' See console for details.';
  }
  return displayMessage;
}
