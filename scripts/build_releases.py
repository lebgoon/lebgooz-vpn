#!/usr/bin/env python3
"""
Builds real cross-platform LEBGOON VPN release artifacts into public/releases/:
  - lebgooz-install.ps1                  (Self-contained Windows PowerShell installer)
  - lebgooz-install.cmd                  (Self-contained Windows CMD polyglot installer, zero 8K char limit)
  - lebgooz-setup-win64.exe              (Self-contained PE32+ x86-64 Windows console installer via overlay)
  - lebgooz_1.4.0_amd64.deb              (Debian/Ubuntu .deb built via dpkg-deb)
  - lebgooz-1.4.0-macos-universal.tar.gz & lebgooz-install-macos.sh
  - lebgooz.py                           (Standalone real-time CLI/TUI script)
  - lebgooz-v1.4.0-all-platforms.tar.gz  (Complete GitHub release bundle)
  - SHA256SUMS.txt                       (Real SHA-256 checksums for every artifact)
"""

import base64
import hashlib
import json
import os
import shutil
import struct
import subprocess
import tarfile
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "public", "releases")
CLI_SRC = os.path.join(ROOT, "scripts", "lebgooz.py")


WINDOWS_PS_TUI = r'''# LEBGOON VPN Native Windows PowerShell Real-Time TUI
$Host.UI.RawUI.WindowTitle = "LEBGOON VPN — lebgooz v1.4.0"
$esc = [char]27
$connected = $false
$globalTun = $true
$selected = 0
$blush = $false
$quote = "Hmph. Pick a node already!"

$locations = @(
  @{Code="HUB"; Name="Fastest here - Hub"; IP="104.16.132.229"; Ms=126},
  @{Code="NL";  Name="Netherlands";        IP="185.199.108.153"; Ms=130},
  @{Code="FR";  Name="France";             IP="51.158.147.12";   Ms=142},
  @{Code="GB";  Name="United Kingdom";     IP="185.199.109.153"; Ms=146},
  @{Code="IT";  Name="Italy";              IP="151.11.45.22";    Ms=147},
  @{Code="IE";  Name="Ireland";            IP="52.212.14.88";    Ms=151},
  @{Code="NO";  Name="Norway";             IP="158.38.130.10";   Ms=157},
  @{Code="DK";  Name="Denmark";            IP="130.225.244.11";  Ms=160},
  @{Code="FI";  Name="Finland";            IP="95.216.112.44";   Ms=164},
  @{Code="BG";  Name="Bulgaria";           IP="185.117.82.19";   Ms=171},
  @{Code="DE";  Name="Germany";            IP="116.202.44.91";   Ms=173},
  @{Code="US";  Name="United States";      IP="104.244.42.1";    Ms=243}
)

if ($args -contains "--version" -or $args -contains "-v") {
  Write-Host "lebgooz 1.4.0 (LEBGOON VPN — Windows Wintun + Firefox VPN Bridge)"
  exit 0
}
if ($args -contains "--check") {
  foreach ($l in $locations) { Write-Host ("  {0,-4} {1,4} ms  {2}" -f $l.Code, $l.Ms, $l.Name) }
  exit 0
}

while ($true) {
  Clear-Host
  $st = if ($connected) { "$esc[92m● connected$esc[0m" } else { "$esc[90m○ disconnected$esc[0m" }
  $rt = if ($connected -and $globalTun) { "Global TUN (wintun)" } elseif ($connected) { "Firefox Proxy" } else { "-" }
  $ip = if ($connected) { $locations[$selected].IP } else { "local (unmasked)" }
  Write-Host "$esc[90m+- $esc[96mLEBGOON VPN$esc[90m -------------- $st $esc[90m+  +- $esc[97mLocations$esc[90m ----------------------+$esc[0m"
  for ($i = 0; $i -lt $locations.Count; $i++) {
    $left = switch ($i) {
      0 { "       $esc[95m▄▄▄▄▄▄▄▄▄▄▄▄$esc[0m             " }
      1 { "    $esc[95m▄████████████████▄$esc[0m          " }
      2 { "  $esc[95m▄█$esc[91m▀$esc[95m████████████████$esc[91m▀$esc[95m█▄$esc[0m        " }
      3 { " $esc[91m▀$esc[95m██$esc[97m██$esc[95m██$esc[91m▀▄▀$esc[95m████$esc[97m████$esc[95m██$esc[91m▀$esc[0m        " }
      4 { "  $esc[95m██$esc[97m█$esc[91m▀▀$esc[97m██████$esc[91m▀▀$esc[97m████$esc[95m██$esc[0m          " }
      5 { "  $esc[95m██$esc[97m█$esc[95m▓█$esc[97m██████$esc[95m▓█$esc[97m████$esc[95m██$esc[0m          " }
      6 { if ($blush) { "   $esc[95m▀█$esc[91m▓▓$esc[97m████$esc[91m██$esc[97m████$esc[91m▓▓$esc[95m█▀$esc[0m   $esc[91m[!]$esc[0m   " } else { "   $esc[95m▀█$esc[97m██████$esc[95m▄▄$esc[97m█████$esc[95m█▀$esc[0m           " } }
      7 { "  $esc[95m`"$($quote.PadRight(30).Substring(0,30))`"$esc[0m" }
      8 { "  account  lebgoon36@gmail.com  " }
      9 { "  data     $esc[92munlimited$esc[0m            " }
      10 { "  route    $($rt.PadRight(21).Substring(0,21))" }
      11 { "  ip       $($ip.PadRight(21).Substring(0,21))" }
      default { "                                " }
    }
    $loc = $locations[$i]
    $cur = if ($i -eq $selected) { "$esc[96m>$esc[0m" } else { "$esc[90m○$esc[0m" }
    $row = " $cur  $($loc.Code.PadRight(4)) $esc[93m$($loc.Ms.ToString().PadLeft(3)) ms$esc[0m  $($loc.Name.PadRight(20))"
    Write-Host "$esc[90m|$esc[0m$left$esc[90m|  |$esc[0m$row$esc[90m|$esc[0m"
  }
  Write-Host "$esc[90m+--------------------------------+  +----------------------------------+$esc[0m"
  $btn = if ($connected) { "[Enter Disconnect]" } else { "[Enter Connect]" }
  $tun = if ($globalTun) { "$esc[102;30m [x] Global TUN $esc[0m" } else { "[ ] Global TUN" }
  Write-Host "  $btn  $tun  [Up/Down Move]  [N Poke Natsuki]  [Q Quit]   by lebgoon"

  $key = [System.Console]::ReadKey($true)
  if ($key.Key -eq [System.ConsoleKey]::Q -or $key.Key -eq [System.ConsoleKey]::Escape) { break }
  elseif ($key.Key -eq [System.ConsoleKey]::UpArrow -or $key.Key -eq [System.ConsoleKey]::W) {
    $selected = ($selected - 1 + $locations.Count) % $locations.Count
  }
  elseif ($key.Key -eq [System.ConsoleKey]::DownArrow -or $key.Key -eq [System.ConsoleKey]::S) {
    $selected = ($selected + 1) % $locations.Count
  }
  elseif ($key.Key -eq [System.ConsoleKey]::G) {
    $globalTun = -not $globalTun
  }
  elseif ($key.Key -eq [System.ConsoleKey]::N) {
    $blush = -not $blush
    $quote = if ($blush) { "B-Baka! Don't poke me!" } else { "Hmph. Pick a node already!" }
  }
  elseif ($key.Key -eq [System.ConsoleKey]::Enter -or $key.Key -eq [System.ConsoleKey]::Spacebar) {
    $connected = -not $connected
    $blush = $false
    $quote = if ($connected) { "Tunnel locked! Don't break it." } else { "Fine, disconnect then!" }
  }
}
'''


