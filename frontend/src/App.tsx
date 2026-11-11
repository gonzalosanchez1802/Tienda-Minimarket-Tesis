import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { useTheme } from './hooks/useTheme';
import { AuthProvider } from './context/AuthContext';
import { AppRoutes } from './routes/AppRoutes';

// Componente interno: necesita estar DENTRO de <ThemeProvider> para poder
// leer useTheme() y decirle a sonner si debe pintarse claro u oscuro.
function AppConTema() {
  const { modoOscuro } = useTheme();

  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>

      <Toaster
        theme={modoOscuro ? 'dark' : 'light'}
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          duration: 4000,
        }}
      />
    </BrowserRouter>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AppConTema />
    </ThemeProvider>
  );
}

export default App;