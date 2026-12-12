import { Link } from 'react-router-dom'
import LegalPage, { P } from '../components/common/LegalPage'

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      path="/terms"
      description="Terms for Neelam Films services: quotes and bookings, payment, studio and equipment rental rules, footage rights, liability and governing law."
      intro="These terms apply when you use this website or book any Neelam Films service. A written quote or agreement for your project can add to or change them; where it does, the written quote or agreement wins."
    >
      <h2 id="who">1. Who we are</h2>
      <p>
        “Neelam Films”, “we” or “us” means <P>legal name of the business</P>, <P>registered address</P>, GSTIN <P>GSTIN</P>. “You” means the person or
        organisation that enquires or books.
      </p>

      <h2 id="services">2. Our services</h2>
      <p>
        Film and video production; live event production and coverage; live streaming; recording and podcast studio sessions; camera, lens, lighting
        and audio equipment rental; website and app development; and digital growth services such as social media and personal brand work. Prices on
        this website are starting points, not offers. The final scope and price are those in your written quote.
      </p>

      <h2 id="booking">3. Quotes and bookings</h2>
      <ul>
        <li>Sending a form, a WhatsApp message or a call is an enquiry. It does not reserve a date, the studio or equipment.</li>
        <li>
          A quote is valid for <P>number of days</P> from the date on it.
        </li>
        <li>
          A booking is confirmed only when you have accepted the quote in writing (email or WhatsApp is fine) <b>and</b> we have received the advance
          of <P>advance amount or percentage</P>. We then send a written confirmation.
        </li>
        <li>Changes to dates, scope or crew after confirmation depend on availability and may change the price.</li>
      </ul>

      <h2 id="payment">4. Payment</h2>
      <ul>
        <li>This website does not take payments. We share payment details only through our official number or email after you confirm a booking.</li>
        <li>
          Balance due: <P>when the balance is due, e.g. before delivery / on the event day / within X days of invoice</P>.
        </li>
        <li>Prices are in Indian rupees. GST is added where it applies and shown on the invoice.</li>
        <li>
          Late payment: <P>what happens, e.g. we hold final files until paid / interest rate</P>.
        </li>
        <li>Travel, stay and permits outside Delhi NCR are charged as agreed in the quote.</li>
      </ul>

      <h2 id="studio">5. Recording and podcast studio rules</h2>
      <ul>
        <li>Sessions start and end at the booked time. Extra time is charged at the hourly rate if the studio is free.</li>
        <li>
          Late arrival: <P>rule, e.g. time lost is not added back</P>.
        </li>
        <li>No smoking, alcohol or food near the equipment. Only the number of guests agreed may attend.</li>
        <li>You pay for damage caused by you or your guests, beyond normal wear.</li>
        <li>
          Raw recordings are kept for <P>number of days</P> after the session; take your copy within that time.
        </li>
      </ul>

      <h2 id="rental">6. Equipment rental rules</h2>
      <ul>
        <li>
          ID: the person collecting must show an original government photo ID <P>which IDs you accept</P>; we keep a copy until the return is settled.
        </li>
        <li>
          Security deposit: <P>deposit amount, or how it is set</P>, refunded within <P>days</P> after the equipment comes back complete and working.
        </li>
        <li>Check the equipment at handover. Once you take it, you are responsible for it until it is back with us.</li>
        <li>
          Damage, loss or theft: you pay the repair cost, or the replacement cost if it cannot be repaired <P>any cap, excess or insurance terms</P>.
          Report it to us at once; for theft, file a police report.
        </li>
        <li>
          Late return: <P>late fee, e.g. one extra day’s rent per day or part day</P>.
        </li>
        <li>Do not lend, sub-rent or take the equipment outside the agreed city without our written permission.</li>
      </ul>

      <h2 id="your-material">7. Material you give us</h2>
      <ul>
        <li>
          You confirm you own, or have permission to use, every logo, script, music, footage, photo and brand you give us, and that you have the
          consent of the people and places that appear in material you supply.
        </li>
        <li>
          For our shoots, you arrange permission from the venue and from people in the shot where needed (for example signed releases from
          performers, guests or models), unless the quote says we will.
        </li>
        <li>You are responsible for any claim that arises from material you supplied.</li>
      </ul>

      <h2 id="ownership">8. Who owns the footage and work</h2>
      <ul>
        <li>
          Once you have paid in full, you may use the final delivered edits for the purposes in the quote <P>ownership model: full transfer of
          copyright, or a licence; any limits such as broadcast or paid ads</P>.
        </li>
        <li>
          Raw footage, project files and unused material: <P>whether these are included, and for how long you keep them</P>.
        </li>
        <li>Music, stock footage and fonts licensed from others stay under their licence terms.</li>
        <li>Websites and apps: code and content pass to you on full payment, apart from third-party tools and our reusable components.</li>
      </ul>

      <h2 id="portfolio">9. Showing your project in our portfolio</h2>
      <p>
        We may show short extracts, stills or the finished work on our website, social media and showreel, unless you tell us in writing before the
        project starts that you do not want this, or the work is confidential. We never publish unreleased work before you do.
      </p>

      <h2 id="liability">10. Limits of our liability</h2>
      <ul>
        <li>
          Our total liability for a project is limited to the amount you paid us for that project <P>confirm the cap</P>.
        </li>
        <li>We are not liable for indirect losses such as lost profit or business, or for delays caused by you or third parties (venues, platforms, internet).</li>
        <li>Live streams depend on the venue’s power and internet connection; we are not liable for interruptions outside our control.</li>
        <li>Nothing here limits liability that the law does not allow us to limit, or your rights under the Consumer Protection Act, 2019.</li>
      </ul>

      <h2 id="force-majeure">11. Events outside anyone’s control</h2>
      <p>
        Neither side is responsible for failing to perform because of events outside reasonable control, such as natural disasters, epidemics,
        government orders, riots, strikes or a venue closing. We will work with you to move the date; what happens to payments is set out in
        our <Link to="/refund-cancellation">Refund &amp; Cancellation policy</Link>.
      </p>

      <h2 id="website">12. Using this website</h2>
      <p>
        The text, images, videos and logos on this website belong to Neelam Films or are used with permission. Do not copy them without asking. Our{' '}
        <Link to="/privacy">Privacy Policy</Link> explains how we handle personal data.
      </p>

      <h2 id="law">13. Governing law and courts</h2>
      <p>These terms are governed by the laws of India. The courts at Delhi have exclusive jurisdiction over any dispute.</p>

      <h2 id="contact">14. Questions</h2>
      <p>
        Write to <P>contact email for terms and disputes</P>. Consumer complaints can also go to our Grievance Officer listed in the{' '}
        <Link to="/privacy#contact-person">Privacy Policy</Link>.
      </p>
    </LegalPage>
  )
}