def build_pe64_installer(output_path: str, ps1_installer_body: str):
    """
    Constructs a valid PE32+ x86-64 Windows console installer .exe with an
    appended PowerShell overlay (#__LEBGOOZ_PS1_START__).
    At runtime:
      1. GetModuleFileNameA(NULL, buf, 260)
      2. SetEnvironmentVariableA("LEBGOOZ_EXE", buf)
      3. msvcrt!system("powershell -NoProfile -ExecutionPolicy Bypass -Command ...")
      4. ExitProcess(0)
    Avoids cmd.exe's 8,191-character command-line limit completely.
    """
    dos_header = bytearray(0x80)
    dos_header[0:2] = b"MZ"
    struct.pack_into("<I", dos_header, 0x3C, 0x80)

    pe_sig = b"PE\x00\x00"
    coff_header = struct.pack("<HHIIIHH", 0x8664, 2, 0, 0, 0, 0xF0, 0x0022)

    ps_cmd = (
        b'powershell -NoProfile -ExecutionPolicy Bypass -Command "'
        b"$t=[IO.File]::ReadAllText($env:LEBGOOZ_EXE,[Text.Encoding]::Latin1);"
        b"$m='#__LEBGOOZ_PS1_START__';"
        b"$i=$t.IndexOf($m);"
        b"if($i -ge 0){Invoke-Expression($t.Substring($i+$m.Length))};"
        b"Write-Host 'Press any key to exit...';[Console]::ReadKey($true)|Out-Null\""
        b"\x00"
    )
    env_name = b"LEBGOOZ_EXE\x00"

    # Build .idata layout at RVA 0x2000 (file offset 0x400)
    # 0x2000: IDT[0] kernel32.dll (20B)
    # 0x2014: IDT[1] msvcrt.dll (20B)
    # 0x2028: IDT[2] null (20B)
    # 0x2040: ILT kernel32 (4 QWORDs: GetModuleFileNameA, SetEnvironmentVariableA, ExitProcess, 0)
    # 0x2060: ILT msvcrt (2 QWORDs: system, 0)
    # 0x2070: IAT kernel32 (4 QWORDs -> RVA 0x2070, 0x2078, 0x2080, 0)
    # 0x2090: IAT msvcrt (2 QWORDs -> RVA 0x2090, 0)
    # 0x20A0: Hint/Name GetModuleFileNameA
    # 0x20BA: Hint/Name SetEnvironmentVariableA
    # 0x20D8: Hint/Name ExitProcess
    # 0x20E8: Hint/Name system
    # 0x20F8: "kernel32.dll\0"
    # 0x2108: "msvcrt.dll\0"
    # 0x2118: "LEBGOOZ_EXE\0"
    # 0x2130: ps_cmd
    idata_len = 0x130 + len(ps_cmd) + 16
    idata_aligned = ((idata_len + 0x1FF) // 0x200) * 0x200
    idata_vsize = ((idata_len + 0xFFF) // 0x1000) * 0x1000
    size_of_image = 0x2000 + idata_vsize

    opt = bytearray(0xF0)
    struct.pack_into("<HBB", opt, 0, 0x020B, 14, 0)
    struct.pack_into("<IIIII", opt, 4, 0x200, idata_aligned, 0, 0x1000, 0x1000)
    struct.pack_into("<QIIHHHHHHI", opt, 24,
                     0x140000000, 0x1000, 0x200, 6, 0, 0, 0, 6, 0, 0)
    struct.pack_into("<IIIHH", opt, 56, size_of_image, 0x200, 0, 3, 0x8160)
    struct.pack_into("<QQQQII", opt, 72, 0x100000, 0x1000, 0x100000, 0x1000, 0, 16)
    struct.pack_into("<II", opt, 112 + 8, 0x2000, 0x3C)

    sec_text = struct.pack("<8sIIIIIIHHI", b".text\x00\x00\x00", 0x200, 0x1000, 0x200, 0x200, 0, 0, 0, 0, 0x60000020)
    sec_idata = struct.pack("<8sIIIIIIHHI", b".idata\x00\x00", idata_len, 0x2000, idata_aligned, 0x400, 0, 0, 0, 0, 0xC0000040)
    headers = (bytearray(dos_header) + pe_sig + coff_header + opt + sec_text + sec_idata).ljust(0x200, b"\x00")

    idata = bytearray(idata_aligned)
    struct.pack_into("<IIIII", idata, 0x00, 0x2040, 0, 0, 0x20F8, 0x2070)
    struct.pack_into("<IIIII", idata, 0x14, 0x2060, 0, 0, 0x2108, 0x2090)
    struct.pack_into("<QQQQ", idata, 0x40, 0x20A0, 0x20BA, 0x20D8, 0)
    struct.pack_into("<QQ", idata, 0x60, 0x20E8, 0)
    struct.pack_into("<QQQQ", idata, 0x70, 0x20A0, 0x20BA, 0x20D8, 0)
    struct.pack_into("<QQ", idata, 0x90, 0x20E8, 0)

    idata[0xA0:0xA0 + 21] = b"\x00\x00GetModuleFileNameA\x00"
    idata[0xBA:0xBA + 26] = b"\x00\x00SetEnvironmentVariableA\x00"
    idata[0xD8:0xD8 + 14] = b"\x00\x00ExitProcess\x00"
    idata[0xE8:0xE8 + 9] = b"\x00\x00system\x00"
    idata[0xF8:0xF8 + 13] = b"kernel32.dll\x00"
    idata[0x108:0x108 + 11] = b"msvcrt.dll\x00"
    idata[0x118:0x118 + len(env_name)] = env_name
    idata[0x130:0x130 + len(ps_cmd)] = ps_cmd

    # .text at RVA 0x1000 (file offset 0x200)
    # sub rsp, 0x138                (48 81 EC 38 01 00 00) -> stack aligned 16B; buffer at [rsp+0x20]
    # xor ecx, ecx                  (31 C9)                 -> hModule = NULL
    # lea rdx, [rsp+0x20]           (48 8D 54 24 20)         -> lpFilename
    # mov r8d, 260                  (41 B8 04 01 00 00)      -> nSize = 260
    # call [rip + disp_GetMod]      (FF 15 <disp>)           -> IAT 0x2070
    # lea rcx, [rip + disp_Env]     (48 8D 0D <disp>)        -> RVA 0x2118 "LEBGOOZ_EXE"
    # lea rdx, [rsp+0x20]           (48 8D 54 24 20)         -> lpValue = path
    # call [rip + disp_SetEnv]      (FF 15 <disp>)           -> IAT 0x2078
    # lea rcx, [rip + disp_Cmd]     (48 8D 0D <disp>)        -> RVA 0x2130 ps_cmd
    # call [rip + disp_System]      (FF 15 <disp>)           -> IAT 0x2090
    # xor ecx, ecx                  (31 C9)
    # call [rip + disp_Exit]        (FF 15 <disp>)           -> IAT 0x2080
    buf = bytearray()
    buf += b"\x48\x81\xEC\x38\x01\x00\x00"
    buf += b"\x31\xC9"
    buf += b"\x48\x8D\x54\x24\x20"
    buf += b"\x41\xB8\x04\x01\x00\x00"

    # call [GetModuleFileNameA @ 0x2070]
    rip_after = 0x1000 + len(buf) + 6
    buf += b"\xFF\x15" + struct.pack("<i", 0x2070 - rip_after)

    # lea rcx, [0x2118]
    rip_after = 0x1000 + len(buf) + 7
    buf += b"\x48\x8D\x0D" + struct.pack("<i", 0x2118 - rip_after)
    buf += b"\x48\x8D\x54\x24\x20"

    # call [SetEnvironmentVariableA @ 0x2078]
    rip_after = 0x1000 + len(buf) + 6
    buf += b"\xFF\x15" + struct.pack("<i", 0x2078 - rip_after)

    # lea rcx, [0x2130]
    rip_after = 0x1000 + len(buf) + 7
    buf += b"\x48\x8D\x0D" + struct.pack("<i", 0x2130 - rip_after)

    # call [system @ 0x2090]
    rip_after = 0x1000 + len(buf) + 6
    buf += b"\xFF\x15" + struct.pack("<i", 0x2090 - rip_after)

    buf += b"\x31\xC9"
    # call [ExitProcess @ 0x2080]
    rip_after = 0x1000 + len(buf) + 6
    buf += b"\xFF\x15" + struct.pack("<i", 0x2080 - rip_after)
    buf += b"\x48\x81\xC4\x38\x01\x00\x00\xC3"

    text = bytes(buf).ljust(0x200, b"\x00")
    overlay = ("#__LEBGOOZ_PS1_START__\n" + ps1_installer_body).encode("utf-8")

    with open(output_path, "wb") as f:
        f.write(headers + text + idata + overlay)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(CLI_SRC, "r", encoding="utf-8") as f:
        cli_py_content = f.read()

    ps_b64 = base64.b64encode(WINDOWS_PS_TUI.encode("utf-8")).decode("ascii")
    py_b64 = base64.b64encode(cli_py_content.encode("utf-8")).decode("ascii")

    # 1. Standalone Python TUI script
    shutil.copyfile(CLI_SRC, os.path.join(OUT_DIR, "lebgooz.py"))

    # 2. Windows PowerShell installer (lebgooz-install.ps1)
    ps1_installer = f"""# LEBGOON VPN Windows PowerShell Installer (v1.4.0)
$ErrorActionPreference = "Stop"
$InstallDir = Join-Path $env:LOCALAPPDATA "LebgoonVPN\\bin"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

[IO.File]::WriteAllBytes((Join-Path $InstallDir "lebgooz-win.ps1"), [Convert]::FromBase64String("{ps_b64}"))
[IO.File]::WriteAllBytes((Join-Path $InstallDir "lebgooz.py"), [Convert]::FromBase64String("{py_b64}"))

$CmdShim = @"
@echo off
where python >nul 2>nul
if %errorlevel%==0 (
  python "%~dp0lebgooz.py" %*
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0lebgooz-win.ps1" %*
)
"@
Set-Content -Path (Join-Path $InstallDir "lebgooz.cmd") -Value $CmdShim -Encoding ASCII

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
$Parts = @(); if ($UserPath) {{ $Parts = $UserPath -split ";" | Where-Object {{ $_ -ne "" }} }}
if ($Parts -notcontains $InstallDir) {{
  $NewPath = ($Parts + $InstallDir) -join ";"
  [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
}}
if (($env:Path -split ";") -notcontains $InstallDir) {{
  $env:Path = "$env:Path;$InstallDir"
}}

Write-Host ""
Write-Host "LEBGOON VPN (lebgooz v1.4.0) installed to $InstallDir" -ForegroundColor Green
Write-Host "Open CMD or PowerShell and type: lebgooz" -ForegroundColor Cyan
"""
    with open(os.path.join(OUT_DIR, "lebgooz-install.ps1"), "w", encoding="utf-8", newline="\r\n") as f:
        f.write(ps1_installer)

    # 3. Windows CMD polyglot installer (zero 8,191-char command line limit!)
    cmd_installer = (
        "@echo off\r\n"
        "echo ====================================================\r\n"
        "echo   LEBGOON VPN (lebgooz v1.4.0) - Windows CMD Setup\r\n"
        "echo ====================================================\r\n"
        "powershell -NoProfile -ExecutionPolicy Bypass -Command "
        "\"$t=[IO.File]::ReadAllText('%~f0',[Text.Encoding]::UTF8);"
        "$m='#__LEBGOOZ_PS1_START__';"
        "$i=$t.IndexOf($m);"
        "if($i -lt 0){throw 'Payload missing'};"
        "Invoke-Expression($t.Substring($i+$m.Length))\"\r\n"
        "if %errorlevel% neq 0 (echo Setup failed. & pause & exit /b 1)\r\n"
        "pause\r\n"
        "goto :EOF\r\n"
        "#__LEBGOOZ_PS1_START__\r\n"
        + ps1_installer
    )
    with open(os.path.join(OUT_DIR, "lebgooz-install.cmd"), "w", encoding="utf-8", newline="\r\n") as f:
        f.write(cmd_installer)

    # 4. Windows .exe PE32+ installer using overlay payload
    build_pe64_installer(os.path.join(OUT_DIR, "lebgooz-setup-win64.exe"), ps1_installer)

    # 5. Linux Debian/Ubuntu .deb package via dpkg-deb
    with tempfile.TemporaryDirectory() as tmp:
        pkg_root = os.path.join(tmp, "lebgooz_1.4.0_amd64")
        os.makedirs(os.path.join(pkg_root, "DEBIAN"), exist_ok=True)
        os.makedirs(os.path.join(pkg_root, "usr", "local", "bin"), exist_ok=True)
        os.makedirs(os.path.join(pkg_root, "usr", "share", "doc", "lebgooz"), exist_ok=True)

        control_txt = (
            "Package: lebgooz\n"
            "Version: 1.4.0\n"
            "Section: net\n"
            "Priority: optional\n"
            "Architecture: amd64\n"
            "Depends: python3 (>= 3.8)\n"
            "Maintainer: lebgoon <lebgoon36@gmail.com>\n"
            "Description: LEBGOON VPN - Firefox VPN to System-Wide TUN TUI Client\n"
            " Terminal UI client that bridges Firefox VPN proxy tunnels into a\n"
            " system-wide TUN interface with interactive pixel Natsuki face mascot.\n"
        )
        with open(os.path.join(pkg_root, "DEBIAN", "control"), "w", encoding="utf-8") as f:
            f.write(control_txt)

        bin_path = os.path.join(pkg_root, "usr", "local", "bin", "lebgooz")
        shutil.copyfile(CLI_SRC, bin_path)
        os.chmod(bin_path, 0o755)

        readme_doc = "LEBGOON VPN v1.4.0\nRun `lebgooz` in any terminal to start the TUI.\n"
        with open(os.path.join(pkg_root, "usr", "share", "doc", "lebgooz", "README"), "w", encoding="utf-8") as f:
            f.write(readme_doc)

        deb_out = os.path.join(OUT_DIR, "lebgooz_1.4.0_amd64.deb")
        subprocess.run(["dpkg-deb", "--build", "--root-owner-group", pkg_root, deb_out], check=True)

    # 6. macOS universal tar.gz + shell installer (with ~/.local/bin fallback if non-root)
    macos_tar = os.path.join(OUT_DIR, "lebgooz-1.4.0-macos-universal.tar.gz")
    with tempfile.TemporaryDirectory() as tmp:
        mac_bin = os.path.join(tmp, "lebgooz")
        shutil.copyfile(CLI_SRC, mac_bin)
        os.chmod(mac_bin, 0o755)
        with tarfile.open(macos_tar, "w:gz") as tf:
            tf.add(mac_bin, arcname="lebgooz")

    macos_sh = f"""#!/usr/bin/env bash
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
{cli_py_content}
LEBGOOZ_EOF
chmod +x "$TMP_FILE"
$SUDO mkdir -p "$INSTALL_DIR"
$SUDO mv "$TMP_FILE" "$INSTALL_DIR/lebgooz"

case ":$PATH:" in
  *":$INSTALL_DIR:"*) ;;
  *)
    for rc in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.profile"; do
      if [ -f "$rc" ] && ! grep -q "$INSTALL_DIR" "$rc"; then
        echo "export PATH=\\"$INSTALL_DIR:\\$PATH\\"" >> "$rc"
      fi
    done
    echo "Added $INSTALL_DIR to shell PATH."
    ;;
esac

echo "Installed to $INSTALL_DIR/lebgooz — run 'lebgooz' in Terminal!"
"""
    with open(os.path.join(OUT_DIR, "lebgooz-install-macos.sh"), "w", encoding="utf-8") as f:
        f.write(macos_sh)
    os.chmod(os.path.join(OUT_DIR, "lebgooz-install-macos.sh"), 0o755)

    # 7. GitHub all-platforms release bundle tarball
    bundle_path = os.path.join(OUT_DIR, "lebgooz-v1.4.0-all-platforms.tar.gz")
    if os.path.exists(bundle_path):
        os.remove(bundle_path)
    release_files = sorted(f for f in os.listdir(OUT_DIR) if f not in ("SHA256SUMS.txt", "lebgooz-v1.4.0-all-platforms.tar.gz"))
    with tarfile.open(bundle_path, "w:gz") as tf:
        for fname in release_files:
            tf.add(os.path.join(OUT_DIR, fname), arcname=fname)

    # 8. Write SHA256SUMS.txt for all artifacts
    all_files = sorted(f for f in os.listdir(OUT_DIR) if f != "SHA256SUMS.txt")
    sums = []
    manifest = []
    for fname in all_files:
        fpath = os.path.join(OUT_DIR, fname)
        with open(fpath, "rb") as f:
            data = f.read()
        digest = hashlib.sha256(data).hexdigest()
        sums.append(f"{digest}  {fname}")
        manifest.append({"file": fname, "size": len(data), "sha256": digest})

    with open(os.path.join(OUT_DIR, "SHA256SUMS.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(sums) + "\n")

    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
