# EasyServerMC (ESMC)

> Host Minecraft servers on your own PC – no command line, no Java installation, no hassle. One program, everything included.

![EasyServerMC Dashboard](docs/screenshots/dashboard.png)

*Real screenshot from EasyServerMC v6.*

### Features

- **7 server types**: Paper, Purpur, Spigot (plugins) · Fabric, Quilt, Forge (mods) · Vanilla (pure)
- **Fully automatic**: Java (21 or 25, matched to your Minecraft version), server files and Velocity are downloaded on first start – nothing to install
- **Run multiple servers** at once: create, start, stop, restart, delete
- **Velocity network**: connect Paper and Purpur servers under one address, switch in-game with `/server <id>`
- **Live console** with command input, history and colored log
- **RAM slider**, port, player count and MOTD per server
- **Plugins & mods** via drag & drop into the right folder
- **Backups** with automatic safety backup before every restore
- **Schedules** for automatic starts, stops and restarts
- **Whitelist, bans and OP** managed right in the app
- **Copy-IP buttons** for localhost, LAN and public address
- **Customizable design**: dark anime/Japan look with blur and glass effects, themes, accent color, custom background image
- **German and English** interface

### Installation (Windows)

1. Download the latest version from [Releases](../../releases) (`EasyServerMC-ESMC-v6.zip`)
2. Extract the ZIP completely (do not run from inside the ZIP!)
3. Double-click `EasyServerMC.exe` in the `EasyServerMC` folder
4. If Windows SmartScreen warns: "More info" → "Run anyway". The program is not signed, hence the warning.
5. Done. Create your first server in the "Create" tab and click "Start".

All data (servers, worlds, backups, Java) lives in the `EasyServerMC-Daten` folder next to the EXE.

### Updating

Extract the new folder and copy your old `EasyServerMC-Daten` folder next to it – servers, worlds and settings are kept. Restart servers and Velocity once after updating so new configurations take effect.

### Letting friends join

- **You**: `localhost:25565` (or `localhost:25577` via the Velocity network)
- **Friends on your LAN**: your LAN IP, shown on the server card
- **Friends from the internet**: requires port forwarding in your router (port 25565 or 25577 TCP to your PC) or a VPN such as Tailscale

### Honest notes

- **Spigot** has no official direct download (officially you build it yourself with BuildTools). ESMC therefore downloads the Spigot JAR from the long-standing getbukkit.org mirror. Paper and Purpur come directly from official sources.
- **Forge** is installed via the official Forge installer.
- The program is **not signed**, so Windows SmartScreen may warn on first start.
- Schedules only run while EasyServerMC is open.
- NeoForge is not included yet.

### Source code

Source code lives in [`app/`](app/). The ready-to-run Windows build is under [Releases](../../releases) – the EXE is too large for the repo and is not committed.

### License

[MIT](LICENSE)
