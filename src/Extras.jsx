export function Unknown() {
  return <>
    <a href="#home" style={{ color: 'var(--blue)' }}>All problems</a>
    <h1 style={{ marginTop: 10 }}>Wallet payments dipped, but we can’t tell why</h1>
    <span className="tag warn">Low confidence</span>
    <div className="grid" style={{ marginTop: 14 }}>
      <div className="card"><p className="m">What happened</p><div className="big">3 of 8</div><p>wallet payments failed. Usually it’s about 1 of 8.</p></div>
      <div className="card"><p className="m">Why there’s no diagnosis</p><p>8 payments are too few, and the failures carry no detailed error reason. This could be chance.</p></div>
      <div className="card"><p className="m">What to do</p><p><b>Change nothing for now.</b></p><p>We’ll look again after 30 wallet payments. If it persists, ask support for the error detail.</p></div>
    </div>
  </>
}

export function Log({ items }) {
  return <>
    <a href="#home" style={{ color: 'var(--blue)' }}>All problems</a>
    <h1 style={{ marginTop: 10 }}>Activity log</h1>
    <p className="m">Who did what, and when, in this demo.</p>
    {items.length ? items.map((x, i) => <div className="card" key={i}><p className="m">{x.at}. {x.who}</p><b>{x.what}</b></div>)
      : <div className="card">Nothing yet. Approve or reject an action and it appears here.</div>}
  </>
}

const D = 'https://razorpay.com/docs/payments/'
const A = ({ to, children }) => <a className="link" href={to} target="_blank" rel="noreferrer">{children}</a>
const ASSUME = [
  ['1,000 payment attempts in three days, ₹900 average order', 'Compare with real volumes and order values for small online brands.'],
  ['Each extra failed payment is a lost order', 'Match failed payments to later successful ones on the same order. Retries would lower the ₹54,000.'],
  ['The shopper’s browser is known', 'Razorpay’s public analytics page doesn’t mention browser. Checkout or the merchant’s site would have to record it.'],
  ['The merchant shares when their site changed', 'Ask for a store platform connection, or a one-line note after each update.'],
  ['10,000 mobile checkouts a month, 62% of them paid', 'Use real checkout data to set the test length for each merchant.'],
  ['UPI first adds 3 points', 'Unproven. The test exists to find out.'],
]

export function About() {
  return <>
    <a href="#home" style={{ color: 'var(--blue)' }}>All problems</a>
    <h1 style={{ marginTop: 10 }}>Data, assumptions and sources</h1>
    <p>Dewleaf Skincare is made up, and so is every figure. No real merchant data or Razorpay account was used.</p>
    <h2>What is real and what is simulated</h2>
    <div className="grid">
      <div className="card"><b>Working in this demo</b><p>Screens, approvals, permissions, activity log, test length and the stop rule.</p></div>
      <div className="card"><b>Simulated</b><p>Payment data, AI explanations, test outcomes, sending tickets and changes to checkout.</p></div>
      <div className="card"><b>External services</b><p>None. No APIs or datasets are called. The app is built with React and Vite.</p></div>
    </div>
    <h2>Who does what in the real product</h2>
    <div className="grid">
      <div className="card"><b>Statistics</b><p>Find drops, size the loss and judge tests. AI never makes up a number.</p></div>
      <div className="card"><b>AI</b><p>Compares possible causes, explains the evidence, drafts the action, and says when it can’t tell.</p></div>
      <div className="card"><b>The merchant</b><p>Edits, approves, rejects or stops. Nothing changes without them.</p></div>
    </div>
    <h2>Assumptions, and how to check them</h2>
    {ASSUME.map(([a, v]) => <div className="card" key={a}><b>{a}</b><p className="m">{v}</p></div>)}
    <h2>What Razorpay offers today, from its public pages</h2>
    <ul>
      <li><A to={`${D}dashboard/analytics-suite/overview`}>Analytics</A> shows success rates and failures by source, step and reason.</li>
      <li><A to="https://razorpay.com/blog/meet-ray-your-always-on-ai-account-manager-now-live-on-whatsapp/">RAY</A> watches account health and can link a dip to a card network, bank downtime or checkout drop-off.</li>
      <li><A to="https://razorpay.com/blog/enabling-merchant-success-razorpays-proactive-approach-to-downtime-management/">Downtime alerts</A> warn shoppers at checkout and notify merchants.</li>
      <li><A to={`${D}dashboard/account-settings/payment-configuration/`}>Payment configuration</A> lets merchants hide or reorder methods themselves.</li>
      <li><A to={`${D}payment-gateway/web-integration/standard/troubleshooting-faqs.md`}>Checkout FAQs</A> cover the callback URL for Instagram’s browser.</li>
    </ul>
    <p><b>What this adds:</b> it includes causes on the merchant’s own side, ranks problems by lost sales, and takes each one through approval, a test with a stop rule, and a measured result.</p>
  </>
}

const TOUR = [
  ['home', 'Start here: the money at risk and where the drop comes from.'],
  ['a', 'Each problem answers three questions first. Open the evidence below.'],
  ['a-action', 'Set the traffic share and stop limit, then press Approve test.'],
  ['a-monitor', 'Press Play or Jump to end. No result appears before the test ends.'],
  ['a-result', 'Keep or roll back. The decision is remembered.'],
  ['b', 'A different cause: this one needs a developer ticket.'],
  ['c', 'A bank outage: hide the option for a while.'],
  ['unknown', 'When there isn’t enough information, the product says so.'],
  ['log', 'Every decision is recorded. You’ve finished the tour.'],
]

export function Tour({ step, setStep }) {
  if (step === null) return null
  const to = i => { setStep(i); location.hash = TOUR[i][0] }
  return <div className="tour" role="region" aria-label="Guided tour">
    <p><b>Step {step + 1} of {TOUR.length}.</b> {TOUR[step][1]}</p>
    {step > 0 && <button onClick={() => to(step - 1)}>Back</button>}
    {step < TOUR.length - 1 && <button className="go" onClick={() => to(step + 1)}>Next</button>}
    <button onClick={() => setStep(null)}>Close tour</button>
  </div>
}
