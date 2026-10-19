import { Link } from 'react-router-dom';

export const Brand = ({ className }: { className?: string }) => (
  <Link
    to="/"
    className={
      className ??
      'font-display text-h3 font-bold tracking-tight text-content-primary transition-opacity hover:opacity-80'
    }
  >
    Tasted
  </Link>
);
