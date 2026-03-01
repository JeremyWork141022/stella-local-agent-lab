# TextDrop

A tiny website where any computer on your network can submit text.

## Run

```bash
cd textdrop
node server.js
```

Default URL on host machine:
- `http://localhost:8080`

For other computers on the same network:
- `http://<HOST_LOCAL_IP>:8080`

## Notes

- Data is stored at `textdrop/data/entries.json`.
- Server binds to `0.0.0.0` so LAN devices can access it.
- If other devices can't connect, allow incoming connections for Node in macOS Firewall.

## Optional internet exposure

If you want this reachable from anywhere (not just local network), put it behind a secure tunnel/reverse proxy (e.g., Cloudflare Tunnel or Tailscale Funnel) and add auth.
