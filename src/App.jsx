import { useEffect, useState } from 'react'
import C from './data.js'
import Action from './Action.jsx'
import { Monitor, Result, sim } from './Monitor.jsx'
import { Unknown, Log, Tour, About } from './Extras.jsx'

const DO = { a: ['Partly. You control what shoppers see first.', 'Test UPI first on mobile'], b: ['Yes. Your developer can fix it.', 'Send a developer ticket'], c: ['Not the bank. You can hide the option.', 'Hide Bank A for now'] }
const STEPS = [['', 'Diagnose'], ['-action', 'Decide'], ['-monitor', 'Monitor'], ['-result', 'Result']]
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }
const status = d => !d ? 'Needs your decision' : d.outcome ? `Done: ${d.outcome}` : d.status === 'Rejected' ? 'Rejected' : 'In progress'

function LineChart({ d }) {
  const vals = [1, -1, 0, 2, -2, 1, 0, -1, 1, 0, -1].map(x => d.base + x).concat(d.last)
  const X = i => 34 + i * 40, Y = p => 150 - p * 1.4
  return <svg viewBox="0 0 570 175" role="img" aria-label={`Daily success, usual ${d.base} percent, last three days ${d.last.join(', ')} percent`}>
    {[0, 50, 100].map(p => <g key={p}><line x1="30" x2="562" y1={Y(p)} y2={Y(p)} stroke="var(--line)" /><text x="0" y={Y(p) + 4}>{p}%</text></g>)}
    <line x1="34" x2="554" y1={Y(d.base)} y2={Y(d.base)} stroke="var(--mute)" strokeDasharray="4 4" />
    <text x="36" y={Y(d.base) - 7}>usual {d.base}%</text>
    <polyline fill="none" stroke="var(--blue)" strokeWidth="3" points={vals.map((p, i) => `${X(i)},${Y(p)}`).join(' ')} />
    <text x="34" y="170">9 Dec</text><text x="524" y="170">22 Dec</text>
    {d.ev && <><line x1={X(11)} x2={X(11)} y1="10" y2="150" stroke="var(--bad)" /><text x={X(11) - 5} y="146" textAnchor="end">{d.ev}</text></>}
  </svg>
}

function Bridge() {
  const bars = [['Usual', 0, 80, 'var(--mute)', '80%'], ['Card OTP', 77, 80, 'var(--bad)', '−3', 'a'], ['Instagram', 75, 77, 'var(--bad)', '−2', 'b'], ['Bank A', 74, 75, 'var(--bad)', '−1', 'c'], ['20–22 Dec', 0, 74, 'var(--blue)', '74%']]
  const Y = v => 170 - (v - 66) * 10
  return <svg className="bridge" viewBox="0 0 560 195" role="img" aria-label="Success fell from 80 to 74 percent: 3 points card OTP, 2 Instagram browser, 1 Bank A. The scale starts at 66 percent.">
    {bars.map(([n, lo, hi, col, t, k], i) => {
      const top = Y(hi), h = Y(Math.max(lo, 66)) - top
      const g = <g key={n}><rect x={20 + i * 108} y={top} width="80" height={h} rx="4" fill={col} /><text x={60 + i * 108} y={top - 6} textAnchor="middle" className="val">{t}</text><text x={60 + i * 108} y="190" textAnchor="middle">{n}</text></g>
      return k ? <a href={`#${k}`} key={n}>{g}</a> : g
    })}
  </svg>
}

