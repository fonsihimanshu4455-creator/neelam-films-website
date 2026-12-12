import { Link } from 'react-router-dom'
import LegalPage, { P } from '../components/common/LegalPage'

export default function RefundCancellation() {
  return (
    <LegalPage
      title="Refund & Cancellation"
      path="/refund-cancellation"
      description="Cancellation and refund rules for each Neelam Films service: studio, equipment rental, live events, production, and web and digital work."
      intro="This website takes no online payments. You pay only after a booking is confirmed, through the details we send you. The rules below apply to those payments; the written quote for your booking can set different terms, and then the quote applies."
    >
      <h2 id="how">1. How to cancel or ask for a refund</h2>
      <ul>
        <li>
          Tell us in writing (email <P>email for cancellations</P> or WhatsApp on our official number). The time we receive your message is the
          cancellation time.
        </li>
        <li>
          Approved refunds go back to the account you paid from within <P>number of working days</P>.
        </li>
        <li>If we cancel for a reason on our side, you get a full refund of everything you paid for that booking.</li>
        <li>
          Bank or gateway charges: <P>who bears them</P>.
        </li>
      </ul>

      <h2 id="studio">2. Recording and podcast studio</h2>
      <table>
        <thead>
          <tr>
            <th>When you cancel</th>
            <th>Refund</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              More than <P>hours or days</P> before the session
            </td>
            <td>
              <P>refund or free reschedule</P>
            </td>
          </tr>
          <tr>
            <td>
              Within <P>hours or days</P> of the session
            </td>
            <td>
              <P>refund amount</P>
            </td>
          </tr>
          <tr>
            <td>No-show</td>
            <td>
              <P>refund amount, if any</P>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Rescheduling: <P>how many times / how far ahead</P>.
      </p>

      <h2 id="rental">3. Equipment rental</h2>
      <table>
        <thead>
          <tr>
            <th>When you cancel</th>
            <th>Refund</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              More than <P>hours</P> before pickup
            </td>
            <td>
              <P>refund amount</P>
            </td>
          </tr>
          <tr>
            <td>
              Within <P>hours</P> of pickup
            </td>
            <td>
              <P>refund amount</P>
            </td>
          </tr>
          <tr>
            <td>Returned early</td>
            <td>
              <P>whether unused days are refunded</P>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        The security deposit is refunded as set out in our <Link to="/terms#rental">Terms</Link>, after any charge for damage, loss or late return.
      </p>

      <h2 id="events">4. Live events and live streaming</h2>
      <table>
        <thead>
          <tr>
            <th>When you cancel</th>
            <th>Refund</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              More than <P>days</P> before the event
            </td>
            <td>
              <P>refund amount</P>
            </td>
          </tr>
          <tr>
            <td>
              <P>days</P> to <P>days</P> before
            </td>
            <td>
              <P>refund amount</P>
            </td>
          </tr>
          <tr>
            <td>
              Less than <P>days</P> before, or on the day
            </td>
            <td>
              <P>refund amount</P>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Costs we have already paid to others for your event (venue equipment, travel, hired crew or gear) are deducted from any refund, with receipts{' '}
        <P>confirm</P>.
      </p>

      <h2 id="production">5. Film and video production</h2>
      <ul>
        <li>
          Cancelled before the shoot: <P>refund rule, e.g. advance refunded minus pre-production work done</P>.
        </li>
        <li>
          Cancelled after the shoot: <P>rule, e.g. shoot days and work done are payable</P>.
        </li>
        <li>
          Revisions: <P>number of revision rounds included</P>; extra rounds are quoted separately. Dissatisfaction with creative choices after
          approval is not a ground for refund.
        </li>
      </ul>

      <h2 id="digital">6. Website, app and digital growth work</h2>
      <ul>
        <li>
          Web and app projects: work is billed by milestone <P>milestones</P>. If you cancel, milestones already delivered are payable and the advance
          for work not started is <P>refunded / kept</P>.
        </li>
        <li>
          Monthly digital growth plans: cancel with <P>notice period</P> notice. The month already started is not refunded <P>confirm</P>.
        </li>
        <li>Ad spend paid to Google, Meta or other platforms is non-refundable from our side once spent.</li>
      </ul>

      <h2 id="force-majeure">7. If an event outside anyone’s control stops the booking</h2>
      <p>
        We first offer a new date at no extra charge. If no date works, <P>refund rule for force majeure</P>.
      </p>

      <h2 id="questions">8. Questions and complaints</h2>
      <p>
        Contact us using the details in our <Link to="/privacy#contact-person">Privacy Policy</Link>. This policy does not affect your rights under
        the Consumer Protection Act, 2019.
      </p>
    </LegalPage>
  )
}
