import { RouterProvider } from "react-router-dom";
import { AppProviders } from "./providers.jsx";
import { router } from "./router.jsx";
import { useAuthStore } from "../store/authStore.js";
import { useEffect } from "react";
import { restoreSession } from "../features/auth/services/authFlow.js";
import Loader from "../components/ui/Loader.jsx";

export default function App() {
  const initialized = useAuthStore((s) => s.initialized);

  useEffect(() => {
    restoreSession();
  }, []);

  // Don't render routes until we know whether the cookie is valid
  if (!initialized) return <Loader></Loader>;

  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
