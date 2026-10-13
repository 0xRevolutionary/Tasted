import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import type { ReactNode } from 'react';

export type RoutePlaceholderProps = {
  readonly title: string;
  readonly description: ReactNode;
  readonly children?: ReactNode;
};

/**
 * Shared body for the placeholder routes. Deliberately not a design: page
 * designs arrive with the features, and this only proves the route renders
 * inside its layout.
 */
export const RoutePlaceholder = ({ title, description, children }: RoutePlaceholderProps) => (
  <Card>
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
    {children !== undefined ? <CardBody>{children}</CardBody> : null}
  </Card>
);
