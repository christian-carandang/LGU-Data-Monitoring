import React, { useState, useEffect } from 'react';
import { 
  User, Lock, LogOut, Send, Inbox, Building, Users, FileText, CheckCircle, 
  Clock, AlertCircle, Menu, X, UploadCloud, Download, Eye, Trash2, RefreshCcw, 
  Activity, BarChart3, PieChart, ShieldCheck, Bell, ArrowRight, Globe, Search, 
  Filter, Server, Database, HardDrive, Cpu, Share2, Printer, ArrowDownLeft, 
  ArrowUpRight, Calendar, SearchCheck, History, Navigation, CheckSquare, 
  Maximize2, Info, Type, AlignLeft, CalendarDays, Tag, Paperclip, FileUp, Edit,
  Bug
} from 'lucide-react';

const BASE_URL = `http://${window.location.hostname}:5000`;
const API_BASE_URL = `${BASE_URL}/api`;

// ==========================================
// 1. UNIFIED DATA NORMALIZATION (Single Source of Truth)
// ==========================================
function normalizeDocument(data, context = 'incoming') {
  return {
    id: data.routing_id || data.file_id || data.id || crypto.randomUUID(),
    fileId: data.file_id || data.id,
    routingId: data.routing_id || data.id,
    title: data.title || data.file_name || 'Untitled Document',
    category: data.document_type || data.type || 'System Document',
    description: data.subject || 'No detailed description provided.',
    deadline: data.validity_date || null,
    fileName: data.file_name || '',
    filePath: data.file_path || '',
    fileType: data.system_type || data.file_type || '',
    relatedOffice: data.other_office || (context === 'outgoing' ? data.receiver_office : data.sender_office) || data.related_office || 'Unknown Office',
    relatedUser: data.user || (context === 'outgoing' ? data.receiver_name : data.sender_name) || 'System User',
    dateCreated: data.sent_date || data.date || data.created_at || new Date().toISOString(),
    processState: data.status || 'PENDING',
    history: data.history || []
  };
}

// ==========================================
// 2. SHARED UI COMPONENTS (ORIHINAL NA TEMA)
// ==========================================
function TransactionStateBadge({ status }) {
  const upperStatus = String(status || '').toUpperCase();
  if (upperStatus === 'RECEIVED' || upperStatus === 'COMPLETED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] uppercase font-black rounded-full border border-emerald-200 shadow-sm transition-all duration-300 hover:scale-105">
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Completed
      </span>
    );
  }
  if (upperStatus === 'SEEN' || upperStatus === 'REVIEWING') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-800 text-[10px] uppercase font-black rounded-full border border-blue-200 shadow-sm transition-all duration-300 hover:scale-105">
        <span className="w-2 h-2 rounded-full bg-blue-500"></span> Under Review
      </span>
    );
  }
  if (upperStatus === 'FORWARDED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-800 text-[10px] uppercase font-black rounded-full border border-purple-200 shadow-sm transition-all duration-300 hover:scale-105">
        <span className="w-2 h-2 rounded-full bg-purple-500"></span> Forwarded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-[10px] uppercase font-black rounded-full border border-amber-200 shadow-sm transition-all duration-300 hover:scale-105">
      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> Pending
    </span>
  );
}

