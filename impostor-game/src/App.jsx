import { useState, useEffect, useRef } from 'react'
import { db } from './firebase.js'
import { ref, set, update, remove, onValue, off, push, get } from 'firebase/database'

// ── Constants ──
const DEFAULT_WORDS = [
  'Pizza','Guitarra','Astronauta','Biblioteca','Volcán','Submarino','Ballet',
  'Cactus','Faro','Tornado','Carnaval','Pirámide','Sushi','Avalancha',
  'Telescopio','Flamenco','Arenas movedizas','Tormenta','Laberinto','Glaciar',
]
const AVATARS = ['🦁','🐯','🐺','🦊','🐻','🐼','🦝','🐨','🦄','🐙']

const shuffle = a => {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const genCode = () => Math.random().toString(36).substring(2, 7).toUpperCase()

// ── Global CSS ──
const css = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --bg: #0d0d10; --bg2: #141417; --bg3: #1c1c22; --bg4: #24242c;
  --border: rgba(255,255,255,.07); --border2: rgba(255,255,255,.13);
  --text: #f0eef8; --muted: #8884a0;
  --accent: #c084fc; --accent2: #a855f7; --glow: rgba(168,85,247,.18);
  --red: #f87171; --red-bg: rgba(248,113,113,.1);
  --green: #4ade80; --green-bg: rgba(74,222,128,.1);
  --r: 16px; --rs: 10px;
}
body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100dvh; overflow-x: hidden; }
#root { max-width: 430px; margin: 0 auto; min-height: 100dvh; display: flex; flex-direction: column; }
.screen { flex: 1; display: flex; flex-direction: column; padding: 24px 20px 36px; animation: fadeIn .22s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes popIn  { from { opacity: 0; transform: scale(.88); }       to { opacity: 1; transform: scale(1); } }
@keyframes pulse  { 0%,100% { box-shadow: 0 0 28px var(--glow); }     50% { box-shadow: 0 0 52px rgba(168,85,247,.4); } }
@keyframes spin   { to { transform: rotate(360deg); } }
h1, h2, h3 { font-family: 'Syne', sans-serif; }
.btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px 24px;
  border-radius: var(--rs); border: none; cursor: pointer; font-family: 'DM Sans', sans-serif;
  font-size: 15px; font-weight: 500; transition: all .15s; letter-spacing: .01em; }
.btn:active { transform: scale(.97); } .btn:disabled { opacity: .45; cursor: not-allowed; }
.btn-p { background: var(--accent2); color: #fff; box-shadow: 0 0 24px var(--glow); }
.btn-p:hover:not(:disabled) { background: var(--accent); }
.btn-g { background: var(--bg3); color: var(--text); border: 1px solid var(--border2); }
.btn-g:hover { background: var(--bg4); }
.btn-d { background: var(--red-bg); color: var(--red); border: 1px solid rgba(248,113,113,.2); }
.full { width: 100%; } .lg { padding: 17px 28px; font-size: 16px; border-radius: var(--r); }
.card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r); padding: 20px; }
.tag { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 100px;
  font-size: 11px; font-weight: 500; letter-spacing: .08em; text-transform: uppercase; }
