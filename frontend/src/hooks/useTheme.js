import { useEffect, useState } from "react";

export default function useTheme() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem("theme") ||
      (window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light")
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return [
    theme,
    () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  ];
}