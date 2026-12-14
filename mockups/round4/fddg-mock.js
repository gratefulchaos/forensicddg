// Shared behaviour for the FDDG mockups.
//  - mobile menu
//  - the inquiry form (built into #inquiry), which branches on whether the
//    client is an attorney or investigator, and what kind of documents they have
//  - Option B capability filter, Option C expandable service cards
// The form is a mockup: submitting validates and shows a thank-you panel; nothing is sent.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------- mobile menu ----------
  const toggle = $('#nav-toggle'), links = $('#nav-links');
  if (toggle && links) {
    toggle.onclick = () => links.classList.toggle('open');
    $$('a', links).forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
  }

  // ---------- inquiry form ----------
  const mount = $('#inquiry');
  if (mount) {
    mount.innerHTML = `
    <form id="contact-form" novalidate>
      <div class="inq-block">
        <div class="inq-step"><b>1</b>About you</div>
        <div class="inq-q">Are you…</div>
        <div class="seg">
          <label><input required type="radio" name="attorney" value="is-attorney"><span>An attorney or law office</span></label>
          <label><input type="radio" name="attorney" value="investigator"><span>A licensed private investigator</span></label>
          <label><input type="radio" name="attorney" value="has-attorney"><span>Represented by an attorney</span></label>
          <label><input type="radio" name="attorney" value="no-attorney"><span>Not yet working with an attorney</span></label>
        </div>
        <div class="cond" id="atty-info">
          <div class="cond-title">Your attorney</div>
          <div class="fields">
            <div class="full"><label class="f">Name and firm <span class="opt">— optional</span></label><input type="text" name="attorney-name" placeholder="Name, firm"></div>
          </div>
        </div>
        <div class="hint" id="no-atty">With few exceptions, we work through an attorney or law firm. Please have your attorney contact us.</div>
        <details class="why-atty">
          <summary>Why we work through attorneys</summary>
          <p>With few exceptions, we work directly with the attorney or law firm rather than with the individual client. This protects privilege for the client and the case: once an examiner is listed as an expert, everything said to them can be discoverable, starting with the first call.</p>
          <p>An attorney also knows which documents matter and can obtain or subpoena ones an individual can’t. And it keeps the examination objective. The examiner needs the question, not the whole story: for example, “Did our mother sign this deed of trust?” rather than “We know our brother forged it.”</p>
        </details>
      </div>

      <div class="inq-block">
        <div class="inq-step"><b>2</b>Your documents</div>
        <div class="inq-q">What needs to be examined?</div>
        <div class="choice-grid">
          <label class="choice"><input type="radio" name="doc-kind" value="paper" required><span><i>📜</i><strong>Traditional documents</strong><em>Handwriting, signatures, ink, alterations</em></span></label>
          <label class="choice"><input type="radio" name="doc-kind" value="digital"><span><i>🖥️</i><strong>Digital files</strong><em>PDFs, Office files, images, email</em></span></label>
          <label class="choice"><input type="radio" name="doc-kind" value="both"><span><i>🗂️</i><strong>Both</strong><em>Traditional and digital together</em></span></label>
          <label class="choice"><input type="radio" name="doc-kind" value="unsure"><span><i>❔</i><strong>Not sure yet</strong><em>We’ll help work it out</em></span></label>
        </div>
      </div>

      <div class="inq-block">
        <div class="inq-step"><b>3</b>How to reach you</div>
        <div class="fields">
          <div><label class="f">Name</label><input required type="text" name="name" placeholder="Full name"></div>
          <div><label class="f">Email</label><input required type="email" name="email" placeholder="you@example.com"></div>
          <div><label class="f">Phone <span class="opt">— optional</span></label><input type="tel" name="phone" placeholder="(555) 555-5555"></div>
          <div><label class="f">Firm or organization <span class="opt">— optional</span></label><input type="text" name="organization" placeholder="Firm or company"></div>
        </div>
        <label class="agree"><input type="checkbox" name="sms-optin"><span>I agree to receive text messages from Forensic Digital Document Group about my inquiry and case (status updates, scheduling, and follow-ups). Message and data rates may apply. Reply STOP to opt out. Consent is not a condition of any purchase.</span></label>
        <label class="agree"><input required type="checkbox" name="agree-terms"><span>I have read and agree to the <a href="#">Privacy Policy</a> and <a href="#">Terms of Service</a>.</span></label>
      </div>

      <div class="notice"><b>Very important:</b> please don’t send documents or details about your case until we’ve spoken. Anything shared with an examiner can become discoverable.</div>
      <div class="inq-submit"><button type="submit">Send Inquiry →</button><small>Confidential. We reply within 24 hours.</small></div>
    </form>
    <div class="thanks" id="thanks">
      <div class="tick">✓</div>
      <h3>Thank you. Your inquiry has been received.</h3>
      <p id="thanks-next">An examiner will review it and reply within 24 hours.</p>
      <ul id="thanks-list"></ul>
      <p>Prefer email? Reach us at <a href="mailto:info@forensicddg.com" style="color:var(--f-link)">info@forensicddg.com</a>.</p>
    </div>`;

    const form = $('#contact-form');
    const kind = () => (form.elements['doc-kind'].value || '');

    // hints shown for specific answers
    $$('.seg[data-hint]', form).forEach(seg => {
      const hint = $('#' + seg.dataset.hint);
      $$('input', seg).forEach(i => i.addEventListener('change', () => hint.classList.toggle('show', i.checked && i.value === hint.dataset.show)));
    });

    // attorney name field
    $$('input[name=attorney]', form).forEach(i => i.addEventListener('change', () => {
      if (!i.checked) return;
      $('#atty-info').classList.toggle('show', i.value === 'has-attorney');
      $('#no-atty').classList.toggle('show', i.value === 'no-attorney');
    }));

    // mock submit
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!kind()) { form.elements['doc-kind'][0].closest('.inq-block').scrollIntoView({ behavior: 'smooth', block: 'center' }); form.elements['doc-kind'][0].reportValidity(); return; }
      const blank = ['name', 'email'].map(n => form.elements[n]).find(f => !f.value.trim());
      if (blank) { blank.value = ''; blank.reportValidity(); return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }

      // tailor the "what happens next" list to the answers
      const k = kind(), items = [];
      if (k === 'digital' || k === 'both') items.push('Instructions for sending your digital files without altering them.');
      if (k === 'paper' || k === 'both') items.push('Instructions for safely shipping original documents to our laboratory.');
      if (k === 'unsure') items.push('A short call or email to work out what you have and what it needs.');
      $('#thanks-list').innerHTML = items.map(t => `<li>${t}</li>`).join('');
      $('#thanks-next').textContent = 'We’ll review it and reply within 24 hours. If it’s something we can help with, we’ll follow up with:';
      form.style.display = 'none';
      $('#thanks').style.display = 'flex';
    });
  }

  // ---------- Option C: expandable service cards ----------
  $$('.card .more').forEach(btn => btn.onclick = () => {
    const card = btn.closest('.card');
    card.classList.toggle('open');
    btn.textContent = card.classList.contains('open') ? 'What we examine −' : 'What we examine +';
  });

  // ---------- Option B: capability filter ----------
  $$('#filter button').forEach(btn => btn.onclick = () => {
    $$('#filter button').forEach(b => b.classList.toggle('on', b === btn));
    const f = btn.dataset.f;
    $$('.row').forEach(row => row.classList.toggle('hide', f !== 'all' && row.dataset.g !== f));
  });
})();
