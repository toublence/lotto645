import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Header } from "./components/Header";
import { useLotto } from "./hooks/useLotto";
import { useToast } from "./components/ui/toast";
import Home from "./pages/Home";

function App() {
  const lotto = useLotto();
  const { pushToast } = useToast();

  useEffect(() => {
    if (lotto.error) {
      pushToast({
        title: lotto.error,
        tone: "error"
      });
    }
  }, [lotto.error, pushToast]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950 transition-colors dark:bg-slate-950 dark:text-slate-50">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-8 pt-6 sm:px-6">
        <Routes>
          <Route path="/" element={<Home lotto={lotto} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white/80 py-6 text-center text-sm text-slate-500 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <p>© {new Date().getFullYear()} Lotto Predictor. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
