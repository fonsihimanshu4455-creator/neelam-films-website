import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import LegalPage, { P } from '../components/common/LegalPage'
import { mailHref } from '../lib/contactLinks'
import { openCookieSettings } from '../lib/consent'
import { SHEET_ENDPOINT } from '../lib/sheet'
import { POLICY_VERSION } from '../lib/legal'

const REQUESTS = ['See my data', 'Correct my data', 'Delete my data', 'Stop offers (withdraw marketing consent)', 'Nominate someone', 'Something else']

/** Short form for data requests: lands in the same Sheet, marked "Privacy request". */
function RequestForm() {
  const [f, setF] = useState({ name: '', reach: '', kind: REQUESTS[0], details: '', website: '' })
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.reach.trim()) return setState('error')
    setState('sending')
    if (!f.website) {
      const digits = f.reach.replace(/\D/g, '')
      const isMail = f.reach.includes('@')
      try {
        await fetch(SHEET_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: f.name.trim(),
            phone: isMail ? '' : digits,
            email: isMail ? f.reach.trim() : '',
            eventType: `Data request: ${f.kind}`,
            eventDetail: f.details.trim(),
            message: `Privacy notice v${POLICY_VERSION} | Page: ${window.location.href}`,
            source: 'Privacy request',
            timestamp: new Date().toISOString(),
          }),
        })
      } catch {
        // no-cors: the response can't be read
      }
    }
    setState('sent')
  }

  if (state === 'sent') {
    return (
      <p role="status" className="mt-6 rounded-[3px] border border-cream-300 bg-white p-5">
        Request received. We will confirm it is you (by a call or message to the number or email you gave) and reply within{' '}
        <P>number of days to answer a request</P>.
      </p>
    )
  }

  const input = 'mt-2 block min-h-[48px] w-full rounded-[3px] border border-ink-600/40 bg-white px-4 text-[16px] text-ink-950 focus:border-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-700/20'
  return (
    <form onSubmit={submit} noValidate className="mt-6 grid gap-5 rounded-[3px] border border-cream-300 bg-white p-5 sm:grid-cols-2 md:p-6">
      <label className="font-semibold">
        Your name
        <input className={input} value={f.name} onChange={set('name')} maxLength={80} autoComplete="name" required />
      </label>
      <label className="font-semibold">
        Phone or email you used with us
        <input className={input} value={f.reach} onChange={set('reach')} maxLength={120} required />
      </label>
      <label className="font-semibold sm:col-span-2">
        What would you like?
        <select className={input} value={f.kind} onChange={set('kind')}>
          {REQUESTS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <label className="font-semibold sm:col-span-2">
        Details <span className="font-normal text-ink-700">(optional)</span>
        <textarea className={`${input} min-h-[96px] py-3`} value={f.details} onChange={set('details')} maxLength={600} />
      </label>
      <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
        </label>
      </div>
      {state === 'error' && (
        <p role="alert" className="text-primary-700 sm:col-span-2">
          Please add your name and the phone or email you used with us.
        </p>
      )}
      <p className="text-small text-ink-700 sm:col-span-2">
        We use these details only to find your records and answer this request.
      </p>
      <button
        type="submit"
        disabled={state === 'sending'}
        className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] bg-primary-700 px-6 font-title text-[15px] font-semibold text-bone hover:bg-primary-800 disabled:cursor-progress sm:col-span-2 sm:justify-self-start"
      >
        {state === 'sending' ? 'Sending…' : 'Send request'}
      </button>
    </form>
  )
}