function NavItem({ icon, label, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-xl transition-all duration-300 ease-in-out text-left group ${isActive ? 'bg-black bg-opacity-30 font-bold shadow-inner border-l-4 border-white translate-x-1' : 'hover:bg-black hover:bg-opacity-20 font-medium border-l-4 border-transparent hover:translate-x-1'}`}>
      <div className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</div>
      <span className="tracking-wide">{label}</span>
    </button>
  );
}

function NavButton({ active, onClick, icon, label, badge }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black transition-all group ${
        active 
          ? 'bg-blue-600 text-white shadow-xl shadow-blue-100 -translate-y-1' 
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
      }`}
    >
      <div className="flex items-center gap-4">
        <span className={active ? 'text-white' : 'text-gray-400 group-hover:text-blue-600 transition-colors'}>
          {React.cloneElement(icon, { size: 20 })}
        </span>
        <span className="text-sm tracking-tight">{label}</span>
      </div>
      {badge > 0 && (
        <span className={`px-2 py-1 rounded-lg text-[10px] font-black ${active ? 'bg-blue-500 text-white' : 'bg-red-500 text-white'}`}>
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ icon, label, value, sub, color, isText, onClick }) {
  const themes = {
    blue: "bg-blue-600 text-white shadow-blue-100 hover:shadow-blue-300",
    emerald: "bg-emerald-500 text-white shadow-emerald-100 hover:shadow-emerald-300",
    amber: "bg-amber-500 text-white shadow-amber-100 hover:shadow-amber-300",
    purple: "bg-purple-600 text-white shadow-purple-100 hover:shadow-purple-300"
  };
  
  const iconBg = {
    blue: "bg-blue-700/50",
    emerald: "bg-emerald-600/50",
    amber: "bg-amber-600/50",
    purple: "bg-purple-700/50"
  };

  return (
    <div 
      onClick={onClick} 
      className={`p-8 rounded-[2.5rem] shadow-2xl transition-all hover:-translate-y-2 group ${themes[color]} ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-14 h-14 ${iconBg[color]} rounded-2xl flex items-center justify-center mb-6 shadow-inner`}>
        {React.cloneElement(icon, { size: 28 })}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">{label}</p>
        <h4 className={`${isText ? 'text-2xl' : 'text-4xl'} font-black tracking-tighter mb-2`}>{value}</h4>
        <div className="flex items-center gap-1.5 opacity-60">
          <CheckCircle size={10}/>
          <p className="text-[10px] font-bold uppercase">{sub}</p>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(() => sessionStorage.getItem('token') || null);
  const [portalData, setPortalData] = useState(() => {
    const saved = sessionStorage.getItem('portalData');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // System Diagnostics & Modal States
  const [dashboardModal, setDashboardModal] = useState(null); 
  const [debugLogs, setDebugLogs] = useState([]);
  const [selectedGlobalDoc, setSelectedGlobalDoc] = useState(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [inbox, setInbox] = useState([]);
  const [outgoing, setOutgoing] = useState([]);

  // Dashboard & Monitor States
  const [stats, setStats] = useState({ users: 0, offices: 0, files: 0, health: 'Checking...' });
  const [globalActivities, setGlobalActivities] = useState([]);
  const [allOffices, setAllOffices] = useState([]);

  const addLog = (msg) => setDebugLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 5));

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('portalData');
    setToken(null);
    setPortalData(null);
    setIsLoggedIn(false);
    setCurrentView('dashboard');
  };

  // ==========================================
  // LOGIN SCREEN (ORIHINAL NA DARK THEME)
  // ==========================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json' 
        },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok && data.token) {
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('portalData', JSON.stringify(data.portal_data));
        setToken(data.token);
        setPortalData(data.portal_data);
        setIsLoggedIn(true);
      } else {
        setError(data.message || 'An error occurred.');
      }
    } catch (err) {
      setError('Cannot connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // API CORE FUNCTIONS (MAY ACCEPT: APPLICATION/JSON PARA SA CORS)
  // ==========================================
  const fetchDashboardStats = async () => {
    if (!token) return;
    try {
      addLog("Fetching Dashboard Stats...");
      const res = await fetch(`${API_BASE_URL}/hr/dashboard-stats`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(prev => ({
          ...prev,
          users: data.total_users || data.totalUsers || 0,
          offices: data.total_offices || data.registeredOffices || 0,
          files: data.total_files || data.globalTransactions || data.total_transactions || 0,
        }));
        addLog("Stats Successfully Updated.");
      } else {
        addLog(`Stats Failed: ${res.status}`);
      }
    } catch (err) {
      addLog(`Network Error (Stats): ${err.message}`);
    }

    try {
      addLog("Pinging API Health Node...");
      const healthRes = await fetch(`${API_BASE_URL}/health`, {
        headers: { 'Accept': 'application/json' }
      });
      if(healthRes.ok) {
         setStats(prev => ({...prev, health: '100% ONLINE'}));
      } else {
         setStats(prev => ({...prev, health: 'API ERROR'}));
      }
    } catch(err) {
       setStats(prev => ({...prev, health: 'OFFLINE'}));
       addLog(`Health Check Failed: Server is unreachable.`);
    }
  };

  const fetchGlobalActivities = async () => {
    if (!token) return;
    try {
      addLog("Fetching Recent Global Activities...");
      const res = await fetch(`${API_BASE_URL}/files/recent-global`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data.activities || data.transactions || [];
        setGlobalActivities(raw.map(item => normalizeDocument(item, 'global')));
        addLog(`Loaded ${raw.length} global items.`);
      } else {
        addLog(`Global Act Failed: ${res.status}`);
      }
    } catch (err) {
      addLog(`Network Error (Global): ${err.message}`);
    }
  };

  const fetchInbox = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/files/incoming`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setInbox((data.incoming || data.inbox || []).map(d => normalizeDocument(d, 'incoming')));
      }
    } catch (err) { console.error(err); }
  };

  const fetchOffices = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/hr/offices`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setAllOffices(data.offices || data || []);
      }
    } catch (err) { console.error(err); }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchDashboardStats(),
      fetchGlobalActivities(),
      fetchInbox(),
      fetchOffices()
    ]);
    setLoading(false);
  };

  useEffect(() => {
    if (token) {
      setIsLoggedIn(true);
      loadAllData();
      const interval = setInterval(loadAllData, 30000);
      return () => clearInterval(interval);
    }
  }, [token]);

  if (!isLoggedIn && !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 font-sans relative overflow-hidden perspective-1000">
        <style>{`@keyframes slideUpFade { 0% { opacity: 0; transform: translateY(60px) scale(0.95); } 100% { opacity: 1; transform: translateY(0) scale(1); } } .animate-entrance { animation: slideUpFade 1s cubic-bezier(0.25, 1, 0.5, 1) forwards; }`}</style>
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute w-[40rem] h-[40rem] bg-blue-600 rounded-full mix-blend-screen filter blur-[120px] opacity-30 -top-32 -left-32 animate-[pulse_6s_ease-in-out_infinite]"></div>
          <div className="absolute w-[40rem] h-[40rem] bg-emerald-500 rounded-full mix-blend-screen filter blur-[120px] opacity-20 bottom-0 right-0 animate-[pulse_8s_ease-in-out_infinite_alternate]"></div>
        </div>
        <div className="w-full max-w-md z-10 animate-entrance">
          <div className="bg-white/95 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] border-t-8 border-blue-600 transition-all duration-500 ease-out hover:-translate-y-4 hover:shadow-[0_30px_60px_-15px_rgba(37,99,235,0.5)]">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-[1.5rem] bg-gradient-to-tr from-blue-50 to-blue-100 text-blue-600 mb-6 shadow-inner border border-blue-200 transform transition-all duration-700 hover:rotate-12 hover:scale-110"><ShieldCheck size={48} className="drop-shadow-sm" /></div>
              <h2 className="text-4xl font-black text-gray-800 tracking-tight">LGU System</h2>
              <p className="text-blue-600/80 text-sm mt-3 font-bold uppercase tracking-[0.25em]">Secured Enterprise Portal</p>
            </div>
            {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl flex items-center gap-3 text-sm border-l-4 border-red-500 shadow-sm"><AlertCircle size={24} className="flex-shrink-0 animate-bounce" /><span className="font-bold">{error}</span></div>}
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="group"><label className="block text-sm font-extrabold text-gray-700 mb-2.5 transition-colors group-focus-within:text-blue-600">Username</label><div className="relative transform transition-all group-focus-within:-translate-y-1"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600"><User size={22} /></div><input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="block w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-600 font-bold bg-gray-50 focus:bg-white" placeholder="Enter username" required /></div></div>
              <div className="group mt-2"><label className="block text-sm font-extrabold text-gray-700 mb-2.5 transition-colors group-focus-within:text-blue-600">Password</label><div className="relative transform transition-all group-focus-within:-translate-y-1"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600"><Lock size={22} /></div><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="block w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-600 font-bold bg-gray-50 focus:bg-white" placeholder="••••••••" required /></div></div>
              <div className="pt-4"><button type="submit" disabled={loading} className={`w-full flex justify-center items-center gap-3 py-4 px-4 rounded-2xl shadow-lg text-lg font-black text-white transition-all duration-500 overflow-hidden ${loading ? 'bg-blue-400' : 'bg-gradient-to-r from-blue-600 to-blue-800 hover:-translate-y-1 active:scale-95'}`}>{loading ? <RefreshCcw className="animate-spin" size={24} /> : <Lock size={24} />} <span>{loading ? 'Authenticating...' : 'Enter Portal'}</span></button></div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN PORTAL VIEW
  // ==========================================
  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      
      {/* SIDEBAR NAVIGATION (ORIHINAL NA TEMA) */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 text-white transition-transform transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 shadow-2xl flex flex-col duration-500 ease-in-out`} style={{ backgroundColor: portalData?.theme_color || '#1e293b' }}>
        <div className="flex items-center justify-between p-5 bg-black bg-opacity-25 border-b border-white border-opacity-10">
          <h1 className="text-lg font-extrabold truncate tracking-wide flex items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-700" title={portalData?.office_name}>
            <ShieldCheck size={20} className="text-white opacity-80" />
            {portalData?.office_name || 'LGU Portal'}
          </h1>
          <button className="md:hidden text-white hover:text-gray-300 transition-colors duration-300" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        <div className="p-5 bg-black bg-opacity-10 text-sm flex items-center gap-3 shadow-inner animate-in fade-in slide-in-from-left-4 duration-700 delay-100">
          <div className="bg-white bg-opacity-20 p-2.5 rounded-full backdrop-blur-sm shadow-sm">
            <User size={18} />
          </div>
          <div>
            <p className="font-bold text-base leading-tight">{portalData?.full_name || 'System User'}</p>
            <p className="text-xs opacity-80 mt-0.5 font-medium">{portalData?.role === 'HR_ADMIN' ? 'System Administrator' : 'Office Employee'}</p>
          </div>
        </div>

        <nav className="mt-6 flex-1 overflow-y-auto px-4 space-y-1.5 pb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
          <NavItem icon={<BarChart3 size={20}/>} label="System Dashboard" isActive={currentView === 'dashboard'} onClick={() => {setCurrentView('dashboard'); setIsMobileMenuOpen(false);}} />
          <div className="mt-6 mb-2 px-3 text-xs font-bold text-white opacity-60 uppercase tracking-widest">Document Tracking</div>
          <NavItem icon={<ArrowDownLeft size={20}/>} label="Incoming" isActive={currentView === 'incoming'} onClick={() => {setCurrentView('incoming'); setIsMobileMenuOpen(false);}} />
          <NavItem icon={<ArrowUpRight size={20}/>} label="Outgoing" isActive={currentView === 'outgoing'} onClick={() => {setCurrentView('outgoing'); setIsMobileMenuOpen(false);}} />
          <NavItem icon={<Share2 size={20}/>} label="Forward Document" isActive={currentView === 'forward'} onClick={() => {setCurrentView('forward'); setIsMobileMenuOpen(false);}} />
          <NavItem icon={<Printer size={20}/>} label="Office Reports" isActive={currentView === 'reports'} onClick={() => {setCurrentView('reports'); setIsMobileMenuOpen(false);}} />
          
          <div className="mt-6 mb-2 px-3 text-xs font-bold text-white opacity-60 uppercase tracking-widest">Quick Action</div>
          <NavItem icon={<UploadCloud size={20}/>} label="Send New Data" isActive={currentView === 'send'} onClick={() => {setCurrentView('send'); setIsMobileMenuOpen(false);}} />
          
          {portalData?.role === 'HR_ADMIN' && (
            <>
              <div className="mt-8 mb-2 px-3 text-xs font-bold text-white opacity-60 uppercase tracking-widest">Administration</div>
              <NavItem icon={<Database size={20}/>} label="All Transactions" isActive={currentView === 'transactions'} onClick={() => {setCurrentView('transactions'); setIsMobileMenuOpen(false);}} />
              <NavItem icon={<Building size={20}/>} label="Manage Offices" isActive={currentView === 'offices'} onClick={() => {setCurrentView('offices'); setIsMobileMenuOpen(false);}} />
              <NavItem icon={<Users size={20}/>} label="Manage Employees" isActive={currentView === 'users'} onClick={() => {setCurrentView('users'); setIsMobileMenuOpen(false);}} />
            </>
          )}
        </nav>

        <div className="p-5 bg-black bg-opacity-25 border-t border-white border-opacity-10 animate-in fade-in duration-1000">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-sm text-white hover:bg-black hover:bg-opacity-40 rounded-xl transition-all duration-300 font-semibold shadow-sm backdrop-blur-sm group">
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform duration-300" />
            <span>Logout / Exit</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50/50">
        <header className="md:hidden flex items-center p-4 bg-white shadow-sm border-b z-10 animate-in slide-in-from-top-4 duration-500">
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-gray-600 focus:outline-none hover:bg-gray-100 p-2 rounded-lg transition-colors">
            <Menu size={24} />
          </button>
          <span className="ml-4 font-bold text-gray-800" style={{ color: portalData?.theme_color }}>{portalData?.office_name}</span>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-10 relative custom-scrollbar">
          
          {/* SYSTEM CONNECTIVITY PROBE (HR ONLY) */}
          {portalData?.role === 'HR_ADMIN' && currentView === 'dashboard' && (
            <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl border border-slate-800 mb-8 animate-in slide-in-from-top-8 duration-700">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-500/20 rounded-2xl"><Bug size={24} className="text-amber-400" /></div>
                  <div>
                    <h3 className="text-white font-black tracking-tight">System Connectivity Probe</h3>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Real-time Backend Diagnostics</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Fetch Logs</p>
                  <div className="bg-black/40 rounded-2xl p-5 h-32 overflow-y-auto font-mono text-[11px] text-emerald-400 border border-slate-700 space-y-1.5 custom-scrollbar">
                    {debugLogs.length > 0 ? debugLogs.map((log, i) => (
                      <div key={i} className="flex gap-2"><span className="text-slate-600 opacity-50">{i+1}</span><span>{log}</span></div>
                    )) : <div className="text-slate-600 italic">Waiting for system triggers...</div>}
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Data Integrity Check</p>
                  <div className="bg-black/40 rounded-2xl p-5 h-32 font-mono text-[11px] text-blue-300 border border-slate-700 space-y-2 flex flex-col justify-center">
                    <div className="flex justify-between border-b border-slate-700/50 pb-2">
                      <span className="text-slate-500">API Endpoint:</span><span className="text-white truncate">{API_BASE_URL}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700/50 pb-2">
                      <span className="text-slate-500">Bearer Token:</span><span className={token ? "text-emerald-400" : "text-red-400"}>{token ? "ACTIVE_VALID" : "NULL_MISSING"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div key={currentView} className="animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out h-full">
            {currentView === 'dashboard' && (portalData?.role === 'HR_ADMIN' ? 
              <HRDashboardView themeColor={portalData?.theme_color} token={token} portalData={portalData} setDashboardModal={setDashboardModal} addLog={addLog} setSelectedGlobalDoc={setSelectedGlobalDoc} /> 
              : <EmployeeDashboardView portalData={portalData} token={token} setCurrentView={setCurrentView} />)}
            {currentView === 'incoming' && <IncomingView token={token} portalData={portalData} />}
            {currentView === 'outgoing' && <OutgoingView token={token} portalData={portalData} />}
            {currentView === 'forward' && <ForwardView token={token} themeColor={portalData?.theme_color} portalData={portalData} />}
            {currentView === 'reports' && <ReportsView token={token} portalData={portalData} />}
            {currentView === 'send' && <SendFileView token={token} themeColor={portalData?.theme_color} />}
            {currentView === 'offices' && <ManageOfficesView token={token} themeColor={portalData?.theme_color} />}
            {currentView === 'users' && <ManageUsersView token={token} themeColor={portalData?.theme_color} />}
            {currentView === 'transactions' && <SystemTransactionsView token={token} themeColor={portalData?.theme_color} />}
          </div>
        </main>
      </div>

      {/* DASHBOARD POP-UP MODALS (MAGANDANG BOX NA MAY ERROR HANDLING) */}
      {dashboardModal && (
         <DashboardDataModal
            type={dashboardModal}
            token={token}
            onClose={() => setDashboardModal(null)}
         />
      )}

      {/* GLOBAL DOCUMENT MODAL */}
      {selectedGlobalDoc && (
         <DocumentWorkspaceModal
            file={selectedGlobalDoc}
            viewMode="monitoring"
            token={token}
            portalData={portalData}
            onClose={() => setSelectedGlobalDoc(null)}
         />
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; border: 2px solid transparent; background-clip: padding-box; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; border: 2px solid transparent; background-clip: padding-box; }
      `}} />
    </div>
  );
}

