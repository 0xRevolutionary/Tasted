import { Outlet } from 'react-router-dom';

/** Layout for the authentication screens. Keeps them clear of app navigation. */
export const AuthLayout = () => (
  <div className="h-dvh overflow-hidden flex flex-col justify-center bg-[#fafafa]">
    <main className="mx-auto flex w-full max-w-md flex-1 flex flex-col justify-center overflow-hidden px-4 py-4">
      <Outlet />
    </main>
  </div>
);
