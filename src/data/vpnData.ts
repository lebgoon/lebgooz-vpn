export interface VpnLocation {
  id: string;
  code: string;
  country: string;
  city: string;
  endpointIp: string;
  latencyMs: number;
  loadPct: number;
  isHub?: boolean;
}

export interface SplitTunnelRule {
  id: string;
  target: string;
  kind: 'process' | 'cidr' | 'domain';
  action: 'tunnel' | 'bypass';
  note: string;
}

export interface ReleaseAsset {
  id: string;
  platform: 'Windows' | 'Linux' | 'macOS' | 'Cross-Platform';
  name: string;
  filename: string;
  format: string;
  sizeBytes: number;
  sha256: string;
  summary: string;
  recommended?: boolean;
}

export const VPN_LOCATIONS: VpnLocation[] = [
  { id: 'hub', code: 'HUB', country: 'Fastest here · Hub', city: 'Auto Edge', endpointIp: '104.16.132.229', latencyMs: 126, loadPct: 18, isHub: true },
  { id: 'nl', code: 'NL', country: 'Netherlands', city: 'Amsterdam', endpointIp: '185.199.108.153', latencyMs: 130, loadPct: 24 },
  { id: 'fr', code: 'FR', country: 'France', city: 'Paris', endpointIp: '51.158.147.12', latencyMs: 142, loadPct: 31 },
  { id: 'gb', code: 'GB', country: 'United Kingdom', city: 'London', endpointIp: '185.199.109.153', latencyMs: 146, loadPct: 29 },
  { id: 'it', code: 'IT', country: 'Italy', city: 'Milan', endpointIp: '151.11.45.22', latencyMs: 147, loadPct: 22 },
  { id: 'ie', code: 'IE', country: 'Ireland', city: 'Dublin', endpointIp: '52.212.14.88', latencyMs: 151, loadPct: 19 },
  { id: 'no', code: 'NO', country: 'Norway', city: 'Oslo', endpointIp: '158.38.130.10', latencyMs: 157, loadPct: 14 },
  { id: 'dk', code: 'DK', country: 'Denmark', city: 'Copenhagen', endpointIp: '130.225.244.11', latencyMs: 160, loadPct: 17 },
  { id: 'fi', code: 'FI', country: 'Finland', city: 'Helsinki', endpointIp: '95.216.112.44', latencyMs: 164, loadPct: 15 },
  { id: 'bg', code: 'BG', country: 'Bulgaria', city: 'Sofia', endpointIp: '185.117.82.19', latencyMs: 171, loadPct: 21 },
  { id: 'de', code: 'DE', country: 'Germany', city: 'Frankfurt', endpointIp: '116.202.44.91', latencyMs: 173, loadPct: 44 },
  { id: 'at', code: 'AT', country: 'Austria', city: 'Vienna', endpointIp: '193.170.162.5', latencyMs: 174, loadPct: 19 },
  { id: 'be', code: 'BE', country: 'Belgium', city: 'Brussels', endpointIp: '193.190.253.7', latencyMs: 175, loadPct: 23 },
  { id: 'se', code: 'SE', country: 'Sweden', city: 'Stockholm', endpointIp: '192.36.148.17', latencyMs: 214, loadPct: 27 },
  { id: 'pt', code: 'PT', country: 'Portugal', city: 'Lisbon', endpointIp: '193.136.2.10', latencyMs: 220, loadPct: 16 },
  { id: 'gh', code: 'GH', country: 'Ghana', city: 'Accra', endpointIp: '197.255.126.3', latencyMs: 237, loadPct: 12 },
  { id: 'us', code: 'US', country: 'United States', city: 'New York', endpointIp: '104.244.42.1', latencyMs: 243, loadPct: 52 },
  { id: 'es', code: 'ES', country: 'Spain', city: 'Madrid', endpointIp: '193.144.45.8', latencyMs: 249, loadPct: 28 },
  { id: 'mx', code: 'MX', country: 'Mexico', city: 'Mexico City', endpointIp: '132.248.10.5', latencyMs: 264, loadPct: 25 },
  { id: 'ch', code: 'CH', country: 'Switzerland', city: 'Zurich', endpointIp: '194.230.148.2', latencyMs: 178, loadPct: 20 },
  { id: 'pl', code: 'PL', country: 'Poland', city: 'Warsaw', endpointIp: '193.192.60.15', latencyMs: 182, loadPct: 26 },
  { id: 'cz', code: 'CZ', country: 'Czechia', city: 'Prague', endpointIp: '195.113.144.4', latencyMs: 184, loadPct: 18 },
  { id: 'ro', code: 'RO', country: 'Romania', city: 'Bucharest', endpointIp: '193.226.51.9', latencyMs: 189, loadPct: 22 },
  { id: 'ua', code: 'UA', country: 'Ukraine', city: 'Kyiv', endpointIp: '193.109.160.2', latencyMs: 192, loadPct: 19 },
  { id: 'tr', code: 'TR', country: 'Turkey', city: 'Istanbul', endpointIp: '193.140.100.1', latencyMs: 198, loadPct: 37 },
  { id: 'ca', code: 'CA', country: 'Canada', city: 'Toronto', endpointIp: '142.150.210.4', latencyMs: 251, loadPct: 33 },
  { id: 'in', code: 'IN', country: 'India', city: 'Mumbai', endpointIp: '144.16.192.10', latencyMs: 279, loadPct: 41 },
  { id: 'br', code: 'BR', country: 'Brazil', city: 'Sao Paulo', endpointIp: '200.160.2.3', latencyMs: 288, loadPct: 30 },
  { id: 'jp', code: 'JP', country: 'Japan', city: 'Tokyo', endpointIp: '133.11.202.18', latencyMs: 295, loadPct: 38 },
  { id: 'hk', code: 'HK', country: 'Hong Kong', city: 'Hong Kong', endpointIp: '202.45.84.58', latencyMs: 304, loadPct: 34 },
  { id: 'kr', code: 'KR', country: 'South Korea', city: 'Seoul', endpointIp: '147.46.10.20', latencyMs: 308, loadPct: 29 },
  { id: 'sg', code: 'SG', country: 'Singapore', city: 'Singapore', endpointIp: '137.132.21.14', latencyMs: 312, loadPct: 35 },
  { id: 'tw', code: 'TW', country: 'Taiwan', city: 'Taipei', endpointIp: '140.112.8.116', latencyMs: 315, loadPct: 21 },
  { id: 'za', code: 'ZA', country: 'South Africa', city: 'Johannesburg', endpointIp: '196.21.45.6', latencyMs: 318, loadPct: 16 },
  { id: 'au', code: 'AU', country: 'Australia', city: 'Sydney', endpointIp: '129.94.0.10', latencyMs: 334, loadPct: 27 },
  { id: 'nz', code: 'NZ', country: 'New Zealand', city: 'Auckland', endpointIp: '130.216.1.1', latencyMs: 349, loadPct: 14 },
];

