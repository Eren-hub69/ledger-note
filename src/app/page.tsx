'use client';

import React , {useState, useEffect}from 'react';
import BudgetEditor from '@/components/BudgetEditor';
import Dashboard from '@/components/Dashboard';
import { parseLedgerText, ParsedLedger, DEMO_LEDGER} from '../lib/parser';
import { Sparkles,Terminal } from 'lucide-react';

const LOCAL_STORAGE_KEY='ledgernote_budget_data';

export default function Home(){
 const [budgetText , setBudgetText ]= useState<string>('');
 const [parsedData,setParsedData]=useState<ParsedLedger>({
  balance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    transactions: [],
    categories: {},
    recentActivities: []
 });
 const [mounted ,setMounted]=useState(false);
 useEffect(() =>{
  setMounted(true);
  const savedData=localStorage.getItem(LOCAL_STORAGE_KEY);
  if(savedData){
    setBudgetText(savedData);

  }else{
    setBudgetText(DEMO_LEDGER);

  }
 },[]);

  useEffect(() => {
    if (!mounted) return;
    
    // Save raw text to localStorage so user doesn't lose progress on refresh
    localStorage.setItem(LOCAL_STORAGE_KEY, budgetText);
    
    // Parse text into structured transaction data
    const result = parseLedgerText(budgetText);
    
    // Update the dashboard state with new calculations
    setParsedData(result);
  }, [budgetText, mounted]);

  const handleLoadDemo = ()=>{
    if (confirm('Are you sure you want to load the demo budget? This will replace your current text.')){
      setBudgetText(DEMO_LEDGER);

    }

  };
  const handleClear=()=>{
    if(confirm('Are you sure you want to clear your notepad?')){
      setBudgetText('');

    }
  }
  const handleExport=()=>{
 const blob=new Blob([budgetText],{type:'text/plain;charset=utf-8' });
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');
 link.href=url;
 link.download = `budget_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);

  };
  const handleImport=(e: React.ChangeEvent<HTMLInputElement>)=>{
    const file =e.target.files?.[0];
    if(!file) return;
    const reader=new FileReader();
    reader.onload=(event)=>{
      const content=event.target?.result as string;
      if(content !==undefined){
        setBudgetText(content);
      }

    };
    reader.readAsText(file);
    e.target.value='';
  };

  // If browser loading is not ready, show a premium loading indicator
  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </div>
          <span className="text-sm font-semibold text-zinc-400">Loading LedgerNote...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col p-4 md:p-6 overflow-hidden max-h-screen select-none">
      {/* Top Banner Header */}
      <header className="flex items-center justify-between mb-4 md:mb-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5 font-sans">
              LedgerNote
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-zinc-400 font-normal">v1.0</span>
            </h1>
            <p className="text-[11px] text-zinc-500 font-medium">Distraction-free personal accounting</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-3 py-1.5 bg-zinc-900/40 border border-white/5 rounded-xl text-[11px] text-zinc-400 font-mono">
            <Terminal className="w-3.5 h-3.5 text-zinc-500" />
            <span>Real-time compiler active</span>
          </div>
        </div>
      </header>

      {/* Main Split Panels */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0 overflow-hidden">
        {/* Editor (Notepad) on Left (5 columns wide) */}
        <div className="md:col-span-5 h-[calc(100vh-140px)] md:h-full flex flex-col min-h-0">
          <BudgetEditor
            value={budgetText}
            onChange={setBudgetText}
            onLoadDemo={handleLoadDemo}
            onClear={handleClear}
            onExport={handleExport}
            onImport={handleImport}
          />
        </div>

        {/* Dashboard on Right (7 columns wide) */}
        <div className="md:col-span-7 h-[calc(100vh-140px)] md:h-full flex flex-col min-h-0 bg-zinc-900/20 border border-white/5 rounded-2xl p-6 overflow-hidden backdrop-blur-sm">
          <Dashboard data={parsedData} />
        </div>
      </div>
    </main>
  );
}
