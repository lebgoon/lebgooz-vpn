# LEBGOON VPN (`lebgooz`)

System-wide **Firefox VPN-to-TUN** terminal client and desktop bridge, rebuilt after `BARMAN1362/BARMAN-VPN` with an interactive pixel **Natsuki** (DDLC) tsundere mascot, 36-location latency benchmarking, and cross-platform CLI installers for **Windows (`.exe`, `.ps1`, `.cmd`)**, **Linux (`.deb`)**, and **macOS (`.sh`, `.tar.gz`)**.

---

## How Firefox VPN → System-Wide TUN Works

Firefox's built-in VPN / Firefox Private Network runs as a browser-scoped encrypted proxy tunnel. **LEBGOON VPN** promotes that tunnel to the entire operating system:

```text
┌─────────────────────────┐      ┌──────────────────────────────┐      ┌──────────────────────────┐
│  All System Apps        │      │  LEBGOON VPN (lebgooz)       │      │  Firefox VPN Upstream    │
│  Discord · Steam · Git  │─────▶│  Global TUN (Wintun / tun0)  │─────▶│  SOCKS5 / HTTP3 Proxy    │
│  curl · Browser · Games │      │  + Split Tunnel Router       │      │  36 Global Exit Nodes    │
└─────────────────────────┘      └──────────────────────────────┘      └──────────────────────────┘
```

1. **Profile & Proxy Discovery**: Reads your active Firefox profile proxy/VPN session token (`127.0.0.1:1080` or Mozilla Guardian endpoint).
2. **Virtual NIC Creation**: Spawns a Layer-3 TUN interface (`wintun` on Windows, `utun4` on macOS, `tun0` on Linux) via `sing-box` / `tun2socks`.
3. **Global TUN or Split Tunnel**: Routes `0.0.0.0/0` globally (with DNS leak protection) or excludes LAN CIDRs (`192.168.0.0/16`) and latency-sensitive games.
4. **Interactive Pixel Natsuki TUI**: Reacts in real time to latency sweeps, tunnel handshakes, and user pokes (`N` key or click).

---

## Installation (`lebgooz` command)

After installation on any platform, open your terminal, CMD, or PowerShell and simply type:

```bash
lebgooz
```

### Windows (PowerShell)
Download `lebgooz-install.ps1` from the **Releases** page and run:
```powershell
powershell -ExecutionPolicy Bypass -File .\lebgooz-install.ps1
lebgooz
```

### Windows (CMD)
Download `lebgooz-install.cmd` from the **Releases** page and run:
```cmd
lebgooz-install.cmd
lebgooz
```

### Windows (`.exe` Installer)
Download and run `lebgooz-setup-win64.exe`, then open **CMD** or **PowerShell** and enter:
```cmd
lebgooz
```

### Linux (Debian / Ubuntu `.deb`)
```bash
sudo dpkg -i lebgooz_1.4.0_amd64.deb
lebgooz
```

### macOS (Apple Silicon & Intel)
```bash
chmod +x lebgooz-install-macos.sh && ./lebgooz-install-macos.sh
lebgooz
```

---

## Keyboard Shortcuts Inside the TUI

| Key | Action |
| :--- | :--- |
| `↑` / `↓` or `W` / `S` | Navigate the 36 global exit locations |
| `Enter` | Connect / Disconnect selected node |
| `G` | Toggle `[x] Global TUN` vs Firefox Proxy mode |
| `C` | Re-benchmark all 36 exit nodes |
| `F` | Cycle table sort (`Speed` / `Country` / `Code`) |
| `T` | Open Split Tunnel rule editor |
| `S` | Open TUN & DNS Settings |
| `M` | Open Live Data & Packet monitor |
| `A` | Switch Firefox VPN account (`lebgoon36@gmail.com`) |
| `L` | View live `tun0` / `wintun` engine logs |
| `N` | Poke / interact with Pixel Natsuki |
| `Q` | Disconnect & quit TUI |

---

*by lebgoon*
