import React, { useState, useEffect } from 'react';
import { Users, Building, FileText, X, RefreshCcw, SearchCheck, CheckCircle, AlertCircle } from 'lucide-react';
import { TransactionStateBadge } from './shared/UIComponents.jsx'; // Kinukuha natin ang badge mula sa shared folder mo

const BASE_URL = `http://${window.location.hostname}:5000`;
const API_BASE_URL = `${BASE_URL}/api`;

export default function DashboardDataModal({ type, token, onClose }) {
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