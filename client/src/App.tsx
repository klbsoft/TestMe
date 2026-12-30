import { AppProviders } from "./app/providers";
import { AppRouter } from "./app/router";
import { ErrorBoundary } from "./app/ErrorBoundary";
import Cat from "./features/cat/Cat";

export default function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppRouter />
        <Cat />
      </AppProviders>
    </ErrorBoundary>
  );
}