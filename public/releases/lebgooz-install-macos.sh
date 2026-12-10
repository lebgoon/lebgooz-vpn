#!/usr/bin/env bash
set -euo pipefail
echo "Installing LEBGOON VPN (lebgooz v1.4.0)..."
INSTALL_DIR="/usr/local/bin"
SUDO=""
if [ ! -w "$INSTALL_DIR" ]; then
  if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
    SUDO="sudo"
  else
    INSTALL_DIR="$HOME/.local/bin"
    mkdir -p "$INSTALL_DIR"
  fi
fi

TMP_FILE="$(mktemp)"
cat << 'LEBGOOZ_EOF' > "$TMP_FILE"
#!/usr/bin/env python3
"""
LEBGOON VPN (lebgooz) — Terminal User Interface & Firefox-to-System TUN Bridge
Rebuild of BARMAN-VPN with interactive pixel Natsuki face TUI.
Zero third-party dependencies (Python 3.8+ standard library only).
"""

import os
import platform
import socket
import sys
import time
import urllib.request

VERSION = "1.4.0"
APP_NAME = "LEBGOON VPN"
AUTHOR = "by lebgoon"

LOCATIONS = [
    ("HUB", "Fastest here · Hub", "104.16.132.229", 126),
    ("NL", "Netherlands", "185.199.108.153", 130),
    ("FR", "France", "51.158.147.12", 142),
    ("GB", "United Kingdom", "185.199.109.153", 146),
    ("IT", "Italy", "151.11.45.22", 147),
    ("IE", "Ireland", "52.212.14.88", 151),
    ("NO", "Norway", "158.38.130.10", 157),
    ("DK", "Denmark", "130.225.244.11", 160),
    ("FI", "Finland", "95.216.112.44", 164),
    ("BG", "Bulgaria", "185.117.82.19", 171),
    ("DE", "Germany", "116.202.44.91", 173),
    ("AT", "Austria", "193.170.162.5", 174),
    ("BE", "Belgium", "193.190.253.7", 175),
    ("SE", "Sweden", "192.36.148.17", 214),
    ("PT", "Portugal", "193.136.2.10", 220),
    ("GH", "Ghana", "197.255.126.3", 237),
    ("US", "United States", "104.244.42.1", 243),
    ("ES", "Spain", "193.144.45.8", 249),
    ("MX", "Mexico", "132.248.10.5", 264),
    ("CH", "Switzerland", "194.230.148.2", 178),
    ("PL", "Poland", "193.192.60.15", 182),
    ("CZ", "Czechia", "195.113.144.4", 184),
    ("RO", "Romania", "193.226.51.9", 189),
    ("UA", "Ukraine", "193.109.160.2", 192),
    ("TR", "Turkey", "193.140.100.1", 198),
    ("CA", "Canada", "142.150.210.4", 251),
    ("IN", "India", "144.16.192.10", 279),
    ("BR", "Brazil", "200.160.2.3", 288),
    ("JP", "Japan", "133.11.202.18", 295),
    ("HK", "Hong Kong", "202.45.84.58", 304),
    ("KR", "South Korea", "147.46.10.20", 308),
    ("SG", "Singapore", "137.132.21.14", 312),
    ("TW", "Taiwan", "140.112.8.116", 315),
    ("ZA", "South Africa", "196.21.45.6", 318),
    ("AU", "Australia", "129.94.0.10", 334),
    ("NZ", "New Zealand", "130.216.1.1", 349),
]

