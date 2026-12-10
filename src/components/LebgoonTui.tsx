import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ACCOUNTS,
  DEFAULT_SPLIT_RULES,
  RELEASE_VERSION,
  SplitTunnelRule,
  VPN_LOCATIONS,
  VpnLocation,
} from '../data/vpnData';
import { NatsukiMood, NatsukiPixel } from './NatsukiPixel';

type SortMode = 'speed' | 'country' | 'code';
type ActiveModal = null | 'split' | 'settings' | 'data' | 'accounts' | 'logs' | 'update' | 'quit';

interface LebgoonTuiProps {
  onOpenReleases: () => void;
  onOpenInstall: () => void;
}

const TSUNDERE_POKE_QUOTES = [
  "B-Baka! Don't poke my pixels!",
  "It's not like I'm encrypting your packets because I like you or anything!",
  'S-Stop clicking me and pick an exit node already!',
  "Hmph! My Firefox-to-TUN route is way faster than yours!",
  "W-What?! I'm only keeping Global TUN on so you don't leak DNS, okay?!",
];

function nowTime() {
  return new Date().toTimeString().slice(0, 8);
}

export const LebgoonTui: React.FC<LebgoonTuiProps> = ({
  onOpenReleases,
  onOpenInstall,
}) => {
  const [locations, setLocations] = useState<VpnLocation[]>(VPN_LOCATIONS);
  const [selectedId, setSelectedId] = useState<string>('no');
  const [sortMode, setSortMode] = useState<SortMode>('speed');
  const [page, setPage] = useState<0 | 1>(0);

  const [connState, setConnState] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [globalTun, setGlobalTun] = useState<boolean>(true);
  const [checkingIndex, setCheckingIndex] = useState<number | null>(null);

  const [activeAccountIdx, setActiveAccountIdx] = useState<number>(0);
  const [splitRules, setSplitRules] = useState<SplitTunnelRule[]>(DEFAULT_SPLIT_RULES);
  const [newRuleTarget, setNewRuleTarget] = useState('');

  const [tunDriver, setTunDriver] = useState<'sing-box (auto)' | 'wintun (Windows)' | 'utun4 (macOS)' | 'tun0 (Linux)'>('sing-box (auto)');
  const [dnsMode, setDnsMode] = useState<'1.1.1.1 (DoH)' | '9.9.9.9 (Quad9)' | 'Mozilla DNS'>('1.1.1.1 (DoH)');
  const [killSwitch, setKillSwitch] = useState<boolean>(true);
  const [firefoxBridgePort, setFirefoxBridgePort] = useState<string>('127.0.0.1:1080');

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [rxMb, setRxMb] = useState<number>(0);
  const [txMb, setTxMb] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([
    `[${nowTime()}] lebgooz ${RELEASE_VERSION} initialized (Firefox VPN -> System TUN)`,
    `[${nowTime()}] detected Firefox profile proxy bridge on 127.0.0.1:1080`,
    `[${nowTime()}] loaded 36 exit endpoints · Global TUN armed`,
  ]);

  const [pokeCount, setPokeCount] = useState<number>(0);
  const [natsukiHovered, setNatsukiHovered] = useState<boolean>(false);
  const [natsukiFlustered, setNatsukiFlustered] = useState<boolean>(false);
  const [natsukiQuote, setNatsukiQuote] = useState<string>('Hmph. Pick a server already...');

  const flusterTimerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const appendLog = useCallback((msg: string) => {
    setLogs((prev) => [`[${nowTime()}] ${msg}`, ...prev].slice(0, 60));
  }, []);

  const triggerFluster = useCallback((customQuote?: string) => {
    setPokeCount((c) => c + 1);
    setNatsukiFlustered(true);
    setNatsukiQuote(
      customQuote || TSUNDERE_POKE_QUOTES[Math.floor(Math.random() * TSUNDERE_POKE_QUOTES.length)]
    );
    if (flusterTimerRef.current) window.clearTimeout(flusterTimerRef.current);
    flusterTimerRef.current = window.setTimeout(() => {
      setNatsukiFlustered(false);
    }, 2800);
  }, []);

  const sortedLocations = useMemo(() => {
    const hub = locations.find((l) => l.isHub);
    const rest = locations.filter((l) => !l.isHub);
    rest.sort((a, b) => {
      if (sortMode === 'speed') return a.latencyMs - b.latencyMs;
      if (sortMode === 'country') return a.country.localeCompare(b.country);
      return a.code.localeCompare(b.code);
    });
    return hub ? [hub, ...rest] : rest;
  }, [locations, sortMode]);

  const pageSlice = useMemo(() => {
    const start = page === 0 ? 0 : 20;
    const end = page === 0 ? 20 : sortedLocations.length;
    return sortedLocations.slice(start, end);
  }, [sortedLocations, page]);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedId) ?? locations[0],
    [locations, selectedId]
  );

  // Simulate live RX/TX traffic when connected
  useEffect(() => {
    if (connState !== 'connected') return;
    const t = window.setInterval(() => {
      setRxMb((v) => +(v + Math.random() * 0.65).toFixed(2));
      setTxMb((v) => +(v + Math.random() * 0.18).toFixed(2));
    }, 1000);
    return () => window.clearInterval(t);
  }, [connState]);

  const handleToggleConnect = useCallback(() => {
    if (connState === 'connected') {
      setConnState('disconnected');
      setRxMb(0);
      setTxMb(0);
      setNatsukiQuote('Fine, disconnect then! Not like I care.');
      appendLog(`disconnected from ${selectedLocation.country} (${selectedLocation.code}) · tore down TUN`);
      return;
    }

    setConnState('connecting');
    setNatsukiQuote(`Handshaking ${selectedLocation.code}... hold still!`);
    appendLog(`reading Firefox VPN token -> bridging ${firefoxBridgePort} to ${tunDriver}`);

    window.setTimeout(() => {
      setConnState('connected');
      setNatsukiQuote(`Tunnel locked to ${selectedLocation.country}. Try not to break anything!`);
      appendLog(
        `connected ${selectedLocation.country} (${selectedLocation.endpointIp}) · ${
          globalTun ? 'Global TUN 0.0.0.0/0 active' : 'Split / Firefox Proxy active'
        }`
      );
    }, 650);
  }, [connState, selectedLocation, firefoxBridgePort, tunDriver, globalTun, appendLog]);

  const handleRunCheck = useCallback(() => {
    if (checkingIndex !== null) return;
    setCheckingIndex(1);
    setNatsukiQuote('Benchmarking 36 exit nodes... quiet!');
    appendLog('starting TCP RTT benchmark across 36 Firefox VPN endpoints');

    let step = 0;
    const timer = window.setInterval(() => {
      step += 3;
      setCheckingIndex(Math.min(step, 35));
      if (step >= 36) {
        window.clearInterval(timer);
        setCheckingIndex(null);
        setLocations((prev) =>
          prev.map((node) => {
            const jitter = Math.floor(Math.random() * 14) - 6;
            return { ...node, latencyMs: Math.max(42, node.latencyMs + jitter) };
          })
        );
        setNatsukiQuote('Benchmarks done! Pick the fastest one, dummy.');
        appendLog('benchmark complete · sorted fastest nodes to top');
      }
    }, 85);
  }, [checkingIndex, appendLog]);

  const handleCycleSort = useCallback(() => {
    setSortMode((prev) => (prev === 'speed' ? 'country' : prev === 'country' ? 'code' : 'speed'));
  }, []);

  const handleToggleGlobalTun = useCallback(() => {
    setGlobalTun((prev) => {
      const next = !prev;
      appendLog(next ? 'switched route to Global TUN (0.0.0.0/0)' : 'switched route to Split / Firefox Proxy');
      setNatsukiQuote(next ? 'Global TUN armed! Every app is routed.' : 'Split mode active. Watch your apps!');
      return next;
    });
  }, [appendLog]);

  // Keyboard shortcuts matching the TUI footer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') setActiveModal(null);
        return;
      }

      if (e.key === 'Escape') {
        setActiveModal(null);
        return;
      }

      if (activeModal) return;

      const key = e.key.toLowerCase();
      if (e.key === 'ArrowDown' || key === 'j') {
        e.preventDefault();
        const idx = sortedLocations.findIndex((l) => l.id === selectedId);
        const nextIdx = (idx + 1) % sortedLocations.length;
        setSelectedId(sortedLocations[nextIdx].id);
        setPage(nextIdx >= 20 ? 1 : 0);
      } else if (e.key === 'ArrowUp' || key === 'k') {
        e.preventDefault();
        const idx = sortedLocations.findIndex((l) => l.id === selectedId);
        const nextIdx = (idx - 1 + sortedLocations.length) % sortedLocations.length;
        setSelectedId(sortedLocations[nextIdx].id);
        setPage(nextIdx >= 20 ? 1 : 0);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleToggleConnect();
      } else if (key === 'g') {
        e.preventDefault();
        handleToggleGlobalTun();
      } else if (key === 'c') {
        e.preventDefault();
        handleRunCheck();
      } else if (key === 'f') {
        e.preventDefault();
        handleCycleSort();
      } else if (key === 'n') {
        e.preventDefault();
        triggerFluster();
      } else if (key === 't') {
        e.preventDefault();
        setActiveModal('split');
      } else if (key === 's') {
        e.preventDefault();
        setActiveModal('settings');
      } else if (key === 'm') {
        e.preventDefault();
        setActiveModal('data');
      } else if (key === 'a') {
        e.preventDefault();
        setActiveModal('accounts');
      } else if (key === 'l') {
        e.preventDefault();
        setActiveModal('logs');
      } else if (key === 'u') {
        e.preventDefault();
        setActiveModal('update');
      } else if (key === 'q') {
        e.preventDefault();
        setActiveModal('quit');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeModal,
    sortedLocations,
    selectedId,
    handleToggleConnect,
    handleToggleGlobalTun,
    handleRunCheck,
    handleCycleSort,
    triggerFluster,
  ]);

  const natsukiMood: NatsukiMood = useMemo(() => {
    if (natsukiFlustered) return 'flustered';
    if (checkingIndex !== null || connState === 'connecting') return 'checking';
    if (connState === 'connected') return 'connected';
    if (natsukiHovered) return 'hover';
    return 'idle';
  }, [natsukiFlustered, checkingIndex, connState, natsukiHovered]);

  const account = ACCOUNTS[activeAccountIdx];

  const handleAddSplitRule = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newRuleTarget.trim();
    if (!cleaned) return;
    setSplitRules((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        target: cleaned,
        kind: cleaned.includes('/') ? 'cidr' : 'process',
        action: 'bypass',
        note: 'Custom rule added in TUI',
      },
    ]);
    setNewRuleTarget('');
    appendLog(`added split-tunnel rule for ${cleaned}`);
  };

  return (
    <div
      ref={containerRef}
      className="tui-backdrop relative w-full rounded-xl border border-slate-700/80 p-4 sm:p-6 md:p-8 shadow-2xl overflow-hidden"
    >
      {/* Main 2-Pane TUI matching BARMAN-VPN layout */}
      <div className="relative mx-auto max-w-[1160px] grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT PANE: LEBGOON VPN + Pixel Natsuki + Session Metadata */}
        <div className="lg:col-span-5 relative border border-slate-500/60 rounded-sm bg-[#0a0f1d]/65 px-5 pt-7 pb-5 flex flex-col justify-between min-h-[520px]">
          {/* Top border title left & status right */}
          <span className="absolute -top-2.5 left-3.5 bg-[#0b1122] px-1.5 font-mono text-[13px] font-semibold tracking-wide text-sky-400">
            LEBGOON VPN
          </span>
          <span
            className={`absolute -top-2.5 right-3.5 bg-[#0b1122] px-1.5 font-mono text-[13px] ${
              connState === 'connected'
                ? 'text-emerald-400'
                : connState === 'connecting'
                  ? 'text-amber-300'
                  : 'text-slate-400'
            }`}
          >
            {connState === 'connected'
              ? '● connected'
              : connState === 'connecting'
                ? '◐ connecting...'
                : '○ disconnected'}
          </span>

          {/* Interactive Pixel Natsuki Sprite */}
          <div
            className="flex-1 flex items-center justify-center py-3"
            onMouseEnter={() => setNatsukiHovered(true)}
            onMouseLeave={() => setNatsukiHovered(false)}
          >
            <NatsukiPixel
              mood={natsukiMood}
              quote={natsukiQuote}
              pokeCount={pokeCount}
              onPoke={() => triggerFluster()}
            />
          </div>

          {/* Key-Value Metadata Block matching screenshot */}
          <dl className="mt-4 grid grid-cols-[88px_1fr] gap-y-1.5 gap-x-3 font-mono text-[13px] leading-relaxed">
            <dt className="text-slate-400">account</dt>
            <dd className="flex items-center justify-between gap-2 text-slate-100 truncate">
              <span className="truncate">{account.email}</span>
              <button
                type="button"
                onClick={() => setActiveModal('accounts')}
                className="text-slate-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="underline">A</span> accounts
              </button>
            </dd>

            <dt className="text-slate-400">data</dt>
            <dd className="text-emerald-400 tabular-nums">
              {connState === 'connected'
                ? `unlimited · ↓${rxMb.toFixed(1)} MB ↑${txMb.toFixed(1)} MB`
                : 'unlimited'}
            </dd>

            <dt className="text-slate-400">network</dt>
            <dd className="text-slate-200 truncate">
              {connState === 'connected'
                ? `Ethernet · ${tunDriver.split(' ')[0]}`
                : 'Ethernet (wired)'}
            </dd>

            <dt className="text-slate-400">ip</dt>
            <dd className="tabular-nums text-slate-300">
              {connState === 'connected' ? (
                <span className="text-sky-300">{selectedLocation.endpointIp} ({selectedLocation.code})</span>
              ) : checkingIndex !== null ? (
                <span className="text-slate-500">checking...</span>
              ) : (
                <span className="text-slate-400">local (Firefox bridge idle)</span>
              )}
            </dd>

            <dt className="text-slate-400">route</dt>
            <dd className="text-slate-200 truncate">
              {connState === 'connected'
                ? globalTun
                  ? 'Global TUN (0.0.0.0/0)'
                  : 'Split Tunnel (Firefox→TUN)'
                : '—'}
            </dd>

            <dt className="text-slate-400">status</dt>
            <dd className="text-slate-300 truncate">
              {connState === 'connected'
                ? `TUN active · ${selectedLocation.city}`
                : connState === 'connecting'
                  ? `proxying ${firefoxBridgePort} -> TUN`
                  : checkingIndex !== null
                    ? `probing ${checkingIndex}/36 endpoints`
                    : 'ready (press Enter to tunnel)'}
            </dd>
          </dl>
        </div>

        {/* RIGHT PANE: Locations Table */}
        <div className="lg:col-span-7 relative border border-slate-500/60 rounded-sm bg-[#0a0f1d]/65 pt-4 pb-3 flex flex-col min-h-[520px]">
          {/* Top border header */}
          <div className="absolute -top-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
            <span className="bg-[#0b1122] px-1.5 font-mono text-[13px] font-semibold text-slate-100">
              Locations
            </span>
            <div className="bg-[#0b1122] px-1.5 font-mono text-[12px] text-slate-300 flex items-center gap-2 pointer-events-auto">
              <span className="tabular-nums text-slate-400">
                {page === 0 ? '1-20' : '21-36'}/{sortedLocations.length}
                {checkingIndex !== null ? ` · checking ${checkingIndex}/36...` : ''}
              </span>
              <button
                type="button"
                onClick={handleRunCheck}
                className="text-slate-200 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                [Check <span className="underline">C</span>]
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => (p === 0 ? 1 : 0))}
                className="text-slate-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                title="Switch page (1-20 / 21-36)"
              >
                [{page === 0 ? 'Next 16' : 'Prev 20'}]
              </button>
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-[44px_64px_92px_1fr] items-center px-3 pb-2 border-b border-slate-600/60 font-mono text-[13px] text-slate-300">
            <span className="text-center text-slate-500"> </span>
            <span>Code</span>
            <span>Speed {sortMode === 'speed' ? '↓' : ''}</span>
            <div className="flex items-center gap-2">
              <span>Country</span>
              <button
                type="button"
                onClick={handleCycleSort}
                className="text-slate-400 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                [Sort <span className="underline">F</span>]
              </button>
            </div>
          </div>

          {/* Table Body */}
          <div className="flex-1 overflow-y-auto font-mono text-[13px]">
            {pageSlice.map((loc, idx) => {
              const isSelected = loc.id === selectedId;
              const isPinnedHub = page === 0 && idx === 0 && loc.isHub;
              const isLiveConnected = connState === 'connected' && isSelected;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedId(loc.id)}
                  onDoubleClick={() => {
                    setSelectedId(loc.id);
                    if (connState !== 'connected') handleToggleConnect();
                  }}
                  className={`w-full grid grid-cols-[44px_64px_92px_1fr] items-center px-3 py-[5px] text-left transition-colors cursor-pointer ${
                    isPinnedHub ? 'border-b border-slate-600/60 mb-1 pb-1.5' : ''
                  } ${
                    isSelected
                      ? 'bg-sky-500/12 text-sky-300'
                      : 'text-slate-200 hover:bg-slate-800/45'
                  }`}
                >
                  <span className="text-center">
                    {isLiveConnected ? (
                      <span className="text-emerald-400">●</span>
                    ) : isSelected ? (
                      <span className="text-sky-400 font-bold">&gt;</span>
                    ) : (
                      <span className="text-slate-500">○</span>
                    )}
                  </span>
                  <span className={isSelected ? 'text-sky-300 font-semibold' : 'text-slate-400'}>
                    {loc.isHub && isPinnedHub ? '' : loc.code}
                  </span>
                  <span className="tabular-nums text-amber-300/90">
                    {loc.latencyMs} ms
                  </span>
                  <span className="truncate flex items-center justify-between pr-2">
                    <span className={isSelected ? 'text-sky-300 font-medium' : 'text-slate-200'}>
                      {loc.country}
                    </span>
                    <span className="text-[11px] text-slate-500 hidden sm:inline">
                      {loc.city}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM TUI COMMAND BAR matching screenshot */}
      <div className="mx-auto max-w-[1160px] mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono text-[13px]">
        <button
          type="button"
          onClick={handleToggleConnect}
          className={`px-2 py-0.5 rounded-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            connState === 'connected'
              ? 'text-emerald-300 hover:bg-emerald-500/15'
              : 'text-sky-300 hover:bg-sky-500/15'
          }`}
        >
          [↵ {connState === 'connected' ? 'Disconnect' : 'Connect'}]
        </button>

        <button
          type="button"
          onClick={handleToggleGlobalTun}
          className={`px-2 py-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            globalTun
              ? 'bg-[#a3e635] text-slate-950 font-semibold'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          [{globalTun ? 'x' : ' '}] <span className="underline">G</span>lobal TUN
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('split')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [Split <span className="underline">T</span>unnel]
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('settings')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [<span className="underline">S</span>ettings]
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('data')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [Data <span className="underline">M</span>]
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('accounts')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [<span className="underline">A</span>ccounts]
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('logs')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [<span className="underline">L</span>ogs]
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('update')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [<span className="underline">U</span>pdate]
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('quit')}
          className="px-1.5 py-0.5 text-slate-300 hover:text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          [<span className="underline">Q</span>uit]
        </button>
      </div>

      {/* Signature matching "by barman1362" */}
      <div className="mt-4 text-center font-mono text-[12px] text-slate-400">
        by lebgoon
      </div>

      {/* IN-TERMINAL INTERACTIVE SUB-PANELS */}
      {activeModal && (
        <div
          className="absolute inset-0 z-20 bg-[#070a13]/88 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl border border-slate-500/80 bg-[#0b1020] rounded-sm p-5 font-mono text-[13px] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
              <span className="text-sky-300 font-semibold">
                {activeModal === 'split' && 'Split Tunnel Rules (Firefox VPN -> TUN)'}
                {activeModal === 'settings' && 'TUN & Firefox Bridge Settings'}
                {activeModal === 'data' && 'Live Data & Packet Routing'}
                {activeModal === 'accounts' && 'Firefox VPN Accounts'}
                {activeModal === 'logs' && 'System TUN Engine Logs'}
                {activeModal === 'update' && 'LEBGOON VPN CLI Update'}
                {activeModal === 'quit' && 'Terminal Session Exited'}
              </span>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                [Esc Close]
              </button>
            </div>

            {activeModal === 'split' && (
              <div className="space-y-4">
                <p className="text-slate-400 text-xs">
                  Choose which processes, CIDRs, or local domains ride the Firefox-to-System TUN interface vs. direct WAN.
                </p>
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-800 border border-slate-700/70">
                  {splitRules.map((rule) => (
                    <div
                      key={rule.id}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-slate-100 truncate">{rule.target}</div>
                        <div className="text-xs text-slate-400 truncate">{rule.note}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSplitRules((prev) =>
                            prev.map((r) =>
                              r.id === rule.id
                                ? { ...r, action: r.action === 'tunnel' ? 'bypass' : 'tunnel' }
                                : r
                            )
                          )
                        }
                        className={`px-2 py-0.5 text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                          rule.action === 'tunnel'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-800 text-slate-300 border border-slate-600'
                        }`}
                      >
                        [{rule.action.toUpperCase()}]
                      </button>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddSplitRule} className="flex gap-2">
                  <input
                    type="text"
                    value={newRuleTarget}
                    onChange={(e) => setNewRuleTarget(e.target.value)}
                    placeholder="Add process or CIDR (e.g. obsidian.exe or 10.20.0.0/16)"
                    className="flex-1 bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 cursor-pointer"
                  >
                    Add Rule
                  </button>
                </form>
              </div>
            )}

            {activeModal === 'settings' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs text-slate-400">System TUN Driver</span>
                    <select
                      value={tunDriver}
                      onChange={(e) => setTunDriver(e.target.value as typeof tunDriver)}
                      className="w-full bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-slate-100"
                    >
                      <option>sing-box (auto)</option>
                      <option>wintun (Windows)</option>
                      <option>utun4 (macOS)</option>
                      <option>tun0 (Linux)</option>
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs text-slate-400">DNS Resolver</span>
                    <select
                      value={dnsMode}
                      onChange={(e) => setDnsMode(e.target.value as typeof dnsMode)}
                      className="w-full bg-slate-900 border border-slate-700 px-2.5 py-2 text-xs text-slate-100"
                    >
                      <option>1.1.1.1 (DoH)</option>
                      <option>9.9.9.9 (Quad9)</option>
                      <option>Mozilla DNS</option>
                    </select>
                  </label>
                </div>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-400">Firefox VPN Local Proxy Bridge</span>
                  <input
                    type="text"
                    value={firefoxBridgePort}
                    onChange={(e) => setFirefoxBridgePort(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
                  />
                </label>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <div>
                    <div className="text-slate-200">TUN Kill Switch</div>
                    <div className="text-xs text-slate-400">Drop non-TUN packets if Firefox upstream drops</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setKillSwitch((v) => !v)}
                    className={`px-3 py-1 text-xs cursor-pointer ${
                      killSwitch ? 'bg-[#a3e635] text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    [{killSwitch ? 'ON' : 'OFF'}]
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'data' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="border border-slate-700 p-3">
                    <div className="text-xs text-slate-400">Download</div>
                    <div className="mt-1 text-lg text-emerald-400 tabular-nums">{rxMb.toFixed(2)} MB</div>
                  </div>
                  <div className="border border-slate-700 p-3">
                    <div className="text-xs text-slate-400">Upload</div>
                    <div className="mt-1 text-lg text-sky-400 tabular-nums">{txMb.toFixed(2)} MB</div>
                  </div>
                  <div className="border border-slate-700 p-3">
                    <div className="text-xs text-slate-400">Active Exit</div>
                    <div className="mt-1 text-lg text-amber-300">{selectedLocation.code}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-400 leading-relaxed">
                  Plan quota: <span className="text-emerald-400">unlimited</span> · All system sockets are captured by{' '}
                  <span className="text-slate-200">{tunDriver}</span> and forwarded over Firefox VPN proxy{' '}
                  <span className="text-slate-200">{firefoxBridgePort}</span>.
                </div>
              </div>
            )}

            {activeModal === 'accounts' && (
              <div className="space-y-3">
                {ACCOUNTS.map((acc, i) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setActiveAccountIdx(i);
                      appendLog(`switched active account to ${acc.email}`);
                      setActiveModal(null);
                    }}
                    className={`w-full text-left border px-3.5 py-2.5 flex items-center justify-between cursor-pointer ${
                      i === activeAccountIdx
                        ? 'border-sky-400 bg-sky-500/10 text-slate-100'
                        : 'border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{acc.email}</div>
                      <div className="text-xs text-slate-400">
                        {acc.plan} · {acc.devices} · exp {acc.expires}
                      </div>
                    </div>
                    <span className="text-xs text-sky-300">
                      {i === activeAccountIdx ? '[Active]' : '[Switch]'}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {activeModal === 'logs' && (
              <div className="bg-[#060911] border border-slate-800 p-3 max-h-64 overflow-y-auto space-y-1 text-xs text-slate-300">
                {logs.map((line, i) => (
                  <div key={i} className="leading-relaxed">
                    {line}
                  </div>
                ))}
              </div>
            )}

            {activeModal === 'update' && (
              <div className="space-y-4">
                <p className="text-slate-200">
                  Installed CLI version: <span className="text-emerald-400">{RELEASE_VERSION}</span> (latest)
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Download native installers for Windows (.exe, .ps1, .cmd), Linux (.deb), or macOS (.sh, .tar.gz) to run{' '}
                  <code className="text-sky-300">lebgooz</code> directly in your terminal.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      onOpenReleases();
                    }}
                    className="px-3.5 py-1.5 bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 cursor-pointer"
                  >
                    Open Releases Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      onOpenInstall();
                    }}
                    className="px-3.5 py-1.5 border border-slate-600 text-slate-200 text-xs hover:border-slate-400 cursor-pointer"
                  >
                    View CLI Install Commands
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'quit' && (
              <div className="space-y-4">
                <div className="bg-[#060911] border border-slate-800 p-3 text-xs text-slate-300 space-y-1">
                  <div>LEBGOON VPN disconnected. &ldquo;B-Bye! Not like I&apos;ll miss you or anything.&rdquo;</div>
                  <div className="text-slate-400">
                    lebgoon@system:~$ <span className="text-emerald-400">lebgooz</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConnState('disconnected');
                    setActiveModal(null);
                    setNatsukiQuote('Back already? Hmph. Fine.');
                  }}
                  className="px-3.5 py-1.5 bg-[#a3e635] text-slate-950 font-semibold text-xs hover:brightness-110 cursor-pointer"
                >
                  Relaunch lebgooz TUI
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
