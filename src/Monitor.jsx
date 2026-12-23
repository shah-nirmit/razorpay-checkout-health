import { useEffect, useState } from 'react'

const SCEN = { a: { win: 'UPI first helps', flat: 'No clear change', harm: 'Change hurts orders' }, b: { win: 'Fix works', flat: 'Fix fails' }, c: { win: 'Bank recovers at 18 hours', flat: 'Bank stays down' } }

export function sim(k, d) {
  const day = d.day || 0, scen = d.scen || 'win'
  if (k === 'a') {
    const s = d.share / 100, need = Math.ceil(2000 / (s * (1 - s)) / (10000 / 30))
    const at = t => ({ control: 62, test: { win: 65.3, flat: 62.4, harm: 56 }[scen] + 2.4 * Math.sin(t * 1.7) / Math.sqrt(t) })
    const range = t => 196 * Math.sqrt(0.2331 * (1 / (t * 10000 / 30 * s) + 1 / (t * 10000 / 30 * (1 - s))))
    // Stop only when the drop is past the limit AND larger than chance would explain.
    let stop = 0
    for (let t = 7; t <= day && !stop; t++) { const drop = at(t).control - at(t).test; if (drop >= d.limit && drop > range(t)) stop = t }
    const t = stop || day, now = t ? at(t) : { control: 62, test: 62 }
    const diff = now.test - now.control
    const ci = t ? range(t) : 0
    const end = !!stop || day >= d.days
    const verdict = stop ? 'harm' : d.days < need ? 'short' : diff - ci > 0 ? 'win' : 'flat'
    return { end, max: d.days, step: 1, unit: 'Day', t, need, diff, ci, verdict, now, at }
  }
  if (k === 'b') {
    const now = day ? (scen === 'win' ? [78, 83, 84] : [65, 66, 64])[day - 1] : 64
    return { end: day >= 3, max: 3, step: 1, unit: 'Day', now, verdict: scen === 'win' ? 'win' : 'flat' }
  }
  const up = scen === 'win' && day >= 18
  const hidden = up ? 18 : day
  return { end: up || day >= d.hours, max: d.hours, step: 6, unit: 'Hour', up, saved: Math.round(hidden / 8), verdict: up ? 'win' : 'flat' }
}

const Meter = ({ label, value, bad }) => <><p>{label}: <b>{value.toFixed(1)}%</b></p><div className="meter"><i className={bad ? 'n' : ''} style={{ width: `${value}%` }} /></div></>

