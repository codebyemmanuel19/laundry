import { Link } from 'react-router-dom';

const CONTACT = { company: 'CBE Agency', app: 'CleanDesk', whatsapp: '+234 904 272 7249', email: '', updated: '12 December 2026' };

function Doc({ title, children }) {
  return (
    <div className="page legal">
      <a href="/settings" className="link" onClick={(e) => { e.preventDefault(); if (window.history.length > 1) window.history.back(); else window.location.href = '/'; }}>&larr; Back</a>
      <h1>{title}</h1>
      <div className="muted small">Last updated: {CONTACT.updated}</div>
      {children}
      <h2>Contact us</h2>
      <p>
        {CONTACT.company}, Port Harcourt, Rivers State, Nigeria.<br />
        WhatsApp: {CONTACT.whatsapp}
        {CONTACT.email ? <><br />Email: {CONTACT.email}</> : null}
      </p>
      <div className="legal-links">
        <Link to="/privacy">Privacy Policy</Link><span>{'\u00B7'}</span><Link to="/terms">Terms of Use</Link>
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <Doc title="Privacy Policy">
      <p>
        {CONTACT.app} is a tool that helps laundry and dry-cleaning shops manage orders, receipts, payments and customers.
        It is run by {CONTACT.company}. This page explains what information we keep and how we use it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Your account:</b> your shop name, address, phone number, and your login details. Passwords are stored in a scrambled (hashed) form. We cannot read them.</li>
        <li><b>Your shop records:</b> customer names and phone numbers, orders, items, prices, payments and balances that you enter into the app.</li>
        <li><b>Your plan:</b> your trial and payment dates, so we know when your plan is active.</li>
      </ul>

      <h2>Your customers' information</h2>
      <p>
        Customer details you enter belong to your shop. We store them only so the app can work for you (for example, to show history and send receipts).
        You are responsible for having a good reason to keep your customers' details and for using them properly.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>To run the app: save your orders, show your reports and generate receipts.</li>
        <li>To support you when you contact us.</li>
        <li>To check payments for your plan and keep your account active.</li>
      </ul>
      <p>We do not sell your information. We do not show ads in the app.</p>

      <h2>Receipt links</h2>
      <p>
        When you share a receipt link, anyone who has that link can open the receipt. It shows the shop, items, amounts and order status.
        It does not show the customer's phone number. Only share links with the right customer.
      </p>

      <h2>Where information is stored</h2>
      <p>
        We use trusted hosting providers to run the app and keep the database (such as Vercel, Render and Neon). Their servers may be outside Nigeria.
        They only process information to provide those services.
      </p>

      <h2>Payments</h2>
      <p>Plan payments are made by bank transfer. We do not collect or store your card details in the app.</p>

      <h2>Keeping information</h2>
      <p>
        We keep your information while your account is open. If you want your account and records deleted, contact us and we will delete them.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask to see, correct or delete the information we hold about your shop. Contact us using the details below.
      </p>

      <h2>Security</h2>
      <p>
        We take reasonable steps to protect your information. No system is perfectly safe, so please keep your password private
        and sign out on shared phones.
      </p>

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date above. Using the app after a change means you accept it.</p>
    </Doc>
  );
}

export function Terms() {
  return (
    <Doc title="Terms of Use">
      <p>
        These terms apply when you use {CONTACT.app}, run by {CONTACT.company}. By creating an account you agree to them.
      </p>

      <h2>The service</h2>
      <p>
        {CONTACT.app} helps you record orders, print or share receipts, track payments and keep customer history.
        It is a record-keeping tool. You remain responsible for your business and your customers.
      </p>

      <h2>Free trial and plan</h2>
      <ul>
        <li>Every new shop gets a free trial of 7 days.</li>
        <li>After the trial, the plan is {'\u20A6'}3,000 per month, paid by bank transfer to the account shown in Settings.</li>
        <li>After we confirm your payment, 30 days are added to your account.</li>
        <li>If your plan ends, you can still view your orders and customers, but you cannot add new orders or payments until you pay.</li>
        <li>Prices may change. We will tell you before a change applies to you.</li>
      </ul>

      <h2>Your account</h2>
      <p>
        Keep your password private. You are responsible for what happens under your account.
        Give us correct shop details.
      </p>

      <h2>Your data</h2>
      <p>
        Your records are yours. We do not sell them. You can ask us to delete your account and records at any time.
        See our <Link to="/privacy">Privacy Policy</Link> for more.
      </p>

      <h2>Fair use</h2>
      <p>Do not use the app for anything illegal, to harm others, or to try to break or misuse the service.</p>

      <h2>Availability</h2>
      <p>
        We work to keep the app running, but we cannot promise it will always be available or error-free.
        We may update or improve it from time to time. Please keep your own backup of important records when you can.
      </p>

      <h2>Limits</h2>
      <p>
        The app is provided as it is. To the extent the law allows, {CONTACT.company} is not responsible for lost income or
        losses that come from using the app, or from the app being unavailable.
      </p>

      <h2>Ending your account</h2>
      <p>
        You can stop using the app at any time. We may suspend an account that breaks these terms.
      </p>

      <h2>Law</h2>
      <p>These terms follow the laws of the Federal Republic of Nigeria.</p>

      <h2>Changes</h2>
      <p>We may update these terms. We will change the date above when we do.</p>
    </Doc>
  );
}