.t-pu { background: rgba(192,132,252,.12); color: var(--accent); }
.t-re { background: var(--red-bg); color: var(--red); }
.t-gr { background: var(--green-bg); color: var(--green); }
.t-ye { background: rgba(251,191,36,.12); color: #fbbf24; }
input, textarea { background: var(--bg3); border: 1px solid var(--border2); border-radius: var(--rs);
  color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color .15s; }
input:focus, textarea:focus { border-color: var(--accent2); }
textarea { resize: none; line-height: 1.6; }
.bi { width: 100%; padding: 14px 16px; font-size: 16px; border-radius: var(--r); }
.pill { display: flex; align-items: center; gap: 10px; padding: 10px 14px;
  border-radius: 10px; background: var(--bg3); border: 1px solid var(--border); margin-bottom: 8px; }
.av { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center;
  justify-content: center; font-size: 16px; background: var(--glow);
  border: 1px solid rgba(192,132,252,.25); flex-shrink: 0; }
.spinner { width: 26px; height: 26px; border: 3px solid var(--bg4); border-top-color: var(--accent2);
  border-radius: 50%; animation: spin .8s linear infinite; display: inline-block; }
.room-code { font-family: 'Syne', sans-serif; font-size: 36px; font-weight: 800; letter-spacing: .15em; color: var(--accent); }
.qr-wrap { background: #fff; border-radius: 16px; padding: 12px; display: inline-block; }
.noise { position: fixed; inset: 0; pointer-events: none; opacity: .025; z-index: 9999;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 200px; }
`

// ── QR Code ──
function QRCode({ value }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(value)}&bgcolor=ffffff&color=0d0d10&margin=8`
  return <div className="qr-wrap"><img src={src} width={160} height={160} style={{ display: 'block', borderRadius: 8 }} alt="QR" /></div>
}

// ══════════════════════════════════════
// HOME
// ══════════════════════════════════════
function HomeScreen({ onHost, onJoin, onManage, wordCount }) {
  return (
    <div className="screen" style={{ justifyContent: 'space-between' }}>
      <div>
        <div style={{ marginBottom: 32, paddingTop: 12 }}>
          <h1 style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-.02em' }}>
            El<br /><span style={{ color: 'var(--accent)' }}>Impostor</span>
          </h1>
          <p style={{ color: 'var(--muted)', marginTop: 14, fontSize: 15, lineHeight: 1.6 }}>
            Todos reciben una palabra secreta… menos el impostor. ¿Podrá pasar desapercibido?
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
          {[['👥','2–10','Jugadores'],['🃏', wordCount,'Palabras'],['📱','QR','Multijugador'],['🎯','1','Impostor']]
            .map(([ic, lb, sub]) => (
              <div key={sub} className="card" style={{ textAlign: 'center', padding: '16px 12px' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{ic}</div>
                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Syne',sans-serif" }}>{lb}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginTop: 2 }}>{sub}</div>
              </div>
            ))}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button className="btn btn-p full lg" onClick={onHost}>🎮 Crear sala</button>
        <button className="btn btn-g full lg" onClick={onJoin}>📱 Unirse con código</button>
        <button className="btn btn-g full" style={{ fontSize: 13 }} onClick={onManage}>⚙️ Gestionar palabras</button>
      </div>
    </div>
  )
}

// ══════════════════════════════════════
// MANAGE WORDS
// ══════════════════════════════════════
function ManageScreen({ words, onSave, onBack }) {
  const [draft, setDraft] = useState(words.join(', '))
  const [status, setStatus] = useState(null)
  const count = draft.split(',').map(w => w.trim()).filter(Boolean).length
  const save = () => {
    const u = [...new Set(draft.split(',').map(w => w.trim()).filter(Boolean))]
    if (u.length < 2) { setStatus({ ok: false, msg: 'Añade al menos 2 palabras.' }); return }
    onSave(u)
    setStatus({ ok: true, msg: `¡${u.length} palabras guardadas!` })
    setTimeout(onBack, 900)
  }
  return (
    <div className="screen">
      <button className="btn btn-g" onClick={onBack} style={{ alignSelf: 'flex-start', marginBottom: 24, padding: '8px 14px', fontSize: 13 }}>← Volver</button>
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Lista de palabras</h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>Palabras separadas por comas. Se elige una al azar cada ronda.</p>
      <textarea value={draft} onChange={e => setDraft(e.target.value)}
        style={{ width: '100%', height: 220, padding: '14px 16px', marginBottom: 10 }}
        placeholder="Pizza, Guitarra…" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{count}</span> palabras</span>
        <button className="btn btn-g" onClick={() => setDraft(DEFAULT_WORDS.join(', '))} style={{ fontSize: 12, padding: '6px 12px' }}>Restablecer</button>
      </div>
      {status && (
        <div className="card" style={{ marginBottom: 14, textAlign: 'center', fontSize: 14,
          background: status.ok ? 'var(--green-bg)' : 'var(--red-bg)',
          color: status.ok ? 'var(--green)' : 'var(--red)',
          border: `1px solid ${status.ok ? 'rgba(74,222,128,.2)' : 'rgba(248,113,113,.2)'}` }}>{status.msg}</div>
      )}
      <button className="btn btn-p full lg" onClick={save}>Guardar lista</button>
    </div>
  )
}

// ══════════════════════════════════════
// JOIN
// ══════════════════════════════════════
function JoinScreen({ onBack, onJoined }) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const join = async () => {
    const n = name.trim(), c = code.trim().toUpperCase()
    if (!n) { setErr('Escribe tu nombre'); return }
    if (c.length < 4) { setErr('Código inválido'); return }
    setLoading(true); setErr('')
    try {
      const snap = await get(ref(db, `rooms/${c}`))
      if (!snap.exists()) { setErr('⚠️ Sala no encontrada'); setLoading(false); return }
      const room = snap.val()
      if (room.state !== 'lobby') { setErr('⚠️ El juego ya comenzó'); setLoading(false); return }
      const existing = room.players ? Object.values(room.players) : []
      if (existing.length >= 10) { setErr('⚠️ Sala llena'); setLoading(false); return }
      const pRef = push(ref(db, `rooms/${c}/players`))
      const pid = pRef.key
      const avatar = AVATARS[existing.length % AVATARS.length]
      await set(pRef, { id: pid, name: n, avatar })
      onJoined({ roomCode: c, playerId: pid, playerName: n })
    } catch (e) {
      setErr('Error: ' + e.message)
      setLoading(false)
    }
  }

  return (
    <div className="screen">
      <button className="btn btn-g" onClick={onBack} style={{ alignSelf: 'flex-start', marginBottom: 24, padding: '8px 14px', fontSize: 13 }}>← Volver</button>
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Unirse a sala</h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 28 }}>Ingresa tu nombre y el código del anfitrión.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
        <input type="text" className="bi" placeholder="Tu nombre" maxLength={16}
          value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && join()} />
        <input type="text" className="bi" placeholder="Código (ej: AB3XY)" maxLength={6}
          value={code} onChange={e => setCode(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && join()}
          style={{ letterSpacing: '.2em', fontFamily: "'Syne',sans-serif", fontSize: 22, textAlign: 'center' }} />
      </div>
      {err && <div style={{ color: 'var(--red)', fontSize: 14, marginBottom: 12, textAlign: 'center' }}>{err}</div>}
      <button className="btn btn-p full lg" onClick={join} disabled={loading}>
        {loading ? <span className="spinner" /> : 'Entrar →'}
      </button>
    </div>
  )
}

