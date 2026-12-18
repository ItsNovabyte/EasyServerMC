'use strict';
/* EasyServerMC (ESMC) v6 — Renderer (vanilla JS, IPC via window.esmc) */
const api = window.esmc || null;

/* ---------------- i18n ---------------- */
const I18N = {
de:{nav:'SERVER MENÜ',overview:'Übersicht',servers:'Server',create:'Erstellen',console:'Konsole',players:'Spieler',files:'Dateien',plugins:'Plugins',mods:'Mods',worlds:'Welten',backups:'Backups',schedules:'Zeitpläne',network:'Netzwerk',lists:'Whitelist / Bans / OP',logs:'Logs',metrics:'Metrics',design:'Design',language:'Sprache',settings:'Einstellungen',
sub_overview:'Alle deine lokalen Minecraft-Server auf einen Blick',sub_servers:'Server starten, stoppen und verwalten',sub_create:'Neuen Minecraft-Server in Sekunden erstellen',sub_console:'Live-Konsole — Befehle direkt an den Server senden',sub_players:'Wer ist gerade online?',sub_files:'Dateien des Servers durchsuchen und bearbeiten',sub_plugins:'Plugins (Paper/Purpur/Spigot) per Drag & Drop installieren',sub_mods:'Mods (Fabric/Quilt/Forge) per Drag & Drop installieren',sub_worlds:'Welten verwalten',sub_backups:'Sicherungen erstellen und wiederherstellen',sub_schedules:'Automatische Aktionen zu festen Zeiten',sub_network:'Velocity-Proxy — alle Server unter einer Adresse',sub_lists:'Whitelist, Bannliste und Operatoren',sub_logs:'Server-Logs ansehen und durchsuchen',sub_metrics:'CPU- und RAM-Verlauf in Echtzeit',sub_design:'Theme, Farben, Blur und Hintergrund anpassen',sub_language:'Sprache der Oberfläche wählen',sub_settings:'Allgemeine Einstellungen und Server-Details',
newServer:'Neuer Server',start:'Start',stop:'Stop',restart:'Neustart',kill:'Kill',del:'Löschen',edit:'Bearbeiten',save:'Speichern',cancel:'Abbrechen',copy:'Kopieren',copied:'Kopiert!',refresh:'Aktualisieren',search:'Suchen…',close:'Schließen',create2:'Server erstellen',add:'Hinzufügen',remove:'Entfernen',download:'Download',
status_stopped:'Gestoppt',status_downloading:'Lädt herunter',status_starting:'Startet…',status_running:'Online',status_stopping:'Stoppt…',status_error:'Fehler',
totalServers:'Server gesamt',runningNow:'laufen gerade',playersOnline:'Spieler online',ofMax:'von max.',cpuUsage:'CPU-Auslastung',ramUsage:'RAM-Auslastung',java:'Java',javaMissing:'Java wird beim 1. Start geladen',uptime:'Laufzeit',version:'Version',mode:'Modus',port:'Port',ram:'RAM',type:'Typ',name:'Name',
noServers:'Noch keine Server',noServersSub:'Erstelle deinen ersten Minecraft-Server — Paper, Purpur, Spigot, Fabric, Quilt, Forge oder Vanilla, in unter einer Minute.',createFirst:'Ersten Server erstellen',
connectHere:'Hier verbinden (in Minecraft → Mehrspieler → Server hinzufügen)',local:'Lokal',lan:'LAN / Freunde im WLAN',pub:'Öffentlich (Internet)',pubUnknown:'nicht ermittelt — Portweiterleitung nötig',
recentActivity:'Letzte Aktivität',quickActions:'Schnellaktionen',allServers:'Alle Server',resourceUsage:'Ressourcen',realTime:'Echtzeit-Metriken',
confirmDelete:'Server wirklich löschen?',confirmDeleteSub:'Alle Dateien, Welten und Backups dieses Servers werden unwiderruflich gelöscht.',yesDelete:'Ja, löschen',
confirmGeneric:'Wirklich löschen?',cannotUndo:'Das kann nicht rückgängig gemacht werden.',
started:'wird gestartet…',stopping:'wird gestoppt…',restarting:'wird neu gestartet…',killed:'Prozess wurde beendet (Kill).',deleted:'wurde gelöscht.',created:'Server erstellt!',saved:'Gespeichert.',error:'Fehler',
selectServer:'Server auswählen',noServerSel:'Kein Server vorhanden — erstelle zuerst einen.',pause:'Pause',resume:'Weiter',clear:'Leeren',send:'Senden',cmdPlaceholder:'Befehl eingeben, z. B. say Hallo!  (Enter = senden, ↑/↓ = Verlauf)',quickCmds:'Schnellbefehle',consoleOffline:'Server ist gestoppt — starte ihn, um Befehle zu senden. Logs erscheinen hier live.',
srvName:'Server-Name',srvNamePh:'z. B. Survival-Welt',chooseType:'Server-Typ wählen',paperDesc:'Plugins, beste Performance. Für die meisten die richtige Wahl.',purpurDesc:'Paper-Fork mit noch mehr Einstellungen. Plugins + Velocity.',spigotDesc:'Der Plugin-Klassiker. Download über getbukkit.org (Spigot hat keinen offiziellen Direkt-Download).',fabricDesc:'Mods & Modpacks. Leichtgewichtig und schnell.',quiltDesc:'Fabric-Fork, lädt Quilt- und die meisten Fabric-Mods.',forgeDesc:'Der große Mod-Loader für Modpacks. Installation dauert beim 1. Start länger.',vanillaDesc:'Original Minecraft, ohne Plugins/Mods.',mcVersion:'Minecraft-Version',loadingVersions:'Versionen werden geladen…',ramAlloc:'RAM-Zuteilung',maxPlayers:'Max. Spieler',motd:'MOTD (Server-Beschreibung)',gamemode:'Spielmodus',difficulty:'Schwierigkeit',
survival:'Überleben',creative:'Kreativ',adventure:'Abenteuer',spectator:'Zuschauer',peaceful:'Friedlich',easy:'Einfach',normal:'Normal',hard:'Schwer',
whitelist:'Whitelist',whitelistSub:'Nur eingeladene Spieler dürfen joinen',onlineMode:'Online-Modus',onlineModeSub:'Nur echte Minecraft-Accounts (empfohlen)',pvp:'PvP',pvpSub:'Spieler können sich gegenseitig angreifen',joinNetwork:'Zum Velocity-Netzwerk hinzufügen',joinNetworkSub:'Über den Proxy mit /server erreichbar (nur Paper/Purpur)',
nameRequired:'Bitte einen Server-Namen eingeben.',portTaken:'Dieser Port wird schon von einem anderen Server benutzt.',
playersNone:'Gerade ist niemand online.',playersNoneSub:'Sobald jemand joint, erscheint er hier live.',kick:'Kicken',ban:'Bannen',op:'OP geben',deop:'OP entziehen',whitelistAdd:'Whitelist +',msg:'Nachricht',
filesRoot:'Server-Ordner',openFolder:'Ordner öffnen',upload:'Hochladen',newFile:'Neue Datei',fileName:'Dateiname',size:'Größe',modified:'Geändert',editFile:'Datei bearbeiten',binaryFile:'Diese Datei kann nicht als Text bearbeitet werden.',emptyFolder:'Dieser Ordner ist leer.',upLevel:'Eine Ebene hoch',
dropHere:'Dateien hierher ziehen',dropSub:'oder klicken, um Dateien auszuwählen (.jar)',installed:'Installiert',noneInstalled:'Noch nichts installiert.',wrongTypePlugins:'Dieser Server nimmt keine Plugins — Plugins gehen mit Paper, Purpur oder Spigot. Wähle so einen Server oder erstelle einen neuen.',wrongTypeMods:'Dieser Server nimmt keine Mods — Mods gehen mit Fabric, Quilt oder Forge. Wähle so einen Server oder erstelle einen neuen.',restartHint:'Nach dem Installieren/Entfernen den Server neu starten, damit es wirkt.',
worldsSub:'Welten dieses Servers (world, world_nether, world_the_end …)',noWorlds:'Keine Welten gefunden — starte den Server einmal, dann werden sie erstellt.',worldDelWarn:'Die Welt wird komplett gelöscht. Erstelle vorher ein Backup!',
backupsSub:'Komplette Sicherung des Server-Ordners als ZIP',createBackup:'Backup erstellen',noBackups:'Noch keine Backups vorhanden.',restore:'Wiederherstellen',restoreWarn:'Der aktuelle Stand wird durch dieses Backup ersetzt. Der Server muss dafür gestoppt sein.',backupCreated:'Backup erstellt!',backupRestored:'Backup wiederhergestellt!',
schedulesSub:'Tägliche Aktionen — z. B. Neustart um 04:00 oder Backup um 03:30',newSchedule:'Neuer Zeitplan',time:'Uhrzeit',action:'Aktion',command:'Befehl',enabled:'Aktiv',act_restart:'Neustart',act_backup:'Backup',act_start:'Starten',act_stop:'Stoppen',act_command:'Befehl ausführen',noSchedules:'Noch keine Zeitpläne.',scheduleSaved:'Zeitplan gespeichert.',
networkSub:'Velocity-Proxy: Spieler verbinden sich auf EINEN Port und wechseln mit /server <name> zwischen deinen Servern.',proxyStatus:'Proxy-Status',proxyPort:'Proxy-Port',startProxy:'Netzwerk starten',stopProxy:'Netzwerk stoppen',members:'Server im Netzwerk',memberHint:'Nur Server im Netzwerk sind über den Proxy erreichbar. Der Proxy startet die Verbindung — die Server selbst startest du wie gewohnt.',connectVia:'Verbinden über',serverCmdHint:'Im Spiel wechseln mit',noMembers:'Noch keine Server im Netzwerk — aktiviere unten mindestens einen.',
whitelistT:'Whitelist',bansT:'Gebannte Spieler',opsT:'Operatoren (OP)',playerName:'Spielername',listEmpty:'Liste ist leer.',listHint:'Änderungen werden sofort an den laufenden Server gesendet bzw. in den Dateien gespeichert.',
logsSub:'Gespeicherte Log-Dateien des Servers',logSearch:'Im Log suchen…',noLogs:'Keine Logs vorhanden.',lines:'Zeilen',exportLog:'Log kopieren',
metricsSub:'Verlauf der letzten Minuten pro Server (wird live aufgezeichnet)',noMetrics:'Starte einen Server, dann erscheinen hier CPU- und RAM-Kurven.',memUsed:'RAM benutzt',ofAlloc:'von zugeteilt',
theme:'Theme',accent:'Akzentfarbe',blur:'Blur-Stärke (Glas-Effekt)',transparency:'Panel-Deckkraft',fontSize:'Schriftgröße',bgImage:'Eigenes Hintergrundbild',chooseBg:'Bild auswählen…',removeBg:'Bild entfernen',bgHint:'Dein Bild ersetzt die Anime-Szene als Hintergrund (mit Blur-Glas darüber).',designSaved:'Design gespeichert.',
langDe:'Deutsch',langEn:'English',langHint:'Die Sprache wird sofort übernommen und gespeichert.',
settingsSub:'Server-Details bearbeiten und App-Infos',editServer:'Server bearbeiten',appInfo:'Über ESMC',appInfoText:'EasyServerMC (ESMC) v6 — lokales Minecraft-Server-Dashboard. Server laufen auf deinem PC, nichts wird in eine Cloud hochgeladen.',javaFound:'Java gefunden',lanIp:'Deine LAN-IP',publicIp:'Öffentliche IP',unknown:'unbekannt',docs:'Paper-Doku',fabricDocs:'Fabric-Doku',velocityDocs:'Velocity-Doku',
serverOnline:'Server ONLINE',serversOnline:'Server ONLINE',noneOnline:'Kein Server online',themeName:'Dark Anime Glass',
editHint:'Änderungen an RAM/Port gelten ab dem nächsten Start.',gamemodeSet:'Spielmodus',difficultySet:'Schwierigkeit',invalidPort:'Port ungueltig (1024-65535)',invalidName:'Spielername ungueltig (3-16 Zeichen, A-Z 0-9 _)',invalidValue:'Wert ungueltig',backendGone:'Verbindung zum Programm verloren - bitte neu starten',loadError:'Laden fehlgeschlagen',fileExists:'Datei existiert schon',msgPh:'Nachricht eingeben…',ok:'OK',consoleBusy:'Server startet/stoppt gerade - Befehl geht, sobald er laeuft',safetyBackup:'Vor dem Wiederherstellen wird automatisch ein Sicherheits-Backup erstellt.'},
en:{nav:'SERVER MENU',overview:'Overview',servers:'Servers',create:'Create',console:'Console',players:'Players',files:'Files',plugins:'Plugins',mods:'Mods',worlds:'Worlds',backups:'Backups',schedules:'Schedules',network:'Network',lists:'Whitelist / Bans / OP',logs:'Logs',metrics:'Metrics',design:'Design',language:'Language',settings:'Settings',
sub_overview:'All your local Minecraft servers at a glance',sub_servers:'Start, stop and manage your servers',sub_create:'Create a new Minecraft server in seconds',sub_console:'Live console — send commands straight to the server',sub_players:'Who is online right now?',sub_files:'Browse and edit server files',sub_plugins:'Install plugins (Paper/Purpur/Spigot) via drag & drop',sub_mods:'Install mods (Fabric/Quilt/Forge) via drag & drop',sub_worlds:'Manage worlds',sub_backups:'Create and restore backups',sub_schedules:'Automatic actions at fixed times',sub_network:'Velocity proxy — all servers on one address',sub_lists:'Whitelist, ban list and operators',sub_logs:'View and search server logs',sub_metrics:'CPU and RAM history in real time',sub_design:'Customize theme, colors, blur and background',sub_language:'Choose the interface language',sub_settings:'General settings and server details',
newServer:'New Server',start:'Start',stop:'Stop',restart:'Restart',kill:'Kill',del:'Delete',edit:'Edit',save:'Save',cancel:'Cancel',copy:'Copy',copied:'Copied!',refresh:'Refresh',search:'Search…',close:'Close',create2:'Create server',add:'Add',remove:'Remove',download:'Download',
status_stopped:'Stopped',status_downloading:'Downloading',status_starting:'Starting…',status_running:'Online',status_stopping:'Stopping…',status_error:'Error',
totalServers:'Total Servers',runningNow:'running now',playersOnline:'Players Online',ofMax:'of max.',cpuUsage:'CPU Usage',ramUsage:'RAM Usage',java:'Java',javaMissing:'Java downloads on first start',uptime:'Uptime',version:'Version',mode:'Mode',port:'Port',ram:'RAM',type:'Type',name:'Name',
noServers:'No servers yet',noServersSub:'Create your first Minecraft server — Paper, Purpur, Spigot, Fabric, Quilt, Forge or Vanilla, in under a minute.',createFirst:'Create first server',
connectHere:'Connect here (Minecraft → Multiplayer → Add Server)',local:'Local',lan:'LAN / friends on Wi-Fi',pub:'Public (internet)',pubUnknown:'unknown — port forwarding required',
recentActivity:'Recent Activity',quickActions:'Quick Actions',allServers:'All Servers',resourceUsage:'Resource Usage',realTime:'Real-time metrics',
confirmDelete:'Really delete this server?',confirmDeleteSub:'All files, worlds and backups of this server will be deleted permanently.',yesDelete:'Yes, delete',
confirmGeneric:'Really delete?',cannotUndo:'This cannot be undone.',
started:'is starting…',stopping:'is stopping…',restarting:'is restarting…',killed:'Process killed.',deleted:'was deleted.',created:'Server created!',saved:'Saved.',error:'Error',
selectServer:'Select server',noServerSel:'No server yet — create one first.',pause:'Pause',resume:'Resume',clear:'Clear',send:'Send',cmdPlaceholder:'Type a command, e.g. say Hello!  (Enter = send, ↑/↓ = history)',quickCmds:'Quick commands',consoleOffline:'Server is stopped — start it to send commands. Logs appear here live.',
srvName:'Server name',srvNamePh:'e.g. Survival World',chooseType:'Choose server type',paperDesc:'Plugins, best performance. The right choice for most.',purpurDesc:'Paper fork with even more settings. Plugins + Velocity.',spigotDesc:'The plugin classic. Downloaded via getbukkit.org (Spigot has no official direct download).',fabricDesc:'Mods & modpacks. Lightweight and fast.',quiltDesc:'Fabric fork, loads Quilt and most Fabric mods.',forgeDesc:'The big mod loader for modpacks. First-start install takes longer.',vanillaDesc:'Original Minecraft, no plugins/mods.',mcVersion:'Minecraft version',loadingVersions:'Loading versions…',ramAlloc:'RAM allocation',maxPlayers:'Max players',motd:'MOTD (server description)',gamemode:'Game mode',difficulty:'Difficulty',
survival:'Survival',creative:'Creative',adventure:'Adventure',spectator:'Spectator',peaceful:'Peaceful',easy:'Easy',normal:'Normal',hard:'Hard',
whitelist:'Whitelist',whitelistSub:'Only invited players may join',onlineMode:'Online mode',onlineModeSub:'Only real Minecraft accounts (recommended)',pvp:'PvP',pvpSub:'Players can attack each other',joinNetwork:'Add to Velocity network',joinNetworkSub:'Reachable via proxy with /server (Paper/Purpur only)',
nameRequired:'Please enter a server name.',portTaken:'This port is already used by another server.',
playersNone:'Nobody is online right now.',playersNoneSub:'As soon as someone joins, they appear here live.',kick:'Kick',ban:'Ban',op:'Make OP',deop:'Remove OP',whitelistAdd:'Whitelist +',msg:'Message',
filesRoot:'Server folder',openFolder:'Open folder',upload:'Upload',newFile:'New file',fileName:'File name',size:'Size',modified:'Modified',editFile:'Edit file',binaryFile:'This file cannot be edited as text.',emptyFolder:'This folder is empty.',upLevel:'Up one level',
dropHere:'Drag files here',dropSub:'or click to choose files (.jar)',installed:'Installed',noneInstalled:'Nothing installed yet.',wrongTypePlugins:'This server does not take plugins — plugins work with Paper, Purpur or Spigot. Pick such a server or create a new one.',wrongTypeMods:'This server does not take mods — mods work with Fabric, Quilt or Forge. Pick such a server or create a new one.',restartHint:'Restart the server after installing/removing for changes to take effect.',
worldsSub:'Worlds of this server (world, world_nether, world_the_end …)',noWorlds:'No worlds found — start the server once to generate them.',worldDelWarn:'The world will be deleted completely. Create a backup first!',
backupsSub:'Full backup of the server folder as ZIP',createBackup:'Create backup',noBackups:'No backups yet.',restore:'Restore',restoreWarn:'Current state will be replaced by this backup. The server must be stopped.',backupCreated:'Backup created!',backupRestored:'Backup restored!',
schedulesSub:'Daily actions — e.g. restart at 04:00 or backup at 03:30',newSchedule:'New schedule',time:'Time',action:'Action',command:'Command',enabled:'Enabled',act_restart:'Restart',act_backup:'Backup',act_start:'Start',act_stop:'Stop',act_command:'Run command',noSchedules:'No schedules yet.',scheduleSaved:'Schedule saved.',
networkSub:'Velocity proxy: players connect to ONE port and switch between your servers with /server <name>.',proxyStatus:'Proxy status',proxyPort:'Proxy port',startProxy:'Start network',stopProxy:'Stop network',members:'Servers in network',memberHint:'Only network members are reachable via the proxy. Start the servers themselves as usual.',connectVia:'Connect via',serverCmdHint:'Switch in game with',noMembers:'No servers in the network yet — enable at least one below.',
whitelistT:'Whitelist',bansT:'Banned players',opsT:'Operators (OP)',playerName:'Player name',listEmpty:'List is empty.',listHint:'Changes are sent to the running server immediately or saved to files.',
logsSub:'Saved log files of the server',logSearch:'Search in log…',noLogs:'No logs available.',lines:'lines',exportLog:'Copy log',
metricsSub:'History of the last minutes per server (recorded live)',noMetrics:'Start a server and CPU/RAM charts will appear here.',memUsed:'RAM used',ofAlloc:'of allocated',
theme:'Theme',accent:'Accent color',blur:'Blur strength (glass effect)',transparency:'Panel opacity',fontSize:'Font size',bgImage:'Custom background image',chooseBg:'Choose image…',removeBg:'Remove image',bgHint:'Your image replaces the anime scene as background (glass blur on top).',designSaved:'Design saved.',
langDe:'Deutsch',langEn:'English',langHint:'Language applies immediately and is saved.',
settingsSub:'Edit server details and app info',editServer:'Edit server',appInfo:'About ESMC',appInfoText:'EasyServerMC (ESMC) v6 — local Minecraft server dashboard. Servers run on your PC, nothing is uploaded to a cloud.',javaFound:'Java found',lanIp:'Your LAN IP',publicIp:'Public IP',unknown:'unknown',docs:'Paper docs',fabricDocs:'Fabric docs',velocityDocs:'Velocity docs',
serverOnline:'Server ONLINE',serversOnline:'servers ONLINE',noneOnline:'No server online',themeName:'Dark Anime Glass',
editHint:'RAM/port changes apply from the next start.',gamemodeSet:'Game mode',difficultySet:'Difficulty',invalidPort:'Invalid port (1024-65535)',invalidName:'Invalid player name (3-16 chars, A-Z 0-9 _)',invalidValue:'Invalid value',backendGone:'Lost connection to the app - please restart',loadError:'Loading failed',fileExists:'File already exists',msgPh:'Type a message…',ok:'OK',consoleBusy:'Server is starting/stopping - commands work once it runs',safetyBackup:'A safety backup of the current state is created automatically before restoring.'}
};
let lang = 'de';
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.de[k] || k;

