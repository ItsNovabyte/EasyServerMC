# Changelog

## v6.0.0 – 2026-12-18

- New server types: **Quilt, Forge, Spigot**, plus **Purpur** as a bonus.
  7 types in total: Paper, Purpur, Spigot, Fabric, Quilt, Forge, Vanilla.
- **Velocity network fixed**: v5 wrote a wrong key into the Velocity
  config, so Paper rejected every proxy login ("This server requires
  you to connect with Velocity", even via `localhost:25577`).
  Fixed in v6 and verified with a real protocol login through the proxy.
- Networking works with Paper and Purpur servers (Velocity modern
  forwarding). Other types are cleanly rejected in the Network tab.
- The Spigot JAR comes from the getbukkit mirror (no official direct
  download exists), clearly labelled in the app.
- Tested: 67/67 unit tests, all new types started as real servers
  (install, start until "Online", console, stop), Velocity login via
  `localhost:25577` verified.

## v5.0.0 – 2026-12-17

- Fully audited and reworked release (three review passes).
- Stop/console fixes, honest server status, port-in-use check.
- Matching Java version (21/25) is downloaded automatically.
- Backup restore is a real restore with a safety backup and checksums,
  no more merging.
- Downloads with checksums and stall detection, no app crash on
  write errors.
- Whitelist/OP/bans resolve the real Mojang UUID.
- Dark anime/Japan blur/glass design, German/English, 18 tabs.