function Home({ done }) {
  return <>
    <p className="m">Checkout health, 20–22 Dec</p>
    <div className="big">₹54,000 at risk</div>
    <p>Success fell from 80% to 74%, about 60 orders. Three problems explain it.</p>
    <p className="m">Dewleaf is a sample skincare brand that sells on its own site, gets many shoppers from Instagram and has no payments team. <a className="link" href="#about">Data, assumptions and sources</a></p>
    <div className="card"><Bridge /><p className="m">Select a red bar to open it. Scale starts at 66%.</p></div>
    <h2>Fix in this order</h2>
    <div className="grid">{['a', 'b', 'c'].map(k => <a className="card case" href={`#${k}${done[k]?.status === 'Approved' ? '-monitor' : ''}`} key={k}>
      <div className="big">{C[k].v}</div><p><b>{C[k].n}</b></p>
      <p><span className="tag">{DO[k][1]}</span></p><p className="m">{status(done[k])}</p>
    </a>)}</div>
    {['a', 'b', 'c'].some(k => done[k]?.learn) && <div className="card"><b>What the product has learned from you (simulated)</b><ul>{['a', 'b', 'c'].filter(k => done[k]?.learn).map(k => <li key={k}>{done[k].learn}</li>)}</ul><p className="m">These notes change what is suggested next. They never approve anything for you.</p></div>}
    <a className="card case" style={{ marginBottom: 4 }} href="#unknown"><b>Wallet payments dipped</b><p className="m">Not enough information to diagnose. No action suggested.</p></a>
    <details><summary>Checked, no action needed: debit card balance declines</summary><p style={{ marginTop: 8 }}>{C.none.s} {C.none.why} {C.none.you}</p></details>
  </>
}

function Diagnose({ k }) {
  const d = C[k]
  return <>
    <div className="grid" style={{ marginTop: 14 }}>
      <div className="card"><p className="m">What happened</p><div className="big">{d.last[1]}%</div><p>success, usually {d.base}%. {d.o} orders short.</p></div>
      <div className="card"><p className="m">Can you fix it?</p><p><b>{DO[k][0]}</b></p><p>{d.you}</p></div>
      <div className="card"><p className="m">What to do</p><p><b>{DO[k][1]}</b></p><a className="go" href={`#${k}-action`}>Decide</a></div>
    </div>
    <details open><summary>Trend over 14 days</summary><LineChart d={d} /></details>
    <details><summary>Where payments failed</summary>{d.st.map(([l, u, n]) => <div key={l}><p>{l}: <b>{n}</b> now, usually {u}</p><div className="meter"><i className="n" style={{ width: `${n * 1.6}%` }} /></div></div>)}<p className="m">{d.s}</p></details>
    <details><summary>Why we’re {d.c.toLowerCase()} confidence, and what we ruled out</summary><p>{d.why}</p><ul>{d.out.map(x => <li key={x}>{x}</li>)}</ul></details>
    <details open><summary>Why AI, and not a fixed rule</summary><div className="two"><div className="half"><p className="m">A fixed rule says</p><p>{d.rule}</p></div><div className="half"><p className="m">AI adds</p><p>{d.ai}</p></div></div><p className="m">Signals used: {d.sig}</p></details>
  </>
}

