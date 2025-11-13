import { Link } from "react-router-dom";
import { Sun, MoonStar } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "../hooks/useTheme";

export function Header() {
  const [theme, setTheme] = useTheme();
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-base font-semibold text-emerald-600 md:text-lg">
          로또 예측기 🎯
        </Link>
        <Button
          variant="ghost"
          size="icon"
          aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
        </Button>
      </div>
    </header>
  );
}
