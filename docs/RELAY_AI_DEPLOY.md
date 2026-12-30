# Deploy your private subscription relay with AI

[简体中文](RELAY_AI_DEPLOY.zh-CN.md) · [Home](../README.md) · [Manual relay setup (Chinese)](RELAY.md)

If a subscription works in your proxy app but cannot be retrieved by ProxyTide, some providers may be rejecting requests from Cloudflare. You can ask an AI coding assistant to configure a small, private relay on a server you control.

This is optional. If all your subscriptions already work, you do not need a relay. It retrieves subscription files only; your normal proxy traffic does not pass through it.

## What you need

- An existing, working ProxyTide site on Cloudflare Pages.
- A Linux VPS or always-on Linux device you control, with SSH access, Python 3 and systemd. The assistant must be able to connect and use sudo or root when installing the service.
- A Cloudflare-connected domain and a dedicated, unused subdomain for the relay, such as `relay.example.com`.
- Access to your Cloudflare account to create a Tunnel and its hostname route, and to update and redeploy the existing ProxyTide Pages project.
- An AI coding assistant with terminal, network and SSH access, such as Codex or a comparable coding tool.

If using a Cloudflare API token, grant only the necessary permissions for the target account and domain: management of the relay Tunnel and hostname/DNS route, and management/deployment of the target Pages project. Check the permissions required by the chosen API or tool. The token must not be given unrestricted account-wide access where narrower access is available. If the assistant cannot perform an authorized step, ask it to point you to that step in the Cloudflare dashboard instead.

Keep the SSH private key and API token on your own computer, in protected files outside the repository. Give the assistant their file paths rather than pasting secret values into chat. A Tunnel installation credential is also a secret.

## Copy this instruction into your AI coding assistant

Replace the placeholders with your own information. The server and domains below are yours, not a public relay.

```text
I already have a working ProxyTide subscription site. Please deploy its
optional private subscription relay from the current main branch of
https://github.com/woosphinx/proxytide, following docs/RELAY.md.

My details:
- VPS SSH host: <SERVER_IP_OR_HOSTNAME>
- SSH username: <SSH_USER>
- SSH port: <SSH_PORT>
- Local SSH private key file: <SSH_KEY_FILE_PATH>
- Cloudflare account ID: <ACCOUNT_ID>
- Cloudflare API token file: <TOKEN_FILE_PATH>
- Relay hostname: <RELAY_SUBDOMAIN>
- Existing ProxyTide Pages project: <PAGES_PROJECT_NAME>
- Existing ProxyTide site domain: <PAGES_DOMAIN>

Use my existing authorized SSH and Cloudflare connections. Read secrets
only from their protected local files; do not print, log, commit,
upload, or expose them. If permissions are missing, ask me for the
specific authorization or dashboard step.

1. Inspect the server's OS, CPU architecture, Python and existing
   cloudflared services/tunnels. Check for port or hostname conflicts.
   Preserve existing websites, proxies, firewall rules, SSH access,
   tunnels and other Cloudflare resources. If a conflicting service or
   resource must be changed, stop and ask first.
2. Use the repository's vps-relay/relay.py, install.sh and
   relay.env.example. Generate a strong random RELAY_SECRET, configure
   the relay securely, and install the cf-sub-relay systemd service.
   Restrict secret files to the service installation's required access.
   Confirm it listens only on 127.0.0.1:8787, starts automatically, and
   that GET /health succeeds locally. Do not open port 8787 publicly.
3. Install or reuse cloudflared safely. Configure a dedicated Tunnel
   route for my relay hostname to http://127.0.0.1:8787. Do not replace
   or break an existing cloudflared service. Verify HTTPS access to
   /health through the dedicated hostname.
4. Add RELAY_URL=https://<RELAY_SUBDOMAIN>/fetch and the matching
   RELAY_SECRET to my existing ProxyTide Pages project's production
   settings/secrets. Preserve all existing variables, secrets, KV and
   service bindings. Check that the deployment source matches the
   current installed ProxyTide version; do not deploy an unrelated or
   older Worker. Redeploy the existing site as required.
5. Verify that an unauthenticated POST to /fetch is rejected, then use
   the authenticated ProxyTide dashboard's source detection or /__diag
   to verify the relay configuration and a source that needs it. Check
   a normally reachable source still works directly. Confirm subscription
   output still works in my client. Never print subscription URLs,
   tokens, node credentials, signatures or response content.
6. If deployment fails, identify exactly which step failed. Preserve
   the previously working Pages site and explain any rollback needed.

Report the service status, relay HTTPS health check, target Pages
project, direct/relay test results, and any remaining manual steps,
without displaying secrets. Explain how to disable the relay by
removing its two settings and redeploying the same site.
```

## Check that the setup worked

- The VPS service is running and set to start on boot.
- The local relay is reachable only on the server's loopback interface; inbound port 8787 has not been opened publicly.
- `https://relay.example.com/health` returns a healthy response through your own Tunnel.
- An unauthenticated POST to `/fetch` is rejected. The public health endpoint alone does not prove secure retrieval works.
- ProxyTide's dashboard says the relay is configured, and a previously failing subscription shows successful retrieval *via VPS relay* (经VPS中转) if one is available for testing. Normally reachable sources continue to work directly.
- Your apps can still refresh their subscriptions.

If you have no failing source available, the relay's actual fallback behavior remains unverified; do not expose a real subscription just to test it publicly.

For installation commands, limits, configuration details and troubleshooting, see the [manual relay guide (Chinese)](RELAY.md).
