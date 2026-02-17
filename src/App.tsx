import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase'; // Ensure this path is correct
// import NavBar from '@/components/NavBar'; // Using your existing NavBar
import { ContributorPage } from '@/pages/ContributorPage';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { Toast } from '@/components/Toast';
import { 
  Database, 
  Users, 
  Shield, 
  Zap, 
  Globe, 
  Cpu, 
  ArrowRight,
  Bot,
  MessageCircle
} from 'lucide-react';

function LandingPage() {
  const [stats, setStats] = useState({ questions: 0, sections: 0, loading: true });

  // Fetch REAL stats from your database
  useEffect(() => {
    async function fetchStats() {
      // 1. Get total questions count
      const { count } = await supabase
        .from('questions')
        .select('*', { count: 'exact', head: true });

      // 2. Get unique sections (using your RPC function)
      const { data: sections } = await supabase.rpc('get_unique_sections');

      setStats({
        questions: count || 0,
        sections: sections?.length || 0,
        loading: false
      });
    }
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-emerald-500/30">
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-indigo-600 rounded-lg">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-100 text-lg hidden sm:block">GagGoblin Hub</span>
          </div>
          <div className="flex gap-4">
             <a 
               href="https://t.me/GagGoblin_bot" 
               target="_blank" 
               rel="noreferrer"
               className="flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
             >
               <MessageCircle size={16} /> Live Bot
             </a>
          </div>
        </div>
      </nav>

      {/* Hero Section with Glowing Background */}
      <div className="relative pt-20 pb-32 overflow-hidden">
        {/* Ambient Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/50 border border-slate-700/50 text-emerald-400 text-xs font-medium mb-8 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Operational
          </div>

          {/* Main Title */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
            The Brain of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400">
              GagGoblin Bot
            </span>
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            A centralized command center to crowd-source questions, manage quiz content, 
            and monitor the live performance of your Telegram bot in real-time.
          </p>

          {/* LIVE STATS GRID (The "Real Data" Feature) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-16">
            <StatsCard 
              label="Live Questions" 
              value={stats.loading ? "..." : stats.questions.toLocaleString()} 
              icon={<Database className="text-emerald-500" />}
              delay={0}
            />
            <StatsCard 
              label="Active Sections" 
              value={stats.loading ? "..." : stats.sections.toString()} 
              icon={<Globe className="text-blue-500" />}
              delay={100}
            />
            <StatsCard 
              label="Bot Status" 
              value="Online" 
              icon={<Zap className="text-yellow-500" />}
              delay={200}
            />
            <StatsCard 
              label="Contributors" 
              value="Open" 
              icon={<Users className="text-purple-500" />}
              delay={300}
            />
          </div>

          {/* Action Cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <Link to="/contribute" className="group relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all duration-300 p-8 text-left hover:shadow-2xl hover:shadow-emerald-900/20">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Users size={120} />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-emerald-500 group-hover:text-white transition-colors text-emerald-500">
                  <Users size={24} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Contributor Zone</h3>
                <p className="text-slate-400 mb-6">Submit new questions via Form or CSV. Help the library grow.</p>
                <span className="inline-flex items-center text-emerald-400 font-bold group-hover:translate-x-1 transition-transform">
                  Start Contributing <ArrowRight size={16} className="ml-2" />
                </span>
              </div>
            </Link>

            <Link to="/admin" className="group relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 transition-all duration-300 p-8 text-left hover:shadow-2xl hover:shadow-purple-900/20">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Shield size={120} />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-500 group-hover:text-white transition-colors text-purple-500">
                  <Shield size={24} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Admin Console</h3>
                <p className="text-slate-400 mb-6">Review submissions, edit the live database, and manage content.</p>
                <span className="inline-flex items-center text-purple-400 font-bold group-hover:translate-x-1 transition-transform">
                  Access Dashboard <ArrowRight size={16} className="ml-2" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Strip */}
      <div className="border-t border-slate-800 bg-slate-900/30 py-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap justify-center gap-8 md:gap-16 text-slate-500">
          <div className="flex items-center gap-3">
            <Bot size={20} className="text-slate-400" />
            <span className="font-medium">Telegram API Integrated</span>
          </div>
          <div className="flex items-center gap-3">
            <Cpu size={20} className="text-slate-400" />
            <span className="font-medium">AI-Ready Architecture</span>
          </div>
          <div className="flex items-center gap-3">
            <Database size={20} className="text-slate-400" />
            <span className="font-medium">Real-time Sync</span>
          </div>
        </div>
      </div>

    </div>
  );
}

// Helper Component for the Stats
function StatsCard({ label, value, icon, delay }: { label: string, value: string, icon: any, delay: number }) {
  return (
    <div 
      className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl backdrop-blur-sm hover:border-slate-700 transition-colors animate-in zoom-in-50 fill-mode-backwards"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3 mb-1">
        {icon}
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-bold text-slate-100">{value}</div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/contribute" element={<ContributorPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </BrowserRouter>
  );
}

export default App;