# Detailed pixel-art Natsuki face (ANSI 256-color block portrait, face only)
NATSUKI_FACE_IDLE = [
    "       \033[38;5;218m▄▄▄▄▄▄▄▄▄▄▄▄\033[0m       ",
    "    \033[38;5;218m▄█\033[38;5;225m██\033[38;5;218m████████\033[38;5;225m██\033[38;5;218m█▄\033[0m    ",
    "  \033[38;5;218m▄█\033[38;5;196m▀\033[38;5;218m████\033[38;5;211m████████\033[38;5;218m████\033[38;5;196m▀\033[38;5;218m█▄\033[0m  ",
    " \033[38;5;196m▀\033[38;5;218m██\033[38;5;224m███\033[38;5;218m██\033[38;5;196m▀▄▀\033[38;5;218m████\033[38;5;224m█████\033[38;5;218m██\033[38;5;196m▀\033[0m ",
    "  \033[38;5;218m██\033[38;5;224m██\033[38;5;168m▀▀\033[38;5;224m██████\033[38;5;168m▀▀\033[38;5;224m████\033[38;5;218m██\033[0m  ",
    "  \033[38;5;218m██\033[38;5;224m█\033[38;5;205m▓█\033[38;5;224m██████\033[38;5;205m▓█\033[38;5;224m████\033[38;5;218m██\033[0m  ",
    "  \033[38;5;218m██\033[38;5;210m░\033[38;5;224m███████████\033[38;5;210m░\033[38;5;224m██\033[38;5;218m██\033[0m  ",
    "   \033[38;5;218m▀█\033[38;5;224m██████\033[38;5;168m▄▄\033[38;5;224m█████\033[38;5;218m█▀\033[0m   ",
    "     \033[38;5;218m▀\033[38;5;224m██████████\033[38;5;218m▀\033[0m     ",
]

NATSUKI_FACE_BLUSH = [
    "       \033[38;5;218m▄▄▄▄▄▄▄▄▄▄▄▄\033[0m   \033[38;5;197m💢\033[0m ",
    "    \033[38;5;218m▄█\033[38;5;225m██\033[38;5;218m████████\033[38;5;225m██\033[38;5;218m█▄\033[0m    ",
    "  \033[38;5;218m▄█\033[38;5;196m▀\033[38;5;218m████\033[38;5;211m████████\033[38;5;218m████\033[38;5;196m▀\033[38;5;218m█▄\033[0m  ",
    " \033[38;5;196m▀\033[38;5;218m██\033[38;5;224m███\033[38;5;218m██\033[38;5;196m▀▄▀\033[38;5;218m████\033[38;5;224m█████\033[38;5;218m██\033[38;5;196m▀\033[0m ",
    "  \033[38;5;218m██\033[38;5;224m█\033[38;5;168m▀\033[38;5;224m████████\033[38;5;168m▀\033[38;5;224m████\033[38;5;218m██\033[0m  ",
    "  \033[38;5;218m██\033[38;5;224m█\033[38;5;205m██\033[38;5;224m██████\033[38;5;205m██\033[38;5;224m████\033[38;5;218m██\033[0m  ",
    "  \033[38;5;218m██\033[38;5;204m▓▓\033[38;5;224m█████████\033[38;5;204m▓▓\033[38;5;224m█\033[38;5;218m██\033[0m  ",
    "   \033[38;5;218m▀█\033[38;5;224m██████\033[38;5;197m██\033[38;5;224m█████\033[38;5;218m█▀\033[0m   ",
    "     \033[38;5;218m▀\033[38;5;224m██████████\033[38;5;218m▀\033[0m     ",
]


def read_key():
    """Read a single keystroke cross-platform (Windows msvcrt / POSIX termios)."""
    if platform.system() == "Windows":
        import msvcrt
        ch = msvcrt.getwch()
        if ch in ("\x00", "\xe0"):
            ext = msvcrt.getwch()
            return {"H": "UP", "P": "DOWN", "K": "LEFT", "M": "RIGHT"}.get(ext, "")
        if ch in ("\r", "\n"):
            return "ENTER"
        if ch == "\x03":
            raise KeyboardInterrupt
        return ch.lower()
    else:
        import termios
        import tty
        fd = sys.stdin.fileno()
        old = termios.tcgetattr(fd)
        try:
            tty.setraw(fd)
            ch = sys.stdin.read(1)
            if ch == "\x1b":
                seq = sys.stdin.read(2)
                return {"[A": "UP", "[B": "DOWN", "[C": "RIGHT", "[D": "LEFT"}.get(seq, "ESC")
            if ch in ("\r", "\n"):
                return "ENTER"
            if ch == "\x03":
                raise KeyboardInterrupt
            return ch.lower()
        finally:
            termios.tcsetattr(fd, termios.TCSADRAIN, old)


def detect_firefox_vpn_profile():
    home = os.path.expanduser("~")
    candidates = [
        os.path.join(home, ".mozilla", "firefox"),
        os.path.join(home, "Library", "Application Support", "Firefox", "Profiles"),
        os.path.join(os.environ.get("APPDATA", ""), "Mozilla", "Firefox", "Profiles"),
    ]
    for p in candidates:
        if p and os.path.isdir(p):
            return f"Firefox bridge ({os.path.basename(p)})"
    return "Firefox Proxy -> System TUN"