/* ---------------- icons (inline SVG) ---------------- */
const P = {
overview:'M12 3a9 9 0 1 0 9 9M12 7v5l3.5 2M21 3l-6.5 6.5',
servers:'M4 5h16v6H4zM4 13h16v6H4zM7 8h.01M7 16h.01',
create:'M12 5v14M5 12h14',
console:'M4 5h16v14H4zM7 9l3 3-3 3M12.5 15H17',
players:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M16 4.6a3.5 3.5 0 0 1 0 6.8M17.8 15.3c2 .7 3.3 2.2 3.8 4.7',
files:'M3 7a2 2 0 0 1 2-2h4l2 2.5h8A2 2 0 0 1 21 9.5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
plugins:'M9 3v4M15 3v4M6 7h12v4a6 6 0 0 1-12 0zM12 17v4',
mods:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
worlds:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z',
backups:'M4 8a8 3.5 0 0 1 16 0v8a8 3.5 0 0 1-16 0zM4 8a8 3.5 0 0 0 16 0M4 12a8 3.5 0 0 0 16 0',
schedules:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2',
network:'M12 4a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 6.5V12m0 0-5.5 4M12 12l5.5 4',
lists:'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4.5',
logs:'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7',
metrics:'M4 20V10M10 20V4M16 20v-8M21 20H3',
design:'M12 21a9 9 0 1 1 9-9c0 2-1.6 3-3.5 3H15a2.5 2.5 0 0 0-1.8 4c.4.6.3 2-1.2 2zM7.5 10.5h.01M12 7.5h.01M16.5 10.5h.01',
language:'M4 6h9M8.5 4v2c0 4-2.3 7.6-5.5 9.5M6 9c1.2 2.6 3.6 5 6.5 6.3M13.5 20l4-9 4 9M14.8 16.8h4.4',
settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.06-.4.1-.8.1-1.2z',
play:'M7 4.5v15l13-7.5z',stopI:'M7 7h10v10H7z',restart:'M20 12a8 8 0 1 1-2.3-5.6M20 3v4.5h-4.5',
kill:'M6 6l12 12M18 6L6 18',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
copy:'M9 9h11v11H9zM5 15H4V4h11v1',check:'M4.5 12.5l5 5 10-11',plus:'M12 5v14M5 12h14',
upload:'M12 16V4m0 0L7 9m5-5 5 5M4 20h16',folder:'M3 7a2 2 0 0 1 2-2h4l2 2.5h8A2 2 0 0 1 21 9.5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
send:'M21 3L10 14M21 3l-7 18-4-7-7-4z',cpu:'M7 7h10v10H7zM10 10h4v4h-4zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',
ramI:'M3 8h18v8H3zM7 16v3M12 16v3M17 16v3M7 11h.01M12 11h.01M17 11h.01',
gamepad:'M7 8h10a5 5 0 0 1 5 5c0 2.4-2 4-4.2 3.4L15.5 15h-7L6.2 16.4C4 17 2 15.4 2 13a5 5 0 0 1 5-5zM7.5 11v3M6 12.5h3M16.5 11h.01M18.5 13.5h.01',
ext:'M14 4h6v6M20 4L11 13M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3',
editI:'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM13.5 6.5l3 3',
pauseI:'M8 5v14M16 5v14',searchI:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.5 16.5L21 21'};
const icon = (n, s) => `<svg viewBox="0 0 24 24" width="${s||19}" height="${s||19}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]||P.servers}"/></svg>`;

/* ---------------- state ---------------- */
const NAV = ['overview','servers','create','console','players','files','plugins','mods','worlds','backups','schedules','network','lists','logs','metrics','design','language','settings'];
const THEMES = [
 {id:'sakura', name:'Sakura Night', a:'#22d3ee', a2:'#a855f7', a3:'#ec4899', prev:'linear-gradient(160deg,#1b1c4d,#3b2560 55%,#b84a7e)'},
 {id:'tokyo', name:'Tokyo Neon', a:'#38bdf8', a2:'#6366f1', a3:'#e879f9', prev:'linear-gradient(160deg,#050818,#123a6b 60%,#7c3aed)'},
 {id:'forest', name:'Forest Spirit', a:'#4ade80', a2:'#14b8a6', a3:'#facc15', prev:'linear-gradient(160deg,#04150f,#14532d 60%,#3f6212)'},
 {id:'ocean', name:'Ocean Deep', a:'#22d3ee', a2:'#2563eb', a3:'#2dd4bf', prev:'linear-gradient(160deg,#02101f,#0b4f6c 60%,#0e7490)'},
 {id:'sunset', name:'Sunset Anime', a:'#fb923c', a2:'#ec4899', a3:'#facc15', prev:'linear-gradient(160deg,#1c1033,#b84a5e 60%,#f97316)'},
 {id:'mono', name:'Mono Dark', a:'#e2e8f0', a2:'#94a3b8', a3:'#cbd5e1', prev:'linear-gradient(160deg,#0a0a0f,#26262f 60%,#3f3f46)'}];
const ACCENTS = ['#22d3ee','#38bdf8','#818cf8','#a855f7','#ec4899','#f43f5e','#fb923c','#facc15','#4ade80','#2dd4bf'];
let S = {servers:[], network:{port:25577,running:false,status:'stopped',members:[]},
  settings:{lang:'de',accent:'#22d3ee',blur:18,transparency:.58,bg:'sakura',bgImage:null,fontSize:14},
  lanIp:null, publicIp:null, java:{found:false,version:null}};
let view = 'overview';
let selId = null;                 // globally selected server
let logsCache = {};               // id -> [lines]
let downloads = {};               // id -> {pct,label}
let metricsHist = {}; let histAt = {};             // id -> {cpu:[],mem:[]}
let activity = [];                // {time,text,kind}
let consolePaused = false, cmdHistory = [], cmdHistIdx = 0, cmdDraft = '';
let filesRel = '', logFileRel = null, logFilter = '';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const srv = id => S.servers.find(s => s.id === id);
const sel = () => srv(selId) || S.servers[0] || null;
const fmtMB = mb => mb >= 1024 ? (mb/1024).toFixed(mb % 1024 ? 1 : 0) + ' GB' : Math.round(mb) + ' MB';
const fmtBytes = b => { if (b == null) return '—'; const u=['B','KB','MB','GB']; let i=0; while(b>=1024&&i<3){b/=1024;i++;} return b.toFixed(i?1:0)+' '+u[i]; };
const fmtUp = sec => { if(!sec) return '—'; sec=Math.floor(sec); const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  return h?`${h}h ${m}m ${s}s`:m?`${m}m ${s}s`:`${s}s`; };
const typeLabel = ty => ({paper:'Paper',purpur:'Purpur',spigot:'Spigot',fabric:'Fabric',quilt:'Quilt',forge:'Forge',vanilla:'Vanilla'})[ty] || 'Server';
const typeEmoji = ty => ({paper:'📄',purpur:'🟣',spigot:'🔧',fabric:'🧵',quilt:'🧶',forge:'⚒️',vanilla:'🌿'})[ty] || '🖥️';
const PLUGIN_TYPES = ['paper','purpur','spigot'];
const MOD_TYPES = ['fabric','quilt','forge'];
const NETWORK_TYPES = ['paper','purpur'];
const isBusy = s => ['downloading','starting','stopping'].includes(s.status);
const isUp = s => ['running','starting'].includes(s.status);

async function call(fn, ...args){
  if(!api || typeof api[fn] !== 'function') throw new Error('IPC nicht verfügbar: ' + fn);
  const r = await api[fn](...args);
  if(r && typeof r === 'object' && r.error && Object.keys(r).length <= 2) throw new Error(r.error);
  return r;
}
function toast(msg, kind){
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || 'ok');
  el.innerHTML = `<span class="tic">${kind==='err'?'⛔':kind==='info'?'🌸':'✅'}</span><span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(), 320); }, 4200);
}
const toastErr = e => toast((e && e.message) || String(e), 'err');
function confirmDlg(title, body, okLabel){
  return new Promise(res => {
    $('#modalRoot').innerHTML = `<div class="modal-back"><div class="modal">
      <h2>⚠️ ${esc(title)}</h2><p class="sub" style="font-size:13.5px;line-height:1.55">${esc(body)}</p>
      <div class="acts"><button class="btn btn-ghost" id="mCancel">${t('cancel')}</button>
      <button class="btn btn-stop" id="mOk">${esc(okLabel || t('yesDelete'))}</button></div></div></div>`;
    const escH = e => { if(e.key==='Escape') done(false); };
    const done = v => { document.removeEventListener('keydown', escH); $('#modalRoot').innerHTML=''; res(v); };
    $('#mCancel').onclick = () => done(false);
    $('#mOk').onclick = () => done(true);
    $('.modal-back').addEventListener('mousedown', e => { if(e.target.classList.contains('modal-back')) done(false); });
    document.addEventListener('keydown', escH);
  });
}
const validPort = v => Number.isInteger(+v) && +v >= 1024 && +v <= 65535;
const validPlayer = v => /^[A-Za-z0-9_]{3,16}$/.test(String(v||'').trim());
function inputDlg(title, placeholder, initial){
  return new Promise(res => {
    $('#modalRoot').innerHTML = `<div class="modal-back"><div class="modal">
      <h2>${esc(title)}</h2>
      <input class="inp" id="mInput" placeholder="${esc(placeholder||'')}" value="${esc(initial||'')}" style="width:100%;margin:12px 0">
      <div class="acts"><button class="btn btn-ghost" id="mCancel">${t('cancel')}</button>
      <button class="btn btn-accent" id="mOk">${t('ok')}</button></div></div></div>`;
    const inp = $('#mInput'); inp.focus(); inp.select();
    const done = v => { $('#modalRoot').innerHTML=''; res(v); };
    $('#mCancel').onclick = () => done(null);
    $('#mOk').onclick = () => done(inp.value);
    inp.onkeydown = e => { if(e.key==='Enter') done(inp.value); if(e.key==='Escape') done(null); };
    $('.modal-back').addEventListener('mousedown', e => { if(e.target.classList.contains('modal-back')) done(null); });
  });
}
async function copyAddr(text){
  try{ if(api && api.copyText) await api.copyText(text); else await navigator.clipboard.writeText(text); toast(t('copied') + (text.length <= 60 ? ' ' + text : '')); }
  catch(e){ toastErr(e); }
}
function pushActivity(text, kind){
  activity.unshift({time:new Date().toLocaleTimeString(lang==='de'?'de-DE':'en-GB'), text, kind:kind||'info'});
  activity = activity.slice(0, 30);
}

/* ---------------- settings / theme ---------------- */
function applySettings(){
  const st = S.settings || {};
  lang = st.lang === 'en' ? 'en' : 'de';
  document.documentElement.lang = lang;
  const theme = THEMES.find(x => x.id === st.bg) || THEMES[0];
  document.body.dataset.theme = theme.id;
  const r = document.documentElement.style;
  r.setProperty('--accent', st.accent || theme.a);
  r.setProperty('--accent2', theme.a2);
  r.setProperty('--accent3', theme.a3);
  r.setProperty('--blur', (st.blur ?? 18) + 'px');
  r.setProperty('--alpha', st.transparency ?? .58);
  r.setProperty('--fs', (st.fontSize ?? 14) + 'px');
  const bgImg = $('#bgImage');
  const bgUrl = (typeof st.bgImage === 'string' && st.bgImage.startsWith('data:image/')) ? st.bgImage : window._bgUrl;
  if(st.bgImage && bgUrl){ bgImg.style.backgroundImage = `url("${String(bgUrl).replace(/"/g,'')}")`; bgImg.classList.add('on'); }
  else { bgImg.classList.remove('on'); bgImg.style.backgroundImage = ''; }
}
let settingsDirtyUntil = 0;
async function saveSettings(patch){
  const prev = S.settings;
  S.settings = Object.assign({}, S.settings, patch);
  settingsDirtyUntil = Date.now() + 4000;
  applySettings();
  try{ await call('saveSettings', patch); }
  catch(e){ S.settings = prev; applySettings(); toastErr(e); }
}

