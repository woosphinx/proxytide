# ProxyTide

**All your proxy subscriptions. One place. Under your control.**

[简体中文](README.zh-CN.md) · [User guide](docs/USAGE.md) · [Features](docs/FEATURES.md)

ProxyTide is a self-hosted subscription manager for people who use multiple proxy providers, personal servers, or different proxy apps. It brings your existing subscriptions and individual proxy nodes together into a single, personal subscription that you can use across your devices.

Add your sources once, keep the nodes you want, and let ProxyTide prepare the right format for your app. When your subscriptions change, update them in one place rather than reconfiguring every device.

## Why ProxyTide?

- **One subscription, less maintenance.** Combine subscriptions from different providers and your own servers without switching between dozens of links.
- **Keep only what you need.** Choose proxy locations globally or for each provider, and give providers names that make sense to you.
- **Works across apps.** Use the same subscription endpoint with compatible apps such as Clash Verge, FlClash, Sing-box and PassWall. ProxyTide can detect the requested format or let you choose it explicitly.
- **Make routing your own.** The default Clash configuration separates popular services such as YouTube, Netflix, Disney+, AI platforms and GitHub. Add your own routing groups and assign different connections to different services.
- **Keep control of your data.** Your management site and conversion service run in your own Cloudflare account. You do not need to send your subscriptions to a public subscription converter.
- **Designed for everyday use.** Check sources from a password-protected web dashboard. The built-in routing template is rebuilt automatically each week.

## How it works

```mermaid
flowchart LR
    A["Provider A"] --> M["Your ProxyTide"]
    B["Provider B"] --> M
    C["Your personal nodes"] --> M
    M --> D["Clash / Mihomo"]
    M --> E["Sing-box"]
    M --> F["PassWall / other apps"]
```

1. **Add** — Paste your existing subscription links or individual node links.
2. **Organize** — Select the regions you want, rename your providers, and customize routing groups if needed.
3. **Connect** — Copy your ProxyTide subscription into your preferred app, then refresh it when you make changes.

ProxyTide manages and converts subscriptions; it is not a VPN service, does not supply proxy nodes, and does not carry your day-to-day proxy traffic.

## Get started

ProxyTide runs on Cloudflare Pages and Workers, with Cloudflare KV for settings. For typical personal use, you can start with Cloudflare's free plan, subject to its usage limits. The core setup does not require renting a server or keeping your computer on.

You will need a Cloudflare account, a domain connected to Cloudflare, Git and Node.js 22.18 or later for deployment.

- **Prefer an AI assistant to do the setup?** See the [English setup overview](docs/USAGE.md#before-your-first-use) and the [detailed AI deployment guide (Chinese)](docs/AI_DEPLOY.md).
- **Prefer to set it up yourself?** Follow the [technical deployment guide (Chinese)](docs/DEPLOYMENT.md).
- **Already deployed?** Open the [user guide](docs/USAGE.md) and start adding subscriptions.

If a provider cannot be reached directly from Cloudflare, an optional relay running on a device or VPS you control can help retrieve its subscription. See the [AI-assisted relay setup guide](docs/RELAY_AI_DEPLOY.md) or the [manual relay guide (Chinese)](docs/RELAY.md).

## Learn more

- [Feature guide](docs/FEATURES.md) — how aggregation, filtering, privacy and routing work.
- [User guide](docs/USAGE.md) — login, add sources, import subscriptions and troubleshoot.
- [Security fixes, upgrade guide and compatibility notes](docs/SECURITY_UPGRADE.md) — what changed in the hardening release and how to upgrade safely.
- [Simplified Chinese documentation](README.zh-CN.md) — 中文介绍与使用说明.

## Security and credits

Keep your management password, subscription URL and deployment credentials private. A subscription URL can grant access to your proxy node information. Never publish real credentials in GitHub issues or commits. The management login/logout flow never includes the subscription token; subscription access requires a non-empty, non-predictable `TOKEN` configured in the Pages environment. Existing subscription URLs remain compatible and do not need to change when upgrading. See the [security and upgrade guide](docs/SECURITY_UPGRADE.md) for the credential rotation reminder and rollback notes.

ProxyTide builds on ideas and components from [CF-Workers-SUB](https://github.com/cmliu/CF-Workers-SUB), [ACL4SSR](https://github.com/ACL4SSR/ACL4SSR), `@jat/subconverter-wasm` and [subconverter](https://github.com/tindy2013/subconverter). Thank you to the developers behind these projects.

The conversion component uses GPL-3.0-or-later; see [its license](personal-subapi/LICENSE). Refer to the relevant upstream licenses for third-party components.
