import React from 'react';

const AdPlaceholder: React.FC = () => {
  return (
    <div className="bg-slate-700 border border-dashed border-slate-500 rounded-lg p-4 text-center">
      <div className="flex items-center justify-center h-24">
        <span className="text-slate-500 font-semibold">広告 (AD)</span>
      </div>
      <p className="text-xs text-slate-600 mt-2">このエリアに広告が表示されます</p>
    </div>
  );
};

export default AdPlaceholder;
