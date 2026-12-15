(function () {
  'use strict';

  // ---- Configuration ----------------------------------------------------
  // Paste the Web App URL from Google Apps Script here (see
  // ../google-sheets/README.md). Until it is set, the form refuses to submit
  // and tells the visitor to email IFS instead.
  var FORM_ENDPOINT = '';
  var THANK_YOU_URL = 'thank-you.html';

  var html = document.documentElement;
  html.classList.add('js');

  // ---- Scroll reveal ----------------------------------------------------
  var reveals = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // ---- Enquiry form -----------------------------------------------------
  // ---- Universities region filter ----------------------------------------
  var filterButtons = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('.dest[data-region]');
  var emptyNote = document.getElementById('dir-empty');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var region = btn.getAttribute('data-filter');
      var shown = 0;

      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      cards.forEach(function (card) {
        var match = region === 'all' || card.getAttribute('data-region') === region;
        card.hidden = !match;
        if (match) shown++;
      });

      if (emptyNote) emptyNote.hidden = shown > 0;
    });
  });

  var form = document.getElementById('ifs-form');
  if (!form) return;

  var msg = document.getElementById('ifs-msg');
  var btn = document.getElementById('ifs-submit');
  var btnLabel = btn.textContent;

  var enquiry = document.getElementById('university-enquiry');
  var formSlot = document.getElementById('ifs-form-slot');
  var universityField = document.getElementById('university-field');
  var university = form.elements.namedItem('university');
  var opener;

  if (enquiry && typeof enquiry.showModal === 'function') {
    cards.forEach(function (card) {
      var link = card.querySelector('.dest-foot');
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', function (event) {
        event.preventDefault();
        opener = link;
        university.value = card.querySelector('.dest-title').textContent.trim();
        universityField.hidden = false;
        enquiry.appendChild(form);
        enquiry.showModal();
        form.elements.namedItem('name').focus();
      });
    });

    enquiry.querySelector('button').addEventListener('click', function () {
      enquiry.close();
    });

    enquiry.addEventListener('close', function () {
      formSlot.after(form);
      university.value = '';
      universityField.hidden = true;
      opener.focus();
    });
  }

  function say(text, isError) {
    msg.textContent = text;
    msg.classList.toggle('error', !!isError);
  }

  function markInvalid(input, bad) {
    input.classList.toggle('invalid', !!bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }

  ['name', 'phone', 'completionYear'].forEach(function (key) {
    form[key].addEventListener('input', function () { markInvalid(form[key], false); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Honeypot: real visitors never fill this in.
    if (form.website && form.website.value) { window.location.href = THANK_YOU_URL; return; }

    var name = form.name.value.trim();
    var number = form.phone.value.trim();
    var phone = number.startsWith('+') ? number : [form.dialCode.value, number].filter(Boolean).join(' ');
    var consent = form.consent.checked;

    var ok = true;
    markInvalid(form.name, !name); ok = ok && !!name;
    var validPhone = number.replace(/\D/g, '').length >= 7 && (form.dialCode.value || number.startsWith('+'));
    var year = form.completionYear.value.trim();
    var validYear = !year || /^\d{4}$/.test(year);
    markInvalid(form.phone, !validPhone);
    markInvalid(form.completionYear, !validYear);
    ok = ok && validPhone && validYear;

    if (!ok) { say('Check the highlighted fields.', true); return; }
    if (!consent) { say('Tick the consent box so we can contact you.', true); return; }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Sending';
    say('', false);

    var payload = {
      name: name,
      phone: phone,
      university: university.value,
      help: form.help.value,
      intake: form.intake.value,
      branch: form.branch.value.trim(),
      workExperience: (form.workExperience.value || ''),
      qualification: form.qualification.value,
      completionYear: year,
      course: form.course.value.trim(),
      contactMethod: form.contactMethod.value,
      contactTime: form.contactTime.value,
      updates: form.updates.checked,
      consent: true,
      consentText: 'Contact about this enquiry and process submitted details as described in the privacy notice',
      source: 'ireland-landing',
      page: window.location.pathname,
      referrer: document.referrer || '',
      submittedAt: new Date().toISOString()
    };

    var sent;
    if (FORM_ENDPOINT) {
      // Google Sheets (Apps Script). text/plain avoids a CORS preflight, which Apps Script cannot answer.
      sent = fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data || data.ok !== true) throw new Error((data && data.error) || 'rejected');
        });
    } else {
      // Netlify Forms: post the form as a standard form submission.
      sent = fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      })
        .then(function (res) { if (!res.ok) throw new Error('rejected'); });
    }

    sent
      .then(function () {
        form.reset();
        window.location.href = THANK_YOU_URL;
      })
      .catch(function () {
        say('Something went wrong and your details were not sent. Please try again.', true);
        btn.disabled = false;
        btn.textContent = btnLabel;
      });
  });
})();

/* Quick support: floating Call and WhatsApp buttons. Fill in the numbers below. */
document.addEventListener('DOMContentLoaded', function () {
  var SUPPORT_PHONE = '+91 7036319256';
  var SUPPORT_WHATSAPP = '917036319256';
  var box = document.getElementById('quick-support');
  if (!box) return;
  var wa = document.getElementById('qs-whatsapp');
  var call = document.getElementById('qs-call');
  if (SUPPORT_WHATSAPP) {
    wa.href = 'https://wa.me/' + SUPPORT_WHATSAPP.replace(/\D/g, '') + '?text=' + encodeURIComponent('Hi, I would like to know about studying in Ireland.');
    wa.hidden = false;
  }
  if (SUPPORT_PHONE) {
    call.href = 'tel:' + SUPPORT_PHONE.replace(/[^\d+]/g, '');
    call.hidden = false;
  }
  box.hidden = !(SUPPORT_PHONE || SUPPORT_WHATSAPP);
});

/* FAQ: smooth height and fade transitions when opening and closing */
document.addEventListener('DOMContentLoaded', function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.faq details');

  items.forEach(function (item) {
    var summary = item.querySelector('summary');
    var answer = item.querySelector('.answer');
    var anim = null;
    if (!summary || !answer) return;

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (reduceMotion) { item.open = !item.open; return; }

      if (anim) anim.cancel();

      if (item.open) {
        // Closing: animate height down, then hide
        var startH = answer.offsetHeight;
        anim = answer.animate(
          [{ height: startH + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)' }
        );
        anim.onfinish = function () { item.open = false; anim = null; };
      } else {
        // Opening: reveal, then animate height up
        item.open = true;
        var endH = answer.offsetHeight;
        anim = answer.animate(
          [{ height: '0px', opacity: 0 }, { height: endH + 'px', opacity: 1 }],
          { duration: 350, easing: 'cubic-bezier(.4,0,.2,1)' }
        );
        anim.onfinish = function () { anim = null; };
      }
    });
  });
});