// ══════════════════════════════════════
// HOST LOBBY  (real-time Firebase listener)
// ══════════════════════════════════════
function HostLobby({ words, onBack }) {
  const [roomCode] = useState(genCode)
  const [room, setRoom] = useState({ state: 'lobby', players: {} })
  const [showWord, setShowWord] = useState(false)
  const [showImposter, setShowImposter] = useState(false)
  const roomRef = useRef(null)

  useEffect(() => {
    roomRef.current = ref(db, `rooms/${roomCode}`)
    set(roomRef.current, { state: 'lobby', createdAt: Date.now(), players: {} })
    const unsub = onValue(roomRef.current, snap => { if (snap.exists()) setRoom(snap.val()) })
    return () => {
      off(roomRef.current, 'value', unsub)
      remove(roomRef.current)
    }
  }, [])

  const players = room.players ? Object.values(room.players) : []

  const startGame = async () => {
    if (players.length < 2) return
    const word = words[Math.floor(Math.random() * words.length)]
    const shuffled = shuffle([...players])
    const impIdx = Math.floor(Math.random() * shuffled.length)
    const roles = {}
    shuffled.forEach((p, i) => { roles[p.id] = { isImposter: i === impIdx, word, playerName: p.name, avatar: p.avatar } })
    setShowWord(false); setShowImposter(false)
    await update(roomRef.current, { state: 'playing', word, roles })
  }

  const newRound = async () => {
    setShowWord(false); setShowImposter(false)
    await update(roomRef.current, { state: 'lobby', word: null, roles: null })
  }

  const exitHost = () => {
    off(roomRef.current)
    remove(roomRef.current)
    onBack()
  }

  // ── PLAYING ──
  if (room.state === 'playing') {
    const roles = room.roles || {}
    const imposter = Object.values(roles).find(r => r.isImposter)
    return (
      <div className="screen">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div><div className="tag t-gr">Juego en curso</div><h2 style={{ fontSize: 20, fontWeight: 800, marginTop: 6 }}>Vista del anfitrión</h2></div>
          <div className="room-code" style={{ fontSize: 22 }}>{roomCode}</div>
        </div>
        <div className="card" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 8 }}>Palabra secreta</div>
          <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: 'var(--accent)',
            filter: showWord ? 'none' : 'blur(10px)', transition: 'filter .3s', userSelect: 'none' }}>{room.word}</div>
          <button className="btn btn-g" onClick={() => setShowWord(v => !v)} style={{ marginTop: 10, fontSize: 12, padding: '6px 12px' }}>
            {showWord ? '🙈 Ocultar' : '👁 Mostrar'}
          </button>
        </div>
        <div className="card" style={{ marginBottom: 14, flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 10 }}>Jugadores ({players.length})</div>
          {players.map(p => (
            <div key={p.id} className="pill"><div className="av">{p.avatar}</div><span style={{ fontSize: 14 }}>{p.name}</span></div>
          ))}
        </div>
        {!showImposter
          ? <button className="btn btn-d full" style={{ marginBottom: 10 }} onClick={() => setShowImposter(true)}>🕵️ Revelar impostor</button>
          : <div className="card" style={{ marginBottom: 10, background: 'rgba(248,113,113,.07)', border: '1px solid rgba(248,113,113,.2)', textAlign: 'center' }}>
              <div style={{ color: 'var(--red)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 6 }}>El impostor era</div>
              <div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Syne',sans-serif" }}>{imposter?.avatar} {imposter?.playerName}</div>
            </div>}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-g" onClick={exitHost} style={{ flex: 1 }}>🚪 Terminar</button>
          <button className="btn btn-p" onClick={newRound} style={{ flex: 2 }}>🔄 Nueva ronda</button>
        </div>
      </div>
    )
  }

  // ── LOBBY ──
  const appUrl = window.location.href
  return (
    <div className="screen">
      <button className="btn btn-g" onClick={exitHost} style={{ alignSelf: 'flex-start', marginBottom: 20, padding: '8px 14px', fontSize: 13 }}>← Salir</button>
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.07em' }}>Código de sala</div>
        <div className="room-code">{roomCode}</div>
        <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 4 }}>Comparte el código o escanea el QR</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
        <QRCode value={`${appUrl}?join=${roomCode}`} />
      </div>
      <div className="card" style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em' }}>Sala de espera</div>
          <div className="tag t-pu">{players.length} jugador{players.length !== 1 ? 'es' : ''}</div>
        </div>
        {players.length === 0
          ? <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--muted)', fontSize: 14 }}><div style={{ fontSize: 28, marginBottom: 8 }}>⏳</div>Esperando jugadores…</div>
          : players.map(p => (
              <div key={p.id} className="pill">
                <div className="av">{p.avatar}</div>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</span>
                <div className="tag t-gr" style={{ marginLeft: 'auto', fontSize: 10 }}>Listo</div>
              </div>
            ))}
      </div>
      <button className="btn btn-p full lg" onClick={startGame} disabled={players.length < 2}>
        {players.length < 2 ? 'Faltan jugadores (mín. 2)' : `Iniciar — ${players.length} jugadores →`}
      </button>
    </div>
  )
}

