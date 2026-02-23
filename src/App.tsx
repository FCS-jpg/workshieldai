import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from '@/pages/Home';
import { Auth } from '@/pages/Auth';
import { AIAdvocateChat } from '@/pages/AIAdvocateChat';
import { WageAnalyzer } from '@/pages/WageAnalyzer';
import { RaiseGenerator } from '@/pages/RaiseGenerator';
import { CaseBuilder } from '@/pages/CaseBuilder';
import { Dashboard } from '@/pages/Dashboard';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { ThemeProvider } from '@/components/theme-provider';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-primary font-bold tracking-widest uppercase">Initializing...</div>;
  }

  return (
    <ThemeProvider defaultTheme="dark" storageKey="workshield-ai-dark-theme">
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={!session ? <Auth /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={session ? <Dashboard /> : <Navigate to="/auth" />} />
          <Route path="/chat" element={session ? <AIAdvocateChat /> : <Navigate to="/auth" />} />
          <Route path="/wage-analyzer" element={session ? <WageAnalyzer /> : <Navigate to="/auth" />} />
          <Route path="/raise-generator" element={session ? <RaiseGenerator /> : <Navigate to="/auth" />} />
          <Route path="/case-builder" element={session ? <CaseBuilder /> : <Navigate to="/auth" />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
