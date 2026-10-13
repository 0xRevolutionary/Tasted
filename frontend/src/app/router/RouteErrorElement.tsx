import { ErrorMessage } from '@/components/feedback';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';

/**
 * Route-level error boundary, so a failed render or loader never shows a blank
 * page (docs/engineering/architecture/frontend.md:17).
 */
export const RouteErrorElement = () => {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'An unexpected error interrupted this route.';

  return <ErrorMessage message={message} />;
};