/* ---------------- shell ---------------- */
function renderShell(){
  $('#navLabel').textContent = t('nav');
  const running = S.servers.filter(s => s.status === 'running').length;
  $('#nav').innerHTML = NAV.map((n,i) => {
    const badge = n==='servers' && S.servers.length ? `<span class="nav-badge">${S.servers.length}</span>`
      : n==='players' && S.servers.reduce((a,s)=>a+(s.players?.length||0),0) ? `<span class="nav-badge">${S.servers.reduce((a,s)=>a+(s.players?.length||0),0)}</span>` : '';
    const sep = [2,5,12].includes(i) ? '<div class="nav-sep"></div>' : '';
    return sep + `<button class="nav-item ${view===n?'active':''}" data-nav="${n}">${icon(n)}<span class="lbl">${t(n)}</span>${badge}</button>`;
  }).join('');
  document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => go(b.dataset.nav));
  const up = S.servers.find(s => s.status === 'running');
  $('#sideStatus').innerHTML = up
    ? `<span class="dot" style="background:var(--green);box-shadow:0 0 9px var(--green)"></span><b class="t-green">${running} ${running>1?t('serversOnline'):t('serverOnline')}</b><div class="sub" style="margin-top:4px">${esc(up.name)} • ${t('uptime')}: ${fmtUp(up.uptime)}</div>`
    : `<span class="dot" style="background:#64748b"></span><b>${t('noneOnline')}</b><div class="sub" style="margin-top:4px">${S.servers.length} ${t('servers')}</div>`;
  $('#sideFoot').textContent = 'ESMC v6 • ' + t('themeName');
  $('#pageTitle').textContent = t(view);
  $('#pageSub').textContent = t('sub_' + view);
  $('#btnNewTop').innerHTML = icon('plus',16) + esc(t('newServer'));
  $('#btnNewTop').onclick = () => go('create');
  $('#javaBadge').innerHTML = S.java && S.java.found
    ? `<span class="chip">☕ Java ${esc(S.java.version || '')}</span>`
    : `<span class="chip" style="border-color:rgba(250,204,21,.55);color:#fde68a">⚠️ ${t('javaMissing')}</span>`;
  $('#langSwitch').innerHTML = `<div class="seg">
    <button data-lang="de" class="${lang==='de'?'on':''}">🇩🇪 DE</button>
    <button data-lang="en" class="${lang==='en'?'on':''}">🇬🇧 EN</button></div>`;
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = async () => { await saveSettings({lang:b.dataset.lang}); renderAll(); });
  $('#statusbar').innerHTML =
    `<span>🖥️ <b>localhost</b>${S.lanIp ? ` • LAN <b>${esc(S.lanIp)}</b>` : ''}${S.java?.found ? ` • Java ${esc(S.java.version||'')}` : ''}</span>
     <span>${running}/${S.servers.length} ${t('runningNow')} • ${t('themeName')} • ESMC v6</span>`;
}
function go(v){ view = v; filesRel = view==='files' ? filesRel : filesRel; renderAll(true); $('#view').scrollTop = 0; }

/* ---------------- shared pieces ---------------- */
const badge = s => { const st = ['stopped','downloading','starting','running','stopping','error'].includes(s.status) ? s.status : 'stopped'; return `<span class="badge ${st}"><span class="dot"></span>${t('status_' + st)}</span>`; };
function ipBox(s){
  const rows = [
    [t('local'), `localhost:${s.port}`, ''],
    [t('lan'), S.lanIp ? `${S.lanIp}:${s.port}` : '—', 'lan'],
    [t('pub'), S.publicIp ? `${S.publicIp}:${s.port}` : t('pubUnknown'), 'pub']];
  return `<div class="ip-box"><div class="sub" style="margin-bottom:5px;font-weight:700">📡 ${t('connectHere')}</div>` +
    rows.map(([k,v,c]) => `<div class="ip-row"><span class="k">${k}</span><span class="v ${c}">${esc(v)}</span>
      ${v.includes(':') ? `<button class="btn btn-sm btn-ghost copy-btn" data-copy="${esc(v)}">${icon('copy',14)} ${t('copy')}</button>` : ''}</div>`).join('') + '</div>';
}
function srvActions(s, big){
  const st = s.status;
  return `<div class="srv-actions">
    <button class="btn btn-start" data-act="start" data-id="${esc(s.id)}" ${st!=='stopped'&&st!=='error'?'disabled':''}>${icon('play',16)} ${t('start')}</button>
    <button class="btn btn-restart" data-act="restart" data-id="${esc(s.id)}" ${st!=='running'?'disabled':''}>${icon('restart',16)} ${t('restart')}</button>
    <button class="btn btn-stop" data-act="stop" data-id="${esc(s.id)}" ${!['running','starting','downloading'].includes(st)?'disabled':''}>${icon('stopI',16)} ${t('stop')}</button>
    ${big ? `<button class="btn btn-danger" data-act="kill" data-id="${esc(s.id)}" ${!isUp(s)&&!['stopping','downloading'].includes(st)?'disabled':''}>${icon('kill',15)} ${t('kill')}</button>
    <button class="btn btn-ghost" data-act="console" data-id="${esc(s.id)}">${icon('console',15)} ${t('console')}</button>
    <button class="btn btn-danger" data-act="delete" data-id="${esc(s.id)}" ${isUp(s)||isBusy(s)?'disabled':''}>${icon('trash',15)} ${t('del')}</button>` : ''}
  </div>`;
}
function srvCard(s, big){
  const dl = downloads[s.id] || (s.status==='downloading' ? {pct:s.download||0,label:t('download')} : null);
  const memPct = s.ram ? Math.min(100, (s.memMB||0)/s.ram*100) : 0;
  return `<div class="card glass srv">
    <div class="srv-head">
      <div class="srv-ava">${typeEmoji(s.type)}</div>
      <div class="grow" style="min-width:0">
        <div class="srv-name">${esc(s.name)}</div>
        <div class="sub">${typeLabel(s.type)} ${esc(s.version||'')} • ${t('port')} ${s.port} • ${fmtMB(s.ram||0)} RAM${s.network?' • 🌐 Velocity':''}</div>
      </div>${badge(s)}
    </div>
    ${dl && s.status==='downloading' ? `<div class="dl-wrap"><div class="dl-label"><span>⬇️ ${esc(dl.label||t('download'))}</span><span>${Math.round(dl.pct||0)}%</span></div>
      <div class="bar"><i style="width:${Math.min(100,dl.pct||0)}%"></i></div></div>` : ''}
    ${s.error ? `<div class="err-box">⛔ ${esc(s.error)}</div>` : ''}
    <div class="mini-stats">
      <span class="chip">👥 ${(s.players||[]).length}/${s.maxPlayers||20}</span>
      <span class="chip">⏱️ ${fmtUp(s.uptime)}</span>
      <span class="chip">🧠 ${fmtMB(s.memMB||0)} / ${fmtMB(s.ram||0)}</span>
      <span class="chip">⚙️ CPU ${Math.round(s.cpu||0)}%</span>
      ${s.motd ? `<span class="chip">💬 ${esc(s.motd)}</span>` : ''}
    </div>
    <div class="bar purple"><i style="width:${memPct}%"></i></div>
    ${ipBox(s)}
    ${srvActions(s, big)}
  </div>`;
}
const emptyServers = () => `<div class="card glass empty"><div class="big">🌸</div><h3>${t('noServers')}</h3>
  <p>${t('noServersSub')}</p><button class="btn btn-accent mt" data-nav-go="create">${icon('plus',16)} ${t('createFirst')}</button></div>`;
function serverPicker(idAttr){
  if(!S.servers.length) return `<div class="warn-banner">⚠️ ${t('noServerSel')}</div>`;
  const cur = sel();
  return `<select class="inp" id="${idAttr}" style="width:auto;min-width:230px">` +
    S.servers.map(s => `<option value="${esc(s.id)}" ${cur&&s.id===cur.id?'selected':''}>${typeEmoji(s.type)} ${esc(s.name)} (${typeLabel(s.type)} ${esc(s.version||'')}) — ${t('status_'+s.status)}</option>`).join('') + '</select>';
}
function bindPicker(idAttr, after){
  const el = document.getElementById(idAttr);
  if(el) el.onchange = () => { selId = el.value; filesRel = ''; logFilter = ''; if(after) after(); else renderAll(); };
}

/* ---------------- views: overview / servers ---------------- */
function vOverview(){
  const run = S.servers.filter(s => s.status==='running');
  const players = S.servers.reduce((a,s)=>a+(s.players?.length||0),0);
  const maxP = run.reduce((a,s)=>a+(s.maxPlayers||0),0);
  const stoppedN = S.servers.filter(s=>s.status==='stopped').length;
  const cpu = run.length ? run.reduce((a,s)=>a+(s.cpu||0),0)/run.length : 0;
  const mem = S.servers.reduce((a,s)=>a+(s.memMB||0),0), alloc = S.servers.reduce((a,s)=>a+(s.ram||0),0);
  const first = run[0] || S.servers[0];
  let h = `<div class="grid g4 mb">
    <div class="card glass stat"><div class="row"><div class="ic grad-cyan t-cyan">${icon('servers',24)}</div>
      <div><div class="lbl">${t('totalServers')}</div><div class="val t-cyan">${S.servers.length}</div>
      <div class="hint">${run.length} ${t('runningNow')} • ${stoppedN} ${t('status_stopped').toLowerCase()}</div></div></div></div>
    <div class="card glass stat"><div class="row"><div class="ic grad-blue t-cyan">${icon('players',24)}</div>
      <div><div class="lbl">${t('playersOnline')}</div><div class="val">${players}<span class="sub" style="font-size:16px"> / ${maxP||'—'}</span></div>
      <div class="hint">${t('ofMax')} ${maxP}</div></div></div>
      <div class="bar"><i style="width:${maxP?players/maxP*100:0}%"></i></div></div>
    <div class="card glass stat"><div class="row"><div class="ic grad-purple t-purple">${icon('cpu',24)}</div>
      <div><div class="lbl">${t('cpuUsage')}</div><div class="val t-purple">${cpu.toFixed(1)}%</div>
      <div class="hint">${run.length} ${t('runningNow')}</div></div></div>
      <div class="bar purple"><i style="width:${Math.min(100,cpu)}%"></i></div></div>
    <div class="card glass stat"><div class="row"><div class="ic grad-pink t-pink">${icon('ramI',24)}</div>
      <div><div class="lbl">${t('ramUsage')}</div><div class="val t-pink" style="font-size:22px">${fmtMB(mem)} / ${fmtMB(alloc)}</div>
      <div class="hint">${alloc?Math.round(mem/alloc*100):0}% ${t('ofAlloc')}</div></div></div>
      <div class="bar pink"><i style="width:${alloc?mem/alloc*100:0}%"></i></div></div>
  </div>`;
  if(!S.servers.length) return h + emptyServers();
  h += `<div class="grid g-main"><div>
      <div class="row mb"><h2 style="font-size:19px;font-weight:850">${t('allServers')}</h2>
      <button class="btn btn-accent btn-sm right" data-nav-go="create">${icon('plus',15)} ${t('newServer')}</button></div>
      <div class="grid">${S.servers.map(s=>srvCard(s,false)).join('')}</div>
    </div><div>
      <div class="card glass mb"><h2>${t('resourceUsage')}</h2><p class="sub mb">${t('realTime')}${first?` • ${esc(first.name)}`:''}</p>
        <div class="row"><b>CPU</b><span class="right t-cyan mono" style="font-weight:800">${Math.round(first?.cpu||0)}%</span></div>
        <canvas class="chart" id="ovCpu" height="110"></canvas>
        <div class="row mt"><b>RAM</b><span class="right t-purple mono" style="font-weight:800">${fmtMB(first?.memMB||0)} / ${fmtMB(first?.ram||0)}</span></div>
        <canvas class="chart" id="ovMem" height="110"></canvas></div>
      <div class="card glass mb"><h2 class="mb">${t('recentActivity')}</h2>
        ${activity.length ? activity.slice(0,8).map(a=>`<div class="row" style="align-items:flex-start;padding:7px 0;border-bottom:1px solid rgba(148,180,255,.08)">
          <span class="activity-dot" style="background:${a.kind==='err'?'var(--red)':a.kind==='warn'?'var(--yellow)':'var(--green)'};box-shadow:0 0 8px currentColor"></span>
          <span class="mono sub">[${a.time}]</span><span style="font-size:13px">${esc(a.text)}</span></div>`).join('')
        : `<p class="sub">—</p>`}</div>
      <div class="card glass"><h2 class="mb">${t('quickActions')}</h2>
        <div class="grid" style="grid-template-columns:1fr 1fr">
          <button class="btn btn-accent" data-nav-go="create">${icon('plus',16)} ${t('newServer')}</button>
          <button class="btn" data-nav-go="console">${icon('console',16)} ${t('console')}</button>
          <button class="btn" data-nav-go="backups">${icon('backups',16)} ${t('createBackup')}</button>
          <button class="btn" data-nav-go="network">${icon('network',16)} ${t('network')}</button>
        </div></div>
    </div></div>`;
  return h;
}
function vServers(){
  if(!S.servers.length) return emptyServers();
  return `<div class="grid g2">${S.servers.map(s=>srvCard(s,true)).join('')}</div>`;
}

