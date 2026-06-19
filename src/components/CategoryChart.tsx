'use client';

import { UserStar } from 'lucide-react';
import { Coral_Pixels } from 'next/font/google';
import React, { useState } from 'react';

interface CategoryChartProps {
  categories: { [tag: string]: number };
  totalExpenses: number;
}

const CATEGORY_COLORS: { [key: string]: string } = {
  food: '#f43f5e',
  transport: '#06b6d4',
  utilities: '#3b82f6',
  entertainment: '#a855f7',
  shopping: '#ec4899',
  fitness: '#10b981',
  uncategorized: '#6b7280'
};

const COLOR_PALETTE = [
  '#f43f5e', '#06b6d4', '#a855f7', '#3b82f6', 
  '#ec4899', '#f59e0b', '#10b981', '#6366f1', 
  '#14b8a6', '#84cc16'
];

export default function CategoryChart({categories,totalExpenses}:
CategoryChartProps){
  const [hoveredCategory,sethoveredCategory ]=useState<string|null>(null);
  const entries=Object.entries(categories)
  .filter(([_,value])=>value>0)
  .sort((a,b)=>b[1]-a[1]);
  if(totalExpenses===0||entries.length===0){
    return (
       <div className="flex flex-col items-center justify-center p-6 bg-zinc-900/50 backdrop-blur-md border border-white/5 rounded-2xl h-80">
        <svg width="160" height="160" viewBox="0 0 160 160" className="animate-pulse">
          <circle cx="80" cy="80" r="60" fill="transparent" stroke="#27272a" strokeWidth="16" />
        </svg>
        <p className="mt-4 text-sm text-zinc-400 font-medium">No expenses logged yet</p>
      </div>
    
    );
  }

  const radius =55;
  const strokeWidth=16;
  const circumference=2*Math.PI*radius;

  let accumulatedPercent=0;
  
  const slices=entries.map(([category,value],idx)=>{
    const percentage=value/totalExpenses;
    const strokeLength=percentage*circumference;
    const rotateAngle=(accumulatedPercent*360)-90;
    accumulatedPercent+=percentage;

    const color=CATEGORY_COLORS[category]||COLOR_PALETTE[idx%COLOR_PALETTE.length];
    return {
      category,
      value,
      percentage,
      strokeLength,
      rotateAngle,
      color
    };

 });
 const activeSlice =slices.find(s=>s.category===hoveredCategory);
  return (
    <div className="flex flex-col items-center justify-center p-6 bg-indigo-950/40 backdrop-blur-md border border-white/5 rounded-2xl gap-6 md:flex-row md:justify-around">
      {/* 1. SVG Donut Chart */}
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg width="176" height="176" viewBox="0 0 160 160" className="transform -rotate-90">
          {slices.map((slice) => {
            const isHovered = hoveredCategory === slice.category;
            return (
              <circle
                key={slice.category}
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={slice.color}
                // Thicken slice on hover
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${slice.strokeLength} ${circumference}`}
                strokeDashoffset={0}
                className="transition-all duration-300 ease-out cursor-pointer origin-center"
                style={{
                  transform: `rotate(${slice.rotateAngle}deg)`,
                }}
                onMouseEnter={() => sethoveredCategory(slice.category)}
                onMouseLeave={() => sethoveredCategory(null)}
              />
            );
          })}
        </svg>
        
        {/* 2. Text inside the Donut center */}
        <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-500">
            {activeSlice ? activeSlice.category : 'Total spent'}
          </span>
          <span className="text-xl font-bold tracking-tight text-white mt-0.5 font-sans">
            ${(activeSlice ? activeSlice.value : totalExpenses).toFixed(2)}
          </span>
          <span className="text-[10px] text-zinc-400 font-medium">
            {activeSlice ? `${(activeSlice.percentage * 100).toFixed(0)}%` : 'Expenses'}
          </span>
        </div>
      </div>

      {/* 3. Interactive Legend List */}
      <div className="flex flex-col gap-2.5 w-full md:w-1/2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
        {slices.map((slice) => (
          <div
            key={slice.category}
            className={`flex items-center justify-between p-1.5 rounded-lg transition-colors cursor-pointer ${
              hoveredCategory === slice.category ? 'bg-white/5' : ''
            }`}
            onMouseEnter={() => sethoveredCategory(slice.category)}
            onMouseLeave={() => sethoveredCategory(null)}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-sm font-semibold capitalize text-zinc-200">
                #{slice.category}
              </span>
            </div>
            <div className="text-right flex flex-col">
              <span className="text-sm font-bold text-white font-sans">
                ${slice.value.toFixed(2)}
              </span>
              <span className="text-[10px] text-zinc-500 font-medium">
                {(slice.percentage * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}



