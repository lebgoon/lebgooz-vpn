#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-v1.4.0}"

echo "Building release artifacts..."
python3 scripts/build_releases.py

echo "Staging and tagging $VERSION..."
git add -A
git commit -m "release: LEBGOON VPN $VERSION" || true
git tag -f "$VERSION"
git push origin HEAD
git push origin "$VERSION" --force

if command -v gh >/dev/null 2>&1; then
  echo "Publishing GitHub Release $VERSION via gh CLI..."
  gh release create "$VERSION" \
    public/releases/lebgooz-setup-win64.exe \
    public/releases/lebgooz-install.ps1 \
    public/releases/lebgooz-install.cmd \
    public/releases/lebgooz_1.4.0_amd64.deb \
    public/releases/lebgooz-1.4.0-macos-universal.tar.gz \
    public/releases/lebgooz-install-macos.sh \
    public/releases/lebgooz.py \
    public/releases/lebgooz-v1.4.0-all-platforms.tar.gz \
    public/releases/SHA256SUMS.txt \
    --title "LEBGOON VPN $VERSION" \
    --notes "Cross-platform Firefox VPN-to-System TUN release with pixel Natsuki TUI and lebgooz CLI." \
    --latest || gh release upload "$VERSION" public/releases/* --clobber
else
  echo "Tag $VERSION pushed. GitHub Actions (.github/workflows/release.yml) will attach all artifacts automatically."
fi