/* ---------------- view: create ---------------- */
let createCfg = {type:'paper', version:'', ram:4096};
function vCreate(){
  const freePort = (() => { let p=25565; while(S.servers.some(s=>s.port===p) || p===(S.network||{}).port) p++; return p; })();
  const tc = (ty,emoji,name,desc) => `<div class="type-card ${createCfg.type===ty?'sel':''}" data-type="${ty}">
    <div class="tic">${emoji}</div><h3>${name}</h3><p>${desc}</p></div>`;
  const tog = (id,title,sub,on) => `<div class="toggle-row"><div><div class="tt">${title}</div><div class="ts">${sub}</div></div>
    <label class="switch"><input type="checkbox" id="${id}" ${on?'checked':''}><span class="tr"></span></label></div>`;
  return `<div class="card glass" style="max-width:980px;margin:0 auto">
    <h2>✨ ${t('create2')}</h2><p class="sub mb">${t('sub_create')}</p>
    <label class="f">${t('chooseType')}</label>
    <div class="type-cards mb">${tc('paper','📄','Paper',t('paperDesc'))}${tc('purpur','🟣','Purpur',t('purpurDesc'))}${tc('spigot','🔧','Spigot',t('spigotDesc'))}${tc('fabric','🧵','Fabric',t('fabricDesc'))}${tc('quilt','🧶','Quilt',t('quiltDesc'))}${tc('forge','⚒️','Forge',t('forgeDesc'))}${tc('vanilla','🌿','Vanilla',t('vanillaDesc'))}</div>
    <div class="form-grid">
      <div><label class="f">${t('srvName')}</label><input class="inp" id="cName" placeholder="${t('srvNamePh')}" maxlength="48"></div>
      <div><label class="f">${t('mcVersion')}</label><select class="inp" id="cVersion"><option value="">${t('loadingVersions')}</option></select></div>
      <div style="grid-column:1/-1"><label class="f">${t('ramAlloc')}: <span class="t-cyan mono" id="cRamVal">${fmtMB(createCfg.ram)}</span></label>
        <input type="range" id="cRam" min="512" max="16384" step="512" value="${createCfg.ram}">
        <div class="row sub"><span>512 MB</span><span class="right">16 GB</span></div></div>
      <div><label class="f">${t('port')}</label><input class="inp" id="cPort" type="number" min="1024" max="65535" value="${freePort}"></div>
      <div><label class="f">${t('maxPlayers')}</label><input class="inp" id="cMax" type="number" min="1" max="1000" value="20"></div>
      <div style="grid-column:1/-1"><label class="f">${t('motd')}</label><input class="inp" id="cMotd" placeholder="Welcome to EasyServerMC ESMC ✨" maxlength="120"></div>
      <div><label class="f">${t('gamemode')}</label><select class="inp" id="cMode">
        <option value="survival">${t('survival')}</option><option value="creative">${t('creative')}</option>
        <option value="adventure">${t('adventure')}</option><option value="spectator">${t('spectator')}</option></select></div>
      <div><label class="f">${t('difficulty')}</label><select class="inp" id="cDiff">
        <option value="peaceful">${t('peaceful')}</option><option value="easy">${t('easy')}</option>
        <option value="normal" selected>${t('normal')}</option><option value="hard">${t('hard')}</option></select></div>
    </div>
    <div class="grid g2 mt">
      ${tog('cWhitelist',t('whitelist'),t('whitelistSub'),false)}
      ${tog('cOnline',t('onlineMode'),t('onlineModeSub'),true)}
      ${tog('cPvp',t('pvp'),t('pvpSub'),true)}
      ${tog('cNetwork','🌐 '+t('joinNetwork'),t('joinNetworkSub'),false)}
    </div>
    <button class="btn btn-accent mt" id="cCreate" style="width:100%;padding:15px;font-size:16px">${icon('plus',18)} ${t('create2')}</button>
  </div>`;
}
let versionReq = 0;
async function loadVersions(){
  const selEl = $('#cVersion'); if(!selEl) return;
  const req = ++versionReq, type = createCfg.type;
  try{
    const vs = await call('listVersions', type);
    if(req !== versionReq || !document.body.contains(selEl)) return;
    const list = Array.isArray(vs) ? vs : (vs.versions || []);
    selEl.innerHTML = list.map(v => { const val = typeof v==='string'?v:(v.id||v.version||v.name);
      return `<option value="${esc(val)}">${esc(val)}</option>`; }).join('') || '<option value="">—</option>';
    createCfg.version = selEl.value;
  }catch(e){ if(req === versionReq) selEl.innerHTML = `<option value="1.21.4">1.21.4</option>`; }
}
function bindCreate(){
  document.querySelectorAll('[data-type]').forEach(c => c.onclick = () => {
    const keep = {name:$('#cName').value, port:$('#cPort').value, max:$('#cMax').value, motd:$('#cMotd').value,
      mode:$('#cMode').value, diff:$('#cDiff').value, wl:$('#cWhitelist').checked, on:$('#cOnline').checked,
      pvp:$('#cPvp').checked, net:$('#cNetwork').checked};
    createCfg.type = c.dataset.type; renderAll();
    $('#cName').value=keep.name; $('#cPort').value=keep.port; $('#cMax').value=keep.max; $('#cMotd').value=keep.motd;
    $('#cMode').value=keep.mode; $('#cDiff').value=keep.diff; $('#cWhitelist').checked=keep.wl;
    $('#cOnline').checked=keep.on; $('#cPvp').checked=keep.pvp; $('#cNetwork').checked=keep.net;
  });
  const ram = $('#cRam');
  const paintRam = () => { ram.style.setProperty('--fill', ((ram.value-512)/(16384-512)*100)+'%');
    $('#cRamVal').textContent = fmtMB(+ram.value); createCfg.ram = +ram.value; };
  ram.oninput = paintRam; paintRam();
  loadVersions();
  $('#cCreate').onclick = async ev => {
    const name = $('#cName').value.trim();
    if(!name) return toast(t('nameRequired'), 'err');
    const port = +$('#cPort').value;
    if(!validPort(port)) return toast(t('invalidPort'), 'err');
    if(S.servers.some(s => s.port === port) || port === (S.network||{}).port) return toast(t('portTaken'), 'err');
    const maxP = +$('#cMax').value;
    if(!Number.isInteger(maxP) || maxP < 1 || maxP > 1000) return toast(t('invalidValue') + ': ' + t('maxPlayers'), 'err');
    if(!$('#cVersion').value) return toast(t('invalidValue') + ': ' + t('mcVersion'), 'err');
    const btn = ev.currentTarget; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
    try{
      const r = await call('createServer', {name, type:createCfg.type, version:$('#cVersion').value,
        ram:+$('#cRam').value, port, maxPlayers:maxP, motd:$('#cMotd').value.trim(),
        gamemode:$('#cMode').value, difficulty:$('#cDiff').value,
        whitelist:$('#cWhitelist').checked, onlineMode:$('#cOnline').checked,
        pvp:$('#cPvp').checked, network:$('#cNetwork').checked && NETWORK_TYPES.includes(createCfg.type)});
      toast(t('created')); pushActivity(`${name}: ${t('created')}`);
      if(r && r.id) selId = r.id;
      await refresh(); go('servers');
    }catch(e){ toastErr(e); btn.disabled=false; btn.innerHTML = icon('plus',18)+' '+t('create2'); }
  };
}

