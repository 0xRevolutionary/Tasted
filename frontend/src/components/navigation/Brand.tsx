import { Link } from 'react-router-dom';

export const Brand = ({ className }: { className?: string }) => (
  <div
    className={
      className ?? 'flex h-12 items-center overflow-y-hidden select-none'
    }
  >
    <img
      src="/tasted.svg"
      alt="Tasted"
      draggable={false}
      className="pointer-events-none h-32 w-auto max-w-none object-contain"
    />
  </div>
);