export const DEFAULT_SPLIT_RULES: SplitTunnelRule[] = [
  { id: 'r1', target: 'firefox.exe / firefox', kind: 'process', action: 'tunnel', note: 'Primary Firefox VPN upstream token source' },
  { id: 'r2', target: 'discord.exe / Discord', kind: 'process', action: 'tunnel', note: 'Force voice & media through system TUN' },
  { id: 'r3', target: 'git / curl / ssh', kind: 'process', action: 'tunnel', note: 'CLI tools & package managers via tun0' },
  { id: 'r4', target: 'steam.exe / EpicGamesLauncher', kind: 'process', action: 'bypass', note: 'Direct WAN route for low-jitter gaming' },
  { id: 'r5', target: '192.168.0.0/16 · 10.0.0.0/8', kind: 'cidr', action: 'bypass', note: 'Keep LAN printers and NAS reachable' },
  { id: 'r6', target: '*.local · localhost', kind: 'domain', action: 'bypass', note: 'Local development servers bypass TUN' },
];

export const RELEASE_VERSION = 'v1.4.0';

export const RELEASE_ASSETS: ReleaseAsset[] = [
  {
    id: 'win-exe',
    platform: 'Windows',
    name: 'LEBGOON VPN Setup (x64 Installer)',
    filename: 'lebgooz-setup-win64.exe',
    format: '.exe',
    sizeBytes: 29427,
    sha256: '3a372327ae379099ae3525604c8d983ba2eebd2adae4957fc85d99cc5b4d2bb7',
    summary: 'Self-contained Windows PE32+ x64 installer executable. Installs lebgooz into %LOCALAPPDATA%\\LebgoonVPN\\bin and registers User PATH.',
    recommended: true,
  },
  {
    id: 'win-ps1',
    platform: 'Windows',
    name: 'Windows PowerShell Installer',
    filename: 'lebgooz-install.ps1',
    format: '.ps1',
    sizeBytes: 27388,
    sha256: '7c0655f2f009e892137ba305b697409038d7c63c694620adc65cdead4ea43597',
    summary: 'Self-contained PowerShell installer. Configures real-time arrow-key TUI (`lebgooz.cmd` + `lebgooz-win.ps1`) and updates User PATH.',
  },
  {
    id: 'win-cmd',
    platform: 'Windows',
    name: 'Windows Command Prompt Installer',
    filename: 'lebgooz-install.cmd',
    format: '.cmd',
    sizeBytes: 27933,
    sha256: '0e4779690cd0a5f853d5e68abc0338661f5cfbc1fcf8324a00e8156f0d283828',
    summary: 'Self-contained CMD polyglot batch installer for Windows Command Prompt (zero line-length limit). Enables typing `lebgooz` immediately.',
  },
  {
    id: 'linux-deb',
    platform: 'Linux',
    name: 'Debian / Ubuntu Package (amd64)',
    filename: 'lebgooz_1.4.0_amd64.deb',
    format: '.deb',
    sizeBytes: 4964,
    sha256: '36dcf9809ba70d5e380c70469ff66c00d3dc9b4e112349af40bae30699cda362',
    summary: 'Standard Debian binary archive built with dpkg-deb. Installs /usr/local/bin/lebgooz system-wide.',
    recommended: true,
  },
  {
    id: 'macos-sh',
    platform: 'macOS',
    name: 'macOS Quick Installer Script',
    filename: 'lebgooz-install-macos.sh',
    format: '.sh',
    sizeBytes: 15342,
    sha256: '7b3adda7b10b5576237bece7d08b2b6327e02dd624132c832d1f95cc762f5cf8',
    summary: 'Universal macOS (Apple Silicon & Intel) installer script. Installs `lebgooz` to /usr/local/bin (or ~/.local/bin fallback).',
    recommended: true,
  },
  {
    id: 'macos-tar',
    platform: 'macOS',
    name: 'macOS Universal Archive',
    filename: 'lebgooz-1.4.0-macos-universal.tar.gz',
    format: '.tar.gz',
    sizeBytes: 4449,
    sha256: '0de11b559316478b64677202ab168b1ab797123d72937ca5c1a4de603dd0453f',
    summary: 'Compressed macOS tarball containing the standalone `lebgooz` binary for manual extraction.',
  },
  {
    id: 'raw-cli',
    platform: 'Cross-Platform',
    name: 'Standalone CLI Source Script',
    filename: 'lebgooz.py',
    format: '.py',
    sizeBytes: 14469,
    sha256: 'e6db414a7f846e660d58ffe8122fc4c309b0ace35e042b69b187d5633ad29673',
    summary: 'Zero-dependency Python 3.8+ real-time terminal client with ANSI pixel Natsuki face and 36-node TCP benchmark.',
  },
  {
    id: 'all-bundle',
    platform: 'Cross-Platform',
    name: 'GitHub Release All-Platforms Bundle',
    filename: 'lebgooz-v1.4.0-all-platforms.tar.gz',
    format: '.tar.gz',
    sizeBytes: 30964,
    sha256: '7a19c257cd59cb78407daea11f656537913fed171540441ea67bc85fe8035043',
    summary: 'Complete archive of all Windows, Linux, and macOS installers ready to attach to a GitHub Release.',
  },
];

export const ACCOUNTS = [
  { email: 'lebgoon36@gmail.com', plan: 'Firefox VPN Unlimited', expires: '2027-06-14', devices: '2 / 5 active' },
  { email: 'backup-node@lebgoon.dev', plan: 'Mozilla Relay + Tunnel', expires: '2026-12-31', devices: '1 / 5 active' },
];
