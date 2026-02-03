
import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

const e = React.createElement;

// --- CONFIG & STORAGE ---
const STORAGE_KEY = 'sme_depot_pointage_data';
const DEFAULT_STATUSES = [
  { id: 'PRESENT', label: 'Présent', short: 'P', color: 'bg-green-500', icon: 'fa-check' },
  { id: 'ABSENT', label: 'Absent', short: 'A', color: 'bg-red-500', icon: 'fa-times' },
  { id: 'MALADE', label: 'Malade', short: 'M', color: 'bg-orange-400', icon: 'fa-briefcase-medical' },
  { id: 'CONGE', label: 'Congé', short: 'C', color: 'bg-blue-400', icon: 'fa-umbrella-beach' },
  { id: 'FERIE', label: 'Jour Férié', short: 'F', color: 'bg-purple-500', icon: 'fa-calendar-day' },
  { id: 'REPOS', label: 'Repos', short: 'R', color: 'bg-gray-400', icon: 'fa-bed' },
  { id: 'TRAVAIL_FERIE', label: 'Travail JF', short: 'TF', color: 'bg-indigo-600', icon: 'fa-tools' },
];

const loadData = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return { employees: [], records: [], statuses: DEFAULT_STATUSES };
  const d = JSON.parse(saved);
  if (!d.statuses) d.statuses = DEFAULT_STATUSES;
  return d;
};
const saveData = (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

// --- COMPONENTS ---
const Layout = ({ title, onBack, children }) => e('div', { className: 'max-w-md mx-auto min-h-screen bg-gray-50 shadow-xl flex flex-col' },
  e('header', { className: 'bg-blue-800 text-white p-4 sticky top-0 z-50 flex items-center shadow-md' },
    onBack && e('button', { onClick: onBack, className: 'mr-3 p-2 -ml-2' }, e('i', { className: 'fas fa-arrow-left' })),
    e('div', null, 
      e('h1', { className: 'font-black text-base uppercase leading-none' }, title),
      e('p', { className: 'text-[9px] text-blue-200 uppercase font-bold mt-1' }, 'SME AGADIR MANAGER')
    )
  ),
  e('main', { className: 'flex-1 p-4' }, children)
);

const Home = ({ onNavigate }) => e('div', { className: 'space-y-3' },
  [
    { id: 'POINTAGE', label: 'Pointage Quotidien', sub: 'Saisie rapide', icon: 'fa-calendar-check', color: 'bg-blue-600' },
    { id: 'STATS', label: 'Statistiques', sub: 'Calcul des jours', icon: 'fa-chart-pie', color: 'bg-purple-600' },
    { id: 'GRID', label: 'Grille Mensuelle', sub: 'Tableau de bord', icon: 'fa-th', color: 'bg-indigo-600' },
    { id: 'SETTINGS', label: 'Paramètres', sub: 'Gérer les statuts', icon: 'fa-cog', color: 'bg-gray-700' }
  ].map(item => e('button', { 
    key: item.id, 
    onClick: () => onNavigate(item.id),
    className: 'w-full p-4 ' + item.color + ' text-white rounded-2xl flex items-center shadow-lg active:scale-95 transition'
  },
    e('div', { className: 'bg-white/20 p-3 rounded-xl mr-4' }, e('i', { className: 'fas ' + item.icon + ' text-lg' })),
    e('div', { className: 'text-left' }, 
      e('div', { className: 'font-black uppercase text-sm' }, item.label),
      e('div', { className: 'text-[10px] opacity-70 font-bold' }, item.sub)
    )
  ))
);

const Pointage = ({ data, setData }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [name, setName] = useState('');

  const update = (empId, sid) => {
    const newRecs = data.records.filter(r => !(r.date === date && r.employeeId === empId));
    newRecs.push({ date, employeeId: empId, statusId: sid });
    setData({ ...data, records: newRecs });
  };

  return e('div', { className: 'space-y-4' },
    e('div', { className: 'bg-white p-4 rounded-xl shadow-sm border' },
      e('label', { className: 'text-[10px] font-black text-gray-400 uppercase' }, 'Date'),
      e('input', { type: 'date', value: date, onChange: x => setDate(x.target.value), className: 'w-full p-2 text-lg font-bold outline-none' })
    ),
    e('div', { className: 'flex gap-2' },
      e('input', { value: name, onChange: x => setName(x.target.value), placeholder: 'Nom...', className: 'flex-1 p-3 border rounded-xl outline-none' }),
      e('button', { 
        onClick: () => { if(name.trim()) { setData({...data, employees: [...data.employees, {id: Date.now().toString(), name: name.trim()}]}); setName(''); } },
        className: 'bg-blue-600 text-white px-4 rounded-xl font-bold' 
      }, 'AJOUTER')
    ),
    data.employees.map(emp => e('div', { key: emp.id, className: 'bg-white p-4 rounded-xl border mb-3' },
      e('div', { className: 'flex justify-between mb-2' }, 
        e('span', { className: 'font-black uppercase text-sm' }, emp.name),
        e('button', { onClick: () => setData({...data, employees: data.employees.filter(x => x.id !== emp.id)}), className: 'text-red-400' }, e('i', {className: 'fas fa-trash-alt text-xs'}))
      ),
      e('div', { className: 'flex flex-wrap gap-2' }, data.statuses.map(s => {
        const active = data.records.find(r => r.date === date && r.employeeId === emp.id && r.statusId === s.id);
        return e('button', {
          key: s.id,
          onClick: () => update(emp.id, s.id),
          className: 'px-3 py-2 rounded-lg text-[10px] font-black transition ' + (active ? s.color + ' text-white shadow-md' : 'bg-gray-100 text-gray-400')
        }, s.short);
      }))
    ))
  );
};

const Statistics = ({ data }) => {
  const [m, setM] = useState(new Date().getMonth());
  const monthPrefix = new Date().getFullYear() + '-' + String(m+1).padStart(2,'0');
  
  return e('div', { className: 'space-y-4' },
    e('select', { value: m, onChange: x => setM(parseInt(x.target.value)), className: 'w-full p-3 bg-white border rounded-xl font-bold' },
      ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"].map((n, i) => e('option', { key: n, value: i }, n))
    ),
    data.employees.map(emp => {
      const counts = {};
      data.statuses.forEach(s => counts[s.id] = data.records.filter(r => r.employeeId === emp.id && r.date.startsWith(monthPrefix) && r.statusId === s.id).length);
      return e('div', { key: emp.id, className: 'bg-white p-4 rounded-xl border shadow-sm' },
        e('div', { className: 'font-black text-sm uppercase mb-3 text-blue-900 border-b pb-1' }, emp.name),
        e('div', { className: 'grid grid-cols-4 gap-2' }, data.statuses.map(s => e('div', { key: s.id, className: 'text-center' },
          e('div', { className: 'text-[8px] font-bold text-gray-400' }, s.short),
          e('div', { className: 'text-lg font-black' }, counts[s.id])
        )))
      );
    })
  );
};

const App = () => {
  const [view, setView] = useState('HOME');
  const [data, setData] = useState(loadData());
  useEffect(() => saveData(data), [data]);

  const goHome = () => setView('HOME');

  return e(Layout, { title: view === 'HOME' ? 'SME DEPOT' : view, onBack: view !== 'HOME' ? goHome : null },
    view === 'HOME' ? e(Home, { onNavigate: setView }) :
    view === 'POINTAGE' ? e(Pointage, { data, setData }) :
    view === 'STATS' ? e(Statistics, { data }) :
    e('div', { className: 'p-20 text-center text-gray-300' }, e('i', { className: 'fas fa-tools text-4xl mb-4' }), e('p', null, 'Module ' + view + ' en cours...'))
  );
};

createRoot(document.getElementById('root')).render(e(App));
