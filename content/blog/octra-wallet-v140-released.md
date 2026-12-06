---
title: "Octra Wallet v1.4.0 Released — Circles Viewer, Dual-Profile PVAC, New UI"
date: "2026-12-06"
description: "v1.4.0 brings the first mobile Circles viewer, a dual-profile PVAC core that keeps privacy working on both mainnet and devnet, a full 2026 UI refresh, and everything from the v1.3 line — Exchange, lock-screen security, and the mainnet PVAC fix."
author: Glaqz
tags: [release, circles, pvac, ui]
---

We're releasing **Octra Wallet v1.4.0** — the biggest update since v1.2.0, and the first release of the v1.4 line.

## What's New

### Circles viewer — first on mobile

Circles are Octra's private app spaces (`oct://` resources). Until now they were only viewable in the desktop web client. v1.4.0 adds a read-only Circles viewer under **Menu → EXPLORE → Circles**: paste or scan a circle id or `oct://` URI and inspect the circle's public identity, program info, and object references — the same unauthenticated reads the official web client uses. Recently viewed circles are remembered per network.

Object browsing itself requires an authenticated member read on the node today, so the viewer says so plainly where it applies; signed object reads are planned for a later update.

### Dual-profile PVAC core (v1.3.3)

Mainnet and devnet currently run different node generations and accept different PVAC key formats. The wallet now ships **both** PVAC stacks in one native library and routes every privacy operation to the right profile for the active network — privacy works correctly on both. This builds on the v1.3.2 fix that restored mainnet PVAC compatibility (and fixed the wrong private-balance displays it caused).

### 2026 UI refresh (v1.3.4)

A full visual refresh in the same branding: a shared design-token system across every screen, a floating glass tab bar, larger-radius glass cards and sheets, and on-brand legal pages. No behaviour changes — just a more modern, more consistent wallet.

### Also in the v1.3 line

- **Exchange tab** (v1.3.0) — OCT swaps, OCT → wOCT bridge, HD derived accounts, and a contacts address book
- **Lock-screen security** (v1.3.1) — brand-matched lock screen, biometric unlock, configurable auto-lock, hardened PIN verifier with brute-force lockout, and seed-phrase recovery
- **Stealth scanning rebuilt** (v1.3.2) — paged scanning with progress and cancel, plus a full-app QA pass

## Download

Get v1.4.0 from the [Releases page](https://github.com/Xyntera/Octra-Wallet/releases/tag/v1.4.0) — signed Android APK, Windows installer, macOS DMG, and Linux packages, all with published SHA-256 checksums.

```
Octra-Wallet-v1.4.0-android.apk
Octra-Wallet-v1.4.0-windows-x64-Setup.exe
Octra-Wallet-v1.4.0-macos-arm64.dmg
Octra-Wallet-v1.4.0-linux-x64.deb
```
