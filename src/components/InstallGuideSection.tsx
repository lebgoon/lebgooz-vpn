import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';

type OsTab = 'powershell' | 'cmd' | 'exe' | 'linux' | 'macos';

interface StepBlock {
  title: string;
  command?: string;
  note: string;
}

export const InstallGuideSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<OsTab>('powershell');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const baseUrl = useMemo(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin;
    }
    return 'https://lebgoon-vpn.local';
  }, []);

  const copyCommand = (id: string, cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedKey(id);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const tabContent: Record<OsTab, { heading: string; downloadFile?: string; downloadLabel?: string; steps: StepBlock[] }> = {
    powershell: {
      heading: 'Windows PowerShell (.ps1)',
      downloadFile: '/releases/lebgooz-install.ps1',
      downloadLabel: 'Download lebgooz-install.ps1',
      steps: [
        {
          title: '1. Run the PowerShell installer (from web or downloaded file)',
          command: `irm "${baseUrl}/releases/lebgooz-install.ps1" | iex`,
          note: 'Or download lebgooz-install.ps1 and run: powershell -ExecutionPolicy Bypass -File .\\lebgooz-install.ps1',
        },
        {
          title: '2. Launch the TUI in PowerShell or CMD',
          command: 'lebgooz',
          note: 'The installer adds %LOCALAPPDATA%\\LebgoonVPN\\bin to your User PATH so `lebgooz` works immediately.',
        },
      ],
    },
    cmd: {
      heading: 'Windows Command Prompt (.cmd)',
      downloadFile: '/releases/lebgooz-install.cmd',
      downloadLabel: 'Download lebgooz-install.cmd',
      steps: [
        {
          title: '1. Download and execute the .cmd installer in CMD',
          command: `curl -fsSL "${baseUrl}/releases/lebgooz-install.cmd" -o lebgooz-install.cmd && lebgooz-install.cmd`,
          note: 'Creates lebgooz.cmd + PowerShell/Python TUI runtime in %LOCALAPPDATA%\\LebgoonVPN\\bin and updates User PATH.',
        },
        {
          title: '2. Open a fresh Command Prompt and run',
          command: 'lebgooz',
          note: 'Supports `lebgooz --check` for fast terminal node ping sweeps or `lebgooz` for the full interactive TUI.',
        },
      ],
    },
    exe: {
      heading: 'Windows Native Installer (.exe)',
      downloadFile: '/releases/lebgooz-setup-win64.exe',
      downloadLabel: 'Download lebgooz-setup-win64.exe',
      steps: [
        {
          title: '1. Download and run lebgooz-setup-win64.exe',
          note: 'Double-click lebgooz-setup-win64.exe (or run it from terminal). It unpacks lebgooz into %LOCALAPPDATA%\\LebgoonVPN\\bin and configures PATH automatically.',
        },
        {
          title: '2. Type lebgooz in CMD or PowerShell',
          command: 'lebgooz',
          note: 'Launches the LEBGOON VPN TUI with interactive pixel Natsuki and Firefox-to-Wintun Global TUN routing.',
        },
      ],
    },
    linux: {
      heading: 'Linux Debian / Ubuntu (.deb)',
      downloadFile: '/releases/lebgooz_1.4.0_amd64.deb',
      downloadLabel: 'Download lebgooz_1.4.0_amd64.deb',
      steps: [
        {
          title: '1. Download and install the .deb package',
          command: `curl -fsSL "${baseUrl}/releases/lebgooz_1.4.0_amd64.deb" -o lebgooz_1.4.0_amd64.deb && sudo dpkg -i lebgooz_1.4.0_amd64.deb`,
          note: 'Installs /usr/local/bin/lebgooz cleanly via dpkg. Requires Python 3.8+ (pre-installed on Ubuntu/Debian).',
        },
        {
          title: '2. Run lebgooz from any shell',
          command: 'lebgooz',
          note: 'Connects your Firefox VPN session to system-wide tun0.',
        },
      ],
    },
    macos: {
      heading: 'macOS (Apple Silicon & Intel)',
      downloadFile: '/releases/lebgooz-install-macos.sh',
      downloadLabel: 'Download lebgooz-install-macos.sh',
      steps: [
        {
          title: '1. Install via curl or downloaded .sh script',
          command: `curl -fsSL "${baseUrl}/releases/lebgooz-install-macos.sh" | bash`,
          note: 'Installs executable `lebgooz` into /usr/local/bin (also available as a universal .tar.gz in Releases).',
        },
        {
          title: '2. Launch in macOS Terminal or iTerm2',
          command: 'lebgooz',
          note: 'Routes Firefox VPN traffic across macOS utun4.',
        },
      ],
    },
  };

  const current = tabContent[activeTab];

  return (
    <section className="mx-auto max-w-[1160px] space-y-8 py-6">
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <div className="text-xs text-slate-400">
          CLI Setup · Windows, Linux, and macOS
        </div>
        <h2
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          Install and Run <code className="text-sky-400 font-mono">lebgooz</code> in Your Terminal
        </h2>
        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
          Choose your platform installer below. Once installed, typing <code className="text-emerald-300 font-mono">lebgooz</code> in Windows PowerShell, Command Prompt, Linux bash/zsh, or macOS Terminal launches the interactive TUI.
        </p>
      </div>

      {/* Platform Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
          {(
            [
              ['powershell', 'Windows PowerShell (.ps1)'],
              ['cmd', 'Windows CMD (.cmd)'],
              ['exe', 'Windows Setup (.exe)'],
              ['linux', 'Linux (.deb)'],
              ['macos', 'macOS (.sh)'],
            ] as [OsTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === id
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {current.downloadFile && (
          <a
            href={current.downloadFile}
            download
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#a3e635] hover:brightness-105 text-slate-950 rounded-lg transition-all whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{current.downloadLabel}</span>
          </a>
        )}
      </div>

      {/* Step Cards */}
      <div className="space-y-4">
        {current.steps.map((step, idx) => {
          const id = `${activeTab}-${idx}`;
          return (
            <div
              key={id}
              className="border border-slate-800 bg-[#0c111e]/75 rounded-lg p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Terminal className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{step.title}</span>
              </div>

              {step.command && (
                <div className="flex items-center justify-between gap-3 bg-[#060911] border border-slate-800 rounded-md px-4 py-3">
                  <code className="font-mono text-xs sm:text-[13px] text-emerald-300 overflow-x-auto whitespace-nowrap">
                    {step.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyCommand(id, step.command!)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 text-slate-300 hover:text-white rounded-md cursor-pointer shrink-0"
                  >
                    {copiedKey === id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {step.note}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
