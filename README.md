# Torrent Downloader

1. Install Node.js 20 or newer (https://nodejs.org)
2. In this folder: `npm install`
3. `npm start`
4. Open http://localhost:3000

Files save to `downloads/`. Change with the `DOWNLOAD_DIR` environment variable, and the port with `PORT`.

- Stops uploading once a download finishes (it does upload to peers while downloading).
- "Remove" keeps the downloaded files on disk.
- The list resets when you restart. Add the torrent again to resume.
- Runs on your machine only. Don't expose it to the internet.
- Torrent peers can see your IP address. Only download content you have the right to.

## Desktop app
- Run it in a window: `npm run app`
- Build for Windows: double-click `Build App.bat`. The single .exe appears in `dist/`.
- The desktop app saves to your Downloads folder, under `Torrents`.