// ══════════════════════════════════════
// PLAYER LOBBY  (real-time Firebase listener)
// ══════════════════════════════════════
function PlayerLobby({ roomCode, playerId, playerName, onLeave }) {
  const [room, setRoom] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const prevStateRef = useRef('lobby')

  useEffect(() => {
    const roomRef = ref(db, `rooms/${roomCode}`)
    const unsub = onValue(roomRef, snap => {
      if (!snap.exists()) { onLeave(); return }
      const data = snap.val()
      if (prevStateRef.current !== data.state) {
        if (data.state === 'playing') setRevealed(false)
        if (data.state === 'lobby') setRevealed(false)
        prevStateRef.current = data.state
      }
      setRoom(data)
    })
    return () => off(roomRef, 'value', unsub)
  }, [])

  const leave = async () => {
    await remove(ref(db, `rooms/${roomCode}/players/${playerId}`))
    onLeave()
  }

  if (!room) return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <span className="spinner" /><span style={{ color: 'var(--muted)', fontSize: 14 }}>Conectando…</span>
    </div>
  )

  const players = room.players ? Object.values(room.players) : []
  const myRole = room.roles?.[playerId] || null
  const me = players.find(p => p.id === playerId)

  // Tap to reveal
  if (room.state === 'playing' && myRole && !revealed) {
    return (
      <div className="screen" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 15, color: 'var(--muted)', marginBottom: 6 }}>👤 Tu turno,</div>
          <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Syne',sans-serif" }}>{playerName}</div>
        </div>
        <button onClick={() => setRevealed(true)} style={{
          width: 220, height: 220, borderRadius: 24, border: '1.5px dashed var(--accent2)',
          background: 'var(--glow)', cursor: 'pointer', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 14,
          animation: 'pulse 2.5s ease infinite', outline: 'none' }}>
          <div style={{ fontSize: 40 }}>👆</div>
          <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 15, textAlign: 'center', lineHeight: 1.5 }}>
            Toca para ver<br />tu rol
          </div>
        </button>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 24, textAlign: 'center' }}>Solo tú puedes ver esta pantalla</p>
      </div>
    )
  }

  // Role card
  if (room.state === 'playing' && myRole && revealed) {
    const imp = myRole.isImposter
    return (
      <div className="screen" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 300, borderRadius: 24,
          border: `1.5px solid ${imp ? 'rgba(248,113,113,.4)' : 'rgba(192,132,252,.4)'}`,
          background: imp ? 'rgba(248,113,113,.08)' : 'rgba(168,85,247,.1)',
          padding: '36px 24px', textAlign: 'center', animation: 'popIn .25s ease', marginBottom: 20 }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>{imp ? '🕵️' : '🧠'}</div>
          <div className={`tag ${imp ? 't-re' : 't-pu'}`} style={{ marginBottom: 16 }}>{imp ? 'EL IMPOSTOR' : 'TRIPULANTE'}</div>
          {imp
            ? <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.7 }}>No conoces la palabra.<br />Finge. No te descubran.</p>
            : <>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>Tu palabra secreta es</p>
                <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: 'var(--accent)' }}>{myRole.word}</div>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 12, lineHeight: 1.5 }}>¡Da pistas sin revelar la palabra!</p>
              </>}
        </div>
        <div className="card" style={{ width: '100%' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 10 }}>
            Sala {roomCode} — {players.length} jugadores
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {players.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6,
                background: 'var(--bg3)', borderRadius: 8, padding: '4px 10px', fontSize: 13 }}>
                <span>{p.avatar}</span>
                <span style={{ color: p.id === playerId ? 'var(--accent)' : 'var(--text)' }}>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 16, textAlign: 'center' }}>El anfitrión revelará al impostor al final</p>
      </div>
    )
  }

  // Waiting room
  return (
    <div className="screen">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <div className="tag t-ye">Sala de espera</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
            Código: <span style={{ color: 'var(--accent)', fontWeight: 700, letterSpacing: '.1em' }}>{roomCode}</span>
          </div>
        </div>
        <button className="btn btn-g" onClick={leave} style={{ fontSize: 12, padding: '6px 12px' }}>Salir</button>
      </div>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{me?.avatar || '🎭'}</div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>{playerName}</div>
        <div className="tag t-gr" style={{ marginTop: 8 }}>Conectado</div>
      </div>
      <div className="card" style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>
          Jugadores ({players.length})
        </div>
        {players.map(p => (
          <div key={p.id} className="pill">
            <div className="av">{p.avatar}</div>
            <span style={{ fontSize: 14 }}>{p.name}</span>
            {p.id === playerId && <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--accent)' }}>Tú</span>}
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 24, color: 'var(--muted)', fontSize: 14 }}>
        <div className="spinner" style={{ margin: '0 auto 10px' }} />
        Esperando que el anfitrión inicie…
      </div>
    </div>
  )
}

// ══════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════
export default function App() {
  const [screen, setScreen] = useState('home')
  const [words, setWords] = useState(DEFAULT_WORDS)
  const [joined, setJoined] = useState(null)

  // Auto-join from QR code URL param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('join')
    if (code) setScreen('join')
  }, [])

  return (
    <>
      <style>{css}</style>
      <div className="noise" aria-hidden />
      {screen === 'home'   && <HomeScreen wordCount={words.length} onHost={() => setScreen('host')} onJoin={() => setScreen('join')} onManage={() => setScreen('manage')} />}
      {screen === 'manage' && <ManageScreen words={words} onSave={w => setWords(w)} onBack={() => setScreen('home')} />}
      {screen === 'host'   && <HostLobby words={words} onBack={() => setScreen('home')} />}
      {screen === 'join' && !joined && <JoinScreen onBack={() => setScreen('home')} onJoined={info => setJoined(info)} />}
      {screen === 'join' && joined  && <PlayerLobby roomCode={joined.roomCode} playerId={joined.playerId} playerName={joined.playerName} onLeave={() => { setJoined(null); setScreen('home') }} />}
    </>
  )
}
