import { createBrowserRouter } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import { Protected, GuestOnly } from "./features/auth/components/RouteGuards";
import AppShell from "./components/AppShell";
import Home from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/Interview";
import NotFound from "./components/NotFound";

export const router = createBrowserRouter([
  // Login/register: signed-in users get sent to the home page
  {
    element: <GuestOnly />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
    ],
  },
  // Everything else needs a login and shares the header
  {
    element: <Protected />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <Home /> },
          { path: "/interview/:interviewId", element: <Interview /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