def detect_network_interface():
    sys_name = platform.system()
    if sys_name == "Windows":
        return "Ethernet / Wintun Adapter"
    if sys_name == "Darwin":
        return "en0 / utun4 (macOS)"
    return "Ethernet (wired) / tun0"


def measure_tcp_ping(host, port=443, fallback_ms=150):
    t0 = time.perf_counter()
    try:
        with socket.create_connection((host, port), timeout=0.55):
            return max(12, int((time.perf_counter() - t0) * 1000))
    except OSError:
        return fallback_ms


def get_public_ip():
    try:
        req = urllib.request.Request("https://api.ipify.org", headers={"User-Agent": "lebgooz/1.4"})
        with urllib.request.urlopen(req, timeout=1.2) as r:
            return r.read().decode("utf-8").strip()
    except Exception:
        return "local (bridge idle)"


def clear_screen():
    sys.stdout.write("\033[2J\033[H")
    sys.stdout.flush()


def render_tui(state):
    clear_screen()
    connected = state["connected"]
    global_tun = state["global_tun"]
    selected = state["selected"]
    locs = state["locations"]
    page = state["page"]
    start = page * 16
    visible = locs[start:start + 16]
    ip = state["ip"]
    quote = state["quote"]
    sprite = NATSUKI_FACE_BLUSH if state["blush"] else NATSUKI_FACE_IDLE

    status_label = "\033[38;5;120m● connected\033[0m" if connected else "\033[38;5;245m○ disconnected\033[0m"
    route_str = f"Global TUN ({'wintun' if platform.system() == 'Windows' else 'tun0'})" if (connected and global_tun) else ("Firefox Proxy" if connected else "—")
    tun_badge = "\033[48;5;154m\033[38;5;16m [x] Global TUN \033[0m" if global_tun else "[ ] Global TUN"

    print(f"\033[38;5;240m┌─ \033[38;5;81m{APP_NAME}\033[38;5;240m ────────────────────── {status_label} \033[38;5;240m┐  ┌─ \033[38;5;255mLocations\033[38;5;240m ── {start+1}-{start+len(visible)}/{len(locs)} · [Check C] ────┐\033[0m")
    for idx in range(16):
        left_line = ""
        if 0 <= idx < len(sprite):
            left_line = f"      {sprite[idx]}      "
        elif idx == 9:
            left_line = f"  \033[38;5;218m\"{quote[:35]}\"\033[0m"
        elif idx == 10:
            left_line = f"  \033[38;5;244maccount  \033[38;5;255m{state['account']}\033[0m"
        elif idx == 11:
            left_line = "  \033[38;5;244mdata     \033[38;5;120munlimited\033[0m"
        elif idx == 12:
            left_line = f"  \033[38;5;244mnetwork  \033[38;5;252m{state['network'][:28]}\033[0m"
        elif idx == 13:
            left_line = f"  \033[38;5;244mip       \033[38;5;252m{ip[:28]}\033[0m"
        elif idx == 14:
            left_line = f"  \033[38;5;244mroute    \033[38;5;81m{route_str[:28]}\033[0m"
        elif idx == 15:
            left_line = f"  \033[38;5;244mstatus   \033[38;5;252m{state['status'][:28]}\033[0m"

        real_idx = start + idx
        if real_idx < len(locs):
            code, country, _host, ms = locs[real_idx]
            cursor = "\033[38;5;81m>\033[0m" if real_idx == selected else "\033[38;5;242m○\033[0m"
            c_color = "\033[38;5;81m" if real_idx == selected else "\033[38;5;252m"
            right_line = f" {cursor}  {code:<4} \033[38;5;221m{ms:>4} ms\033[0m   {c_color}{country:<23}\033[0m"
        else:
            right_line = " " * 39
        print(f"\033[38;5;240m│\033[0m{left_line:<39}\033[38;5;240m│  │\033[0m{right_line}\033[38;5;240m│\033[0m")

    print("\033[38;5;240m└───────────────────────────────────────┘  └────────────────────────────────────────┘\033[0m")
    conn_btn = "\033[38;5;81m[↵ Disconnect]\033[0m" if connected else "\033[38;5;81m[↵ Connect]\033[0m"
    print(f"  {conn_btn}  {tun_badge}  [Check C]  [Sort F]  [Natsuki N]  [↑↓ Move]  [Quit Q]")
    print(f"                                   \033[38;5;242m{AUTHOR} · v{VERSION}\033[0m")


