import { routes } from '@/app/router/routes';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter(routes);

export const AppRouter = () => <RouterProvider router={router} />;
