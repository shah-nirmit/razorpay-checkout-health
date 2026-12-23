import { useState } from 'react'
import C from './data.js'

const WHY = {
  a: { rec: 'Show UPI first on mobile', why: 'UPI does not use the card OTP step, so shoppers can finish without it.', effect: 'Target: paid orders per mobile checkout from 62% to 65%, or about 300 more orders a month. That means saving about 4 in 10 of the 800 mobile card payments that fail each month. This is an assumption; the change may do nothing or lower sales, which is why it is tested first.', alt: 'Hiding cards was rejected: it would lose shoppers who only pay by card.' },
  b: { rec: 'Ask your developer to fix UPI app opening in Instagram’s browser', why: 'The drop began with your site update and appears only in this browser.', effect: 'Could recover up to 20 orders per three days (₹18,000) if the update is the cause.', alt: 'Hiding UPI in this browser was rejected: it removes a popular way to pay.' },
  c: { rec: 'Hide Bank A netbanking for now', why: 'Shoppers can pick another bank or method instead of hitting a failure.', effect: 'Could save some of the 10 orders per three days (₹9,000). Some shoppers may leave if they only use Bank A.', alt: 'Waiting was considered: it costs nothing but keeps sending shoppers into failures.' },
}
const TICKET = `UPI apps don't open from Instagram's in-app browser

Started: 20 Dec, the day of our site update
Impact: success 64% against a usual 84%; up to ₹18,000 in 3 days
Check: how the updated checkout opens UPI apps inside in-app browsers
Also check: Razorpay's docs suggest a callback URL when checkout doesn't open in Instagram's browser
Done when: success on this path is back near 84%`
const REASONS = ['I don’t agree with the cause', 'Too risky for sales', 'Not a good time', 'Something else']

function Preview({ before, after }) {
  return <div className="two">{[['Now', before], ['After approval', after]].map(([t, list]) => (
    <div className="phone" key={t}><b>{t}</b>{list.map(m => <div key={m} className={m.includes('hidden') ? 'pay off' : 'pay'}>{m}</div>)}</div>
  ))}</div>
}

export default function Action({ k, saved, save }) {
  const [share, setShare] = useState(50)
  const [days, setDays] = useState(24)
  const [hours, setHours] = useState(24)
  const [ticket, setTicket] = useState(TICKET)
  const [note, setNote] = useState('')
  const [limit, setLimit] = useState(3)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const w = WHY[k]
  const s = share / 100
  const need = Math.ceil(2000 / (s * (1 - s)) / (10000 / 30))
  const approve = detail => { save(k, { status: 'Approved', detail, share, days, limit, hours, day: 0 }); location.hash = `${k}-monitor` }
  const copy = async () => {
    try { await navigator.clipboard.writeText(ticket); setNote('Ticket copied.') }
    catch { setNote('Couldn’t copy. Select the ticket text and copy it.') }
  }
  return <>
    <h2>{w.rec}</h2>
    <p>{w.why}</p>
    <h2>What to expect</h2><p>{w.effect}</p><p className="m">{w.alt}</p>

    {k === 'a' && <Preview before={['Cards', 'UPI', 'Netbanking']} after={['UPI', 'Cards', 'Netbanking']} />}
    {k === 'c' && <Preview before={['Bank A', 'Bank B', 'Bank C']} after={['Bank A (hidden)', 'Bank B', 'Bank C']} />}

    {saved ? <div className="card" role="status">
      <b>{saved.status}</b><p>{saved.detail}</p>
      {saved.status === 'Approved' && <a className="go" href={`#${k}-monitor`}>Open monitor</a>}
      <button onClick={() => { save(k, null); setRejecting(false); setNote('') }}>{saved.status !== 'Approved' ? 'Undo rejection' : k === 'b' ? 'Withdraw ticket' : 'Stop and restore'}</button>
    </div> : <>
      <h2>Your controls</h2>
      {k === 'a' && <div className="card">
        <label>Share of mobile shoppers who see the change
          <select value={share} onChange={e => setShare(+e.target.value)}>{[10, 25, 50].map(v => <option key={v} value={v}>{v}%</option>)}</select></label>
        <label>Test length
          <select value={days} onChange={e => setDays(+e.target.value)}>{[14, 24, 35, 70].map(v => <option key={v} value={v}>{v} days</option>)}</select></label>
        <label>Stop automatically if paid orders fall by
          <select value={limit} onChange={e => setLimit(+e.target.value)}>{[1, 2, 3, 5].map(v => <option key={v} value={v}>{v} points</option>)}</select></label>
        <p className={days < need ? 'Medium' : 'm'}>At {share}%, a reliable answer needs about {need} days.{days < need && ' A shorter test may end with “not enough data”.'}</p>
      </div>}
      {k === 'c' && <div className="card"><label>Hide for
        <select value={hours} onChange={e => setHours(+e.target.value)}>{[6, 12, 24].map(v => <option key={v} value={v}>{v} hours</option>)}</select></label>
        <p className="m">Bank A returns automatically after this, or sooner if the downtime notice clears.</p></div>}
      {k === 'b' && <div className="card">
        <label>Developer ticket (you can edit it)<textarea rows="8" value={ticket} onChange={e => setTicket(e.target.value)} /></label>
        <button className="go" onClick={copy}>Copy ticket</button>
        {['email', 'WhatsApp'].map(c => <button key={c} onClick={() => approve(`Ticket marked as sent by ${c}. This is a simulation, so nothing was actually sent.`)}>Send by {c} (simulated)</button>)}
        <p className="m" role="status">{note}</p>
      </div>}
      {k !== 'b' && <button className="go" onClick={() => approve(k === 'a' ? `UPI first for ${share}% of mobile shoppers, for ${days} days.` : `Bank A netbanking hidden for ${hours} hours.`)}>{k === 'a' ? 'Approve test' : 'Approve hide'}</button>}
      <button onClick={() => setRejecting(!rejecting)}>Reject</button>
      {rejecting && <fieldset className="card"><legend>Why are you rejecting this?</legend>
        {REASONS.map(r => <label key={r}><input type="radio" name="r" checked={reason === r} onChange={() => setReason(r)} /> {r}</label>)}
        <button disabled={!reason} onClick={() => save(k, { status: 'Rejected', learn: `You rejected “${w.rec}” (${reason.toLowerCase()}). It won’t be suggested again unless the evidence changes.`, detail: `Reason: ${reason}. Nothing changed. The reason is saved to shape later recommendations (simulated).` })}>Confirm rejection</button>
      </fieldset>}
    </>}
    <p className="m" style={{ marginTop: 16 }}>Nothing on {C[k].n.startsWith('UPI') ? 'your checkout or site' : 'your checkout'} changes without your approval.</p>
  </>
}