export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1))
  const [done, setDone] = useState(() => read('ch4', {}))
  const [theme, setTheme] = useState(() => read('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  useEffect(() => { document.documentElement.dataset.theme = theme; write('theme', theme) }, [theme])
  useEffect(() => { write('ch4', done) }, [done])
  useEffect(() => {
    const on = () => { setHash(location.hash.slice(1)); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const [log, setLog] = useState(() => read('log', []))
  const [role, setRole] = useState('Owner')
  const [late, setLate] = useState(false)
  const [tour, setTour] = useState(null)
  useEffect(() => { write('log', log) }, [log])
  const note = what => setLog(prev => [{ at: new Date().toLocaleTimeString(), who: role, what }, ...prev].slice(0, 30))
  const name = k => ({ a: 'Card OTP', b: 'Instagram browser', c: 'Bank A' })[k]
  const save = (k, v) => {
    note(`${name(k)}: ${v ? `${v.status}. ${v.detail}` : 'action withdrawn, previous setup restored'}`)
    setDone(prev => { const next = { ...prev }; if (v) next[k] = v; else delete next[k]; return next })
  }
  const update = (k, patch) => {
    const before = done[k], after = { ...before, ...patch }
    if (patch.outcome) note(`${name(k)}: decided to ${patch.outcome.toLowerCase()}`)
    if (patch.fixed) note(`${name(k)}: developer marked the fix live (simulated)`)
    if (patch.day && !sim(k, before).end && sim(k, after).end) note(`${name(k)}: ${k === 'a' && sim(k, after).verdict === 'harm' ? 'test stopped automatically, checkout restored' : 'monitoring finished'}`)
    setDone(prev => ({ ...prev, [k]: { ...prev[k], ...patch } }))
  }
  const blocked = role !== 'Owner' ? 'Staff can view this but can’t approve or change it. Only the owner can.' : late ? 'Payment data is delayed, so new decisions are paused until it returns.' : ''
  const [k, step = ''] = hash.split('-')
  const d = done[k], live = d?.status === 'Approved'
  return <>
    <header>
      <div><a href="#home">Dewleaf Skincare</a><span>Checkout health</span></div>
      <div className="tools">
        <button onClick={() => { setTour(0); location.hash = 'home' }}>Take the tour</button>
        <button onClick={() => { location.hash = 'log' }}>Activity log</button>
        <button onClick={() => { setDone({}); setLog([]); setRole('Owner'); setLate(false); setTour(null); location.hash = 'home' }}>Reset demo</button>
        <button className="switch" role="switch" aria-checked={theme === 'dark'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Dark mode<i /></button>
      </div>
    </header>
    <div className="bar"><b>Demo states:</b>
      <label>Viewing as <select value={role} onChange={e => setRole(e.target.value)}><option>Owner</option><option>Staff</option></select></label>
      <label><input type="checkbox" checked={late} onChange={e => setLate(e.target.checked)} /> Payment data delayed</label>
    </div>
    <main className={tour === null ? '' : 'touring'}>
      {late && <div className="card notice" role="status" style={{ marginTop: 0, marginBottom: 14 }}><b>Payment data is 6 hours behind.</b> Figures may be out of date.</div>}
      {DO[k] ? <>
        <a href="#home" style={{ color: 'var(--blue)' }}>All problems</a>
        <h1 style={{ marginTop: 10 }}>{C[k].n}</h1>
        <span className="tag">{C[k].v} at risk</span><span className={`tag ${C[k].c}`}>{C[k].c} confidence</span><span className="tag">{status(d)}</span>
        <nav className="steps" aria-label="Progress">{STEPS.map(([s, t]) => <a key={t} href={`#${k}${s}`} aria-current={(step ? `-${step}` : '') === s ? 'step' : undefined}>{t}</a>)}</nav>
        {step === 'action' ? (blocked ? <div className="card notice"><h2 style={{ marginTop: 0 }}>{DO[k][1]}</h2><p>{blocked}</p>{role !== 'Owner' && <button className="go" onClick={() => note(`${name(k)}: asked the owner to approve (simulated)`)}>Ask the owner to approve</button>}<p className="m">Requests appear in the activity log.</p></div> : <Action key={k} k={k} saved={d} save={save} />)
          : step === 'monitor' ? (live ? <Monitor key={k} k={k} d={d} paused={late} update={p => update(k, p)} stop={role === 'Owner' ? () => { save(k, null); location.hash = k } : null} /> : <div className="card"><p>Approve an action to start monitoring.</p><a className="go" href={`#${k}-action`}>Decide</a></div>)
          : step === 'result' ? (live ? <Result k={k} d={d} locked={blocked} update={p => update(k, p)} redo={() => { save(k, null); location.hash = `${k}-action` }} /> : <div className="card"><p>No result yet. Start with a decision.</p><a className="go" href={`#${k}-action`}>Decide</a></div>)
          : <Diagnose k={k} />}
      </> : k === 'unknown' ? <Unknown /> : k === 'log' ? <Log items={log} /> : k === 'about' ? <About /> : <Home done={done} />}
      <p className="m" style={{ marginTop: 28, fontSize: 13 }}>Concept prototype with sample data. AI explanations, recommendations and outcomes are simulated. <a className="link" href="#about">Data, assumptions and sources</a></p>
    </main>
    <Tour step={tour} setStep={setTour} />
  </>
}
