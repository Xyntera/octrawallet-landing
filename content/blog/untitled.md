---
title: "Octra Wallet v1.2.0 — Desktop Apps for Windows, macOS and Linux"
date: "2026-06-18"
description: "Octra Wallet v1.2.0 adds signed desktop builds for Windows, macOS and Linux, with native installers and a signed Android APK."
author: Glaqz
tags: [release, desktop]
---

**June 18, 2026** — Octra Wallet v1.2.0 adds desktop builds for Windows, macOS and Linux, with signed installers.

## What's New

The same wallet now runs on Android, Windows, macOS and Linux, from the same open-source code.

### 1. Native installers

**Windows**: Download the NSIS `.exe` installer and the app installs to `Program Files`, adds Start Menu and Desktop shortcuts, and uninstalls through Settings → Apps.

**macOS**: There is a `.dmg` next to the existing `.zip`. Drag Octra Wallet to Applications. Targets Apple Silicon (arm64); Intel users can build locally from source.

**Linux**: Debian/Ubuntu users get a `.deb` package. `sudo dpkg -i` and launch from your Applications menu. We've also kept the portable `.tar.gz` for other distributions.

Installers register the app with the system, so it shows up like any other installed program.

### 2. Signed release APK

The Android APK is signed with a 4096-bit RSA keystore held in CI, not debug keys.

Existing Android users: your wallet data is unaffected. The secure storage is keyed by content, not by package metadata, so your data carries over.

### 3. Correct Package ID: com.octrawalllet

All platforms now use the package id `com.octrawalllet`, replacing the placeholder from early builds.

If you were testing v1.0.x or v1.1.x on Android, your wallet data will migrate automatically — it's stored by key material, not by app ID.

## Who This Is For

If you hold OCT and want control of your keys, this is the wallet. The core runs on your device: no server, no key escrow, PVAC operations local.

Developers can test against the network without a web wallet.

## Installation

| **Platform** | **Option** | **How to Install** |
| --- | --- | --- |
| **Android 6.0+** | Signed APK | Enable *Install unknown apps* and sideload the `.apk` |
| **Windows 10/11 x64** | NSIS installer (recommended) | Run `.exe` and follow the setup wizard |
| **Windows 10/11 x64** | Portable zip | Extract and run the executable |
| **macOS 11+ (Apple Silicon)** | DMG disk image (recommended) | Drag app to Applications folder |
| **macOS 11+ (Apple Silicon)** | Zip | Extract and run |
| **Linux x64 (Debian/Ubuntu)** | `.deb` package | `sudo dpkg -i Octra-Wallet-v1.2.0-linux-x64.deb` |
| **Linux x64 (any distro)** | Portable `.tar.gz` | Extract and run |

Downloads are available on the [Releases page](https://github.com/Xyntera/Octra-Wallet/releases/tag/v1.2.0). Check the SHA256SUMS for integrity verification.

## Under the Hood

Octra Wallet continues to use the same proven architecture:

- **Flutter UI** for the interface on all platforms
- **Native wallet-core** (C++ PVAC backend) compiled as shared libraries and linked via Dart FFI
- **flutter_secure_storage** for encrypted local key storage
- **Zero servers** — everything runs on your device

Wallet logic is unchanged from v1.1.x. Packaging and distribution are what changed.

## Open Source & Community

Octra Wallet is GPL-2.0-or-later with OpenSSL linking permission. [The full source is on GitHub](https://github.com/Xyntera/Octra-Wallet), Contributions and security reports are welcome.

**Security**: If you find a vulnerability, open a report via [SECURITY.md](https://github.com/Xyntera/Octra-Wallet/blob/main/SECURITY.md) on GitHub.

## What's Next

We're working on:

- Testnet support for developers
- Hardware wallet integration (Ledger/Trezor)
- Advanced privacy operation batching
- Improved fee estimation

Follow updates on [GitHub](https://github.com/Xyntera/Octra-Wallet) or [@octrawallet](https://x.com/octrawallet).

---

**Get Octra Wallet v1.2.0:** [GitHub Releases](https://github.com/Xyntera/Octra-Wallet/releases/tag/v1.2.0)

**Report issues:** [GitHub Issues](https://github.com/Xyntera/Octra-Wallet/issues)

**Learn more:** [octrawallet.com](https://octrawallet.com)