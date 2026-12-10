import React, { useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { RELEASE_VERSION } from '../data/vpnData';

const ARCHITECTURE_DIAGRAM = `┌─────────────────────────┐      ┌──────────────────────────────┐      ┌──────────────────────────┐
│  All System Apps        │      │  LEBGOON VPN (lebgooz)       │      │  Firefox VPN Upstream    │
│  Discord · Steam · Git  │─────▶│  Global TUN (Wintun / tun0)  │─────▶│  SOCKS5 / HTTP3 Proxy    │
│  curl · Browser · Games │      │  + Split Tunnel Router       │      │  36 Global Exit Nodes    │
└─────────────────────────┘      └──────────────────────────────┘      └──────────────────────────┘`;

const SHORTCUTS = [
  { key: '↑ / ↓ or W / S', desc: 'Select from 36 global exit locations' },
  { key: 'Enter', desc: 'Connect or disconnect the selected exit tunnel' },
  { key: 'G', desc: 'Toggle Global TUN (0.0.0.0/0) vs Split / Firefox Proxy' },
  { key: 'C', desc: 'Run live TCP latency benchmark across all 36 endpoints' },
  { key: 'F', desc: 'Cycle node sorting between Speed, Country, and Code' },
  { key: 'T', desc: 'Configure Split Tunnel rules for apps, CIDRs, and local domains' },
  { key: 'S', desc: 'Adjust Wintun / utun4 / tun0 driver, DNS, and Kill Switch' },
  { key: 'N', desc: 'Poke pixel Natsuki for interactive tsundere feedback' },
  { key: 'Q', desc: 'Cleanly tear down TUN interface and quit lebgooz' },
];

export const ReadmeSection: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyInstall = () => {
    navigator.clipboard.writeText('lebgooz');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="mx-auto max-w-[1160px] space-y-10 py-6">
      <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span>README.md</span>
            <span aria-hidden="true">·</span>
            <span>{RELEASE_VERSION}</span>
            <span aria-hidden="true">·</span>
            <span>MIT License</span>
          </div>
          <h2
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            LEBGOON VPN — System-Wide Firefox VPN Tunnel
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            A faithful rebuild of BARMAN-VPN engineered to promote browser-scoped Firefox VPN into a full operating-system TUN adapter, featuring an interactive pixel Natsuki TUI and native installers for Windows, Linux, and macOS.
          </p>
        </div>

        <a
          href="/releases/lebgooz.py"
          download="lebgooz.py"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download CLI Script</span>
        </a>
      </div>

      {/* Mechanism-to-Outcome Pipeline */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-100" style={{ fontFamily: 'var(--font-display)' }}>
          01. How Firefox VPN Bridges to the Whole System
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
          Standard browser extensions only proxy HTTP/HTTPS tabs inside Firefox. LEBGOON VPN reads your local Firefox VPN proxy bridge and binds it to a Layer-3 virtual network adapter (<code className="text-sky-300">wintun</code> on Windows, <code className="text-sky-300">utun4</code> on macOS, <code className="text-sky-300">tun0</code> on Linux) so CLI tools, games, Discord, and system daemons all route through the encrypted tunnel.
        </p>
        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#070a12] p-4 sm:p-5">
          <pre className="font-mono text-xs sm:text-[13px] text-sky-200/90 leading-relaxed">
            {ARCHITECTURE_DIAGRAM}
          </pre>
        </div>
      </div>

      {/* Core Capabilities Grid (Single-Elevation, Clean Hairlines) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-slate-800 bg-[#0d1220]/70 rounded-lg p-5 space-y-2">
          <h4 className="text-base font-semibold text-slate-100">Global TUN &amp; Split Routing</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Switch between <code className="text-emerald-300">0.0.0.0/0</code> system-wide routing and per-process or CIDR exclusions so local LAN devices and latency-sensitive apps stay direct.
          </p>
        </div>
        <div className="border border-slate-800 bg-[#0d1220]/70 rounded-lg p-5 space-y-2">
          <h4 className="text-base font-semibold text-slate-100">Interactive Pixel Natsuki</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Replaces the static lightning glyph with an animated DDLC Natsuki sprite that reacts to latency benchmarks, active tunnels, and direct clicks or <code className="text-pink-300">N</code> pokes.
          </p>
        </div>
        <div className="border border-slate-800 bg-[#0d1220]/70 rounded-lg p-5 space-y-2">
          <h4 className="text-base font-semibold text-slate-100">Single-Command Launch</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Installers register <code className="text-sky-300">lebgooz</code> directly onto your system PATH across Windows PowerShell, CMD, Linux <code className="text-slate-200">.deb</code>, and macOS Terminal.
          </p>
        </div>
      </div>

      {/* Keyboard Reference Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-slate-100" style={{ fontFamily: 'var(--font-display)' }}>
            02. TUI Controls &amp; Command Launch
          </h3>
          <button
            type="button"
            onClick={handleCopyInstall}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono bg-slate-900 border border-slate-700 text-slate-200 rounded-md hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Terminal className="w-3.5 h-3.5 text-sky-400" />
            <span>lebgooz</span>
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          </button>
        </div>

        <div className="border border-slate-800 rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-xs text-slate-400">
                <th className="py-2.5 px-4 font-medium w-44">Keybinding</th>
                <th className="py-2.5 px-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {SHORTCUTS.map((item) => (
                <tr key={item.key} className="hover:bg-slate-900/40">
                  <td className="py-2.5 px-4 font-mono text-xs text-sky-300 whitespace-nowrap">{item.key}</td>
                  <td className="py-2.5 px-4 text-slate-300">{item.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
