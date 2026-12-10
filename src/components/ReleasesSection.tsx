import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileArchive, GitBranch, ShieldCheck } from 'lucide-react';
import { RELEASE_ASSETS, RELEASE_VERSION, ReleaseAsset } from '../data/vpnData';

type PlatformFilter = 'All' | ReleaseAsset['platform'];

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const GITHUB_RELEASE_CMD = `git add .
git commit -m "release: LEBGOON VPN ${RELEASE_VERSION}"
git tag -f ${RELEASE_VERSION}
git push origin HEAD --tags`;

export const ReleasesSection: React.FC = () => {
  const [filter, setFilter] = useState<PlatformFilter>('All');
  const [copiedSha, setCopiedSha] = useState<string | null>(null);
  const [copiedGh, setCopiedGh] = useState(false);

  const visibleAssets = useMemo(() => {
    if (filter === 'All') return RELEASE_ASSETS;
    return RELEASE_ASSETS.filter((a) => a.platform === filter);
  }, [filter]);

  const handleCopySha = (id: string, sha: string) => {
    navigator.clipboard.writeText(sha);
    setCopiedSha(id);
    window.setTimeout(() => setCopiedSha(null), 1600);
  };

  const handleCopyGh = () => {
    navigator.clipboard.writeText(GITHUB_RELEASE_CMD);
    setCopiedGh(true);
    window.setTimeout(() => setCopiedGh(false), 1600);
  };

  const platforms: PlatformFilter[] = ['All', 'Windows', 'Linux', 'macOS', 'Cross-Platform'];

  return (
    <section className="mx-auto max-w-[1160px] space-y-8 py-6">
      <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span>Releases</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-medium">{RELEASE_VERSION} Latest</span>
            <span aria-hidden="true">·</span>
            <span>Windows · Linux · macOS</span>
          </div>
          <h2
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            Download LEBGOON VPN ({RELEASE_VERSION})
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Self-contained installers for Windows (<code className="text-sky-300">.exe</code>, <code className="text-sky-300">.ps1</code>, <code className="text-sky-300">.cmd</code>), Debian/Ubuntu (<code className="text-sky-300">.deb</code>), and macOS (<code className="text-sky-300">.sh</code>, <code className="text-sky-300">.tar.gz</code>).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="/releases/lebgooz-v1.4.0-all-platforms.tar.gz"
            download="lebgooz-v1.4.0-all-platforms.tar.gz"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>All Platforms Bundle</span>
          </a>
          <a
            href="/releases/SHA256SUMS.txt"
            download="SHA256SUMS.txt"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>SHA256SUMS.txt</span>
          </a>
        </div>
      </div>

      {/* Platform Segmented Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
          {platforms.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setFilter(p)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === p
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 tabular-nums">
          Showing {visibleAssets.length} of {RELEASE_ASSETS.length} release artifacts
        </span>
      </div>

      {/* Release Artifacts Table */}
      <div className="border border-slate-800 rounded-lg divide-y divide-slate-800 bg-[#0c111e]/75 overflow-hidden">
        {visibleAssets.map((asset) => (
          <div
            key={asset.id}
            className="p-4 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-900/45 transition-colors"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-sky-300 font-medium">{asset.platform}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-300">{asset.format}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{formatSize(asset.sizeBytes)}</span>
                {asset.recommended && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-400 font-medium">Recommended</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <FileArchive className="w-4 h-4 text-slate-400 shrink-0" />
                <h3 className="text-base font-semibold text-slate-100 truncate">
                  {asset.name}
                </h3>
                <code className="hidden sm:inline font-mono text-xs text-slate-400">
                  {asset.filename}
                </code>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
                {asset.summary}
              </p>

              <div className="flex items-center gap-2 pt-0.5">
                <span className="font-mono text-[11px] text-slate-500 truncate max-w-[260px] sm:max-w-[440px]">
                  sha256: {asset.sha256}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopySha(asset.id, asset.sha256)}
                  className="text-slate-400 hover:text-slate-200 cursor-pointer shrink-0"
                  title="Copy SHA-256 digest"
                >
                  {copiedSha === asset.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={`/releases/${asset.filename}`}
                download={asset.filename}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {asset.format}</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Push & Publish to GitHub Releases */}
      <div className="border border-slate-800 rounded-lg bg-[#0c111e]/75 p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <GitBranch className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Push &amp; Publish {RELEASE_VERSION} to Your GitHub Repo</span>
          </div>
          <button
            type="button"
            onClick={handleCopyGh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-200 hover:border-slate-500 rounded-md cursor-pointer self-start sm:self-auto"
          >
            {copiedGh ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedGh ? 'Copied' : 'Copy git commands'}</span>
          </button>
        </div>

        <pre className="bg-[#060911] border border-slate-800 rounded-md p-3.5 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
          {GITHUB_RELEASE_CMD}
        </pre>

        <p className="text-xs text-slate-400 leading-relaxed">
          Pushing tag <code className="text-sky-300">{RELEASE_VERSION}</code> triggers <code className="text-slate-200">.github/workflows/release.yml</code> to attach all built artifacts automatically, or run <code className="text-slate-200">bash scripts/publish-github-release.sh</code> with GitHub CLI.
        </p>
      </div>
    </section>
  );
};