export default function Privacy() {
  const { data } = useData()
  const { contact } = data

  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy"
      description="How Neelam Films collects, uses, keeps and protects your personal data, your rights under India's DPDP Act, and our cookie policy."
      intro="This policy explains what personal data Neelam Films collects through this website, why, how long we keep it, who we share it with, and how you can use your rights. It also covers cookies."
    >
      <h2 id="who-we-are">1. Who we are</h2>
      <p>
        This website is run by <P>legal name of the business</P> (“Neelam Films”, “we”, “us”), <P>type of entity, e.g. proprietorship / partnership / private limited</P>,
        registered at <P>registered address</P>. GSTIN: <P>GSTIN</P>. Our studio is at {contact.address}.
      </p>
      <p>
        Under India’s Digital Personal Data Protection Act, 2023 (“DPDP Act”) and the DPDP Rules, 2025, we are the <b>Data Fiduciary</b> for the
        personal data described here.
      </p>

      <h2 id="what-we-collect">2. What we collect</h2>
      <table>
        <thead>
          <tr>
            <th>Where</th>
            <th>What</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Enquiry form (Contact page)</td>
            <td>
              Name, mobile number, email (optional), the services you pick, dates, venue or city, equipment, budget, your message and reference link,
              whether you prefer WhatsApp, and whether you want offers.
            </td>
          </tr>
          <tr>
            <td>Live events and camera rental pages</td>
            <td>Name, mobile number, event or equipment type, dates and city, and whether you want offers.</td>
          </tr>
          <tr>
            <td>Consent record (with every form)</td>
            <td>Time of submission, the version of this notice you saw, your offers choice, and the page address.</td>
          </tr>
          <tr>
            <td>WhatsApp, phone calls and email</td>
            <td>Your number or email address and whatever you choose to tell us.</td>
          </tr>
          <tr>
            <td>Privacy request form (below)</td>
            <td>Name, the phone or email you used with us, and your request.</td>
          </tr>
          <tr>
            <td>Cookies and tags, only if you allow them</td>
            <td>Device and browser details, IP address, pages visited, ad clicks and form-sent events (no name, phone or email).</td>
          </tr>
          <tr>
            <td>When you book us</td>
            <td>
              Billing name and address, GSTIN if you have one, payment records, and for equipment rental a government photo ID <P>which IDs you accept</P>.
            </td>
          </tr>
        </tbody>
      </table>
      <p>We do not ask for passwords, bank card details, health or biometric data through this website.</p>

      <h2 id="why">3. Why we use it, and on what basis</h2>
      <table>
        <thead>
          <tr>
            <th>Purpose</th>
            <th>Data</th>
            <th>Basis</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Reply to your enquiry, check dates and send a quote</td>
            <td>Form details, contact details</td>
            <td>Your consent when you send the form</td>
          </tr>
          <tr>
            <td>Deliver a booked service: studio, rental, event, shoot, web or digital work; invoices</td>
            <td>Contact, booking and billing details, ID for rentals</td>
            <td>Your consent; and keeping records the law requires (tax, GST)</td>
          </tr>
          <tr>
            <td>Send offers on WhatsApp, SMS or email</td>
            <td>Name, phone, email</td>
            <td>Your separate consent (the unticked offers box). Never needed to get a reply.</td>
          </tr>
          <tr>
            <td>Measure visits and our ads (Google, Meta)</td>
            <td>Cookie and device data</td>
            <td>Your consent in the cookie banner (“Ads &amp; analytics”)</td>
          </tr>
          <tr>
            <td>Play YouTube videos and Google Maps inside our pages</td>
            <td>Cookie and device data</td>
            <td>Your consent (“Embedded media”) or your click on “Play” or “Load the map”</td>
          </tr>
          <tr>
            <td>Answer privacy requests and complaints; keep this site secure and free of spam</td>
            <td>Request details, consent records</td>
            <td>Legal obligations and legitimate uses allowed under Section 7 of the DPDP Act</td>
          </tr>
        </tbody>
      </table>

      <h2 id="retention">4. How long we keep it</h2>
      <ul>
        <li>
          Enquiries that do not become a booking: <P>retention period, e.g. X months</P> from your last message, then deleted from our Sheet.
        </li>
        <li>
          Clients’ booking, billing and tax records: as long as Indian tax and GST law requires <P>period</P>.
        </li>
        <li>Rental ID copies: until the equipment is returned and any claim is settled, then deleted <P>period</P>.</li>
        <li>Offers list: until you withdraw consent.</li>
        <li>Consent records and request logs: as long as we need to show we had your consent, and at least one year.</li>
        <li>Cookie choice: stored on your own device until you change it or clear your browser.</li>
      </ul>

      <h2 id="sharing">5. Who we share it with</h2>
      <p>We do not sell personal data. We use these service providers (Data Processors and third parties):</p>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>What for</th>
            <th>When</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Google (Apps Script and Google Sheets)</td>
            <td>Receives and stores form enquiries</td>
            <td>Every form</td>
          </tr>
          <tr>
            <td>Vercel</td>
            <td>Hosts this website; keeps short server logs (IP address, pages)</td>
            <td>Every visit</td>
          </tr>
          <tr>
            <td>Google Ads and Google Analytics</td>
            <td>Measure visits and ad results</td>
            <td>Only with “Ads &amp; analytics” consent</td>
          </tr>
          <tr>
            <td>Meta (Facebook / Instagram) Pixel</td>
            <td>Measure ad results; we send no name, phone or email</td>
            <td>Only with “Ads &amp; analytics” consent</td>
          </tr>
          <tr>
            <td>YouTube (youtube-nocookie.com) and Google Maps</td>
            <td>Show video and the map</td>
            <td>Only with “Embedded media” consent or your click</td>
          </tr>
          <tr>
            <td>Meta WhatsApp, our phone and email providers</td>
            <td>Talk to you when you contact us</td>
            <td>When you message, call or email us</td>
          </tr>
          <tr>
            <td>
              <P>accountant / payment or any other provider you use</P>
            </td>
            <td>
              <P>purpose</P>
            </td>
            <td>
              <P>when</P>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        <b>Outside India:</b> Google, Meta and Vercel may store and process data on servers outside India, including the United States. The DPDP Act
        allows this except to countries the Government of India restricts; we will stop any transfer that becomes restricted.
      </p>
      <p>We may also share data when the law requires it, for example with a court, police or a tax authority.</p>

      <h2 id="security">6. How we protect it</h2>
      <ul>
        <li>
          Form data travels over HTTPS and is stored in a Google account <P>confirm: protected by two-step verification</P>.
        </li>
        <li>Only the people who handle enquiries can open the Sheet; it is never shared by public link.</li>
        <li>Enquiries are deleted on schedule (section 4), and we collect only what we need to quote.</li>
        <li>
          <P>any other measures you take, e.g. who has access, device locks</P>
        </li>
      </ul>

      <h2 id="your-rights">7. Your rights</h2>
      <p>Under the DPDP Act you can:</p>
      <ul>
        <li>
          <b>Access</b>: get a summary of the personal data we hold about you and what we do with it, and who we shared it with.
        </li>
        <li>
          <b>Correction and completion</b>: have wrong or incomplete data fixed.
        </li>
        <li>
          <b>Erasure</b>: have your data deleted when it is no longer needed, unless the law makes us keep it.
        </li>
        <li>
          <b>Withdraw consent</b> at any time. Withdrawing is as easy as giving it: stop offers by telling us on the same channel the offer came
          from, or with the form below, and change cookies from “Cookie settings” at the bottom of every page. Withdrawal does not undo what was done before it.
        </li>
        <li>
          <b>Grievance redressal</b>: complain to our Grievance Officer (section 8).
        </li>
        <li>
          <b>Nominate</b> someone to use these rights for you if you die or cannot act yourself.
        </li>
      </ul>
      <p>
        To use any of these rights, email <a href={mailHref({ email: contact.email })}>{contact.email}</a> or use this form. We will check it is you
        before we act, and reply within <P>number of days to answer a request</P>.
      </p>
      <RequestForm />

      <h2 id="contact-person">8. Grievance Officer and data questions</h2>
      <p>
        Name: <P>Grievance Officer name</P>
        <br />
        Email: <P>grievance email</P>
        <br />
        Phone: {contact.phone}
        <br />
        Address: <P>registered address</P>
      </p>
      <p>
        We will acknowledge a complaint within <P>days</P> and resolve it within <P>days</P>.
      </p>

      <h2 id="board">9. Complaining to the Data Protection Board of India</h2>
      <p>
        If you are not satisfied with our answer, you can complain to the Data Protection Board of India, which takes complaints online through its
        digital platform <P>link to the Board’s complaint page</P>. Please write to our Grievance Officer first, as the law asks.
      </p>

      <h2 id="children">10. Children</h2>
      <p>
        This website and our services are meant for adults. We do not knowingly collect data from anyone under 18, and we do not track or show
        targeted ads to children. If a parent or guardian believes a child has sent us details, write to us and we will delete them.
      </p>

      <h2 id="breach">11. If there is a data breach</h2>
      <p>
        If personal data we hold is exposed, we will contain it, inform the Data Protection Board of India and the people affected as the DPDP Rules
        require, explain what happened, what it means for them and what they can do, and fix the cause.
      </p>

      <h2 id="cookies">12. Cookies and similar technology</h2>
      <p>
        We ask before anything non-essential loads. Until you choose, no Google, Meta, YouTube or Maps code runs on our pages. Your choice is saved in
        your browser’s local storage with the time and this policy’s version.
      </p>
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th>What it does</th>
            <th>Default</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Strictly necessary</td>
            <td>Remembers your cookie choice and keeps an unfinished form during your visit. No tracking.</td>
            <td>Always on</td>
          </tr>
          <tr>
            <td>Ads &amp; analytics</td>
            <td>Google Ads (AW-18234415584), Google Analytics (G-1BMDMRW1XE), Meta Pixel. Google Consent Mode stays “denied” until you allow it.</td>
            <td>Off</td>
          </tr>
          <tr>
            <td>Embedded media</td>
            <td>YouTube (youtube-nocookie.com) videos, including the moving background on the home page, and Google Maps.</td>
            <td>Off</td>
          </tr>
        </tbody>
      </table>
      <p>
        <button type="button" onClick={openCookieSettings} className="font-semibold text-primary-700 underline underline-offset-4">
          Change cookie settings
        </button>
      </p>

      <h2 id="changes">13. Changes to this policy</h2>
      <p>
        When we change this policy we update the version and date at the top. For a material change we will show the cookie banner again, and tell
        clients whose data we hold by email or WhatsApp before the change applies to them.
      </p>
      <p>
        See also our <Link to="/terms">Terms</Link> and <Link to="/refund-cancellation">Refund &amp; Cancellation policy</Link>.
      </p>
    </LegalPage>
  )
}
