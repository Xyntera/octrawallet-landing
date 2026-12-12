---
title: 'Octra RPC Update: octra_tokensByAddress for Faster Token Balances'
date: '2026-05-13'
description: >-
  The new octra_tokensByAddress RPC returns token balances in one call,
  replacing a sequence that could take up to 30 seconds.
author: Glaqz
tags:
  - octra
  - rpc
  - developer
  - performance
  - api
  - octrawallet
---

## Octra RPC update: `octra_tokensByAddress`

Octra has a new RPC call, `octra_tokensByAddress`. It returns an address's token balances in one call.

## Why it matters

Previously, fetching token balances required multiple RPC calls in sequence:

- `octra_listprograms`
- `octra_programstorage(symbol)`
- `octra_programcall(balance_of)`
- Fetching token `name` and `decimals` for each program

This flow could take **up to 30 seconds** in some cases.

With the new call:

```bash
octra_tokensByAddress
```