// ==========================================
// 4. CENTRALIZED DOCUMENT WORKSPACE MODAL
// ==========================================
function DocumentWorkspaceModal({ file, viewMode, token, portalData, onClose, onStatusChange }) {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState('details'); 
  const [previewLoading, setPreviewLoading] = useState(true); 
  const [downloading, setDownloading] = useState(false);
  const [imageError, setImageError] = useState(false); 
  
  const [offices, setOffices] = useState([]);
  const [forwardReceiverId, setForwardReceiverId] = useState('');
  const [forwardLoading, setForwardLoading] = useState(false);
  const [forwardMsg, setForwardMsg] = useState('');
  
  const [fileHistory, setFileHistory] = useState(file.history || []);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [localProcessState, setLocalProcessState] = useState(file.processState);

  const fileExt = file.fileName?.split('.').pop()?.toLowerCase() || '';
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
  
  const isImage = file.fileType?.includes('image') || imageExts.includes(fileExt);
  const isPdf = file.fileType?.includes('pdf') || fileExt === 'pdf';
  
  const fileUrl = `${BASE_URL}/${file.filePath?.replace(/\\/g, '/')}`;

  const fetchHistory = () => {
    setHistoryLoading(true);
    fetch(`${API_BASE_URL}/files/history/${file.fileId}`, { 
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
    })
      .then(res => res.ok ? res.json() : { history: [] })
      .then(data => {
          if(data.history) setFileHistory(data.history);
          setHistoryLoading(false);
      }).catch(() => setHistoryLoading(false));
  };

  useEffect(() => {
    setPreviewLoading(true);
    setImageError(false); 
    const fallbackTimer = setTimeout(() => { setPreviewLoading(false); }, 1500);

    if (viewMode === 'incoming' && localProcessState === 'SENT') {
      fetch(`${API_BASE_URL}/files/seen/${file.routingId}`, { 
        method: 'PUT', 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      })
        .then(() => {
           setLocalProcessState('SEEN');
           if (onStatusChange) onStatusChange();
           fetchHistory(); 
        }).catch(console.error);
    }

    fetch(`${API_BASE_URL}/hr/offices`, { 
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
    })
      .then(res => res.json())
      .then(data => setOffices(Array.isArray(data) ? data : (data.offices || [])))
      .catch(console.error);

    fetchHistory();
    return () => clearTimeout(fallbackTimer);
  }, [file.routingId]);

  const handleReceiveDocument = async () => {
    try {
      await fetch(`${API_BASE_URL}/files/receive/${file.routingId}`, { 
        method: 'PUT', 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      setLocalProcessState('RECEIVED');
      if (onStatusChange) onStatusChange();
      fetchHistory(); 
    } catch (err) { console.error("Failed to receive", err); }
  };

  const handleForwardInsideWorkspace = async (e) => {
    e.preventDefault();
    if (!forwardReceiverId) return;
    setForwardLoading(true);
    try {
      const targetOfficeName = offices.find(o => String(o.id) === String(forwardReceiverId))?.office_name || 'Selected Office';
      const newLog = {
        from: portalData?.office_name || 'Current Office',
        to: targetOfficeName,
        date: new Date().toISOString(),
        status: 'Forwarded',
        action: 'FORWARDED',
        office: targetOfficeName,
        user: portalData?.full_name || 'System User'
      };

      const updatedHistory = [...fileHistory, newLog];

      const response = await fetch(`${API_BASE_URL}/files/forward`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          file_id: file.fileId, 
          receiver_office_id: forwardReceiverId,
          history: updatedHistory
        })
      });
      
      if (response.ok) {
        setForwardMsg({ type: 'success', text: 'Document forwarded successfully!' });
        
        setFileHistory(updatedHistory);
        setLocalProcessState('FORWARDED');

        setForwardReceiverId('');
        setActiveWorkspaceTab('history'); 
        if (onStatusChange) onStatusChange();
      } else {
        setForwardMsg({ type: 'error', text: 'Error forwarding document.' });
      }
    } catch (err) {
      setForwardMsg({ type: 'error', text: 'Server connection error.' });
    } finally { setForwardLoading(false); }
  };

  const handleForceDownload = async () => {
    setDownloading(true);
    try {
      const response = await fetch(fileUrl);
      if (!response.ok) throw new Error("Failed to fetch file.");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', file.fileName);
      document.body.appendChild(link);
      link.click(); 
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) { alert("An error occurred while downloading."); } 
    finally { setDownloading(false); }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '---';
    return new Date(dateString).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-2 md:p-6 animate-in fade-in duration-300">
       <div className="bg-white w-full h-full max-w-[1400px] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-[0.95] slide-in-from-bottom-10 duration-500 ease-out border border-white/20">
          
          <div className="p-4 md:p-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center shadow-sm z-10 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl opacity-50 -ml-10 -mt-10"></div>
             <div className="flex items-center gap-4 relative z-10">
                <div className="bg-blue-600 text-white p-3 rounded-2xl shadow-lg border border-blue-500">
                  <FileText size={24}/>
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-black text-gray-900 flex items-center gap-2 truncate max-w-[300px] md:max-w-xl uppercase tracking-tight">
                    {file.title}
                  </h2>
                  <div className="flex items-center gap-3 mt-1.5">
                    <TransactionStateBadge status={localProcessState} />
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-l pl-3 border-gray-300">
                      {file.category}
                    </span>
                  </div>
                </div>
             </div>
             
             <div className="flex items-center gap-3 relative z-10">
               <button onClick={handleForceDownload} disabled={downloading} className={`hidden md:flex px-5 py-3 rounded-2xl font-black transition-all shadow-lg text-sm items-center gap-2 active:scale-95 ${downloading ? 'bg-gray-200 text-gray-500' : 'bg-emerald-500 text-white hover:bg-emerald-600 hover:-translate-y-1'}`}>
                 {downloading ? <RefreshCcw size={18} className="animate-spin"/> : <Download size={18}/>} 
                 {downloading ? 'Downloading...' : 'Download File'}
               </button>
               <button onClick={onClose} className="p-3 bg-white text-gray-400 border border-gray-200 hover:bg-red-50 hover:text-red-500 hover:border-red-200 rounded-2xl transition-all shadow-sm hover:shadow-md active:scale-95">
                 <X size={24}/>
               </button>
             </div>
          </div>

          <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-gray-100">
             <div className="flex-1 p-2 md:p-6 overflow-hidden relative bg-gray-100 flex flex-col">
                <div className="w-full h-full bg-white rounded-[2rem] shadow-inner border border-gray-200 overflow-hidden relative flex flex-col justify-center items-center group">
                   
                   {isImage && !imageError ? (
                     <div className="absolute inset-0 z-10 bg-gray-50 flex items-center justify-center p-4">
                       <img 
                          src={fileUrl} 
                          crossOrigin="anonymous"
                          alt="Document Preview" 
                          className="max-w-full max-h-full object-contain drop-shadow-md rounded" 
                          onLoad={() => setPreviewLoading(false)} 
                          onError={(e) => { 
                             setPreviewLoading(false); 
                             setImageError(true); 
                             e.target.style.display = 'none'; 
                          }} 
                       />
                     </div>
                   ) : (isPdf && !imageError) ? (
                     <embed 
                        src={`${fileUrl}#toolbar=0`} 
                        type="application/pdf" 
                        crossOrigin="anonymous"
                        className="w-full h-full absolute inset-0 z-10 bg-gray-50" 
                        onLoad={() => setPreviewLoading(false)} 
                        onError={() => { setPreviewLoading(false); setImageError(true); }} 
                     />
                   ) : (
                     <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gray-50 p-6 text-center animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner border border-blue-100"><FileText size={48} /></div>
                        <h3 className="text-2xl font-black text-gray-800 mb-2">Preview Not Available</h3>
                        <p className="text-gray-500 font-medium text-sm max-w-md mb-8">
                          {imageError 
                            ? "Ang file ay hindi mahanap sa server (Missing/Deleted). Maaaring subukang i-download kung available pa."
                            : `Ang file format na ito (.${fileExt.toUpperCase()}) ay hindi suportado para sa direktang preview.`}
                        </p>
                        <button onClick={handleForceDownload} disabled={downloading} className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-md transition-all hover:shadow-lg hover:-translate-y-1 active:scale-95 flex items-center gap-3">
                          {downloading ? <RefreshCcw size={20} className="animate-spin" /> : <Download size={20} />}
                          {downloading ? 'Downloading Securely...' : 'Download File Now'}
                        </button>
                     </div>
                   )}
                   {previewLoading && (isImage || isPdf) && !imageError && (
                     <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm animate-in fade-out duration-300">
                       <Activity className="mx-auto text-blue-500 mb-4 animate-spin" size={40}/>
                       <p className="text-gray-800 font-black text-xl">Loading Document Preview...</p>
                     </div>
                   )}
                </div>
             </div>

             <div className="w-full md:w-[450px] bg-white border-l border-gray-200 flex flex-col shadow-[-10px_0_20px_rgba(0,0,0,0.03)] z-10">
                <div className="flex border-b border-gray-100 bg-gray-50/50 relative p-2 gap-2">
                   <button onClick={() => setActiveWorkspaceTab('details')} className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-black flex justify-center items-center gap-2 rounded-xl transition-all duration-300 active:scale-95 ${activeWorkspaceTab === 'details' ? 'bg-white text-blue-600 shadow-sm border border-gray-200' : 'border-transparent text-gray-400 hover:bg-gray-100'}`}>
                     <Info size={16} className={activeWorkspaceTab === 'details' ? 'animate-bounce' : ''}/> Details
                   </button>
                   <button onClick={() => setActiveWorkspaceTab('forward')} className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-black flex justify-center items-center gap-2 rounded-xl transition-all duration-300 active:scale-95 ${activeWorkspaceTab === 'forward' ? 'bg-white text-blue-600 shadow-sm border border-gray-200' : 'border-transparent text-gray-400 hover:bg-gray-100'}`}>
                     <Share2 size={16} className={activeWorkspaceTab === 'forward' ? 'animate-bounce' : ''}/> Route
                   </button>
                   <button onClick={() => setActiveWorkspaceTab('history')} className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-black flex justify-center items-center gap-2 rounded-xl transition-all duration-300 active:scale-95 ${activeWorkspaceTab === 'history' ? 'bg-white text-blue-600 shadow-sm border border-gray-200' : 'border-transparent text-gray-400 hover:bg-gray-100'}`}>
                     <History size={16} className={activeWorkspaceTab === 'history' ? 'animate-bounce' : ''}/> Audit
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 relative custom-scrollbar">
                   {activeWorkspaceTab === 'details' && (
                     <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 fill-mode-both">
                       <div className="space-y-6">
                         <div>
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Document Name</p>
                           <p className="font-black text-gray-900 text-lg uppercase tracking-tight">{file.title}</p>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                           <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Category</p>
                             <span className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border border-blue-200">{file.category}</span>
                           </div>
                           <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Deadline</p>
                              <p className={`font-black text-xs uppercase flex items-center gap-1.5 ${file.deadline ? 'text-red-600' : 'text-gray-500'}`}>
                                <CalendarDays size={14}/> {file.deadline ? formatDate(file.deadline).split(',')[0] : 'NONE'}
                              </p>
                           </div>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Subject / Description</p>
                            <p className="font-bold text-gray-600 text-sm bg-gray-50 p-4 rounded-2xl border border-gray-100 leading-relaxed">
                              {file.description}
                            </p>
                         </div>
                         <div className="pt-6 border-t border-gray-100 grid grid-cols-1 gap-4">
                           <div>
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Originating Office</p>
                              <p className="font-black text-gray-900 text-sm uppercase flex items-center gap-2"><Building size={14} className="text-gray-400"/> {file.relatedOffice}</p>
                              <p className="text-xs font-bold text-gray-500 flex items-center gap-2 mt-1.5"><User size={12}/> {file.relatedUser}</p>
                           </div>
                           <div className="mt-2">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Timestamp</p>
                              <p className="font-black text-gray-700 text-xs flex items-center gap-2"><Clock size={12}/> {formatDate(file.dateCreated)}</p>
                           </div>
                         </div>
                       </div>
                       
                       {viewMode === 'incoming' ? (
                         <div className="pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Required Action</p>
                           {localProcessState !== 'RECEIVED' ? (
                             <button onClick={handleReceiveDocument} className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl flex justify-center items-center gap-2 transition-all duration-300 shadow-lg shadow-emerald-200 hover:-translate-y-1 active:scale-95">
                               <CheckSquare size={20} className="animate-pulse"/> ACKNOWLEDGE RECEIPT
                             </button>
                           ) : (
                             <div className="w-full py-5 bg-emerald-50 text-emerald-600 font-black rounded-2xl flex justify-center items-center gap-2 border-2 border-emerald-100 animate-in zoom-in duration-500">
                               <CheckCircle size={20}/> RECEIVED & SECURED
                             </div>
                           )}
                         </div>
                       ) : viewMode === 'outgoing' ? (
                         <div className="pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Delivery Status</p>
                            <div className="w-full py-5 bg-blue-50 border-2 border-blue-100 text-blue-600 font-black rounded-2xl flex justify-center items-center gap-2">WAITING FOR RECIPIENT</div>
                         </div>
                       ) : (
                         <div className="pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Monitoring Mode</p>
                            <div className="w-full py-5 bg-gray-50 border-2 border-gray-100 text-gray-500 font-black rounded-2xl flex justify-center items-center gap-2"><Eye size={20}/> VIEW ONLY MODE</div>
                         </div>
                       )}
                     </div>
                   )}

                   {activeWorkspaceTab === 'forward' && (
                     <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 fill-mode-both">
                       <div className="bg-blue-50 text-blue-800 p-5 rounded-2xl border border-blue-100 text-sm font-bold flex items-start gap-4 shadow-sm">
                         <div className="p-2 bg-blue-200/50 rounded-xl"><Share2 size={20} className="text-blue-600"/></div>
                         <p className="mt-1 leading-relaxed">Select a destination below to route this document to another department.</p>
                       </div>
                       {forwardMsg && <div className={`p-4 rounded-xl font-black text-xs border uppercase tracking-widest flex items-center justify-center gap-2 ${forwardMsg.type === 'success' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'}`}>{forwardMsg.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>} {forwardMsg.text}</div>}
                       <form onSubmit={handleForwardInsideWorkspace} className="space-y-6 pt-4">
                         <div>
                           <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Target Destination</label>
                           <select value={forwardReceiverId} onChange={(e) => setForwardReceiverId(e.target.value)} className="block w-full border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-600 p-4 bg-gray-50 font-black text-gray-800 uppercase tracking-wide cursor-pointer transition-all" required>
                             <option value="" disabled>-- CHOOSE DEPARTMENT --</option>
                             {offices.filter(o => o.is_active === 1 || o.is_active === true).map((office) => ( <option key={office.id} value={office.id}>{office.office_name}</option> ))}
                           </select>
                         </div>
                         <button type="submit" disabled={forwardLoading || !forwardReceiverId} className={`w-full py-5 rounded-2xl font-black text-white text-sm flex items-center justify-center gap-3 transition-all active:scale-95 ${forwardLoading || !forwardReceiverId ? 'bg-gray-300 cursor-not-allowed text-gray-500' : 'bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200 hover:-translate-y-1'}`}>
                           {forwardLoading ? <RefreshCcw size={20} className="animate-spin"/> : <Navigation size={20}/>} {forwardLoading ? 'PROCESSING ROUTE...' : 'ROUTE DOCUMENT NOW'}
                         </button>
                       </form>
                     </div>
                   )}

                   {activeWorkspaceTab === 'history' && (
                     <div className="animate-in fade-in slide-in-from-right-4 duration-500 fill-mode-both">
                       <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Official Routing Ledger</h3>
                       {historyLoading ? (
                         <div className="text-center py-20"><RefreshCcw className="animate-spin mx-auto text-blue-500 mb-4" size={32}/> <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Loading Audit Log...</p></div>
                       ) : (
                         <div className="relative border-l-2 border-gray-100 ml-4 pl-8 space-y-10 pb-10 mt-4">
                           {fileHistory.map((log, idx) => (
                             <div key={idx} className="relative animate-in slide-in-from-bottom-4 fade-in" style={{ animationDelay: `${idx * 100}ms`, animationFillMode: 'both' }}>
                               <div className={`absolute -left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm transition-transform duration-500 hover:scale-150 ${log.action === 'ORIGIN' ? 'bg-purple-500' : (log.action === 'RECEIVED' || log.status === 'Completed' || log.status === 'RECEIVED') ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{formatDate(log.date)}</p>
                               <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                                 <div className="flex items-center gap-2 mb-4">
                                   {log.action === 'ORIGIN' && <span className="bg-purple-50 text-purple-600 px-3 py-1 rounded-md text-[10px] font-black uppercase border border-purple-100">Document Created</span>}
                                   {(log.action === 'SENT' || log.action === 'FORWARDED' || log.status === 'Forwarded') && <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-md text-[10px] font-black uppercase border border-blue-100">Routed / Forwarded</span>}
                                   {log.action === 'SEEN' && <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-md text-[10px] font-black uppercase border border-amber-100">Opened / Reviewing</span>}
                                   {(log.action === 'RECEIVED' || log.status === 'RECEIVED') && <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-md text-[10px] font-black uppercase border border-emerald-100">Officially Received</span>}
                                 </div>
                                 <div className="space-y-3">
                                   <div>
                                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Office Location</p>
                                      <p className="font-black text-gray-900 text-sm uppercase flex items-center gap-2 mt-1"><Building size={14} className="text-blue-500"/> {log.to || log.office}</p>
                                   </div>
                                 </div>
                               </div>
                             </div>
                           ))}
                         </div>
                       )}
                     </div>
                   )}
                </div>
             </div>
          </div>
       </div>
    </div>
  );
}

// ==========================================
// NEW: DASHBOARD DATA MODAL COMPONENT
// ==========================================
function DashboardDataModal({ type, token, onClose }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const config = {
     users: { icon: <Users size={28}/>, title: 'Registered Users', sub: 'Masterlist ng mga naka-enroll na empleyado', color: 'blue' },
     offices: { icon: <Building size={28}/>, title: 'System Offices', sub: 'Listahan ng lahat ng departamento', color: 'emerald' },
     transactions: { icon: <FileText size={28}/>, title: 'Global Operations', sub: 'Buong record ng mga transaksyon', color: 'amber' }
  };

  useEffect(() => {
     const fetchData = async () => {
        setLoading(true);
        setErrorMsg(null);
        
        let endpoint = '';
        if (type === 'users') endpoint = '/users/all';
        else if (type === 'offices') endpoint = '/hr/offices';
        else if (type === 'transactions') endpoint = '/hr/all-transactions';

        try {
           const res = await fetch(`${API_BASE_URL}${endpoint}`, { 
             headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
           });
           
           if (res.ok) {
              const json = await res.json();
              const items = Array.isArray(json) ? json : (json.transactions || json.offices || json.users || []);
              setData(items);
           } else {
              setErrorMsg(`API Failed: Error ${res.status}`);
           }
        } catch (err) { 
           setErrorMsg(`Network Error: ${err.message}`);
        } finally { 
           setLoading(false); 
        }
     };
     fetchData();
  }, [type, token]);

  const styleConfig = {
    blue: 'bg-blue-600 shadow-blue-200',
    emerald: 'bg-emerald-500 shadow-emerald-200',
    amber: 'bg-amber-500 shadow-amber-200'
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
       <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-[0.98] duration-500 max-h-full border border-white/20">
          
          <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50 relative overflow-hidden shrink-0">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl opacity-50 -mr-20 -mt-20 pointer-events-none"></div>
             <div className="flex items-center gap-5 relative z-10">
                <div className={`w-16 h-16 ${styleConfig[config[type].color]} text-white rounded-[1.5rem] flex items-center justify-center shadow-xl border border-white/20`}>
                   {config[type].icon}
                </div>
                <div>
                   <h2 className="text-3xl font-black text-gray-900 tracking-tight">{config[type].title}</h2>
                   <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">{config[type].sub}</p>
                </div>
             </div>
             <button onClick={onClose} className="p-3 bg-white text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all shadow-sm border border-gray-100 relative z-10 active:scale-95">
                <X size={24}/>
             </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-8">
             {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                   <RefreshCcw size={48} className="animate-spin mb-6 opacity-50"/>
                   <p className="font-black tracking-widest uppercase text-sm">Synchronizing Database...</p>
                </div>
             ) : errorMsg ? (
                <div className="text-center py-20">
                   <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-100">
                      <AlertCircle size={40} className="text-red-500"/>
                   </div>
                   <h3 className="text-xl font-black text-red-700 mb-2">Error sa Pagkuha ng Data</h3>
                   <p className="text-red-500 font-bold text-sm">{errorMsg}</p>
                </div>
             ) : data.length === 0 ? (
                <div className="text-center py-24">
                   <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
                      <SearchCheck size={40} className="text-gray-300"/>
                   </div>
                   <h3 className="text-xl font-black text-gray-700 mb-2">No Records Found</h3>
                   <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">Walang nahanap na impormasyon sa database para rito.</p>
                </div>
             ) : (
                <div className="border border-gray-100 rounded-[2rem] overflow-hidden shadow-sm">
                   <table className="w-full text-left">
                      {type === 'users' && (
                         <>
                            <thead className="bg-gray-50 border-b border-gray-100">
                               <tr>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Full Name</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Account ID</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">System Role</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Status</th>
                               </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                               {data.map(u => (
                                  <tr key={u.id} className="hover:bg-blue-50/40 transition-colors">
                                     <td className="px-8 py-5 font-black text-gray-900 uppercase">{u.full_name}</td>
                                     <td className="px-8 py-5 font-bold text-gray-500">{u.username}</td>
                                     <td className="px-8 py-5"><span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase border border-blue-200">{u.role}</span></td>
                                     <td className="px-8 py-5"><span className="flex items-center gap-1.5 text-xs font-black text-emerald-600 uppercase"><CheckCircle size={14}/> Active</span></td>
                                  </tr>
                               ))}
                            </tbody>
                         </>
                      )}
                      {type === 'offices' && (
                         <>
                            <thead className="bg-gray-50 border-b border-gray-100">
                               <tr>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Office Name</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Theme Color</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Status</th>
                               </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                               {data.map(o => (
                                  <tr key={o.id} className="hover:bg-emerald-50/40 transition-colors">
                                     <td className="px-8 py-5 font-black text-gray-900 uppercase">{o.office_name}</td>
                                     <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                           <div className="w-5 h-5 rounded-md shadow-sm border border-gray-200" style={{backgroundColor: o.theme_color}}></div>
                                           <span className="font-bold text-gray-500 text-xs uppercase">{o.theme_color}</span>
                                        </div>
                                     </td>
                                     <td className="px-8 py-5"><span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase border border-emerald-200">Active Unit</span></td>
                                  </tr>
                               ))}
                            </tbody>
                         </>
                      )}
                      {type === 'transactions' && (
                         <>
                            <thead className="bg-gray-50 border-b border-gray-100">
                               <tr>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Document</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Route (From &rarr; To)</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Status</th>
                                  <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Date</th>
                               </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                               {data.map(tx => (
                                  <tr key={tx.routing_id} className="hover:bg-amber-50/40 transition-colors">
                                     <td className="px-8 py-5">
                                        <p className="font-black text-gray-900 text-sm uppercase truncate max-w-[200px]">{tx.file_name || tx.title}</p>
                                     </td>
                                     <td className="px-8 py-5">
                                        <p className="font-black text-gray-700 text-xs uppercase">{tx.sender_office}</p>
                                        <p className="font-bold text-gray-400 text-[10px] uppercase mt-1">&rarr; {tx.receiver_office}</p>
                                     </td>
                                     <td className="px-8 py-5"><TransactionStateBadge status={tx.status} /></td>
                                     <td className="px-8 py-5 text-xs font-black text-gray-500">{new Date(tx.sent_date).toLocaleDateString()}</td>
                                  </tr>
                               ))}
                            </tbody>
                         </>
                      )}
                   </table>
                </div>
             )}
          </div>
       </div>
    </div>
  );
}

// ==========================================
// 5. HR ADMIN DASHBOARD VIEW
// ==========================================
function HRDashboardView({ themeColor, token, portalData, setDashboardModal, addLog, setSelectedGlobalDoc }) {
  const [stats, setStats] = useState({ totalUsers: 0, registeredOffices: 0, globalTransactions: 0 });
  const [systemHealth, setSystemHealth] = useState('Checking...');
  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGlobalActivities = async () => {
    try {
      const recentRes = await fetch(`${API_BASE_URL}/files/recent-global`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if (recentRes.ok) {
         const data = await recentRes.json();
         const rawList = data.activities || data.transactions || data.files || [];
         setRecentFiles((Array.isArray(rawList) ? rawList : []).map(f => normalizeDocument(f, 'global')));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const checkHealthManually = async () => {
    if (!token) return;
    addLog("Manual Health Ping Initiated...");
    setSystemHealth('PINGING...');
    try {
      const res = await fetch(`${API_BASE_URL}/health`, {
        headers: { 'Accept': 'application/json' }
      });
      if(res.ok) {
         setSystemHealth('100% ONLINE');
         addLog("Health Probe: SUCCESS");
      } else {
         setSystemHealth('API ERROR');
         addLog(`Health Probe: ERROR ${res.status}`);
      }
    } catch(e) {
       setSystemHealth('OFFLINE');
       addLog("Health Probe: FAILED (Server Offline)");
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        let currentStats = { totalUsers: 0, registeredOffices: 0, globalTransactions: 0 };
        const statsRes = await fetch(`${API_BASE_URL}/hr/dashboard-stats`, { 
          headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
        });
        if (statsRes.ok) {
          const data = await statsRes.json();
          currentStats = {
            totalUsers: data.totalUsers || data.total_users || 0,
            registeredOffices: data.registeredOffices || data.total_offices || 0,
            globalTransactions: data.globalTransactions || data.total_files || data.total_transactions || 0
          };
        }
        if (currentStats.totalUsers === 0) {
            const uRes = await fetch(`${API_BASE_URL}/users/all`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } });
            if (uRes.ok) { const uData = await uRes.json(); currentStats.totalUsers = Array.isArray(uData) ? uData.length : 0; }
        }
        if (currentStats.registeredOffices === 0) {
            const oRes = await fetch(`${API_BASE_URL}/hr/offices`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } });
            if (oRes.ok) { const oData = await oRes.json(); currentStats.registeredOffices = (Array.isArray(oData) ? oData : (oData.offices || [])).length; }
        }
        setStats(currentStats);
      } catch (err) { console.error("Stats Error", err); }
    };

    setLoading(true);
    checkHealthManually();
    Promise.all([fetchStats(), fetchGlobalActivities()]).finally(() => {
      setLoading(false);
    });
  }, [token]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-black text-gray-800 mb-2">Welcome Admin, {portalData?.full_name}</h2>
        <p className="text-gray-500 font-medium">Here's the global system overview for today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          icon={<Users/>} 
          label="Total Registered Users" 
          value={stats.totalUsers} 
          sub="Active in Database"
          color="blue" 
          onClick={() => setDashboardModal('users')}
        />
        <StatCard 
          icon={<Building/>} 
          label="Registered Offices" 
          value={stats.registeredOffices} 
          sub="Government Units"
          color="emerald" 
          onClick={() => setDashboardModal('offices')}
        />
        <StatCard 
          icon={<FileText/>} 
          label="Global Transactions" 
          value={stats.globalTransactions} 
          sub="Documents Processed"
          color="amber" 
          onClick={() => setDashboardModal('transactions')}
        />
        <StatCard 
          icon={<Cpu/>} 
          label="Server Uptime" 
          value={systemHealth} 
          sub="Main API Node"
          color="purple" 
          isText
          onClick={checkHealthManually} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <h3 className="text-lg font-black text-gray-800">Recent Global Document Activities</h3>
            <button onClick={fetchGlobalActivities} className="p-2 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-500 shadow-sm transition-colors">
              <RefreshCcw size={16} className={loading ? 'animate-spin' : ''}/>
            </button>
          </div>
          <div className="overflow-x-auto overflow-y-auto max-h-[400px] custom-scrollbar relative">
            <table className="min-w-full text-left">
              <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4 text-xs font-black text-gray-500 uppercase tracking-wider">Document Details</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-500 uppercase tracking-wider">Sender / Office</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-500 uppercase tracking-wider">Time Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 bg-white">
                {loading ? (
                  <tr><td colSpan="4" className="text-center py-10 text-gray-500"><RefreshCcw className="animate-spin mx-auto mb-2"/> Loading...</td></tr>
                ) : recentFiles.length > 0 ? recentFiles.map((act) => (
                  <tr key={act.id} onClick={() => setSelectedGlobalDoc(act)} className="hover:bg-blue-50/40 transition-colors cursor-pointer group">
                    <td className="px-6 py-4">
                      <p className="font-extrabold text-gray-800 text-sm truncate max-w-[150px] group-hover:text-blue-600 transition-colors">{act.title}</p>
                      <p className="text-[11px] font-bold text-gray-500 uppercase mt-1">{act.category}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-gray-800">{act.sender}</p>
                      <p className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1 mt-0.5">
                        <Building size={10}/> {act.relatedOffice}
                      </p>
                    </td>
                    <td className="px-6 py-4"><TransactionStateBadge status={act.processState} /></td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-gray-700">{new Date(act.dateCreated).toLocaleDateString()}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5"><Clock size={10} className="inline mr-1"/>{new Date(act.dateCreated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold">No global transactions found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 flex flex-col">
          <h3 className="text-lg font-black text-gray-800 border-b pb-4 mb-4">System Infrastructure Health</h3>
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3 text-emerald-800"><Server size={24}/> <span className="font-bold">Main Server</span></div>
              <span className="px-3 py-1 bg-emerald-200 text-emerald-900 rounded-lg text-xs font-black uppercase tracking-wider">{systemHealth.includes('ONLINE') ? 'ONLINE' : 'OFFLINE'}</span>
            </div>
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3 text-blue-800"><Database size={24}/> <span className="font-bold">Database Connect</span></div>
              <span className="px-3 py-1 bg-blue-200 text-blue-900 rounded-lg text-xs font-black uppercase tracking-wider">{systemHealth.includes('ONLINE') ? 'SECURE' : 'FAILED'}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ==========================================
// 6. EMPLOYEE DASHBOARD VIEW
// ==========================================
function EmployeeDashboardView({ portalData, token, setCurrentView }) {
  const [stats, setStats] = useState({ pending_incoming: 0, pending_outgoing: 0 });
  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [inRes, outRes] = await Promise.all([
          fetch(`${API_BASE_URL}/files/incoming`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } }),
          fetch(`${API_BASE_URL}/files/outgoing`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } })
        ]);

        let inList = [];
        let outList = [];

        if (inRes.ok) {
            const inData = await inRes.json();
            const rawIn = inData.inbox || inData.incoming || inData || [];
            inList = (Array.isArray(rawIn) ? rawIn : []).map(f => normalizeDocument(f, 'incoming'));
        }
        
        if (outRes.ok) {
            const outData = await outRes.json();
            const rawOut = outData.outgoing || outData.outbox || outData || [];
            outList = (Array.isArray(rawOut) ? rawOut : []).map(f => normalizeDocument(f, 'outgoing'));
        }

        const pendingIn = inList.filter(f => f.processState === 'SENT').length;
        const pendingOut = outList.filter(f => f.processState !== 'RECEIVED').length;
        
        setStats({ pending_incoming: pendingIn, pending_outgoing: pendingOut });

        const combined = [...inList, ...outList].sort((a, b) => new Date(b.dateCreated) - new Date(a.dateCreated));
        setRecentFiles(combined.slice(0, 6)); 

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
        <h2 className="text-2xl font-black text-gray-800 mb-2 relative z-10">Hello, {portalData?.full_name}</h2>
        <p className="text-gray-500 font-medium relative z-10">Welcome back to {portalData?.office_name} dashboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div onClick={() => setCurrentView('incoming')} className="bg-gradient-to-br from-blue-500 to-blue-700 p-6 rounded-3xl shadow-md text-white cursor-pointer hover:-translate-y-1 transition-transform group">
          <div className="flex justify-between items-center mb-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><Inbox size={28}/></div>
            <ArrowRight className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all"/>
          </div>
          <h3 className="text-4xl font-black">{stats.pending_incoming || 0}</h3>
          <p className="text-blue-100 font-bold text-sm uppercase tracking-wider mt-1">Pending Incoming</p>
        </div>
        <div onClick={() => setCurrentView('outgoing')} className="bg-gradient-to-br from-amber-500 to-amber-700 p-6 rounded-3xl shadow-md text-white cursor-pointer hover:-translate-y-1 transition-transform group">
          <div className="flex justify-between items-center mb-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><Send size={28}/></div>
            <ArrowRight className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all"/>
          </div>
          <h3 className="text-4xl font-black">{stats.pending_outgoing || 0}</h3>
          <p className="text-amber-100 font-bold text-sm uppercase tracking-wider mt-1">Pending Outgoing</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 md:p-8">
        <div className="flex justify-between items-center border-b pb-4 mb-6">
          <h3 className="text-lg font-black text-gray-800">Your Recent Activity</h3>
        </div>
        {loading ? <div className="text-center py-10 text-gray-500"><RefreshCcw className="animate-spin mx-auto mb-2"/> Loading...</div> : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {recentFiles.length > 0 ? recentFiles.slice(0,6).map((file, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-colors border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="bg-white p-2.5 rounded-xl text-gray-400 shadow-sm"><FileText size={20}/></div>
                  <div>
                    <p className="text-sm font-extrabold text-gray-800 truncate max-w-[180px]">{file.title}</p>
                    <p className="text-[11px] font-bold text-gray-500 uppercase">{file.category} • {new Date(file.dateCreated).toLocaleDateString()}</p>
                  </div>
                </div>
                <TransactionStateBadge status={file.processState} />
              </div>
            )) : <div className="col-span-2 text-center py-8 text-gray-500 font-bold">No recent activities found.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 7. INCOMING VIEW
// ==========================================
function IncomingView({ token, portalData }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchIncoming = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/files/incoming`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if (res.ok) {
        const data = await res.json();
        const rawList = data.inbox || data.incoming || data || [];
        setFiles((Array.isArray(rawList) ? rawList : []).map(f => normalizeDocument(f, 'incoming')));
      }
    } catch (e) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchIncoming(); }, [token]);

  return (
    <div className="animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-800 flex items-center gap-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl"><ArrowDownLeft size={24} /></div> Incoming Documents
          </h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Review and receive documents sent to your office.</p>
        </div>
        <button onClick={fetchIncoming} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 shadow-sm transition-all active:scale-95">
          <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Document Profile</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">From Office</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Date / Time</th>
                <th className="px-6 py-4 text-right text-xs font-black text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold"><RefreshCcw className="animate-spin mx-auto mb-2" size={24}/> Loading...</td></tr>
              ) : files.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold"><Inbox className="mx-auto mb-2 opacity-50" size={32}/> No incoming documents found.</td></tr>
              ) : (
                files.map((file) => {
                  const isNew = file.processState === 'SENT';
                  return (
                    <tr key={file.id} onClick={() => setSelectedFile(file)} className={`cursor-pointer group transition-all duration-200 ${isNew ? 'bg-blue-50/30' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-5 whitespace-nowrap group-hover:bg-blue-50/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl border transition-colors duration-300 ${isNew ? 'bg-blue-100 border-blue-200 text-blue-600' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                            <FileText size={20} />
                          </div>
                          <div>
                            <div className={`text-sm ${isNew ? 'font-black text-gray-900' : 'font-extrabold text-gray-800'}`}>
                              {file.title}
                            </div>
                            <div className="text-[11px] font-bold mt-1.5 flex items-center gap-2">
                              <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider">
                                {file.category}
                              </span>
                              <span className="text-gray-400 truncate max-w-[200px]" title={file.description}>
                                {file.description}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="text-sm font-extrabold text-gray-800">{file.relatedOffice}</div>
                        <div className="text-xs text-gray-500 font-medium">{file.relatedUser}</div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500 font-bold">
                        {new Date(file.dateCreated).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-right">
                        <TransactionStateBadge status={file.processState} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selectedFile && <DocumentWorkspaceModal file={selectedFile} viewMode="incoming" token={token} portalData={portalData} onClose={() => setSelectedFile(null)} onStatusChange={fetchIncoming} />}
    </div>
  );
}

// ==========================================
// 8. OUTGOING VIEW
// ==========================================
function OutgoingView({ token, portalData }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchOutgoing = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/files/outgoing`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if (res.ok) {
        const data = await res.json();
        const rawList = data.outgoing || data.outbox || data || [];
        setFiles((Array.isArray(rawList) ? rawList : []).map(f => normalizeDocument(f, 'outgoing')));
      }
    } catch (e) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchOutgoing(); }, [token]);

  return (
    <div className="animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-800 flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-xl"><ArrowUpRight size={24} /></div> Outgoing Sent Files
          </h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Track the status of documents you transmitted.</p>
        </div>
        <button onClick={fetchOutgoing} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 shadow-sm transition-all active:scale-95">
          <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Document Profile</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Sent To</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Date Transmitted</th>
                <th className="px-6 py-4 text-right text-xs font-black text-gray-500 uppercase tracking-wider">Destination Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold"><RefreshCcw className="animate-spin mx-auto mb-2" size={24}/> Loading...</td></tr>
              ) : files.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold"><Send className="mx-auto mb-2 opacity-50" size={32}/> No outgoing documents found.</td></tr>
              ) : (
                files.map((file) => (
                  <tr key={file.id} onClick={() => setSelectedFile(file)} className="cursor-pointer hover:bg-gray-50 group transition-all duration-200">
                    <td className="px-6 py-5 whitespace-nowrap group-hover:bg-amber-50/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gray-100 border border-gray-200 text-gray-500 rounded-xl transition-colors duration-300 group-hover:border-amber-200 group-hover:text-amber-600 group-hover:bg-amber-100">
                          <FileText size={20} />
                        </div>
                        <div>
                          <div className="text-sm font-extrabold text-gray-800">
                            {file.title}
                          </div>
                          <div className="text-[11px] font-bold mt-1.5 flex items-center gap-2">
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider">
                              {file.category}
                            </span>
                            <span className="text-gray-400 truncate max-w-[200px]" title={file.description}>
                              {file.description}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="text-sm font-extrabold text-gray-800">{file.relatedOffice}</div>
                      <div className="text-xs text-gray-500 font-medium">{file.relatedUser}</div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500 font-bold">
                      {new Date(file.dateCreated).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <TransactionStateBadge status={file.processState} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selectedFile && <DocumentWorkspaceModal file={selectedFile} viewMode="outgoing" token={token} portalData={portalData} onClose={() => setSelectedFile(null)} onStatusChange={fetchOutgoing} />}
    </div>
  );
}

// ==========================================
// 9. FORWARD VIEW (MULTIPLE)
// ==========================================
function ForwardView({ token, themeColor, portalData }) {
  const [files, setFiles] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFileIds, setSelectedFileIds] = useState([]);
  const [forwardReceiverId, setForwardReceiverId] = useState('');
  const [forwardLoading, setForwardLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [filesRes, officesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/files/forwardable`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } }),
        fetch(`${API_BASE_URL}/hr/offices`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } })
      ]);
      if (filesRes.ok) {
         const data = await filesRes.json();
         const rawList = data.files || data.forwardable || data || [];
         setFiles((Array.isArray(rawList) ? rawList : []).map(f => normalizeDocument(f, 'forward')));
      }
      if (officesRes.ok) {
         const offData = await officesRes.json();
         setOffices(Array.isArray(offData) ? offData : (offData.offices || []));
      }
    } catch (e) {
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [token]);

  const handleToggleSelect = (fileId) => {
    setSelectedFileIds(prev => prev.includes(fileId) ? prev.filter(id => id !== fileId) : [...prev, fileId]);
  };

  const handleSelectAll = () => {
    if (selectedFileIds.length === files.length) {
      setSelectedFileIds([]);
    } else {
      setSelectedFileIds(files.map(f => f.fileId));
    }
  };

  const handleBulkForward = async (e) => {
    e.preventDefault();
    if (selectedFileIds.length === 0 || !forwardReceiverId) return;
    setForwardLoading(true);
    setStatusMsg('');

    try {
      const promises = selectedFileIds.map(file_id => 
        fetch(`${API_BASE_URL}/files/forward`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
          body: JSON.stringify({ file_id, receiver_office_id: forwardReceiverId })
        })
      );
      
      await Promise.all(promises);
      setStatusMsg({ type: 'success', text: `Successfully routed ${selectedFileIds.length} document(s)!` });
      
      const targetOfficeName = offices.find(o => String(o.id) === String(forwardReceiverId))?.office_name || 'Selected Office';
      
      setFiles(prevFiles => prevFiles.map(f => {
        if (selectedFileIds.includes(f.fileId)) {
          return { 
            ...f, 
            processState: 'FORWARDED',
            history: [...(f.history || []), {
              from: portalData?.office_name || 'Current Office',
              to: targetOfficeName,
              date: new Date().toISOString(),
              status: 'Forwarded',
              action: 'FORWARDED',
              office: targetOfficeName,
              user: portalData?.full_name || 'System User'
            }]
          };
        }
        return f;
      }));
      
      setSelectedFileIds([]);
      setForwardReceiverId('');
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error routing documents.' });
    } finally {
      setForwardLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-3">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><Share2 size={24} /></div> Bulk Document Routing
        </h2>
        
        {statusMsg && (
          <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border font-bold text-sm ${statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
            {statusMsg.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />} {statusMsg.text}
          </div>
        )}

        <form onSubmit={handleBulkForward} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 mb-8 flex flex-col md:flex-row gap-4 items-end shadow-inner">
          <div className="flex-1 w-full">
            <label className="block text-xs font-black text-gray-600 uppercase tracking-wider mb-2">Target Routing Destination</label>
            <select value={forwardReceiverId} onChange={(e) => setForwardReceiverId(e.target.value)} required className="w-full border-2 border-gray-300 rounded-xl p-3.5 bg-white font-bold focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer">
              <option value="" disabled>-- Select Office Destination --</option>
              {offices.filter(o => o.is_active === 1 || o.is_active === true).map(o => ( <option key={o.id} value={o.id}>{o.office_name}</option> ))}
            </select>
          </div>
          <button type="submit" disabled={forwardLoading || selectedFileIds.length === 0 || !forwardReceiverId} className={`w-full md:w-auto px-8 py-3.5 rounded-xl text-white font-black flex justify-center items-center gap-2 transition-all shadow-md active:scale-95 ${forwardLoading || selectedFileIds.length === 0 || !forwardReceiverId ? 'bg-gray-400 cursor-not-allowed opacity-70' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-1'}`}>
            {forwardLoading ? <RefreshCcw size={18} className="animate-spin" /> : <Navigation size={18} />} Route {selectedFileIds.length} Selected
          </button>
        </form>

        <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
          <div className="overflow-x-auto max-h-[500px] custom-scrollbar">
            <table className="min-w-full divide-y divide-gray-200 relative">
              <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4 text-left w-10">
                    <input type="checkbox" onChange={handleSelectAll} checked={files.length > 0 && selectedFileIds.length === files.length} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer" />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Document Details</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-4 text-right text-xs font-black text-gray-500 uppercase tracking-wider">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold"><RefreshCcw className="animate-spin mx-auto mb-2" size={24}/> Fetching repository...</td></tr>
                ) : files.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500 font-bold">No documents available to forward.</td></tr>
                ) : (
                  files.map((file) => {
                    const isSelected = selectedFileIds.includes(file.fileId);
                    return (
                      <tr key={file.id} onClick={() => handleToggleSelect(file.fileId)} className={`cursor-pointer transition-colors ${isSelected ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}>
                        <td className="px-6 py-4"><input type="checkbox" checked={isSelected} readOnly className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer" /></td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-200 text-blue-700' : 'bg-gray-100 text-gray-500'}`}><FileText size={18} /></div>
                            <div>
                               <div className="text-sm font-extrabold text-gray-800">{file.title}</div>
                               <div className="text-[11px] font-bold mt-1 flex items-center gap-2">
                                 <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider">{file.category}</span>
                                 <span className="text-gray-400 truncate max-w-[200px]" title={file.description}>{file.description}</span>
                               </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4"><p className="text-xs font-extrabold text-gray-700">{file.relatedOffice}</p></td>
                        <td className="px-6 py-4 text-right"><TransactionStateBadge status={file.processState} /></td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 10. REPORTS VIEW
// ==========================================
function ReportsView({ token, portalData }) {
  const [reportType, setReportType] = useState('incoming');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/files/report`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if (res.ok) {
        const data = await res.json();
        const rawLogs = data.logs || data || [];
        const filteredData = (Array.isArray(rawLogs) ? rawLogs : []).filter(item => item.type && item.type.toLowerCase() === reportType);
        const mappedData = filteredData.map(item => normalizeDocument(item, reportType));
        setLogs(mappedData);
      }
    } catch (e) {
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchReports(); }, [reportType, token]);

  const filteredLogs = logs.filter(log => {
    if (!dateFrom && !dateTo) return true;
    const logDate = new Date(log.dateCreated).getTime();
    const from = dateFrom ? new Date(dateFrom).getTime() : 0;
    const to = dateTo ? new Date(dateTo).getTime() + 86400000 : Infinity;
    return logDate >= from && logDate <= to;
  });

  const handlePrint = () => window.print();

  return (
    <div className="animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 no-print mb-6">
        <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-3">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Printer size={24} /></div> Document Audit Reports
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-gray-50 p-5 rounded-2xl border border-gray-200 shadow-inner">
          <div>
            <label className="block text-xs font-black text-gray-600 uppercase tracking-wider mb-2">Report Data Type</label>
            <select value={reportType} onChange={(e)=>setReportType(e.target.value)} className="w-full border-2 border-gray-300 rounded-xl p-3 bg-white font-bold cursor-pointer">
              <option value="incoming">Incoming Transactions</option>
              <option value="outgoing">Outgoing Transactions</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-gray-600 uppercase tracking-wider mb-2">Start Date</label>
            <input type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="w-full border-2 border-gray-300 rounded-xl p-3 bg-white font-bold cursor-pointer"/>
          </div>
          <div>
            <label className="block text-xs font-black text-gray-600 uppercase tracking-wider mb-2">End Date</label>
            <input type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="w-full border-2 border-gray-300 rounded-xl p-3 bg-white font-bold cursor-pointer"/>
          </div>
          <button onClick={handlePrint} className="w-full py-3.5 bg-gray-800 hover:bg-black text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all">
            <Printer size={18} /> Print Audit
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden printable-report">
        <div className="hidden print:block p-8 border-b-2 border-gray-800 mb-4">
          <h1 className="text-2xl font-black text-center">{portalData?.office_name}</h1>
          <p className="text-center text-sm font-bold uppercase mt-1">Official {reportType} Document Audit Report</p>
          {(dateFrom || dateTo) && <p className="text-center text-xs mt-1">Period: {dateFrom || 'Start'} to {dateTo || 'Present'}</p>}
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="min-w-full divide-y divide-gray-200 printable-report">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-black text-gray-600 uppercase tracking-wider">Document Details</th>
                <th className="px-4 py-3 text-left text-xs font-black text-gray-600 uppercase tracking-wider">Category & Deadline</th>
                <th className="px-4 py-3 text-left text-xs font-black text-gray-600 uppercase tracking-wider">Related Office</th>
                <th className="px-4 py-3 text-right text-xs font-black text-gray-600 uppercase tracking-wider">Process State</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan="4" className="px-4 py-8 text-center text-gray-500 font-bold"><RefreshCcw className="animate-spin mx-auto mb-2"/> Generating logs...</td></tr>
              ) : filteredLogs.length === 0 ? (
                <tr><td colSpan="4" className="px-4 py-8 text-center text-gray-500 font-bold">No transactions found for this period.</td></tr>
              ) : (
                filteredLogs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-4 py-4">
                      <p className="text-sm font-extrabold text-blue-900">{log.title}</p>
                      <p className="text-[11px] text-gray-500 font-bold mt-1 truncate max-w-[250px]">{log.description}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-[10px] font-black bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200 uppercase">{log.category}</span>
                      <div className="mt-2 text-[11px] font-bold text-gray-500 flex items-center gap-1">
                        <Clock size={12}/> Sent: {new Date(log.dateCreated).toLocaleDateString()}
                      </div>
                      {log.deadline && (
                        <div className="mt-1 text-[11px] font-bold text-red-500 flex items-center gap-1">
                          <CalendarDays size={12}/> Due: {new Date(log.deadline).toLocaleDateString()}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-bold text-gray-800 flex items-center gap-1.5"><Building size={14} className="text-gray-400"/> {log.relatedOffice}</p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5"><User size={12} className="text-gray-400"/> {log.relatedUser}</p>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <TransactionStateBadge status={log.processState} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          .printable-report, .printable-report * { visibility: visible; }
          .printable-report { position: absolute; left: 0; top: 0; width: 100%; border: none; box-shadow: none; }
          .no-print { display: none !important; }
        }
      `}} />
    </div>
  );
}

// ==========================================
// 11. SEND NEW DATA COMPONENT
// ==========================================
function SendFileView({ token, themeColor }) {
  const [file, setFile] = useState(null);
  const [receiverIds, setReceiverIds] = useState([]);
  const [title, setTitle] = useState('');
  const [documentType, setDocumentType] = useState('');
  const [subject, setSubject] = useState('');
  const [validityDate, setValidityDate] = useState('');
  const [offices, setOffices] = useState([]); 
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/hr/offices`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } })
      .then(res => res.ok ? res.json() : [])
      .then(data => setOffices(Array.isArray(data) ? data : (data.offices || [])))
      .catch(console.error);
  }, [token]);

  const handleToggleOffice = (id) => setReceiverIds(prev => prev.includes(id) ? prev.filter(o => o !== id) : [...prev, id]);
  const handleSelectAllOffices = () => {
    const active = offices.filter(o => o.is_active === 1 || o.is_active === true);
    setReceiverIds(receiverIds.length === active.length ? [] : active.map(o => o.id));
  };
  const handleDrag = (e) => { e.preventDefault(); e.stopPropagation(); setDragActive(e.type === "dragenter" || e.type === "dragover"); };
  const handleDrop = (e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || receiverIds.length === 0 || !title || !documentType || !subject) {
       setStatusMsg({ type: 'error', text: 'Mangyaring kumpletuhin ang impormasyon at pumili ng kahit isang tatanggap.'}); return;
    }
    setLoading(true); setStatusMsg('');
    
    const formData = new FormData();
    formData.append('document', file);
    formData.append('receiver_office_ids', JSON.stringify(receiverIds));
    formData.append('title', title);
    formData.append('document_type', documentType);
    formData.append('subject', subject);
    formData.append('validity_date', validityDate);

    try {
      const response = await fetch(`${API_BASE_URL}/files/send`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData });
      const data = await response.json();
      if (response.ok) {
        setStatusMsg({ type: 'success', text: `Document successfully sent to ${receiverIds.length} office(s)!` });
        setFile(null); setReceiverIds([]); setTitle(''); setDocumentType(''); setSubject(''); setValidityDate('');
      } else setStatusMsg({ type: 'error', text: data.message });
    } catch (err) { setStatusMsg({ type: 'error', text: 'Server connection error.' }); } 
    finally { setLoading(false); }
  };

  const activeOffices = offices.filter(o => o.is_active === 1 || o.is_active === true);

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-sm p-8 md:p-10 border border-gray-200">
         <h2 className="text-2xl font-extrabold text-gray-800 mb-8 flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="p-3 rounded-2xl bg-opacity-10 transition-transform hover:rotate-12" style={{ backgroundColor: themeColor || '#3b82f6', color: themeColor || '#3b82f6' }}><UploadCloud size={28} /></div>
            Transmit New Data or File
          </h2>
          {statusMsg && <div className={`mb-8 p-4 rounded-xl flex items-center gap-3 border font-extrabold text-sm ${statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>{statusMsg.text}</div>}

          <form onSubmit={handleSubmit} className="space-y-8">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider border-b pb-2">Document Details</h3>
                    <div><label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Document Title</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400"><Type size={18}/></div><input type="text" required value={title} onChange={(e)=>setTitle(e.target.value)} className="w-full pl-11 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 font-bold text-gray-800 bg-gray-50 focus:bg-white" placeholder="Ex: Q3 Financial Report" /></div></div>
                    <div><label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Data / File Category</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400"><Tag size={18}/></div><select required value={documentType} onChange={(e)=>setDocumentType(e.target.value)} className="w-full pl-11 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 font-bold text-gray-800 bg-gray-50 focus:bg-white cursor-pointer"><option value="" disabled>-- Select Category --</option><option value="Memorandum">Memorandum</option><option value="Resolution">Resolution / Ordinance</option><option value="Financial">Financial / Budget Report</option><option value="Letter">Official Letter / Correspondence</option><option value="System Data">System Data / Archive</option><option value="Other">Other / Miscellaneous</option></select></div></div>
                    <div><label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Subject / Description</label><div className="relative"><div className="absolute top-4 left-0 pl-4 flex items-start pointer-events-none text-gray-400"><AlignLeft size={18}/></div><textarea required value={subject} onChange={(e)=>setSubject(e.target.value)} rows="3" className="w-full pl-11 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 font-bold text-gray-800 bg-gray-50 focus:bg-white" placeholder="Briefly describe the contents..." /></div></div>
                    <div><label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Validity / Deadline (Optional)</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400"><CalendarDays size={18}/></div><input type="date" value={validityDate} onChange={(e)=>setValidityDate(e.target.value)} className="w-full pl-11 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 font-bold text-gray-700 bg-gray-50 focus:bg-white cursor-pointer" /></div></div>
                </div>

                <div className="space-y-6">
                   <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider border-b pb-2">Routing & Attachment</h3>
                   <div>
                      <div className="flex justify-between items-end mb-2"><label className="block text-xs font-black text-gray-500 uppercase tracking-wider">Target Destinations ({receiverIds.length})</label><button type="button" onClick={handleSelectAllOffices} className="text-[10px] font-black text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors">{receiverIds.length === activeOffices.length ? 'Unselect All' : 'Select All'}</button></div>
                      <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-3 max-h-[220px] overflow-y-auto shadow-inner space-y-2 custom-scrollbar">{activeOffices.length === 0 ? <p className="text-sm text-gray-500 font-bold p-4 text-center">No active offices.</p> : activeOffices.map((office) => { const isSelected = receiverIds.includes(office.id); return (<div key={office.id} onClick={() => handleToggleOffice(office.id)} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border-2 ${isSelected ? 'bg-blue-50 border-blue-500 shadow-sm' : 'bg-white border-transparent hover:border-gray-300 shadow-sm'}`}><div className={`w-5 h-5 rounded flex items-center justify-center border-2 ${isSelected ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'}`}>{isSelected && <CheckSquare size={14} className="text-white" />}</div><Building size={16} className={isSelected ? 'text-blue-600' : 'text-gray-400'} /><span className={`text-sm font-extrabold ${isSelected ? 'text-blue-900' : 'text-gray-700'}`}>{office.office_name}</span></div>);})}</div>
                    </div>
                    <div>
                       <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2 mt-4">Secure Attachment</label>
                       <div onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop} className={`mt-1 flex flex-col justify-center items-center px-6 pt-10 pb-12 border-2 border-dashed rounded-2xl cursor-pointer relative ${dragActive ? 'border-blue-500 bg-blue-50 scale-105' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50/30 bg-gray-50'}`}><input id="file-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={(e) => setFile(e.target.files[0])} /><FileUp className={`mx-auto h-16 w-16 mb-4 ${dragActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-blue-400 group-hover:-translate-y-2'}`} /><div className="text-center z-0 pointer-events-none"><p className="text-sm font-extrabold text-blue-600 mb-1">Click to browse or drag and drop</p><p className="text-xs font-bold text-gray-500">Supports PDF, DOCX, XLSX, Images, System Data</p></div>{file && (<div className="mt-6 z-20 relative w-full px-4"><div className="bg-white p-4 rounded-xl border-2 border-emerald-200 shadow-sm flex items-center justify-between"><div className="flex items-center gap-3 overflow-hidden"><div className="bg-emerald-100 p-2 rounded-lg"><Paperclip size={18} className="text-emerald-700"/></div><span className="text-sm font-extrabold text-gray-800 truncate">{file.name}</span></div><button type="button" onClick={(e) => {e.preventDefault(); setFile(null);}} className="p-1.5 hover:bg-red-100 text-red-500 rounded-lg active:scale-95"><X size={16}/></button></div></div>)}</div>
                    </div>
                </div>
             </div>
             <div className="pt-6 border-t border-gray-100">
                <button type="submit" disabled={loading || !file || receiverIds.length === 0} className={`w-full py-4.5 rounded-2xl text-white font-black text-lg shadow-md transition-all flex items-center justify-center gap-3 ${loading || !file || receiverIds.length === 0 ? 'bg-gray-400 cursor-not-allowed opacity-70' : 'hover:shadow-xl hover:-translate-y-1 active:scale-95'}`} style={{ backgroundColor: (loading || !file || receiverIds.length === 0) ? '' : (themeColor || '#3b82f6') }}>{loading ? <RefreshCcw className="animate-spin" size={24}/> : <Send size={24}/>}{loading ? 'Encrypting & Routing...' : 'Transmit Document Securely'}</button>
             </div>
          </form>
      </div>
    </div>
  );
}

// ==========================================
// 12. MANAGE OFFICES VIEW
// ==========================================
function ManageOfficesView({ token, themeColor }) {
  const [officeName, setOfficeName] = useState('');
  const [color, setColor] = useState('#1e293b'); 
  const [msg, setMsg] = useState('');
  const [officesList, setOfficesList] = useState([]);

  const fetchOffices = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hr/offices`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      const data = await response.json();
      if (response.ok) setOfficesList(Array.isArray(data) ? data : (data.offices || []));
    } catch (err) {}
  };

  useEffect(() => { fetchOffices(); }, [token]); 

  const handleAdd = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      const response = await fetch(`${API_BASE_URL}/hr/office`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        body: JSON.stringify({ office_name: officeName, theme_color: color })
      });
      const data = await response.json();
      if (response.ok) { setMsg({type: 'success', text: 'Nagawa at nairehistro na ang bagong opisina!'}); setOfficeName(''); fetchOffices(); } 
      else setMsg({type: 'error', text: data.message});
    } catch (err) { setMsg({type: 'error', text: 'Error sa server.'}); }
  };

  const handleDeactivate = async (id) => {
    if(!window.confirm("Sigurado ka bang gusto mong i-deactivate ang opisinang ito?")) return;
    try {
      const response = await fetch(`${API_BASE_URL}/hr/office/${id}/deactivate`, { 
        method: 'PUT', 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if(response.ok) { setMsg({type: 'success', text: 'Na-deactivate ang opisina.'}); fetchOffices(); }
    } catch(err) {}
  };

  const handleRestore = async (id) => {
    if(!window.confirm("I-restore ang opisinang ito?")) return;
    try {
      const response = await fetch(`${API_BASE_URL}/hr/office/${id}/restore`, { 
        method: 'PUT', 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if(response.ok) { setMsg({type: 'success', text: 'Nai-restore ang opisina.'}); fetchOffices(); }
    } catch(err) {}
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-sm p-8 border border-gray-200">
        <h2 className="text-2xl font-extrabold mb-8 flex items-center gap-3 border-b border-gray-100 pb-5" style={{ color: themeColor }}>
          <div className="p-2.5 rounded-xl bg-opacity-10" style={{ backgroundColor: themeColor }}><Building size={24} /></div>
          Mag-Add ng Bagong Opisina
        </h2>
        {msg && <div className={`mb-6 p-4 rounded-xl font-bold text-sm border shadow-sm ${msg.type==='success'?'bg-emerald-50 text-emerald-700 border-emerald-200':'bg-red-50 text-red-700 border-red-200'}`}>{msg.text}</div>}
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-extrabold text-gray-700 mb-2.5">Pangalan ng Departamento / Opisina</label>
            <input type="text" value={officeName} onChange={e => setOfficeName(e.target.value)} className="w-full border border-gray-300 p-3.5 rounded-xl focus:ring-4 bg-gray-50 hover:bg-white transition-all font-bold" required placeholder="Hal: Engineering Dept" />
          </div>
          <div>
            <label className="block text-sm font-extrabold text-gray-700 mb-2.5">Tema / Kulay</label>
            <div className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
              <input type="color" value={color} onChange={e => setColor(e.target.value)} className="h-10 w-16 border rounded-lg cursor-pointer" />
              <span className="text-gray-700 font-mono text-xs font-bold">{color}</span>
            </div>
          </div>
          <div className="md:col-span-3">
            <button type="submit" className="w-full py-4 rounded-xl text-white font-black transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 mt-2 flex items-center justify-center gap-2" style={{ backgroundColor: themeColor }}>
              <CheckCircle size={20}/> I-Save at I-rehistro sa Database
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50">
          <h3 className="text-lg font-black text-gray-800 flex justify-between items-center">
            Listahan ng mga Opisina (Masterlist)
            <button onClick={fetchOffices} className="text-gray-500 hover:text-gray-800"><RefreshCcw size={18}/></button>
          </h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar max-h-[600px]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Pangalan ng Opisina</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Tema (Color)</th>
                <th className="px-6 py-4 text-center text-xs font-black text-gray-500 uppercase tracking-wider">Admin Controls</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {officesList.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-10 text-gray-500 font-bold">Walang nakitang opisina.</td></tr>
              ) : (
                officesList.map((off) => {
                  const isActive = off.is_active === 1 || off.is_active === true;
                  return (
                    <tr key={off.id} className={`transition-colors ${isActive ? 'hover:bg-gray-50' : 'bg-red-50/30'}`}>
                      <td className="px-6 py-4 text-sm font-bold text-gray-400">#{off.id}</td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-extrabold ${isActive ? 'text-gray-900' : 'text-gray-400 line-through'}`}>{off.office_name}</span>
                        {!isActive && <span className="ml-2 text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded uppercase font-bold">Deleted</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className={`flex items-center gap-2 ${isActive ? 'opacity-100' : 'opacity-50'}`}>
                          <div className="w-6 h-6 rounded-md shadow-sm border border-gray-200" style={{ backgroundColor: off.theme_color }}></div>
                          <span className="text-xs font-bold text-gray-500">{off.theme_color}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {isActive ? (
                            <button onClick={() => handleDeactivate(off.id)} className="px-3 py-1.5 bg-red-50 text-red-600 font-bold text-xs rounded-lg hover:bg-red-100 flex items-center gap-1"><Trash2 size={14}/> Delete</button>
                          ) : (
                            <button onClick={() => handleRestore(off.id)} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 font-bold text-xs rounded-lg hover:bg-emerald-100 flex items-center gap-1"><RefreshCcw size={14}/> Restore</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 13. MANAGE USERS VIEW
// ==========================================
function ManageUsersView({ token, themeColor }) {
  const [formData, setFormData] = useState({ full_name: '', username: '', password: '', office_id: '' });
  const [offices, setOffices] = useState([]); 
  const [usersList, setUsersList] = useState([]);
  const [msg, setMsg] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch(`${API_BASE_URL}/users/all`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if (res.ok) setUsersList(await res.json());
    } catch (e) {} finally { setLoadingUsers(false); }
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/hr/offices`, { 
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => setOffices(Array.isArray(data) ? data : (data.offices || [])))
      .catch(console.error);
    fetchUsers();
  }, [token]);

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleAddUser = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      const response = await fetch(`${API_BASE_URL}/users/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        setMsg({type: 'success', text: 'Matagumpay na nagawa ang account! Maaari na itong ipagamit.'});
        setFormData({ full_name: '', username: '', password: '', office_id: '' });
        fetchUsers(); 
      } else setMsg({type: 'error', text: data.message});
    } catch (err) { setMsg({type: 'error', text: 'Error sa server.'}); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-sm p-8 md:p-10 border border-gray-200">
        <h2 className="text-2xl font-extrabold mb-8 flex items-center gap-3 border-b border-gray-100 pb-5" style={{ color: themeColor }}>
          <div className="p-2.5 rounded-xl bg-opacity-10" style={{ backgroundColor: themeColor }}><Users size={24} /></div>
          Mag-Add ng Empleyado (Create Account)
        </h2>
        {msg && <div className={`mb-8 p-4 rounded-xl font-bold text-sm border shadow-sm ${msg.type==='success'?'bg-emerald-50 text-emerald-700 border-emerald-200':'bg-red-50 text-red-700 border-red-200'}`}>{msg.text}</div>}
        <form onSubmit={handleAddUser} className="space-y-6">
          <div>
            <label className="block text-sm font-extrabold text-gray-700 mb-2.5">Buong Pangalan ng Empleyado</label>
            <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} className="w-full border border-gray-300 p-4 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 font-bold" required placeholder="Hal: Juan Dela Cruz" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-extrabold text-gray-700 mb-2.5">Portal Username</label>
              <input type="text" name="username" value={formData.username} onChange={handleChange} className="w-full border border-gray-300 p-4 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 font-bold" required placeholder="Hal: juan_engineering" />
            </div>
            <div>
              <label className="block text-sm font-extrabold text-gray-700 mb-2.5">Initial Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full border border-gray-300 p-4 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 font-bold" required placeholder="••••••••" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-extrabold text-gray-700 mb-2.5">Saan Opisina siya kabilang?</label>
            <select name="office_id" value={formData.office_id} onChange={handleChange} className="w-full border border-gray-300 p-4 rounded-xl bg-gray-50 focus:bg-white focus:ring-4 font-extrabold text-gray-800 cursor-pointer" required>
              <option value="" disabled>-- I-click para pumili ng Opisina sa Database --</option>
              {offices.filter(o => o.is_active === 1 || o.is_active === true).map((office) => ( <option key={office.id} value={office.id}>{office.office_name}</option> ))}
            </select>
          </div>
          <button type="submit" className="w-full py-4.5 px-4 rounded-xl text-white font-black transition-all shadow-md hover:shadow-xl hover:-translate-y-1 mt-6 text-lg" style={{ backgroundColor: themeColor }}>I-rehistro ang Account sa System</button>
        </form>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50">
          <h3 className="text-lg font-black text-gray-800 flex justify-between items-center">
            Listahan ng lahat ng Empleyado
            <button onClick={fetchUsers} className="text-gray-500 hover:text-gray-800"><RefreshCcw size={18} className={loadingUsers ? 'animate-spin' : ''}/></button>
          </h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar max-h-[600px]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Pangalan</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Username</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loadingUsers ? (
                <tr><td colSpan="4" className="text-center py-10 text-gray-500 font-bold"><RefreshCcw className="animate-spin mx-auto mb-2"/> Loading...</td></tr>
              ) : usersList.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-10 text-gray-500 font-bold">Walang nakitang empleyado.</td></tr>
              ) : (
                usersList.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-extrabold text-gray-800">{u.full_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-bold">{u.username}</td>
                    <td className="px-6 py-4"><span className="bg-blue-50 text-blue-600 px-2.5 py-1 rounded text-xs font-black uppercase">{u.role}</span></td>
                    <td className="px-6 py-4 text-xs font-bold">{u.is_active ? <span className="text-emerald-500 flex items-center gap-1"><CheckCircle size={14}/> Active</span> : <span className="text-red-500">Inactive</span>}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 14. SYSTEM TRANSACTIONS VIEW (NEW MASTERLIST)
// ==========================================
// ITO ANG NAWAWALA NA NAGPAPACRASH KAPAG PININDOT ANG ALL TRANSACTIONS SA SIDEBAR
function SystemTransactionsView({ token, themeColor }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTx = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/hr/all-transactions`, { 
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } 
      });
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } catch (e) {
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchTx(); }, [token]);

  return (
    <div className="animate-in fade-in duration-300 space-y-6">
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10 flex flex-col h-[calc(100vh-140px)]">
        <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-100 shrink-0">
          <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4 tracking-tight" style={{ color: themeColor }}>
            <div className="p-4 rounded-2xl bg-opacity-10 shadow-sm" style={{ backgroundColor: themeColor }}><Database size={32} /></div> 
            GLOBAL SYSTEM TRANSACTIONS
          </h2>
          <button onClick={fetchTx} className="p-4 bg-gray-50 text-gray-600 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all border border-gray-200 shadow-sm"><RefreshCcw size={20} className={loading ? 'animate-spin' : ''}/></button>
        </div>
        <div className="overflow-x-auto overflow-y-auto custom-scrollbar flex-1 relative border border-gray-100 rounded-[2rem] shadow-inner bg-gray-50/30">
          <table className="min-w-full text-left">
            <thead className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">ID Code</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Document Payload</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Origin Source</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Target Destination</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Timestamp</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Process State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="6" className="text-center py-32 text-gray-400 font-bold uppercase tracking-widest text-xs"><RefreshCcw className="animate-spin mx-auto mb-4 text-blue-500" size={40}/> Syncing Vault...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-32 text-gray-400 font-bold uppercase tracking-widest text-xs"><Database className="mx-auto mb-6 text-gray-200" size={64}/> No transactions found in the entire network.</td></tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.routing_id} className="hover:bg-white transition-colors">
                    <td className="px-8 py-6 text-xs font-black text-gray-400">#{tx.routing_id}</td>
                    <td className="px-8 py-6 text-sm font-black text-gray-900 uppercase tracking-tight">{tx.file_name}</td>
                    <td className="px-8 py-6">
                      <div className="text-xs font-black text-gray-800 uppercase">{tx.sender_name}</div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 flex items-center gap-1.5"><Building size={10}/> {tx.sender_office}</div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-xs font-black text-gray-800 uppercase tracking-tight flex items-center gap-2"><ArrowRight size={12} className="text-blue-500"/> {tx.receiver_office}</div>
                    </td>
                    <td className="px-8 py-6 text-[10px] text-gray-500 font-black uppercase tracking-widest">
                       <div className="flex items-center gap-1.5"><CalendarDays size={12}/> {new Date(tx.sent_date).toLocaleDateString()}</div>
                    </td>
                    <td className="px-8 py-6 text-right"><TransactionStateBadge status={tx.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}