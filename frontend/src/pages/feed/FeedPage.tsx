import { RoutePlaceholder } from '@/pages/RoutePlaceholder';

/**
 * Temporary feed route.
 *
 * The discovery feed is no longer owned by the Discovery service. This neutral
 * placeholder keeps `/discover` and the primary navigation working until the
 * feed owner publishes its page.
 */
export const FeedPage = () => (
  <RoutePlaceholder
    title="Discover"
    description="The feed is being moved to its own service. This screen will be replaced once that page is available."
  />
);
