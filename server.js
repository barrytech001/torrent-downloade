import express from 'express'
import WebTorrent from 'webtorrent'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const DOWNLOADS = path.resolve(process.env.DOWNLOAD_DIR || path.join(here, 'downloads'))
let PORT = Number(process.env.PORT ?? 3000)
fs.mkdirSync(DOWNLOADS, { recursive: true })

const client = new WebTorrent()
client.on('error', err => console.error('Client error:', err.message))

const app = express()

// Local use only: reject requests aimed at other hostnames or sent by other websites.
app.use((req, res, next) => {
  const allowed = [`localhost:${PORT}`, `127.0.0.1:${PORT}`]
  const origin = req.headers.origin
  if (!allowed.includes(req.headers.host) || (origin && !allowed.includes(new URL(origin).host))) {
    return res.status(403).json({ error: 'Forbidden' })
  }
  next()
})
app.use(express.static(path.join(here, 'public')))
app.use(express.json())

const describe = t => ({
  id: t.infoHash,
  name: t.name || 'Fetching info…',
  progress: t.progress || 0,
  downloaded: t.downloaded,
  size: t.length || 0,
  down: t.downloadSpeed,
  up: t.uploadSpeed,
  peers: t.numPeers,
  eta: t.done ? 0 : t.timeRemaining,
  done: t.done,
  paused: t.paused
})

function add (source, res) {
  let replied = false
  const reply = (code, body) => { if (!replied) { replied = true; res.status(code).json(body) } }
  try {
    const t = client.add(source, { path: DOWNLOADS })
    t.on('error', err => reply(400, { error: err.message }))
    t.on('infoHash', () => reply(201, { id: t.infoHash }))
    // Stop seeding once finished.
    t.on('done', () => {
      console.log('Finished:', t.name)
      t.pause()
      for (const wire of [...t.wires]) wire.destroy()
    })
  } catch (err) {
    reply(400, { error: err.message })
  }
}

app.get('/api/torrents', (req, res) => res.json({ folder: DOWNLOADS, torrents: client.torrents.map(describe) }))

app.post('/api/magnet', (req, res) => {
  const magnet = String(req.body?.magnet || '').trim()
  if (!magnet.startsWith('magnet:?')) return res.status(400).json({ error: 'Paste a magnet link (starts with magnet:?)' })
  add(magnet, res)
})

app.post('/api/file', express.raw({ type: 'application/x-bittorrent', limit: '10mb' }), (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Empty torrent file' })
  add(req.body, res)
})

// Removes the torrent from the list; downloaded files stay on disk.
app.delete('/api/torrents/:id', async (req, res) => {
  const t = await client.get(req.params.id)
  if (!t) return res.status(404).json({ error: 'Not found' })
  t.destroy({ destroyStore: false }, () => res.json({ ok: true }))
})

export const ready = new Promise((resolve, reject) => {
  const server = app.listen(PORT, '127.0.0.1', err => {
    if (err) return reject(err)
    PORT = server.address().port
    console.log(`Open http://localhost:${PORT}\nSaving to ${DOWNLOADS}`)
    resolve(PORT)
  })
})