/* ---------------- view: console ---------------- */
function logClass(line){
  const l = line.toLowerCase();
  if(/error|exception|severe|failed/.test(l)) return 'error';
  if(/warn/.test(l)) return 'warn';
  if(/joined the game|left the game/.test(l)) return 'join';
  if(/done \(|for help, type/.test(l)) return 'done';
  if(/^\s*\[.*\]\s*<[^>]+>/.test(line) || /<[^>]+>/.test(line)) return 'chat';
  if(line.startsWith('> ')) return 'cmd';
  return '';
}
const logHtml = lines => lines.slice(-1000).map(l => `<div class="log-line ${logClass(l)}">${esc(l)}</div>`).join('');
function vConsole(){
  const s = sel();
  const quick = ['list', lang==='de' ? 'say Hallo zusammen! 👋' : 'say Hello everyone! 👋','time set day','weather clear','save-all','tps','stop'];
  return `<div class="card glass console-wrap">
    <div class="console-head">${serverPicker('consoleSel')}
      ${s ? badge(s) : ''}
      <span class="right row">
        <button class="btn btn-sm ${consolePaused?'btn-restart':'btn-ghost'}" id="btnPause">${icon('pauseI',14)} ${consolePaused?t('resume'):t('pause')}</button>
        <button class="btn btn-sm btn-ghost" id="btnClearLog">${t('clear')}</button>
        ${s ? `<button class="btn btn-sm btn-start" data-act="start" data-id="${esc(s.id)}" ${s.status!=='stopped'&&s.status!=='error'?'disabled':''}>${icon('play',14)} ${t('start')}</button>
        <button class="btn btn-sm btn-stop" style="padding:6px 14px;font-size:12.5px" data-act="stop" data-id="${esc(s.id)}" ${!['running','starting','downloading'].includes(s.status)?'disabled':''}>${icon('stopI',14)} ${t('stop')}</button>` : ''}
      </span></div>
    <div id="consoleLog">${s ? logHtml(logsCache[s.id] || []) : ''}</div>
    <div class="quick"><span class="sub" style="align-self:center;font-weight:700">${t('quickCmds')}:</span>
      ${quick.map(q=>`<button class="btn btn-sm btn-ghost" data-quick="${esc(q)}" ${!s||s.status!=='running'?'disabled':''}>${esc(q)}</button>`).join('')}</div>
    <div class="console-input"><span class="prompt">&gt;</span>
      <input class="inp" id="cmdInput" placeholder="${s && s.status!=='running' ? (isBusy(s) ? t('consoleBusy') : t('consoleOffline')) : t('cmdPlaceholder')}" ${!s||s.status!=='running'?'disabled':''} autocomplete="off" spellcheck="false">
      <button class="btn btn-accent" id="btnSend" ${!s||s.status!=='running'?'disabled':''}>${icon('send',15)} ${t('send')}</button></div>
  </div>`;
}
async function bindConsole(){
  bindPicker('consoleSel');
  const s = sel(); if(!s) return;
  const logEl = $('#consoleLog');
  if(!logsCache[s.id]){
    try{ logsCache[s.id] = await call('getLog', s.id) || []; }catch(e){ logsCache[s.id] = []; }
    if(view==='console' && sel() && sel().id===s.id){ logEl.innerHTML = logHtml(logsCache[s.id]); logEl.scrollTop = logEl.scrollHeight; }
  } else logEl.scrollTop = logEl.scrollHeight;
  $('#btnPause').onclick = ev => { consolePaused = !consolePaused;
    ev.currentTarget.innerHTML = icon('pauseI',14) + ' ' + (consolePaused ? t('resume') : t('pause'));
    if(!consolePaused){ logEl.innerHTML = logHtml(logsCache[s.id] || []); logEl.scrollTop = logEl.scrollHeight; } };
  $('#btnClearLog').onclick = () => { logsCache[s.id] = []; logEl.innerHTML=''; };
  const input = $('#cmdInput');
  const send = async cmd => {
    cmd = (cmd ?? input.value).trim(); if(!cmd) return;
    if(cmdHistory[cmdHistory.length-1] !== cmd) cmdHistory.push(cmd);
    cmdHistIdx = cmdHistory.length; input.value = '';
    try{ await call('sendCommand', s.id, cmd); }catch(e){ toastErr(e); }
  };
  $('#btnSend').onclick = () => send();
  input.onkeydown = e => {
    if(e.key === 'Enter') send();
    else if(e.key === 'ArrowUp'){ e.preventDefault();
      if(cmdHistIdx === cmdHistory.length) cmdDraft = input.value;
      if(cmdHistIdx>0){ cmdHistIdx--; input.value = cmdHistory[cmdHistIdx]||''; } }
    else if(e.key === 'ArrowDown'){ e.preventDefault();
      if(cmdHistIdx<cmdHistory.length){ cmdHistIdx++; input.value = cmdHistIdx===cmdHistory.length ? cmdDraft : (cmdHistory[cmdHistIdx]||''); } }
  };
  document.querySelectorAll('[data-quick]').forEach(b => b.onclick = () => send(b.dataset.quick));
  if(s.status==='running') input.focus();
}
function appendLog(id, line){
  (logsCache[id] = logsCache[id] || []).push(line);
  if(logsCache[id].length > 3000) logsCache[id] = logsCache[id].slice(-2500);
  if(view==='console' && sel() && sel().id===id && !consolePaused){
    const el = $('#consoleLog'); if(!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    el.insertAdjacentHTML('beforeend', logHtml([line]));
    while(el.children.length > 1000) el.removeChild(el.firstChild);
    if(nearBottom) el.scrollTop = el.scrollHeight;
  }
}

/* ---------------- view: players ---------------- */
const AVA_COLORS = ['linear-gradient(135deg,#22d3ee,#2563eb)','linear-gradient(135deg,#a855f7,#ec4899)','linear-gradient(135deg,#f97316,#eab308)','linear-gradient(135deg,#22c55e,#14b8a6)','linear-gradient(135deg,#f43f5e,#a855f7)'];
function vPlayers(){
  const all = [];
  S.servers.forEach(s => (s.players||[]).forEach(p => all.push({name:typeof p==='string'?p:(p.name||String(p)), server:s})));
  if(!all.length) return `<div class="card glass empty"><div class="big">👥</div><h3>${t('playersNone')}</h3><p>${t('playersNoneSub')}</p></div>`;
  return `<div class="grid g3">${all.map((p,i)=>`<div class="card glass">
    <div class="row"><div class="player-ava" style="background:${AVA_COLORS[i%AVA_COLORS.length]}">${esc(p.name.slice(0,2).toUpperCase())}</div>
    <div class="grow"><b style="font-size:16px">${esc(p.name)}</b><div class="sub">🖥️ ${esc(p.server.name)} • ${typeLabel(p.server.type)}</div></div>
    <span class="badge running"><span class="dot"></span>Online</span></div>
    <div class="row wrap mt">
      <button class="btn btn-sm" data-pact="msg" data-id="${p.server.id}" data-name="${esc(p.name)}">💬 ${t('msg')}</button>
      <button class="btn btn-sm" data-pact="op" data-id="${esc(p.server.id)}" data-name="${esc(p.name)}">⭐ ${t('op')}</button>
      <button class="btn btn-sm" data-pact="deop" data-id="${esc(p.server.id)}" data-name="${esc(p.name)}">${t('deop')}</button>
      <button class="btn btn-sm" data-pact="wl" data-id="${esc(p.server.id)}" data-name="${esc(p.name)}">✅ ${t('whitelistAdd')}</button>
      <button class="btn btn-sm btn-restart" data-pact="kick" data-id="${p.server.id}" data-name="${esc(p.name)}">👢 ${t('kick')}</button>
      <button class="btn btn-sm btn-danger" data-pact="ban" data-id="${p.server.id}" data-name="${esc(p.name)}">🔨 ${t('ban')}</button>
    </div></div>`).join('')}</div>`;
}
function bindPlayers(){
  document.querySelectorAll('[data-pact]').forEach(b => b.onclick = async () => {
    const {pact, id, name} = b.dataset;
    if(!validPlayer(name)) return toast(t('invalidName'), 'err');
    b.disabled = true;
    try{
      if(pact==='msg'){
        const text = await inputDlg(t('msg') + ' → ' + name, t('msgPh')); if(!text) return;
        await call('sendCommand', id, `tell ${name} ${text}`);
      } else if(pact==='kick'){ if(!await confirmDlg(t('kick')+' '+name+'?', '', t('kick'))) return;
        await call('sendCommand', id, `kick ${name}`); }
      else if(pact==='ban'){ if(!await confirmDlg(t('ban')+' '+name+'?', t('cannotUndo'), t('ban'))) return;
        await call('listAction', id, 'ban', 'add', name); }
      else if(pact==='op'){ if(!await confirmDlg(t('op')+' '+name+'?', '', t('op'))) return;
        await call('listAction', id, 'op', 'add', name); }
      else if(pact==='deop'){ await call('listAction', id, 'op', 'remove', name); }
      else if(pact==='wl'){ await call('listAction', id, 'whitelist', 'add', name); }
      toast('✅ ' + name); pushActivity(`${name}: ${pact}`); setTimeout(refresh, 800);
    }catch(e){ toastErr(e); }
    finally{ b.disabled = false; }
  });
}

/* ---------------- view: files ---------------- */
let filesCache = null;
const fileEmoji = f => f.dir ? '📁' : /\.jar$/i.test(f.name) ? '☕' : /\.(json|yml|yaml|toml|properties|cfg|conf|txt|md|log)$/i.test(f.name) ? '📄'
  : /\.(zip|tar|gz)$/i.test(f.name) ? '🗜️' : /\.(png|jpg|jpeg|gif|webp)$/i.test(f.name) ? '🖼️' : /\.(dat|mca|nbt)$/i.test(f.name) ? '🌍' : '📦';
const isTextFile = n => /\.(json|yml|yaml|toml|properties|cfg|conf|txt|md|log|xml|ini|sh|bat)$/i.test(n);
const joinRel = (a,b) => a ? a.replace(/\/$/,'') + '/' + b : b;
function vFiles(){
  const s = sel();
  const parts = filesRel ? filesRel.split('/') : [];
  let crumbs = `<button data-crumb="">🏠 ${t('filesRoot')}</button>`;
  parts.forEach((p,i)=>{ crumbs += `<span class="sub">/</span><button data-crumb="${esc(parts.slice(0,i+1).join('/'))}">${esc(p)}</button>`; });
  return `<div class="card glass">
    <div class="row wrap mb">${serverPicker('filesSel')}
      <span class="right row wrap">
        <button class="btn btn-sm" id="btnUpload">${icon('upload',15)} ${t('upload')}</button>
        <button class="btn btn-sm" id="btnNewFile">${icon('plus',15)} ${t('newFile')}</button>
        <button class="btn btn-sm btn-ghost" id="btnOpenFolder">${icon('folder',15)} ${t('openFolder')}</button>
      </span></div>
    <div class="crumbs mb">${crumbs}</div>
    <div id="filesBody"><div class="empty"><span class="spin"></span></div></div>
  </div>`;
}
async function bindFiles(){
  bindPicker('filesSel', () => { filesRel=''; renderAll(); });
  const s = sel(); if(!s) return;
  document.querySelectorAll('[data-crumb]').forEach(b => b.onclick = () => { filesRel = b.dataset.crumb; renderAll(); });
  $('#btnOpenFolder').onclick = async () => { try{ await call('openFolder', s.id, filesRel); }catch(e){ toastErr(e); } };
  $('#btnUpload').onclick = async () => {
    try{ const paths = await call('pickFiles'); if(paths && paths.length){ await call('uploadFiles', s.id, filesRel, paths); toast(t('saved')); renderAll(); } }
    catch(e){ toastErr(e); }
  };
  $('#btnNewFile').onclick = async () => {
    const name = await inputDlg(t('fileName'), 'datei.txt'); if(!name) return;
    const clean = name.trim();
    if(!/^[A-Za-z0-9._-]{1,80}$/.test(clean) || clean.startsWith('.')) return toast(t('invalidValue') + ': ' + t('fileName'), 'err');
    if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(clean)) return toast(t('invalidValue') + ': ' + clean, 'err');
    if((filesCache||[]).some(f => f.name.toLowerCase() === clean.toLowerCase())) return toast(t('fileExists') + ': ' + clean, 'err');
    try{ await call('writeText', s.id, joinRel(filesRel, clean), ''); toast(t('saved')); renderAll(); }catch(e){ toastErr(e); }
  };
  const body = $('#filesBody');
  try{
    filesCache = await call('listFiles', s.id, filesRel) || [];
    const items = [...filesCache].sort((a,b) => (b.dir-a.dir) || a.name.localeCompare(b.name));
    if(!items.length){ body.innerHTML = `<div class="empty"><div class="big">📂</div><p>${t('emptyFolder')}</p></div>`; return; }
    body.innerHTML = `<table class="tbl"><thead><tr><th>${t('name')}</th><th>${t('size')}</th><th>${t('modified')}</th><th style="text-align:right"></th></tr></thead><tbody>` +
      items.map(f => `<tr>
        <td><div class="row"><span class="file-ic">${fileEmoji(f)}</span>
          ${f.dir ? `<button class="btn btn-sm btn-ghost mono" data-open-dir="${esc(f.name)}" style="font-weight:700">${esc(f.name)}/</button>`
                  : `<span class="mono" style="font-weight:650">${esc(f.name)}</span>`}</div></td>
        <td class="sub">${f.dir?'—':fmtBytes(f.size)}</td>
        <td class="sub">${f.mtime ? new Date(f.mtime).toLocaleString(lang==='de'?'de-DE':'en-GB') : '—'}</td>
        <td style="text-align:right;white-space:nowrap">
          ${!f.dir && isTextFile(f.name) ? `<button class="btn btn-sm" data-edit-file="${esc(f.name)}">${icon('editI',14)} ${t('edit')}</button>` : ''}
          <button class="btn btn-sm btn-danger" data-del-file="${esc(f.name)}">${icon('trash',14)}</button>
        </td></tr>`).join('') + '</tbody></table>';
    body.querySelectorAll('[data-open-dir]').forEach(b => b.onclick = () => { filesRel = joinRel(filesRel, b.dataset.openDir); renderAll(); });
    body.querySelectorAll('[data-del-file]').forEach(b => b.onclick = async () => {
      if(!await confirmDlg(t('confirmGeneric'), b.dataset.delFile)) return;
      try{ await call('deleteFile', s.id, joinRel(filesRel, b.dataset.delFile)); toast(t('deleted')); renderAll(); }catch(e){ toastErr(e); }
    });
    body.querySelectorAll('[data-edit-file]').forEach(b => b.onclick = () => editFileDlg(s, joinRel(filesRel, b.dataset.editFile)));
  }catch(e){ body.innerHTML = `<div class="err-box">⛔ ${esc(e.message)}</div>`; }
}
async function editFileDlg(s, rel){
  let text;
  try{ text = await call('readText', s.id, rel); }catch(e){ return toastErr(e); }
  if(typeof text !== 'string') text = (text && text.text) || '';
  $('#modalRoot').innerHTML = `<div class="modal-back"><div class="modal wide">
    <h2>📄 ${esc(rel)}</h2><p class="sub mb">${t('editFile')} • ${esc(s.name)}</p>
    <textarea class="inp" id="editArea" rows="22" spellcheck="false">${esc(text)}</textarea>
    <div class="acts"><button class="btn btn-ghost" id="mCancel">${t('cancel')}</button>
    <button class="btn btn-accent" id="mSave">${icon('check',15)} ${t('save')}</button></div></div></div>`;
  $('#mCancel').onclick = () => $('#modalRoot').innerHTML='';
  $('#mSave').onclick = async () => {
    try{ await call('writeText', s.id, rel, $('#editArea').value); $('#modalRoot').innerHTML=''; toast(t('saved')); }
    catch(e){ toastErr(e); }
  };
}

/* ---------------- views: plugins / mods ---------------- */
function vAddons(kind){ // kind: 'plugins' | 'mods'
  const s = sel();
  const wantTypes = kind==='plugins' ? PLUGIN_TYPES : MOD_TYPES;
  const wrong = s && !wantTypes.includes(s.type);
  return `<div class="row wrap mb">${serverPicker('addonSel')}${s?badge(s):''}
      <span class="chip right">${kind==='plugins'?'📄 Paper / 🟣 Purpur / 🔧 Spigot':'🧵 Fabric / 🧶 Quilt / ⚒️ Forge'} • .jar</span></div>
    ${wrong ? `<div class="warn-banner mb">⚠️ <span>${kind==='plugins'?t('wrongTypePlugins'):t('wrongTypeMods')}</span></div>` : ''}
    <div class="dropzone mb" id="dropZone">
      <div class="big">${kind==='plugins'?'🧩':'🧵'}</div>
      <h3 style="font-size:18px;font-weight:850">${t('dropHere')}</h3>
      <p class="sub" style="margin-top:4px">${t('dropSub')}</p>
    </div>
    <div class="info-banner mb">ℹ️ <span>${t('restartHint')}</span></div>
    <div class="card glass"><h2 class="mb">${t('installed')} <span class="sub" id="addonCount"></span></h2>
      <div id="addonList"><div class="empty"><span class="spin"></span></div></div></div>`;
}
async function bindAddons(kind){
  bindPicker('addonSel');
  const s = sel(); if(!s) return;
  const dir = kind;
  const dz = $('#dropZone');
  const wrongType = !(kind==='plugins' ? PLUGIN_TYPES : MOD_TYPES).includes(s.type);
  const upload = async paths => {
    if(wrongType) return toast(kind==='plugins' ? t('wrongTypePlugins') : t('wrongTypeMods'), 'err');
    const jars = (paths||[]).filter(x => /\.jar$/i.test(x));
    const rejected = (paths||[]).length - jars.length;
    if(rejected) toast(rejected + ' × ' + t('invalidValue') + ' (.jar)', 'err');
    if(!jars.length) return;
    try{ await call('uploadFiles', s.id, dir, jars); toast('✅ ' + jars.length + ' .jar'); pushActivity(`${s.name}: +${jars.length} ${kind}`); renderAll(); }
    catch(e){ toastErr(e); }
  };
  dz.onclick = async () => { try{ await upload(await call('pickFiles')); }catch(e){ toastErr(e); } };
  ['dragenter','dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave','drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => {
    const paths = [...e.dataTransfer.files].map(f => api && api.pathForFile ? api.pathForFile(f) : f.path).filter(Boolean);
    upload(paths);
  });
  const listEl = $('#addonList');
  try{
    const files = (await call('listFiles', s.id, dir) || []).filter(f => !f.dir);
    $('#addonCount').textContent = `(${files.length})`;
    if(!files.length){ listEl.innerHTML = `<div class="empty"><div class="big">📭</div><p>${t('noneInstalled')}</p></div>`; return; }
    listEl.innerHTML = files.map(f => `<div class="list-item">
      <span class="file-ic">${kind==='plugins'?'🧩':'🧵'}</span>
      <div class="grow" style="min-width:0"><b class="mono" style="word-break:break-all">${esc(f.name)}</b>
      <div class="sub">${fmtBytes(f.size)}${f.mtime?' • '+new Date(f.mtime).toLocaleDateString(lang==='de'?'de-DE':'en-GB'):''}</div></div>
      <button class="btn btn-sm btn-danger" data-del-addon="${esc(f.name)}">${icon('trash',14)} ${t('del')}</button></div>`).join('');
    listEl.querySelectorAll('[data-del-addon]').forEach(b => b.onclick = async () => {
      if(!await confirmDlg(t('confirmGeneric'), b.dataset.delAddon)) return;
      try{ await call('deleteFile', s.id, joinRel(dir, b.dataset.delAddon)); toast(t('deleted')); renderAll(); }catch(e){ toastErr(e); }
    });
  }catch(e){ listEl.innerHTML = `<div class="err-box">⛔ ${esc(e.message)}</div>`; }
}