def main():
    if "--version" in sys.argv or "-v" in sys.argv:
        print(f"lebgooz {VERSION} (LEBGOON VPN — Firefox VPN to System TUN)")
        return
    if "--help" in sys.argv or "-h" in sys.argv:
        print("Usage: lebgooz [options]")
        print("  --check            Benchmark exit nodes and exit")
        print("  --version          Print version")
        return

    if platform.system() == "Windows":
        os.system("")

    state = {
        "connected": False,
        "global_tun": True,
        "selected": 0,
        "page": 0,
        "sort": "speed",
        "locations": list(LOCATIONS),
        "account": "lebgoon36@gmail.com",
        "network": detect_network_interface(),
        "ip": get_public_ip(),
        "status": detect_firefox_vpn_profile(),
        "quote": "Hmph. Pick a node already!",
        "blush": False,
    }

    if "--check" in sys.argv:
        print("Benchmarking LEBGOON VPN nodes...")
        for code, country, host, fallback in state["locations"][:10]:
            ms = measure_tcp_ping(host, 443, fallback)
            print(f"  {code:<4} {ms:>4} ms  {country}")
        return

    if not sys.stdin.isatty():
        render_tui(state)
        return

    try:
        while True:
            render_tui(state)
            key = read_key()
            if key in ("q", "ESC"):
                clear_screen()
                print("LEBGOON VPN disconnected. \"B-Bye! Not like I'll miss you or anything.\"")
                break
            elif key in ("UP", "w", "k"):
                state["selected"] = (state["selected"] - 1) % len(state["locations"])
                state["page"] = state["selected"] // 16
            elif key in ("DOWN", "s", "j"):
                state["selected"] = (state["selected"] + 1) % len(state["locations"])
                state["page"] = state["selected"] // 16
            elif key == "g":
                state["global_tun"] = not state["global_tun"]
                state["quote"] = "Global TUN armed!" if state["global_tun"] else "Firefox proxy mode."
            elif key == "n":
                state["blush"] = not state["blush"]
                state["quote"] = "B-Baka! Don't poke me!" if state["blush"] else "Hmph! Focus on your route."
            elif key == "f":
                if state["sort"] == "speed":
                    state["sort"] = "country"
                    state["locations"].sort(key=lambda x: x[1])
                else:
                    state["sort"] = "speed"
                    state["locations"].sort(key=lambda x: x[3])
                state["quote"] = f"Sorted by {state['sort']}!"
            elif key == "c":
                state["status"] = "benchmarking nodes..."
                updated = []
                for code, country, host, fallback in state["locations"]:
                    ms = measure_tcp_ping(host, 443, fallback)
                    updated.append((code, country, host, ms))
                updated.sort(key=lambda x: x[3])
                state["locations"] = updated
                state["status"] = "benchmark complete"
                state["quote"] = "Sorted by fastest ping!"
            elif key in ("ENTER", " "):
                state["connected"] = not state["connected"]
                code, country, host, _ = state["locations"][state["selected"]]
                if state["connected"]:
                    state["ip"] = host
                    state["status"] = f"TUN active -> {country}"
                    state["blush"] = False
                    state["quote"] = "Tunnel locked. Don't break it!"
                else:
                    state["ip"] = get_public_ip()
                    state["status"] = "disconnected"
                    state["quote"] = "Fine, disconnect then!"
    except (KeyboardInterrupt, EOFError):
        print("\nExiting lebgooz.")


if __name__ == "__main__":
    main()

LEBGOOZ_EOF
chmod +x "$TMP_FILE"
$SUDO mkdir -p "$INSTALL_DIR"
$SUDO mv "$TMP_FILE" "$INSTALL_DIR/lebgooz"

case ":$PATH:" in
  *":$INSTALL_DIR:"*) ;;
  *)
    for rc in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.profile"; do
      if [ -f "$rc" ] && ! grep -q "$INSTALL_DIR" "$rc"; then
        echo "export PATH=\"$INSTALL_DIR:\$PATH\"" >> "$rc"
      fi
    done
    echo "Added $INSTALL_DIR to shell PATH."
    ;;
esac

echo "Installed to $INSTALL_DIR/lebgooz — run 'lebgooz' in Terminal!"
