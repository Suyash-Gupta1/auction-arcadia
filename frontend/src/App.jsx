import React, { useState, useEffect } from 'react';

function App() {
  const [teams, setTeams] = useState(() => {
    const saved = localStorage.getItem('auctionTeams');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [loading, setLoading] = useState(teams.length === 0);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  useEffect(() => {
    const sse = new EventSource('http://localhost:5000/api/stream');

    sse.onopen = () => {
      setConnectionStatus('Live');
    };

    sse.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.length > 0) {
        const sortedData = [...data].sort((a, b) => b.score - a.score);
        setTeams(sortedData);
        setLoading(false);
        localStorage.setItem('auctionTeams', JSON.stringify(sortedData));
      }
    };

    sse.onerror = () => {
      setConnectionStatus('Reconnecting...');
    };

    return () => sse.close();
  }, []);

  const topFiveTeams = teams.slice(0, 5);

  const getRankBadge = (position) => {
    if (position === 0) {
      return (
        <div className="bg-[#009262] text-white border-2 border-black px-3 py-1 text-xs font-black uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          1st Place
        </div>
      );
    }
    return (
      <div className="bg-white text-black border-2 border-black px-3 py-1 text-xs font-black uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
        Rank {position + 1}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-[#009262] selection:text-white pb-20">
      
      <nav className="flex items-center justify-between px-8 py-4 border-b-[3px] border-black bg-white">
        <div className="flex items-center space-x-3">
          <div className="bg-black text-white p-1 rounded-sm flex items-center justify-center w-8 h-8">
            <span className="text-lg font-black leading-none">+</span>
          </div>
          <span className="font-black text-xl tracking-tighter uppercase">Arcadia</span>
        </div>
        
        <div className="flex items-center space-x-3 text-xs font-bold tracking-widest uppercase">
          {connectionStatus === 'Live' ? (
             <span className="text-[#009262] flex items-center space-x-2">
              <span className="w-2 h-2 bg-[#009262] rounded-full animate-pulse"></span>
              <span>Connection Live</span>
            </span>
          ) : (
            <span className="text-orange-500 flex items-center space-x-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
              <span>{connectionStatus}</span>
            </span>
          )}
        </div>
      </nav>

      <header className="px-8 md:px-16 pt-16 pb-12 border-b-[3px] border-black relative overflow-hidden">
        <div className="text-xs font-bold text-gray-500 tracking-widest uppercase mb-6 flex items-center space-x-2">
          <span>Module</span>
          <span className="text-black">/</span>
          <span className="text-black">Live Standings</span>
        </div>
        
        <div className="relative z-10">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 uppercase">
            Team <span className="font-serif italic font-normal text-gray-400 normal-case">Scoreboard</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl font-medium mb-10">
            Real-time auction assessment and resource tracking. Updates push automatically.
          </p>
        </div>

        <div className="absolute top-0 right-0 w-1/3 h-full opacity-5 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2px)', backgroundSize: '24px 24px' }}>
        </div>
      </header>

      <main className="px-8 md:px-16 py-12 max-w-screen-2xl mx-auto space-y-20">
        
        {loading ? (
           <div className="w-full border-[3px] border-black p-12 text-center bg-gray-50 flex flex-col items-center justify-center space-y-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
             <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
             <p className="font-bold tracking-widest uppercase text-sm">Initializing Connection...</p>
           </div>
        ) : (
          <>
            <section>
              <div className="flex items-end justify-between border-b-4 border-black pb-4 mb-8">
                <h2 className="text-4xl font-black uppercase tracking-tighter">Top 5 Leaders</h2>
                <span className="text-xs font-bold tracking-widest uppercase text-gray-500 hidden md:block">Active Assessment</span>
              </div>

              <div className="space-y-6">
                {topFiveTeams.map((team, index) => {
                  const isFirst = index === 0;
                  
                  return (
                    <div 
                      key={index}
                      className={`w-full border-[3px] border-black bg-white transition-transform duration-200 hover:-translate-y-1 ${
                        isFirst ? 'shadow-[8px_8px_0px_0px_rgba(0,146,98,1)]' : 'shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]'
                      }`}
                    >
                      <div className={`px-6 py-3 border-b-[3px] border-black flex items-center justify-between ${
                        isFirst ? 'bg-[#009262] text-white' : 'bg-gray-100 text-black'
                      }`}>
                        <div className="flex items-center space-x-3">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            {isFirst ? (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            ) : (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            )}
                          </svg>
                          <span className="text-xs font-black tracking-widest uppercase">
                            {isFirst ? 'Routine Analysis: Leader' : 'Team Assessment'}
                          </span>
                        </div>
                        <span className="text-xs font-bold font-mono opacity-70">ID #{index + 1}</span>
                      </div>

                      <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1 border-l-4 border-black pl-5">
                          <h3 className={`text-3xl md:text-4xl font-black tracking-tight mb-2 ${isFirst ? 'text-black' : 'text-gray-800'}`}>
                            {team.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3">
                            {getRankBadge(index)}
                            <span className="px-3 py-1 bg-gray-100 border border-black text-xs font-bold uppercase tracking-wider text-gray-600">
                              Budget: ${team.budget?.toLocaleString() || 0}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center md:justify-end md:w-1/3">
                          <div className="text-right">
                            <div className="text-sm font-bold tracking-widest uppercase text-gray-500 mb-1">Total Points</div>
                            <div className="text-5xl md:text-6xl font-black font-mono tracking-tighter">
                              {team.score}
                            </div>
                            
                            {isFirst && (
                              <div className="w-full h-2 border border-black mt-3 bg-gray-100 relative">
                                <div className="absolute top-0 left-0 h-full bg-[#009262] border-r border-black" style={{ transition: 'width 1s ease-in-out', width: '95%' }}></div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <div className="flex items-end justify-between border-b-4 border-black pb-4 mb-8">
                <h2 className="text-4xl font-black uppercase tracking-tighter">Full Roster</h2>
                <span className="text-xs font-bold tracking-widest uppercase text-gray-500 hidden md:block">Data Grid</span>
              </div>

              <div className="border-[3px] border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-black text-white">
                        <th className="py-5 px-6 font-bold tracking-widest uppercase text-xs w-24 text-center border-r border-gray-800">Rank</th>
                        <th className="py-5 px-6 font-bold tracking-widest uppercase text-xs border-r border-gray-800">Team Name</th>
                        <th className="py-5 px-6 font-bold tracking-widest uppercase text-xs border-r border-gray-800 text-right">Budget</th>
                        <th className="py-5 px-6 font-bold tracking-widest uppercase text-xs text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-gray-200">
                      {teams.map((team, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-6 text-center border-r-2 border-gray-200">
                            <span className="font-mono font-bold text-gray-500">{index + 1}</span>
                          </td>
                          <td className="py-4 px-6 border-r-2 border-gray-200">
                            <span className="font-bold text-lg">{team.name}</span>
                          </td>
                          <td className="py-4 px-6 text-right border-r-2 border-gray-200">
                            <span className="font-mono font-medium text-gray-700">
                              ${team.budget?.toLocaleString() || 0}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className="font-black font-mono text-xl transition-all duration-500">
                              {team.score}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;