/* ---------------- views: worlds / backups ---------------- */
function vWorlds(){
  return `<div class="row wrap mb">${serverPicker('worldSel')}</div>
    <p class="sub mb">🌍 ${t('worldsSub')}</p>
    <div id="worldList"><div class="card glass empty"><span class="spin"></span></div></div>`;
}
async function bindWorlds(){
  bindPicker('worldSel');
  const s = sel(); if(!s) return;
  const el = $('#worldList');
  try{
    const worlds = await call('listWorlds', s.id) || [];
    if(!worlds.length){ el.innerHTML = `<div class="card glass empty"><div class="big">🌍</div><p>${t('noWorlds')}</p></div>`; return; }
    el.innerHTML = `<div class="grid g3">` + worlds.map(w => {
      const name = typeof w==='string'?w:w.name, size = typeof w==='object'?w.size:null;
      const emoji = /nether/i.test(name)?'🔥':/end/i.test(name)?'🌌':'🌍';
      return `<div class="card glass"><div class="row"><span style="font-size:34px">${emoji}</span>
        <div class="grow"><b class="mono" style="font-size:16px">${esc(name)}</b>
        <div class="sub">${size!=null?fmtBytes(size):esc(s.name)}</div></div></div>
        <button class="btn btn-danger mt" style="width:100%" data-del-world="${esc(name)}" ${isUp(s)||isBusy(s)?'disabled':''}>${icon('trash',15)} ${t('del')}</button></div>`;
    }).join('') + '</div>';
    el.querySelectorAll('[data-del-world]').forEach(b => b.onclick = async () => {
      if(!await confirmDlg(t('confirmGeneric'), b.dataset.delWorld + ' — ' + t('worldDelWarn'))) return;
      try{ await call('deleteWorld', s.id, b.dataset.delWorld); toast(t('deleted')); renderAll(); }catch(e){ toastErr(e); }
    });
  }catch(e){ el.innerHTML = `<div class="card glass"><div class="err-box">⛔ ${esc(e.message)}</div></div>`; }
}
function vBackups(){
  return `<div class="row wrap mb">${serverPicker('backupSel')}
    <button class="btn btn-accent right" id="btnBackup">${icon('backups',16)} ${t('createBackup')}</button></div>
    <p class="sub mb">💾 ${t('backupsSub')}</p>
    <div id="backupList"><div class="card glass empty"><span class="spin"></span></div></div>`;
}
async function bindBackups(){
  bindPicker('backupSel');
  const s = sel(); if(!s) return;
  $('#btnBackup').onclick = async ev => {
    ev.currentTarget.disabled = true; ev.currentTarget.innerHTML = '<span class="spin"></span>';
    try{ await call('createBackup', s.id); toast(t('backupCreated')); pushActivity(`${s.name}: ${t('backupCreated')}`); renderAll(); }
    catch(e){ toastErr(e); renderAll(); }
  };
  const el = $('#backupList');
  try{
    const list = await call('listBackups', s.id) || [];
    if(!list.length){ el.innerHTML = `<div class="card glass empty"><div class="big">💾</div><p>${t('noBackups')}</p></div>`; return; }
    el.innerHTML = `<div class="card glass">` + list.map(b => {
      const name = typeof b==='string'?b:b.name, size = typeof b==='object'?b.size:null, mt2 = typeof b==='object'?b.mtime:null;
      return `<div class="list-item"><span class="file-ic">💾</span>
        <div class="grow" style="min-width:0"><b class="mono" style="word-break:break-all">${esc(name)}</b>
        <div class="sub">${size!=null?fmtBytes(size):''}${mt2?' • '+new Date(mt2).toLocaleString(lang==='de'?'de-DE':'en-GB'):''}</div></div>
        <button class="btn btn-sm btn-restart" data-restore="${esc(name)}" ${isUp(s)||isBusy(s)?'disabled':''}>↩️ ${t('restore')}</button>
        <button class="btn btn-sm btn-danger" data-del-backup="${esc(name)}">${icon('trash',14)} ${t('del')}</button></div>`;
    }).join('') + '</div>';
    el.querySelectorAll('[data-restore]').forEach(b => b.onclick = async () => {
      if(!await confirmDlg(t('restore')+'?', b.dataset.restore + ' — ' + t('restoreWarn') + ' ' + t('safetyBackup'), t('restore'))) return;
      try{ await call('restoreBackup', s.id, b.dataset.restore); toast(t('backupRestored')); refresh(); }catch(e){ toastErr(e); }
    });
    el.querySelectorAll('[data-del-backup]').forEach(b => b.onclick = async () => {
      if(!await confirmDlg(t('confirmGeneric'), b.dataset.delBackup)) return;
      try{ await call('deleteBackup', s.id, b.dataset.delBackup); toast(t('deleted')); renderAll(); }catch(e){ toastErr(e); }
    });
  }catch(e){ el.innerHTML = `<div class="card glass"><div class="err-box">⛔ ${esc(e.message)}</div></div>`; }
}

/* ---------------- view: schedules ---------------- */
function vSchedules(){
  return `<p class="sub mb">⏰ ${t('schedulesSub')}</p>
  <div class="card glass mb"><h2 class="mb">➕ ${t('newSchedule')}</h2>
    <div class="form-grid sched-grid">
      <div><label class="f">${t('servers')}</label>${serverPicker('schedSel')}</div>
      <div><label class="f">${t('time')}</label><input class="inp" id="schTime" type="time" value="04:00"></div>
      <div><label class="f">${t('action')}</label><select class="inp" id="schAction">
        <option value="restart">${t('act_restart')}</option><option value="backup">${t('act_backup')}</option>
        <option value="start">${t('act_start')}</option><option value="stop">${t('act_stop')}</option>
        <option value="command">${t('act_command')}</option></select></div>
      <div><label class="f">${t('command')}</label><input class="inp mono" id="schCmd" placeholder="say Neustart in 5 Minuten"></div>
    </div>
    <button class="btn btn-accent mt" id="btnAddSched">${icon('plus',15)} ${t('add')}</button></div>
  <div id="schedList"><div class="card glass empty"><span class="spin"></span></div></div>`;
}
async function bindSchedules(){
  bindPicker('schedSel', () => {});
  $('#btnAddSched').onclick = async () => {
    const s = sel(); if(!s) return toast(t('noServerSel'), 'err');
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test($('#schTime').value)) return toast(t('invalidValue') + ': ' + t('time'), 'err');
    if($('#schAction').value === 'command' && !$('#schCmd').value.trim())
      return toast(t('invalidValue') + ': ' + t('command'), 'err');
    try{
      await call('saveSchedule', {serverId:s.id, time:$('#schTime').value || '04:00',
        action:$('#schAction').value, command:$('#schCmd').value.trim(), enabled:true});
      toast(t('scheduleSaved')); renderAll();
    }catch(e){ toastErr(e); }
  };
  const el = $('#schedList');
  try{
    const list = await call('getSchedules') || [];
    if(!list.length){ el.innerHTML = `<div class="card glass empty"><div class="big">⏰</div><p>${t('noSchedules')}</p></div>`; return; }
    const actEmoji = {restart:'🔄',backup:'💾',start:'▶️',stop:'⏹️',command:'💻'};
    el.innerHTML = `<div class="card glass">` + list.map(sc => {
      const s = srv(sc.serverId);
      return `<div class="list-item"><span class="file-ic">${actEmoji[sc.action]||'⏰'}</span>
        <div class="grow"><b class="mono" style="font-size:17px">${esc(sc.time)}</b>
          <span class="chip" style="margin-left:8px">${t('act_'+sc.action)}</span>
          <div class="sub">🖥️ ${esc(s?s.name:sc.serverId)}${sc.command?' • <span class="mono">'+esc(sc.command)+'</span>':''}</div></div>
        <label class="switch" title="${t('enabled')}"><input type="checkbox" data-sched-toggle="${esc(sc.id)}" ${sc.enabled?'checked':''}><span class="tr"></span></label>
        <button class="btn btn-sm btn-danger" data-sched-del="${esc(sc.id)}">${icon('trash',14)}</button></div>`;
    }).join('') + '</div>';
    el.querySelectorAll('[data-sched-toggle]').forEach(cb => cb.onchange = async () => {
      const sc = list.find(x => String(x.id) === cb.dataset.schedToggle);
      try{ await call('saveSchedule', Object.assign({}, sc, {enabled:cb.checked})); toast(t('saved')); }
      catch(e){ toastErr(e); renderAll(); }
    });
    el.querySelectorAll('[data-sched-del]').forEach(b => b.onclick = async () => {
      if(!await confirmDlg(t('confirmGeneric'), '')) return;
      try{ await call('deleteSchedule', b.dataset.schedDel); toast(t('deleted')); renderAll(); }catch(e){ toastErr(e); }
    });
  }catch(e){ el.innerHTML = `<div class="card glass"><div class="err-box">⛔ ${esc(e.message)}</div></div>`; }
}

