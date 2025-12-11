import { type JSX } from 'react';
import Dashboard from './pages/Dashboard';
import { ThemeProvider } from './context/ThemeContext';
// import Sidebar from './components/Sidebar';

export default function App(): JSX.Element {
  return (
    <ThemeProvider>
      <div className="min-h-screen w-full antialiased font-sans bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <Dashboard />
        {/* <Sidebar /> */}
      </div>
    </ThemeProvider>
  );
}
