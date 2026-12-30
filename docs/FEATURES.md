# What makes ProxyTide different?

[简体中文](FEATURES.zh-CN.md) · [Home](../README.md) · [User guide](USAGE.md)

ProxyTide is designed to make managing existing proxy subscriptions easier, while giving you control over the way they are organized and converted.

## Bring everything together

Imagine you have two proxy providers and a few personal servers. You might use one provider for daily browsing, another for video, and your own server for specific services.

Instead of importing each of these sources separately into every app, add them to ProxyTide. It recognizes several common subscription formats and individual node links, then creates a combined subscription using the sources you have selected.

When a provider updates its nodes, ProxyTide retrieves fresh subscription content when requested. Refresh your subscription in the client to receive changes.

## A shorter, clearer node list

Large subscriptions can contain hundreds of nodes that you rarely use. ProxyTide lets you choose which locations to keep.

- Set a default selection for all sources.
- Override it for an individual provider.
- Give each provider a recognizable name.

For example, keep US and Japanese nodes from Provider A, but only Singapore nodes from Provider B. The combined node list could look like this:

| Original node | In your combined subscription |
| --- | --- |
| US 01 | US 01 - Provider A |
| Japan 02 | Japan 02 - Provider A |
| Singapore 01 | Singapore 01 - Provider B |

Provider aliases are added automatically to their nodes, making similar names easier to distinguish. Personal node links keep their original names. Region filtering relies on the original node name, not the provider alias.

## Your subscriptions, across your devices

ProxyTide can provide several output formats through the same subscription endpoint. Use a suitable output for the proxy app on your computer, phone, or router.

| Format | Typical use |
| --- | --- |
| Clash YAML | Clash/Mihomo-compatible apps, including Clash Verge and FlClash |
| Sing-box JSON | Sing-box-compatible clients |
| Base64 node list | Apps that import common node links, including PassWall |
| Surge, Quantumult X, Loon | Corresponding compatible clients |

The format can be inferred from the requesting app or chosen with an explicit parameter. Compatibility also depends on each client's support for the underlying proxy protocol.

## Choose how different services connect

ProxyTide's default Clash routing profile builds on ACL4SSR and replaces the standard country-based groups with three manual node selectors and service-based groups. It includes dedicated categories for YouTube, Netflix, Disney+, AI platforms and GitHub, as well as other common traffic categories.

For example, you could select one connection for video streaming, another for AI tools, and a third for general browsing. These are choices you make in your Clash-compatible client, not automatic performance recommendations.

Want a category that is not included by default? In the management dashboard, add a named custom group with an icon and domain-suffix or domain-keyword rules. Arrange your custom groups in the configuration by dragging them into the desired order.

The default profile is rebuilt from ACL4SSR each week. If the update fails, the previous successful version is retained. Custom groups are stored separately and are not overwritten by the scheduled rebuild. This feature is intended for rule-based Clash output; a plain Base64 node list does not contain routing groups.

## Privacy by design, without a public converter

Traditional online conversion services may need access to the original subscription links or node credentials. With ProxyTide, your subscription manager and conversion service run inside your own Cloudflare account.

The converter is called internally rather than through a public converter endpoint in the recommended setup. The management dashboard uses a separate password, and subscription access uses its own token.

ProxyTide stores source links and management preferences in your site's Cloudflare KV storage. Node content is fetched as needed rather than stored there. A properly configured deployment reduces exposure to third-party converters, but it is not a guarantee of anonymity: your providers, Cloudflare and any optional relay still play their respective roles.

## Find and fix problems without guesswork

Use the dashboard to test individual subscription sources. The results show whether a source was reached, its recognized format, the number of nodes found, and errors when available.

Some providers reject requests originating from Cloudflare. If you experience this problem, you can optionally deploy a small relay on a server or always-on device you control. ProxyTide remembers each source's last successful retrieval mode: sources that normally work directly stay direct, sources that recently only worked through the relay prefer the relay and periodically re-probe direct access, while failed requests fall back to the relay when configured. Retrieval also uses bounded concurrency, request time budgets, streaming size limits, in-flight de-duplication and explicit HTTP error classification. The relay retrieves subscription content; it does not carry your ordinary proxy traffic. See the [AI-assisted relay setup guide](RELAY_AI_DEPLOY.md) to get started.

## More than one subscription, if needed

Most users need only one management site. Advanced users can also create separate ProxyTide sites on the same Cloudflare account, each with its own settings and access token, while sharing one internal conversion service. A site can be configured exclusively for PassWall's Base64 format when required.

See the [user guide](USAGE.md) for everyday operations or the [technical deployment guide (Chinese)](DEPLOYMENT.md) for setup details.
