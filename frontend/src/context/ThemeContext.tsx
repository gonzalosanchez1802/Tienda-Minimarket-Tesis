import { createContext, useEffect, useState, type ReactNode } from 'react';

interface ThemeContextValue {
  modoOscuro: boolean;
  alternarTema: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_KEY = 'tema';

function leerPreferenciaGuardada(): boolean {
  const guardado = localStorage.getItem(THEME_KEY);
  if (guardado) return guardado === 'oscuro';
  // Si el usuario nunca lo configuró, respeta la preferencia de su sistema operativo
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [modoOscuro, setModoOscuro] = useState<boolean>(leerPreferenciaGuardada);

  // Fuente única: cualquier cambio de estado aplica la clase en <html> y persiste.
  // Se ejecuta también en el primer render para cubrir el caso en que main.tsx
  // no haya podido leer localStorage todavía (SSR, tests, etc.).
  useEffect(() => {
    document.documentElement.classList.toggle('dark', modoOscuro);
    localStorage.setItem(THEME_KEY, modoOscuro ? 'oscuro' : 'claro');
  }, [modoOscuro]);

  const alternarTema = () => setModoOscuro((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ modoOscuro, alternarTema }}>{children}</ThemeContext.Provider>
  );
}