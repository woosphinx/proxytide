# Using ProxyTide

[简体中文](USAGE.zh-CN.md) · [Home](../README.md) · [Features](FEATURES.md)

Once ProxyTide is deployed, daily use happens in your browser and the proxy apps you already use. You do not need to understand or edit the underlying Cloudflare resources for everyday subscription management. Key Chinese labels from the current dashboard are included below to help you find the relevant controls.

## Before your first use

If you have not deployed ProxyTide yet, prepare:

- A Cloudflare account and a domain already connected to it.
- A computer with Git and Node.js 22.18 or later.
- Either access to the Cloudflare command-line tools or an AI coding assistant that can run terminal commands and access the repository.

**AI-assisted setup:** Create a Cloudflare API token scoped to the necessary resources and target domain, following the permissions in the [detailed AI setup guide (Chinese)](AI_DEPLOY.md). Keep the token in a protected local file outside your project directory. Do not paste it into chat or GitHub.

Give your coding assistant this instruction, replacing the placeholders:

```text
Please deploy ProxyTide from https://github.com/woosphinx/proxytide
using its docs/DEPLOYMENT.md and docs/AI_DEPLOY.md.

My Cloudflare account ID is <ACCOUNT_ID>.
My target site domain is <SUBDOMAIN>.
The Cloudflare API token is in the protected local file <TOKEN_FILE_PATH>.

Use separate new resources for this deployment. Do not modify or delete
existing unrelated Cloudflare projects. Generate independent random
credentials for the dashboard and subscription access, and configure the
internal converter without a public endpoint. Never print, log, commit
or share secrets. Configure automatic weekly profile updates.
Verify that dashboard login, subscription retrieval, format conversion,
and the domain work. Tell me where my credentials are securely stored
and how to access the site without revealing the secret values.
```

**Manual setup:** The [deployment manual (Chinese)](DEPLOYMENT.md) contains the commands, permission requirements, resource bindings and verification steps. In short, deploy the internal conversion Worker, initialize its configuration storage, create the management site and its own settings storage, link the site to the converter, and connect your domain. Complete these steps before adding sources.

The recommended configuration keeps the conversion service internal. A VPS is not required for the core setup. Only consider the [optional relay](RELAY_AI_DEPLOY.md) if you have sources that Cloudflare cannot retrieve directly.

## 1. Open the dashboard

Open the domain you configured, such as `https://sub.example.com/`.

Enter the management password created at deployment. The login session also protects the source-management, region-selection and diagnostic pages.

Your dashboard password is different from the token used in your client subscription URL. Do not substitute one for the other.

## 2. Add subscriptions and nodes

In the dashboard's link editor, paste your existing subscriptions together with any individual node sharing links.

You can mix several formats:

- Provider subscription URLs.
- Individual VLESS, VMess, Shadowsocks, Trojan, Hysteria2 and other supported node links.
- Subscriptions that return Clash YAML/JSON, Base64 or plain node lists, Sing-box, Xray, SIP008, Surge, Loon or Quantumult X content.

Use one link per line for clarity. ProxyTide also attempts to separate links pasted together.

Click Save, then use the source detection button (检测订阅源). Check the results for the recognized format, response status, node count and any error. If a source fails, verify the original link before continuing.

## 3. Choose the nodes you want

If you want every available node, you can leave the default selection unconfigured. To reduce the node list:

1. Open the default region selection page (默认节点地区选择).
2. Select locations you want to keep, such as US, Japan or Singapore.
3. Save the default selection.

These settings apply to personal nodes and to providers without individual settings.

### Different settings for each provider

The dashboard automatically groups subscription URLs by the provider domain. If two URLs are recognized as belonging to the same provider, they appear in one provider card.

Open a provider card and enter a recognizable alias. Select the locations you want from this provider, then save. Its independent selection takes priority over the default selection.

Use the reset-to-default option (恢复跟随默认) to remove its independent settings and restore the automatically generated alias.

A provider's nodes get a suffix, for example `US 01 - Provider A`. Individual personal nodes retain their names. Location detection is based on the original node name, so unusual names may need attention.

## 4. Import your subscription into your apps

Return to the dashboard and copy your subscription address. Add it as a remote subscription/profile in your preferred app.

ProxyTide can detect the requested format. If detection does not work for your app, use an explicit format parameter:

