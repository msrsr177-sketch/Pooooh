/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-gradient-to-r from-white/5 to-white/15 border border-white/5 rounded ${className}`}
    />
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="animate-pulse border border-white/10 rounded-2xl p-3 sm:p-4 bg-gradient-to-b from-[#090e30]/50 to-[#05091e]/45 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex flex-col relative h-[300px] sm:h-[340px] text-right font-sans overflow-hidden">
      {/* Ambient background glow orb representation */}
      <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl bg-amber-500/5 pulse-slow" />
      
      {/* Image skeleton */}
      <div className="w-full h-24 sm:h-36 rounded-xl bg-slate-900/40 border border-white/8 mb-2.5 flex items-center justify-center relative overflow-hidden">
        <Skeleton className="absolute inset-0 h-full w-full rounded-xl" />
      </div>
      
      {/* Category badge skeleton */}
      <Skeleton className="h-4 w-16 rounded-md mb-2 self-start" />
      
      {/* Title skeleton */}
      <div className="space-y-1.5 mb-2">
        <Skeleton className="h-3.5 w-11/12 rounded-md" />
        <Skeleton className="h-3.5 w-2/3 rounded-md" />
      </div>
      
      {/* Desc skeleton */}
      <div className="space-y-1 mb-3">
        <Skeleton className="h-2.5 w-full rounded" />
        <Skeleton className="h-2.5 w-5/6 rounded" />
        <Skeleton className="h-8 w-full rounded" />
      </div>
      
      {/* Action footer wrapper skeleton - aligned to bottom */}
      <div className="mt-auto pt-2.5 border-t border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex flex-col space-y-1">
          <Skeleton className="h-2.5 w-12 rounded" />
          <Skeleton className="h-4 w-20 rounded" />
        </div>
        <Skeleton className="h-8 w-full sm:w-24 rounded-xl" />
      </div>
    </div>
  );
};

export const BannerSkeleton: React.FC = () => {
  return (
    <div className="w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#090e30]/40 to-[#05091e]/35 border border-white/8 p-5 h-[180px] sm:h-[220px] flex flex-col justify-center space-y-3 relative">
      <Skeleton className="h-4 w-20 rounded-md" />
      <Skeleton className="h-6 w-1/2 rounded-lg" />
      <Skeleton className="h-3.5 w-3/4 rounded" />
      <Skeleton className="h-8 w-28 rounded-xl mt-2" />
    </div>
  );
};

export const DetailsSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 sm:p-5 bg-gradient-to-b from-[#090e30]/40 to-[#05091e]/35 rounded-2xl border border-white/8 animate-pulse text-right" dir="rtl">
      <Skeleton className="h-60 w-full rounded-xl" />
      <div className="flex flex-col space-y-3">
        <Skeleton className="h-6 w-2/3 rounded-lg" />
        <Skeleton className="h-4 w-1/4 rounded-md" />
        <div className="space-y-1.5 pt-3">
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-5/6 rounded" />
          <Skeleton className="h-3.5 w-4/5 rounded" />
        </div>
        <Skeleton className="h-10 w-full sm:w-1/2 rounded-xl mt-auto" />
      </div>
    </div>
  );
};