export function Monitor({ k, d, update, stop, paused }) {
  const [play, setPlay] = useState(false)
  const r = sim(k, d), day = d.day || 0
  const go = to => update({ day: Math.min(to, r.max) })
  useEffect(() => {
    if (!play) return
    if (r.end || paused) { setPlay(false); return }
    const id = setTimeout(() => go(day + r.step), 450)
    return () => clearTimeout(id)
  }, [play, day, r.end, paused])
  const waiting = k === 'b' && !d.fixed
  return <>
    <div className="card">
      <p className="m">{r.unit} {k === 'a' ? r.t : day} of {r.max}</p>
      <div className="meter"><i style={{ width: `${(k === 'a' ? r.t : day) / r.max * 100}%` }} /></div>
      {k === 'a' && <>
        <p className="m">Paid orders per mobile checkout opened</p>
        <Meter label={`UPI first (${d.share}% of shoppers)`} value={r.now.test} bad={r.diff <= -d.limit} />
        <Meter label="Current checkout" value={r.now.control} />
        <p className={r.verdict === 'harm' ? 'bad' : day < r.need ? 'warn' : 'ok'}>{r.verdict === 'harm' ? 'Stopped early: paid orders fell past your limit.' : day < r.need ? `Not enough data yet. A reliable answer needs about ${r.need} days.` : 'Enough data to judge at the end of the test.'}</p>
        <p className="m">Checked daily from day 7. Stops automatically if paid orders are down {d.limit} points or more and the drop is bigger than chance would explain.</p>
      </>}
      {k === 'b' && (waiting ? <p className="warn">Waiting for your developer to mark the fix live.</p> : <Meter label="UPI success in Instagram’s browser (usual 84%)" value={r.now} bad={r.now < 75} />)}
      {k === 'c' && <>
        <p className="big">{r.saved}</p><p>orders estimated saved by shoppers paying another way</p>
        <p className={r.up ? 'ok' : 'warn'}>{r.up ? 'Downtime notice cleared. Bank A is back on checkout.' : r.end ? 'Hide period is over. Bank A is back on checkout, but the downtime notice is still open.' : 'Bank A is hidden. Downtime notice is open.'}</p>
      </>}
    </div>
    {paused ? <div className="card notice"><b>Test paused: payment data is delayed.</b><p>The stop rule can’t be checked, so every shopper sees the normal checkout until data returns.</p></div>
    : waiting ? <button className="go" onClick={() => update({ fixed: true })}>Simulate: developer marks fix live</button>
      : r.end ? <a className="go" href={`#${k}-result`}>See result</a> : <>
        <button className="go" onClick={() => go(day + r.step)}>Next {r.unit.toLowerCase()}</button>
        <button onClick={() => setPlay(!play)}>{play ? 'Pause' : 'Play'}</button>
        <button onClick={() => { setPlay(false); go(r.max) }}>Jump to end</button>
        {stop && <button onClick={stop}>Stop and restore</button>}
      </>}
    <label style={{ marginTop: 16 }}>Demo outcome (simulation only)
      <select value={d.scen || 'win'} onChange={e => { setPlay(false); update({ scen: e.target.value, day: 0, outcome: null, learn: null }) }}>{Object.entries(SCEN[k]).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  </>
}

const TEXT = {
  a: { win: ['UPI first won', ['Keep UPI first', 'Roll back'], 'When mobile card OTP fails, showing UPI first is worth testing again.'], flat: ['No clear gain', ['Roll back', 'Keep anyway'], 'UPI first did not clearly help. Look at OTP delivery with the bank or card network next.'], harm: ['Stopped automatically. Your old checkout is back.', ['Close test'], 'Do not push UPI first for this failure without a smaller trial.'], short: ['Not enough data to decide', ['Roll back', 'Run a longer test'], 'This traffic share needs a longer test.'] },
  b: { win: ['Fix confirmed', ['Close ticket'], 'Test Instagram’s browser after every checkout update.'], flat: ['Not fixed', ['Reopen ticket'], 'The site update may not be the only cause. Collect the error shown inside Instagram’s browser.'] },
  c: { win: ['Bank A recovered and is back', ['Done'], 'A short hide kept shoppers paying while this bank was down.'], flat: ['Bank A may still be failing', ['Leave it visible', 'Hide it again'], 'Outages can outlast the hide window, so check the notice before restoring.'] },
}

export function Result({ k, d, update, redo, locked }) {
  const r = sim(k, d)
  if (!r.end) return <div className="card"><p>No result yet.</p><a className="go" href={`#${k}-monitor`}>Open monitor</a></div>
  const [title, choices, learn] = TEXT[k][r.verdict]
  return <>
    <div className="card" role="status">
      <h2 style={{ marginTop: 0 }} className={r.verdict === 'win' ? 'ok' : r.verdict === 'harm' ? 'bad' : 'warn'}>{title}</h2>
      {k === 'a' && <>
        <p className="big">{r.diff > 0 ? '+' : ''}{r.diff.toFixed(1)} pts</p>
        <p>paid orders per checkout. Likely range {(r.diff - r.ci).toFixed(1)} to {(r.diff + r.ci).toFixed(1)} points.</p>
        {r.verdict === 'win' && <p>If the lift holds, about {Math.round(r.diff * 100)} more orders a month, or ₹{(r.diff * 0.9).toFixed(1)} lakh.</p>}
      </>}
      {k === 'b' && <p>Success is {r.now}%, against 64% before and a usual 84%. This is a before and after comparison, so other changes could also explain it.</p>}
      {k === 'c' && <p>About {r.saved} orders saved. This is an estimate, not a controlled test.</p>}
      {d.outcome ? <><p><b>Your decision: {d.outcome}</b></p><p>What the product learned (simulated): {learn}</p><a className="go" href="#home">Back to checkout health</a></>
        : locked ? <p className="warn">{locked}</p> : choices.map((c, i) => <button key={c} className={i ? '' : 'go'} onClick={() => ['Run a longer test', 'Hide it again', 'Reopen ticket'].includes(c) ? redo() : update({ outcome: c, learn })}>{c}</button>)}
    </div>
  </>
}
