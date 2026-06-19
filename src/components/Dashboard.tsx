'use client';

import React from 'react';
import { Wallet, PiggyBank, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import CategoryChart from './CategoryChart';
import { ParsedLedger } from '../lib/parser';

interface DashboardProps {
  data: ParsedLedger;
}

export default function Dashboard({ data }: DashboardProps) {
  const { balance, totalIncome, totalExpenses, categories, recentActivities } = data;

  // Calculate Savings Rate
  const savingsRate = totalIncome > 0 
    ? Math.max(0, ((totalIncome - totalExpenses) / totalIncome) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-6 h-full overflow-y-auto pr-1 custom-scrollbar">
      {/* 1. Header or Dashboard Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">Financial Dashboard</h2>
          <p className="text-xs text-zinc-400">Real-time overview of your parsed budget ledger</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/5 rounded-full text-xs text-zinc-300 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span>Live Update</span>
        </div>
      </div>

      {/* 2. Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Balance Card */}
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Net Balance</span>
            <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300 group-hover:scale-110 transition-transform">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className={`text-2xl font-bold tracking-tight ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {balance >= 0 ? '+' : '-'}${Math.abs(balance).toFixed(2)}
            </div>
            <span className="text-[10px] text-zinc-500 font-medium mt-1 block">Income minus expenses</span>
          </div>
        </div>

        {/* Total Income Card */}
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Total Income</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-white">
              ${totalIncome.toFixed(2)}
            </div>
            <span className="text-[10px] text-emerald-500/80 font-medium mt-1 flex items-center gap-0.5">
              Cash flow in
            </span>
          </div>
        </div>

        {/* Total Expenses Card */}
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Total Expenses</span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-white">
              ${totalExpenses.toFixed(2)}
            </div>
            <span className="text-[10px] text-rose-500/80 font-medium mt-1 block">
              Cash flow out
            </span>
          </div>
        </div>

        {/* Savings Rate Card */}
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Savings Rate</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold tracking-tight text-white">
              {savingsRate.toFixed(0)}%
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, savingsRate)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Category Breakdown (Doughnut Chart) */}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Expense Breakdown</h3>
        <CategoryChart categories={categories} totalExpenses={totalExpenses} />
      </div>

      {/* 4. Recent Transactions List */}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Recent Activity</h3>
        <div className="bg-zinc-900/30 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
          {recentActivities.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500 font-medium">
              No transactions parsed yet. Try typing in the editor.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {recentActivities.map((tx) => (
                <div 
                  key={tx.id} 
                  className="flex items-center justify-between p-4 hover:bg-white/2.5 transition-colors group cursor-pointer"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-sm font-semibold text-zinc-200 truncate group-hover:text-white transition-colors">
                      {tx.description}
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] text-zinc-500 font-medium">{tx.date}</span>
                      {tx.tags.map((tag) => (
                        <span 
                          key={tag} 
                          className="text-[9px] px-1.5 py-0.5 rounded-md bg-white/5 border border-white/5 text-zinc-400 font-mono capitalize"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <span className={`text-sm font-bold font-sans ${tx.type === 'income' ? 'text-emerald-400' : 'text-zinc-300'}`}>
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </span>
                    <span className="text-[9px] text-zinc-500 block capitalize mt-0.5">{tx.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}