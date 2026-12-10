import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { InstallGuideSection } from './components/InstallGuideSection';
import { LebgoonTui } from './components/LebgoonTui';
import { ReadmeSection } from './components/ReadmeSection';
import { ReleasesSection } from './components/ReleasesSection';
import { RELEASE_VERSION } from './data/vpnData';

type AppView = 'tui' | 'readme' | 'releases' | 'install';

export default function App() {
  const [view, setView] = useState<AppView>('tui');

  const navItems: { id: AppView; label: string }[] = [
    { id: 'tui', label: 'Live TUI' },
    { id: 'readme', label: 'README' },
    { id: 'releases', label: 'Releases' },
    { id: 'install', label: 'Install CLI' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080b13] text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-800/80 bg-[#080b13]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('tui')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            LEBGOON VPN
          </button>

          <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  view === item.id
                    ? 'text-sky-300 border-sky-400'
                    : 'text-slate-400 border-transparent hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setView('releases')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {RELEASE_VERSION}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {view === 'tui' && (
          <div className="mx-auto max-w-[1220px] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1
                  className="text-xl sm:text-2xl font-bold tracking-tight text-slate-50"
                  style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
                >
                  System-Wide Firefox VPN Tunnel
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Interactive TUI preview · Use arrow keys + <code className="text-slate-200 font-mono">Enter</code>, click rows, or poke pixel Natsuki (<code className="text-pink-300 font-mono">N</code>).
                </p>
              </div>
              <div className="text-xs text-slate-400 font-mono whitespace-nowrap shrink-0">
                CLI command: <code className="text-emerald-300">lebgooz</code>
              </div>
            </div>

            <LebgoonTui
              onOpenReleases={() => setView('releases')}
              onOpenInstall={() => setView('install')}
            />
          </div>
        )}

        {view === 'readme' && <ReadmeSection />}
        {view === 'releases' && <ReleasesSection />}
        {view === 'install' && <InstallGuideSection />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-800/80 py-5 px-4 sm:px-6">
        <div className="mx-auto max-w-[1220px] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>LEBGOON VPN · Rebuild of BARMAN-VPN · by lebgoon</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setView('readme')}
              className="hover:text-slate-300 cursor-pointer"
            >
              README.md
            </button>
            <button
              type="button"
              onClick={() => setView('releases')}
              className="hover:text-slate-300 cursor-pointer"
            >
              Releases ({RELEASE_VERSION})
            </button>
            <button
              type="button"
              onClick={() => setView('install')}
              className="hover:text-slate-300 cursor-pointer"
            >
              Install CLI
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
