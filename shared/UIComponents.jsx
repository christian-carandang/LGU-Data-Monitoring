import React from "react";

// ==============================
// TransactionStateBadge
// ==============================
export function TransactionStateBadge({ status }) {
  const upperStatus = String(status || '').toUpperCase();

  if (upperStatus === 'RECEIVED' || upperStatus === 'COMPLETED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] uppercase font-black rounded-full border border-emerald-200 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Completed
      </span>
    );
  }

  if (upperStatus === 'SEEN' || upperStatus === 'REVIEWING') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-800 text-[10px] uppercase font-black rounded-full border border-blue-200 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-blue-500"></span> Under Review
      </span>
    );
  }

  if (upperStatus === 'FORWARDED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-800 text-[10px] uppercase font-black rounded-full border border-purple-200 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-purple-500"></span> Forwarded
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-[10px] uppercase font-black rounded-full border border-amber-200 shadow-sm">
      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> Pending
    </span>
  );
}

// ==============================
// NavItem
// ==============================
export function NavItem({ icon, label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-xl transition-all duration-300 ease-in-out text-left group ${
        isActive
          ? 'bg-black bg-opacity-30 font-bold shadow-inner border-l-4 border-white'
          : 'hover:bg-black hover:bg-opacity-20 font-medium border-l-4 border-transparent'
      }`}
    >
      <div>{icon}</div>
      <span>{label}</span>
    </button>
  );
}