| App or use | Example subscription address |
| --- | --- |
| Clash Verge / FlClash / Mihomo | `https://sub.example.com/sub?token=YOUR_TOKEN&clash` |
| PassWall / Base64 | `https://sub.example.com/sub?token=YOUR_TOKEN&b64` |
| Sing-box | `https://sub.example.com/sub?token=YOUR_TOKEN&sb` |
| Surge | `https://sub.example.com/sub?token=YOUR_TOKEN&surge` |
| Quantumult X | `https://sub.example.com/sub?token=YOUR_TOKEN&quanx` |
| Loon | `https://sub.example.com/sub?token=YOUR_TOKEN&loon` |

Replace the example domain and token with your actual values. Preserve the entire URL, including the format parameter. The explicitly selected format takes priority over automatic detection.

PassWall generally needs the Base64 node list rather than a Clash configuration. If the site has been deployed with PassWall-only mode, it always returns Base64, even when another format is requested.

You can use the same site and subscription token across devices. When you add or remove sources, change an alias, or adjust the region settings, save the change on the dashboard and refresh the subscription in your apps. No need to re-import the original provider links.

## 5. Customize routing (Clash users)

The default Clash configuration includes three manual connection selectors (手动选择 1, 2 and 3). Each contains all available nodes; you choose the actual connection in your client.

There are also service categories for YouTube, Netflix, Disney+, AI platforms, GitHub and other common services. Assign a selector or direct connection to a category, as supported by that group. For example, choose one selector for video and another for AI services.

To add your own service category in the dashboard:

1. Create a custom policy group and choose a name and icon.
2. Enter domain-suffix (`DOMAIN-SUFFIX`) or domain-keyword (`DOMAIN-KEYWORD`) rules, one per line. For example, a suffix rule for `example.com` can match that domain and its subdomains.
3. Arrange the group in the generated configuration using the available drag-and-drop ordering.
4. Save and refresh the Clash subscription, then select a connection for the new group in the client.

The default template is automatically rebuilt each week; saved custom groups remain separate. Base64 lists contain nodes only and cannot carry this routing configuration.

## 6. If something doesn't work

| Problem | What to check |
| --- | --- |
| A source returns no nodes | Test that source in the dashboard and check its URL or subscription validity. |
| Some locations are missing | Review default and provider-specific filters. Nodes are classified by name. |
| The client rejects the subscription | Check the subscription token, output format and whether the app supports those proxy protocols. |
| A provider works in the client but not in ProxyTide | A source may restrict Cloudflare requests. See the [AI-assisted relay setup guide](RELAY_AI_DEPLOY.md). |
| Login does not stay active | Check the management password and retry in a private browser window; see the deployment guide if needed. |
| All sources fail or conversion returns an error | Open the dashboard's diagnostics page (diagnostic path: `/__diag`) and check the source and internal converter results. |

For technical troubleshooting, see the [deployment manual (Chinese)](DEPLOYMENT.md).

## Keep your subscription private

- Do not share your subscription address publicly. Anyone who obtains a valid URL may be able to retrieve node information.
- Keep management passwords and API tokens out of screenshots, GitHub and public chat messages.
- If your subscription URL is exposed, rotate the subscription token (`TOKEN`), redeploy the site as needed, and update your clients.
- The management login and logout pages never contain your subscription token. Subscription access requires a non-empty, non-predictable `TOKEN`; upgrading does not require changing existing subscription URLs.
- Use different subscription tokens and isolated settings storage for separate sites unless you intentionally want to share settings. See the [security and upgrade guide](SECURITY_UPGRADE.md) for details.

## Advanced reference

The management site uses `KV` to store source links, default regions, and provider-specific aliases and regions. The recommended setup calls an internal `personal-subapi` Worker via Service Binding. The optional relay is configured with `RELAY_URL` and `RELAY_SECRET`; advanced PassWall-only sites use `PASSWALL_MODE=true`.

The default configuration, `config/ACL4SSR_Online_MultiCountry_Media_AI.ini`, is based on ACL4SSR MultiCountry. It has 17 built-in groups: three manual selectors; YouTube, Netflix, Disney+, AI, GitHub, international media, Telegram, Microsoft, Apple and Google FCM service groups; direct access, blocking, app cleanup and final fallback. Manual selector 3 serves only as a selector, and the old ProxyLite rule targets the final fallback. The five dedicated media/AI/GitHub categories take precedence over the general media rule. The template is rebuilt every Sunday at 20:00 UTC (Monday 04:00 in China).

One existing location-detection convention assigns personal nodes whose names start with Web 1 or Web 2 (including common space/hyphen variants, case-insensitive) to the US. This is a built-in naming convention, not geolocation of the server.

See [DEPLOYMENT.md](DEPLOYMENT.md), [AI_DEPLOY.md](AI_DEPLOY.md) and [RELAY.md](RELAY.md) for technical settings, verification and maintenance.
