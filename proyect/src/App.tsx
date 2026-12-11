import { AppProvider } from "./state/AppContext";
import { AppPage } from "./components/pages/AppPage/AppPage";

export default function App() {
  return (
    <AppProvider>
      <AppPage />
    </AppProvider>
  );
}
