import { Outlet } from 'react-router-dom';

/** Layout for public/landing pages outside the authenticated app shell. */
export const PublicLayout = () => (
  <div className="flex min-h-dvh w-full flex-col bg-[#fafafa]">
    <Outlet />
  </div>
);
