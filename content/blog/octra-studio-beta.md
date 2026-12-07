---
title: "OctraStudio Is Here — The Desktop Developer Studio for Octra (Beta)"
date: "2026-12-06"
description: "OctraStudio v1.0.0-beta ships alongside Octra Wallet v1.5.0-beta.1: a programs IDE that compiles AML on the node itself, Circle Studio and Circle Manager, and a full dev-tools suite — sharing one vault with the wallet."
author: Glaqz
tags: [release, octrastudio, developers, beta]
---

The Octra ecosystem has a web client for building. Now it has a desktop studio.

**OctraStudio v1.0.0-beta** is a standalone app for Windows, macOS and Linux, released today alongside **Octra Wallet v1.5.0-beta.1**. One project, one vault, two apps: the wallet for using Octra, the studio for building on it.

## What's inside

- **Programs IDE** — multi-file AML projects with the six official templates (token, vault, escrow, multisig, AMM, empty) bundled. Compilation runs **on the node itself** through its own compiler RPCs — the same ones the official web IDE uses — so there is no local toolchain to install. Bytecode, ABI, deploy payload and the contract address come back before you sign a single transaction.
- **Circle Studio** — create a circle, public or sealed, and publish its files in one flow. Sealed files are encrypted on your device, and every publish opens with an itemized dry-run of sizes, chunking and fees.
- **Circle Manager** — building doesn't end at publish. Open circles that already exist, preview their assets, and replace them — with the same dry-run before signing.
- **Dev Tools** — a program console for view/call on any program, a transaction inspector, a PVAC migration checker in plain language, and a node panel with endpoint health checks and one-tap switching.
- **The full wallet, built in** — balances, private transfers and the circle browser, so you test what you built in the same window.

## One vault

If Octra Wallet is already on your machine, OctraStudio unlocks the **same vault** — same wallets, same passcode, same networks. Keys never leave the device, in either app.

## Get it

OctraStudio has its own page with downloads for all three desktop platforms: [octrawallet.com/studio](/studio). Both apps are in the [v1.5.0-beta.1 release](https://github.com/Xyntera/Octra-Wallet/releases/tag/v1.5.0-beta.1), with SHA256 checksums for every file. It's a beta — build on devnet first — while the stable wallet remains v1.4.1 on the [homepage](/).