/* ---------------- view: network ---------------- */
function vNetwork(){
  const n = S.network || {port:25577,running:false,members:[]};
  const members = S.servers.filter(s => s.network || (n.members||[]).includes(s.id));
  const addr = `localhost:${n.port}`, lanAddr = S.lanIp ? `${S.lanIp}:${n.port}` : null;
  return `<p class="sub mb">🌐 ${t('networkSub')}</p>
  <div class="grid g-main">
    <div class="card glass">
      <div class="row wrap"><h2>🌐 Velocity Proxy</h2>
        <span class="badge ${['running','starting','stopping','error'].includes(n.status)?n.status:(n.running?'running':'stopped')} right"><span class="dot"></span>${t('status_'+(['running','starting','stopping','error'].includes(n.status)?n.status:(n.running?'running':'stopped')))}</span></div>
      <div class="ip-box">
        <div class="sub" style="margin-bottom:5px;font-weight:700">📡 ${t('connectVia')}</div>
        <div class="ip-row"><span class="k">${t('local')}</span><span class="v">${addr}</span>
          <button class="btn btn-sm btn-ghost copy-btn" data-copy="${esc(addr)}">${icon('copy',14)} ${t('copy')}</button></div>
        ${lanAddr ? `<div class="ip-row"><span class="k">${t('lan')}</span><span class="v lan">${lanAddr}</span>
          <button class="btn btn-sm btn-ghost copy-btn" data-copy="${esc(lanAddr)}">${icon('copy',14)} ${t('copy')}</button></div>` : ''}
        ${S.publicIp ? `<div class="ip-row"><span class="k">${t('pub')}</span><span class="v pub">${esc(S.publicIp)}:${esc(n.port)}</span>
          <button class="btn btn-sm btn-ghost copy-btn" data-copy="${esc(S.publicIp)}:${esc(n.port)}">${icon('copy',14)} ${t('copy')}</button></div>` : ''}
      </div>
      <div class="row wrap mt">
        <div><label class="f">${t('proxyPort')}</label>
          <input class="inp mono" id="netPort" type="number" min="1024" max="65535" value="${n.port}" style="width:140px" ${n.running?'disabled':''}></div>
        <button class="btn btn-ghost" id="btnNetPort" style="align-self:flex-end" ${n.running?'disabled':''}>${t('save')}</button>
        <span class="right row">
          <button class="btn btn-start" id="btnNetStart" ${(n.running||n.status==='starting'||n.status==='stopping')||!members.length?'disabled':''}>${icon('play',16)} ${t('startProxy')}</button>
          <button class="btn btn-stop" id="btnNetStop" ${!(n.running||n.status==='starting')?'disabled':''}>${icon('stopI',16)} ${t('stopProxy')}</button>
        </span>
      </div>
      ${!members.length ? `<div class="warn-banner mt">⚠️ ${t('noMembers')}</div>` : ''}
      <div class="info-banner mt">💡 <span>${t('serverCmdHint')}: ${members.length ? members.map(m=>`<b class="mono">/server ${esc(m.id)}</b>`).join(' • ') : '<b class="mono">/server &lt;id&gt;</b>'} — ${t('memberHint')}</span></div>
      ${(n.log && n.log.length) ? `<div class="mt"><label class="f">Velocity-Log</label>
        <div style="max-height:190px;overflow-y:auto;padding:10px 13px;background:rgba(3,5,16,.72);border-radius:12px;
          font-family:Consolas,monospace;font-size:12px;line-height:1.55;user-select:text">${logHtml(n.log)}</div></div>` : ''}
    </div>
    <div class="card glass">
      <h2 class="mb">${t('members')}</h2>
      <div class="net-diagram">
        <div class="net-node" style="border-color:rgba(103,232,249,.6);background:rgba(34,211,238,.13);color:#a5f3fc">🌐 Proxy • Velocity :${n.port}</div>
        <svg class="net-lines" viewBox="0 0 400 34" preserveAspectRatio="none">
          ${members.map((m,i)=>{ const x = members.length===1?200:40+i*(320/Math.max(1,members.length-1));
            return `<path d="M200 0 C200 18 ${x} 16 ${x} 34" fill="none" stroke="${m.status==='running'?'#4ade80':'#64748b'}" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/>`; }).join('')}
        </svg>
        <div class="net-members">${members.length ? members.map(m =>
          `<div class="net-node" style="border-color:${m.status==='running'?'rgba(74,222,128,.65)':'rgba(148,163,200,.4)'};background:${m.status==='running'?'rgba(34,197,94,.14)':'rgba(100,116,160,.12)'}">
            ${typeEmoji(m.type)} ${esc(m.name)}<div class="sub" style="font-weight:600">:${m.port} • ${t('status_'+m.status)}</div></div>`).join('')
          : `<span class="sub">—</span>`}</div>
      </div>
      <div class="mt">${S.servers.length ? S.servers.map(s => `
        <div class="toggle-row" style="margin-bottom:9px">
          <div><div class="tt">${typeEmoji(s.type)} ${esc(s.name)}</div>
          <div class="ts">${typeLabel(s.type)} ${esc(s.version||'')} • :${s.port} • ${t('status_'+s.status)}${!NETWORK_TYPES.includes(s.type)?' • nur Paper/Purpur / Paper/Purpur only':''}<br><span class="mono">/server ${esc(s.id)}</span></div></div>
          <label class="switch"><input type="checkbox" data-member="${esc(s.id)}" ${s.network||(n.members||[]).includes(s.id)?'checked':''} ${!NETWORK_TYPES.includes(s.type)?'disabled':''}><span class="tr"></span></label>
        </div>`).join('') : `<p class="sub">${t('noServers')}</p>`}</div>
    </div>
  </div>`;
}
function bindNetwork(){
  const n = S.network || {};
  const start = $('#btnNetStart'), stop = $('#btnNetStop');
  if(start) start.onclick = async ev => { ev.currentTarget.disabled = true; try{ await call('startNetwork'); toast('🌐 Velocity ' + t('started')); pushActivity('Velocity: ' + t('started')); refresh(); }catch(e){ toastErr(e); } };
  if(stop) stop.onclick = async ev => { ev.currentTarget.disabled = true; try{ await call('stopNetwork'); toast('🌐 Velocity ' + t('stopping')); refresh(); }catch(e){ toastErr(e); } };
  const savePort = $('#btnNetPort');
  if(savePort) savePort.onclick = async () => {
    const port = +$('#netPort').value;
    if(!validPort(port)) return toast(t('invalidPort'), 'err');
    if(S.servers.some(x => x.port === port)) return toast(t('portTaken'), 'err');
    try{ await call('updateNetwork', {port}); toast(t('saved')); await refresh(); renderAll(); }catch(e){ toastErr(e); }
  };
  document.querySelectorAll('[data-member]').forEach(cb => cb.onchange = async () => {
    try{ await call('setNetworkMember', cb.dataset.member, cb.checked); toast(t('saved')); await refresh(); renderAll(); }
    catch(e){ toastErr(e); renderAll(); }
  });
}

/* ---------------- view: lists ---------------- */
function vLists(){
  const col = (kind, title, emoji) => `<div class="card glass">
    <h2 class="mb">${emoji} ${title}</h2>
    <div class="row mb"><input class="inp" id="listIn-${kind}" placeholder="${t('playerName')}">
      <button class="btn btn-accent" data-list-add="${kind}">${icon('plus',15)} ${t('add')}</button></div>
    <div id="listBody-${kind}"><div class="empty"><span class="spin"></span></div></div></div>`;
  return `<div class="row wrap mb">${serverPicker('listsSel')}</div>
    <p class="sub mb">🛡️ ${t('listHint')}</p>
    <div class="grid g3">${col('whitelist',t('whitelistT'),'✅')}${col('ban',t('bansT'),'🔨')}${col('op',t('opsT'),'⭐')}</div>`;
}
async function bindLists(){
  bindPicker('listsSel');
  const s = sel(); if(!s) return;
  const fill = (kind, names) => {
    const el = $('#listBody-' + kind); if(!el) return;
    el.innerHTML = names && names.length ? names.map((n,i) => {
      const name = typeof n==='string'?n:(n.name||String(n));
      return `<div class="list-item"><div class="player-ava" style="width:36px;height:36px;flex-basis:36px;font-size:13px;background:${AVA_COLORS[i%AVA_COLORS.length]}">${esc(name.slice(0,2).toUpperCase())}</div>
        <b class="grow">${esc(name)}</b>
        <button class="btn btn-sm btn-danger" data-list-del="${kind}" data-name="${esc(name)}">${icon('trash',14)} ${t('remove')}</button></div>`;
    }).join('') : `<p class="sub" style="text-align:center;padding:14px 0">${t('listEmpty')}</p>`;
    el.querySelectorAll('[data-list-del]').forEach(b => b.onclick = async () => {
      try{ await call('listAction', s.id, b.dataset.listDel, 'remove', b.dataset.name); toast(t('deleted')); renderAll(); }
      catch(e){ toastErr(e); }
    });
  };
  try{
    const lists = await call('getLists', s.id) || {};
    if(view!=='lists' || !sel() || sel().id!==s.id) return;
    fill('whitelist', lists.whitelist); fill('ban', lists.bans); fill('op', lists.ops);
  }catch(e){ ['whitelist','ban','op'].forEach(k => { const el=$('#listBody-'+k);
    if(el) el.innerHTML = `<div class="err-box">⛔ ${esc(e.message)}</div>`; }); }
  document.querySelectorAll('[data-list-add]').forEach(b => b.onclick = async () => {
    const kind = b.dataset.listAdd, input = $('#listIn-' + kind), name = input.value.trim();
    if(!validPlayer(name)) return toast(t('invalidName'), 'err');
    b.disabled = true;
    try{ await call('listAction', s.id, kind, 'add', name); toast('✅ ' + name); renderAll(); }catch(e){ toastErr(e); b.disabled=false; }
  });
  ['whitelist','ban','op'].forEach(k => { const i = $('#listIn-'+k);
    if(i) i.onkeydown = e => { if(e.key==='Enter') document.querySelector(`[data-list-add="${k}"]`).click(); }; });
}

/* ---------------- view: logs ---------------- */
function vLogs(){
  return `<div class="row wrap mb">${serverPicker('logsSel')}
    <span class="right row">
      <input class="inp" id="logSearch" placeholder="🔎 ${t('logSearch')}" style="width:240px" value="${esc(logFilter)}">
      <button class="btn btn-ghost" id="btnCopyLog">${icon('copy',15)} ${t('exportLog')}</button>
    </span></div>
  <div class="card glass" style="padding:0;overflow:hidden">
    <div class="console-head"><span class="sub" style="font-weight:700">📜 ESMC-Log</span>
      <span class="chip right" id="logCount"></span></div>
    <div id="logView" style="max-height:calc(100vh - 330px);min-height:340px;overflow-y:auto;padding:14px 17px;background:rgba(3,5,16,.72);
      font-family:Consolas,'Cascadia Mono',monospace;font-size:12.8px;line-height:1.62;user-select:text">
      <div class="empty"><span class="spin"></span></div></div>
  </div>`;
}
async function bindLogs(){
  bindPicker('logsSel');
  const s = sel(); if(!s) return;
  let lines = logsCache[s.id];
  if(!lines){ try{ lines = logsCache[s.id] = await call('getLog', s.id) || []; }catch(e){ lines = []; }
    if(view!=='logs' || !sel() || sel().id!==s.id) return; }
  const paint = () => {
    const el = $('#logView'); if(!el) return;
    const f = logFilter.toLowerCase();
    const shown = f ? lines.filter(l => l.toLowerCase().includes(f)) : lines;
    el.innerHTML = shown.length ? logHtml(shown) : `<div class="empty"><div class="big">📜</div><p>${t('noLogs')}</p></div>`;
    $('#logCount').textContent = shown.length + ' ' + t('lines');
    return shown;
  };
  paint();
  const lv = $('#logView'); if(lv) lv.scrollTop = lv.scrollHeight;
  $('#logSearch').oninput = e => { logFilter = e.target.value; paint(); };
  $('#btnCopyLog').onclick = () => { const f = logFilter.toLowerCase();
    copyAddr((f ? lines.filter(l => l.toLowerCase().includes(f)) : lines).join('\n')); };
}

/* ---------------- view: metrics + charts ---------------- */
function drawChart(canvas, data, color, maxVal, unit){
  if(!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight || 150;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle = 'rgba(148,180,255,.14)'; ctx.lineWidth = 1;
  ctx.fillStyle = 'rgba(167,179,214,.85)'; ctx.font = '10.5px Consolas,monospace';
  for(let i=0;i<=4;i++){ const y = 8 + (h-26)*i/4;
    ctx.beginPath(); ctx.moveTo(38,y); ctx.lineTo(w-6,y); ctx.stroke();
    ctx.fillText(Math.round(maxVal*(1-i/4)) + unit, 2, y+3); }
  if(!data || data.length < 2){
    ctx.fillStyle = 'rgba(167,179,214,.7)'; ctx.font = '12px "Segoe UI",sans-serif';
    ctx.fillText('…', w/2, h/2); return;
  }
  const px = i => 38 + (w-46) * i/(data.length-1);
  const py = v => 8 + (h-26) * (1 - Math.min(1, v/maxVal));
  const grad = ctx.createLinearGradient(0,0,0,h);
  grad.addColorStop(0, color + 'aa'); grad.addColorStop(1, color + '08');
  ctx.beginPath(); data.forEach((v,i)=> i?ctx.lineTo(px(i),py(v)):ctx.moveTo(px(i),py(v)));
  ctx.lineTo(px(data.length-1), h-18); ctx.lineTo(px(0), h-18); ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.beginPath(); data.forEach((v,i)=> i?ctx.lineTo(px(i),py(v)):ctx.moveTo(px(i),py(v)));
  ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  ctx.shadowColor = color; ctx.shadowBlur = 9; ctx.stroke(); ctx.shadowBlur = 0;
  const lv = data[data.length-1];
  ctx.beginPath(); ctx.arc(px(data.length-1), py(lv), 4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
}
function vMetrics(){
  if(!S.servers.length) return emptyServers();
  return `<p class="sub mb">📈 ${t('metricsSub')}</p><div class="grid g2">` + S.servers.map(s => `
    <div class="card glass">
      <div class="row"><div class="srv-ava" style="width:42px;height:42px;flex-basis:42px;font-size:21px">${typeEmoji(s.type)}</div>
        <div class="grow"><b style="font-size:16.5px">${esc(s.name)}</b>
        <div class="sub">${typeLabel(s.type)} ${esc(s.version||'')} • ${t('uptime')}: ${fmtUp(s.uptime)}</div></div>${badge(s)}</div>
      <div class="row mt"><b>CPU</b><span class="right t-cyan mono" style="font-weight:850;font-size:17px">${Math.round(s.cpu||0)}%</span></div>
      <canvas class="chart" data-chart-cpu="${esc(s.id)}"></canvas>
      <div class="row mt"><b>RAM</b><span class="right t-purple mono" style="font-weight:850;font-size:17px">${fmtMB(s.memMB||0)} / ${fmtMB(s.ram||0)}</span></div>
      <canvas class="chart" data-chart-mem="${esc(s.id)}"></canvas>
      <div class="bar purple"><i style="width:${s.ram?Math.min(100,(s.memMB||0)/s.ram*100):0}%"></i></div>
    </div>`).join('') + '</div>';
}
function paintMetrics(){
  S.servers.forEach(s => {
    const hist = metricsHist[s.id] || {cpu:[],mem:[]};
    drawChart(document.querySelector(`[data-chart-cpu="${esc(s.id)}"]`), hist.cpu, '#22d3ee', 100, '%');
    drawChart(document.querySelector(`[data-chart-mem="${esc(s.id)}"]`), hist.mem, '#c084fc', Math.max(512, s.ram||0), '');
  });
}
function paintOverviewCharts(){
  const first = S.servers.find(s=>s.status==='running') || S.servers[0];
  if(!first) return;
  const hist = metricsHist[first.id] || {cpu:[],mem:[]};
  drawChart($('#ovCpu'), hist.cpu, '#22d3ee', 100, '%');
  drawChart($('#ovMem'), hist.mem, '#c084fc', Math.max(512, first.ram||0), '');
}

/* ---------------- views: design / language / settings ---------------- */
function vDesign(){
  const st = S.settings;
  const slider = (id,label,min,max,step,val,unit) => `<div class="slider-row">
    <label class="f" style="margin:0">${label}</label>
    <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
    <span class="sv" id="${id}Val">${val}${unit}</span></div>`;
  return `<div class="grid g-main">
    <div class="card glass"><h2 class="mb">🎨 ${t('theme')}</h2>
      <div class="theme-grid">${THEMES.map(th => `
        <div class="theme-card ${st.bg===th.id?'sel':''}" data-theme="${th.id}">
          <div class="theme-prev" style="background:${th.prev}"></div>
          <div class="tn">${st.bg===th.id?'✅ ':''}${th.name}</div></div>`).join('')}</div>
      <h3 class="mt mb">${t('accent')}</h3>
      <div class="swatches">${ACCENTS.map(c =>
        `<div class="swatch ${(st.accent||'').toLowerCase()===c?'sel':''}" data-accent="${c}" title="${c}"
          style="background:linear-gradient(135deg,${c},${c}99);color:${c}"></div>`).join('')}</div>
    </div>
    <div>
      <div class="card glass mb"><h2 class="mb">🪟 ${t('design')}</h2>
        ${slider('dBlur', t('blur'), 0, 40, 1, st.blur ?? 18, 'px')}
        ${slider('dAlpha', t('transparency'), 25, 92, 1, Math.round((st.transparency ?? .58)*100), '%')}
        ${slider('dFont', t('fontSize'), 12, 18, 1, st.fontSize ?? 14, 'px')}
      </div>
      <div class="card glass"><h2 class="mb">🖼️ ${t('bgImage')}</h2>
        <p class="sub mb">${t('bgHint')}</p>
        ${st.bgImage && window._bgUrl ? `<img src="${esc(window._bgUrl)}" style="width:100%;height:150px;object-fit:cover;border-radius:13px;border:1px solid var(--border)" class="mb">` : ''}
        <div class="row wrap">
          <button class="btn btn-accent" id="btnPickBg">${icon('upload',15)} ${t('chooseBg')}</button>
          ${st.bgImage ? `<button class="btn btn-danger" id="btnRemoveBg">${icon('trash',15)} ${t('removeBg')}</button>` : ''}
        </div></div>
    </div></div>`;
}
function bindDesign(){
  document.querySelectorAll('[data-theme]').forEach(c => c.onclick = async () => {
    const th = THEMES.find(x=>x.id===c.dataset.theme);
    await saveSettings({bg:th.id, accent:th.a}); toast('🎨 ' + th.name); renderAll();
  });
  document.querySelectorAll('[data-accent]').forEach(c => c.onclick = async () => {
    await saveSettings({accent:c.dataset.accent}); renderAll();
  });
  const bind = (id, fn, fmt) => { const el = $('#'+id); if(!el) return;
    const paint = () => { el.style.setProperty('--fill', ((el.value-el.min)/(el.max-el.min)*100)+'%');
      $('#'+id+'Val').textContent = fmt(+el.value); };
    el.oninput = () => { paint(); fn(+el.value, false); };
    el.onchange = () => fn(+el.value, true);
    paint(); };
  bind('dBlur', (v,save) => { S.settings.blur=v; applySettings(); if(save) saveSettings({blur:v}); }, v=>v+'px');
  bind('dAlpha', (v,save) => { S.settings.transparency=v/100; applySettings(); if(save) saveSettings({transparency:v/100}); }, v=>v+'%');
  bind('dFont', (v,save) => { S.settings.fontSize=v; applySettings(); if(save) saveSettings({fontSize:v}); }, v=>v+'px');
  $('#btnPickBg').onclick = async () => {
    try{ const url = await call('pickBackground');
      if(url){ window._bgUrl = url; await saveSettings({bgImage:url}); toast(t('designSaved')); renderAll(); } }
    catch(e){ toastErr(e); }
  };
  const rm = $('#btnRemoveBg');
  if(rm) rm.onclick = async () => { window._bgUrl = null; await saveSettings({bgImage:null}); toast(t('designSaved')); renderAll(); };
}
function vLanguage(){
  const card = (code, flag, name, sub) => `<div class="type-card ${lang===code?'sel':''}" data-set-lang="${code}" style="padding:34px 20px">
    <div class="tic" style="font-size:52px">${flag}</div><h3 style="font-size:20px">${name}</h3><p>${sub}</p>
    ${lang===code?'<div class="mt"><span class="badge running"><span class="dot"></span>✓</span></div>':''}</div>`;
  return `<div style="max-width:760px;margin:30px auto">
    <div class="grid g2">${card('de','🇩🇪','Deutsch','Oberfläche auf Deutsch')}${card('en','🇬🇧','English','Interface in English')}</div>
    <p class="sub" style="text-align:center;margin-top:18px">🌐 ${t('langHint')}</p></div>`;
}
function bindLanguage(){
  document.querySelectorAll('[data-set-lang]').forEach(c => c.onclick = async () => {
    await saveSettings({lang:c.dataset.setLang}); renderAll();
  });
}
function vSettings(){
  const s = sel();
  return `<div class="grid g-main">
    <div class="card glass"><h2 class="mb">⚙️ ${t('editServer')}</h2>
      ${S.servers.length ? `
      <div class="mb">${serverPicker('setSel')}</div>
      <div class="form-grid">
        <div><label class="f">${t('srvName')}</label><input class="inp" id="eName" value="${esc(s.name)}"></div>
        <div><label class="f">${t('port')}</label><input class="inp" id="ePort" type="number" min="1024" max="65535" value="${s.port}"></div>
        <div style="grid-column:1/-1"><label class="f">${t('ramAlloc')}: <span class="t-cyan mono" id="eRamVal">${fmtMB(s.ram||4096)}</span></label>
          <input type="range" id="eRam" min="512" max="${Math.max(16384, s.ram||4096)}" step="512" value="${s.ram||4096}">
          <div class="row sub"><span>512 MB</span><span class="right">${fmtMB(Math.max(16384, s.ram||4096))}</span></div></div>
        <div><label class="f">${t('maxPlayers')}</label><input class="inp" id="eMax" type="number" min="1" max="1000" value="${s.maxPlayers||20}"></div>
        <div><label class="f">${t('motd')}</label><input class="inp" id="eMotd" value="${esc(s.motd||'')}"></div>
        <div><label class="f">${t('chooseType')}</label><select class="inp" id="eType">
          ${['paper','purpur','spigot','fabric','quilt','forge','vanilla'].map(ty=>`<option value="${ty}" ${s.type===ty?'selected':''}>${typeLabel(ty)}</option>`).join('')}</select></div>
        <div><label class="f">${t('mcVersion')}</label><input class="inp mono" id="eVersion" value="${esc(s.version||'')}" placeholder="1.21.4"></div>
        <div><label class="f">${t('gamemode')}</label><select class="inp" id="eMode">
          ${['survival','creative','adventure','spectator'].map(m=>`<option value="${m}" ${s.gamemode===m?'selected':''}>${t(m)}</option>`).join('')}</select></div>
        <div><label class="f">${t('difficulty')}</label><select class="inp" id="eDiff">
          ${['peaceful','easy','normal','hard'].map(m=>`<option value="${m}" ${s.difficulty===m?'selected':''}>${t(m)}</option>`).join('')}</select></div>
        <div><label class="f">View-Distance</label><input class="inp" id="eView" type="number" min="2" max="32" value="${s.viewDistance||8}"></div>
      </div>
      <div class="grid g2 mt">
        ${[['eWhitelist',t('whitelist'),s.whitelist],['eOnline',t('onlineMode'),s.onlineMode!==false],
           ['ePvp',t('pvp'),s.pvp!==false],['eNetwork','🌐 '+t('joinNetwork'),s.network]].map(([id2,title,on])=>
          `<div class="toggle-row"><div><div class="tt">${title}</div></div>
           <label class="switch"><input type="checkbox" id="${id2}" ${on?'checked':''}><span class="tr"></span></label></div>`).join('')}
      </div>
      <p class="sub mt">ℹ️ ${t('editHint')}</p>
      <div class="row mt wrap">
        <button class="btn btn-accent" id="btnSaveServer">${icon('check',15)} ${t('save')}</button>
        <button class="btn btn-ghost" id="btnOpenSrvFolder">${icon('folder',15)} ${t('openFolder')}</button>
        <button class="btn btn-danger right" data-act="delete" data-id="${esc(s.id)}" ${isUp(s)||isBusy(s)?'disabled':''}>${icon('trash',15)} ${t('del')}</button>
      </div>` : `<p class="sub">${t('noServers')}</p>`}
    </div>
    <div>
      <div class="card glass mb"><h2 class="mb">🌸 ${t('appInfo')}</h2>
        <p class="sub" style="line-height:1.6">${t('appInfoText')}</p>
        <div class="mt">
          <div class="ip-row"><span class="k">Java</span><span class="v" style="font-size:14px">${S.java?.found?('☕ '+esc(S.java.version||'')):('⚠️ '+t('javaMissing'))}</span></div>
          <div class="ip-row"><span class="k">LAN-IP</span><span class="v lan" style="font-size:14px">${esc(S.lanIp||t('unknown'))}</span></div>
          <div class="ip-row"><span class="k">${t('publicIp')}</span><span class="v pub" style="font-size:14px">${esc(S.publicIp||t('unknown'))}</span></div>
          ${S.dataDir ? `<div class="ip-row"><span class="k">Daten / Data</span><span class="v" style="font-size:12px;word-break:break-all">${esc(S.dataDir)}</span></div>` : ''}
        </div></div>
      <div class="card glass"><h2 class="mb">📚 Links</h2>
        <div class="grid">
          <button class="btn btn-ghost" data-ext="https://docs.papermc.io">${icon('ext',15)} ${t('docs')}</button>
          <button class="btn btn-ghost" data-ext="https://docs.fabricmc.net">${icon('ext',15)} ${t('fabricDocs')}</button>
          <button class="btn btn-ghost" data-ext="https://docs.papermc.io/velocity">${icon('ext',15)} ${t('velocityDocs')}</button>
          <button class="btn btn-ghost" data-nav-go="design">${icon('design',15)} ${t('design')}</button>
          <button class="btn btn-ghost" data-nav-go="language">${icon('language',15)} ${t('language')}</button>
        </div></div>
    </div></div>`;
}
function bindSettings(){
  bindPicker('setSel');
  const s = sel(); if(!s) return;
  const ram = $('#eRam');
  if(ram){ const paint = () => { ram.style.setProperty('--fill', ((ram.value-512)/(16384-512)*100)+'%');
    $('#eRamVal').textContent = fmtMB(+ram.value); }; ram.oninput = paint; paint(); }
  const save = $('#btnSaveServer');
  if(save) save.onclick = async () => {
    const port = +$('#ePort').value;
    if(!validPort(port)) return toast(t('invalidPort'), 'err');
    if(!$('#eName').value.trim()) return toast(t('nameRequired'), 'err');
    const maxP = +$('#eMax').value;
    if(!Number.isInteger(maxP) || maxP < 1 || maxP > 1000) return toast(t('invalidValue') + ': ' + t('maxPlayers'), 'err');
    if(S.servers.some(x => x.id!==s.id && x.port===port) || port === (S.network||{}).port) return toast(t('portTaken'), 'err');
    try{
      if(!/^\d+\.\d+(\.\d+)?$/.test($('#eVersion').value.trim())) return toast(t('invalidValue') + ': ' + t('mcVersion'), 'err');
      await call('updateServer', s.id, {name:$('#eName').value.trim(), port,
        ram:+$('#eRam').value, maxPlayers:maxP, motd:$('#eMotd').value.trim(),
        type:$('#eType').value, version:$('#eVersion').value.trim(),
        gamemode:$('#eMode').value, difficulty:$('#eDiff').value,
        viewDistance:+$('#eView').value, whitelist:$('#eWhitelist').checked,
        onlineMode:$('#eOnline').checked, pvp:$('#ePvp').checked,
        network:$('#eNetwork').checked && NETWORK_TYPES.includes($('#eType').value)});
      toast(t('saved')); await refresh();
    }catch(e){ toastErr(e); }
  };
  const open = $('#btnOpenSrvFolder');
  if(open) open.onclick = async () => { try{ await call('openFolder', s.id, ''); }catch(e){ toastErr(e); } };
}

/* ---------------- render dispatch ---------------- */
const VIEWS = {
  overview:  [vOverview, () => paintOverviewCharts()],
  servers:   [vServers, null],
  create:    [vCreate, bindCreate],
  console:   [vConsole, bindConsole],
  players:   [vPlayers, bindPlayers],
  files:     [vFiles, bindFiles],
  plugins:   [() => vAddons('plugins'), () => bindAddons('plugins')],
  mods:      [() => vAddons('mods'), () => bindAddons('mods')],
  worlds:    [vWorlds, bindWorlds],
  backups:   [vBackups, bindBackups],
  schedules: [vSchedules, bindSchedules],
  network:   [vNetwork, bindNetwork],
  lists:     [vLists, bindLists],
  logs:      [vLogs, bindLogs],
  metrics:   [vMetrics, () => paintMetrics()],
  design:    [vDesign, bindDesign],
  language:  [vLanguage, bindLanguage],
  settings:  [vSettings, bindSettings]
};
function renderAll(animate){
  renderShell();
  const [htmlFn, bindFn] = VIEWS[view] || VIEWS.overview;
  const needsServer = ['console','files','plugins','mods','worlds','backups','lists','logs'].includes(view);
  const viewEl = $('#view');
  const scroll = viewEl.scrollTop;
  // preserve console draft/focus across re-renders
  const cmdEl = $('#cmdInput');
  const draft = cmdEl ? cmdEl.value : null;
  const hadFocus = cmdEl && document.activeElement === cmdEl;
  if(needsServer && !S.servers.length){
    viewEl.innerHTML = emptyServers();
    bindGlobal();
    return;
  }
  viewEl.innerHTML = htmlFn();
  if(animate){ viewEl.classList.remove('view-anim'); void viewEl.offsetWidth; viewEl.classList.add('view-anim'); }
  else viewEl.scrollTop = scroll;
  bindGlobal();
  if(bindFn) Promise.resolve().then(bindFn).catch(toastErr);
  if(draft){ const n = $('#cmdInput'); if(n){ n.value = draft; if(hadFocus) n.focus(); } }
}
function bindGlobal(){
  document.querySelectorAll('[data-nav-go]').forEach(b => b.onclick = () => go(b.dataset.navGo));
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyAddr(b.dataset.copy));
  document.querySelectorAll('[data-ext]').forEach(b => b.onclick = async () => {
    try{ if(api && api.openExternal) await api.openExternal(b.dataset.ext); else window.open(b.dataset.ext, '_blank'); }
    catch(e){ toastErr(e); }
  });
  document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => serverAction(b.dataset.act, b.dataset.id, b));
}
async function serverAction(act, id, btn){
  const s = srv(id); if(!s) return;
  if(act === 'console'){ selId = id; go('console'); return; }
  if(act === 'delete'){
    if(!await confirmDlg(t('confirmDelete'), `"${s.name}" — ${t('confirmDeleteSub')}`)) return;
    try{ await call('deleteServer', id); toast(`🗑️ ${s.name} ${t('deleted')}`);
      pushActivity(`${s.name} ${t('deleted')}`, 'warn');
      delete logsCache[id]; delete metricsHist[id];
      if(selId === id) selId = null;
      await refresh();
    }catch(e){ toastErr(e); }
    return;
  }
  if(act === 'kill' && !await confirmDlg(t('kill') + ' ' + s.name + '?', t('cannotUndo'), t('kill'))) return;
  const map = {start:['startServer','started'], stop:['stopServer','stopping'],
               restart:['restartServer','restarting'], kill:['killServer','killed']};
  const [fn, msgKey] = map[act] || [];
  if(!fn) return;
  if(btn){ btn.disabled = true; btn.dataset.orig = btn.innerHTML; btn.innerHTML = '<span class="spin"></span>'; }
  try{
    await call(fn, id);
    toast(`${act==='stop'?'⏹️':act==='kill'?'💀':act==='restart'?'🔄':'▶️'} ${s.name} ${t(msgKey)}`,
          act==='kill' ? 'info' : 'ok');
    pushActivity(`${s.name} ${t(msgKey)}`, act==='kill' ? 'warn' : 'info');
    setTimeout(refresh, 600);
  }catch(e){
    toastErr(e);
    if(btn){ btn.disabled = false; btn.innerHTML = btn.dataset.orig || btn.innerHTML; }
  }
}

/* ---------------- state sync ---------------- */
let lastStatus = {};
async function refresh(){
  if(!api || refresh._busy) return;
  refresh._busy = true;
  try{
    const st = await call('getState');
    if(st && typeof st === 'object'){
      S = Object.assign(S, st);
      S.servers = st.servers || [];
      if(Date.now() > settingsDirtyUntil)
        S.settings = Object.assign({lang:'de',accent:'#22d3ee',blur:18,transparency:.58,bg:'sakura',bgImage:null,fontSize:14}, st.settings || {});
      if(!selId || !srv(selId)) selId = S.servers[0] ? S.servers[0].id : null;
      S.servers.forEach(s => {
        if(lastStatus[s.id] && lastStatus[s.id] !== s.status){
          pushActivity(`${s.name}: ${t('status_'+s.status)}`,
            s.status==='error' ? 'err' : s.status==='running' ? 'info' : 'warn');
          if(s.status==='running') toast(`🟢 ${s.name} — ${t('status_running')} • localhost:${s.port}`);
          if(s.status==='error') toast(`⛔ ${s.name}: ${s.error || t('status_error')}`, 'err');
        }
        lastStatus[s.id] = s.status;
        if(s.status === 'running' && Date.now() - (histAt[s.id] || 0) > 2400){
          histAt[s.id] = Date.now();
          const hist = metricsHist[s.id] = metricsHist[s.id] || {cpu:[],mem:[]};
          hist.cpu.push(s.cpu || 0); hist.mem.push(s.memMB || 0);
          if(hist.cpu.length > 90){ hist.cpu.shift(); hist.mem.shift(); }
        }
      });
      if(S.settings && S.settings.bgImage === 'file' && window._bgVersion !== S.settings.bgImageVersion){
        window._bgVersion = S.settings.bgImageVersion;
        call('getBackground').then(url => { window._bgUrl = url; applySettings(); }).catch(()=>{});
      }
      if(S.settings && !S.settings.bgImage) window._bgUrl = null;
      applySettings();
      // Live views re-render on every poll; form/list views only when a
      // server status actually changed, so inputs & loaded lists survive.
      const sig = S.servers.map(s => [s.id,s.status,(s.players||[]).length,s.port,s.name,s.ram,s.network?1:0,s.error||''].join(':')).join('|')
        + '#' + (S.network && [S.network.running,S.network.status,S.network.port].join(':'))
        + '#' + (S.java && S.java.found) + '#' + (S.publicIp || '');
      const statusChanged = sig !== refresh._sig;
      refresh._sig = sig;
      const ae = document.activeElement;
      const typing = ae && ['INPUT','TEXTAREA','SELECT'].includes(ae.tagName);
      const live = ['overview','servers','players','metrics'].includes(view);
      const formView = ['create','design','settings','language'].includes(view);
      const tickDue = Date.now() - (refresh._tick || 0) > 10000;
      if((live && (statusChanged || tickDue)) || (statusChanged && !formView && !typing)){
        refresh._tick = Date.now(); renderAll();
      } else {
        if(statusChanged && typing) refresh._pending = true;
        renderShell();
        if(view==='metrics') paintMetrics();
        if(view==='overview') paintOverviewCharts();
      }
    }
  }catch(e){
    if(Date.now() - (refresh._errAt || 0) > 30000){ refresh._errAt = Date.now(); toast(t('backendGone'), 'err'); }
  } finally { refresh._busy = false; }
}
function onEvent(ev){
  if(!ev) return;
  if(ev.type === 'log' && ev.id) appendLog(ev.id, ev.line || '');
  else if(ev.type === 'download' && ev.id){
    downloads[ev.id] = {pct:ev.pct, label:ev.label};
    if(['overview','servers'].includes(view) && Date.now() - (onEvent._dl || 0) > 400){
      onEvent._dl = Date.now(); renderAll();
    }
  }
  else if(ev.type === 'state') refresh();
}

/* ---------------- background decor ---------------- */
function buildDecor(){
  const stars = $('#stars'), blossoms = $('#blossoms'), petals = $('#petals');
  let sh = '';
  for(let i=0;i<130;i++){
    const x=Math.random()*1920, y=Math.random()*620, r=(Math.random()*1.7+.6).toFixed(1);
    sh += `<circle class="star" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" style="animation-delay:${(Math.random()*3.4).toFixed(2)}s"/>`;
  }
  stars.innerHTML = sh;
  let bh = '';
  const clusters = [[120,70],[300,45],[470,120],[620,185],[210,190],[360,250],[700,150],[90,160],
                    [1800,80],[1660,150],[1540,240],[1450,290],[1750,250],[1880,170]];
  clusters.forEach(([cx,cy]) => {
    for(let i=0;i<26;i++){
      const x=cx+(Math.random()-.5)*190, y=cy+(Math.random()-.5)*110, r=9+Math.random()*22;
      const c=['#f9a8d4','#fbcfe8','#f472b6','#fda4af'][i%4];
      bh += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${c}" opacity="${(.35+Math.random()*.5).toFixed(2)}"/>`;
    }
  });
  blossoms.innerHTML = bh;
  for(let i=0;i<26;i++){
    const p = document.createElement('div');
    p.className = 'petal';
    const size = 8 + Math.random()*11;
    p.style.cssText = `left:${(Math.random()*100).toFixed(1)}%;width:${size.toFixed(0)}px;height:${(size*.82).toFixed(0)}px;
      animation-duration:${(11+Math.random()*14).toFixed(1)}s;animation-delay:-${(Math.random()*18).toFixed(1)}s;opacity:${(.4+Math.random()*.5).toFixed(2)}`;
    petals.appendChild(p);
  }
}

/* ---------------- init ---------------- */
(async function init(){
  buildDecor();
  applySettings();
  renderAll(true);
  if(api && api.onEvent) api.onEvent(onEvent);
  await refresh();
  renderAll(true);
  setInterval(refresh, 2500);
  document.addEventListener('focusout', () => {
    if(refresh._pending){ refresh._pending = false; setTimeout(renderAll, 150); }
  });
  // dropping a file outside the dropzone must not navigate the app away
  ['dragover','drop'].forEach(ev => window.addEventListener(ev, e => e.preventDefault()));
  window.addEventListener('resize', () => {
    if(view==='metrics') paintMetrics();
    if(view==='overview') paintOverviewCharts();
  });
  if(!api) toast('window.esmc (preload) nicht gefunden — UI-Vorschau ohne Backend.', 'err');
})();
