import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface GameLogProps {
  logs: LogEntry[];
}

const GameLog: React.FC<GameLogProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-black/60 backdrop-blur-sm rounded-lg border border-stone-700 p-4 h-48 flex flex-col text-sm">
      <h3 className="text-stone-300 font-bold mb-2 border-b border-stone-600 pb-1">对战记录</h3>
      <div ref={scrollRef} className="overflow-y-auto flex-1 space-y-1 pr-2">
        {logs.map((log) => (
          <div key={log.id} className={`
            p-1 rounded px-2
            ${log.source === 'player' ? 'text-blue-300 bg-blue-900/20' : ''}
            ${log.source === 'ai' ? 'text-red-300 bg-red-900/20' : ''}
            ${log.source === 'system' ? 'text-yellow-200 italic' : ''}
          `}>
            <span className="opacity-50 text-xs mr-2">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
            {log.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GameLog;