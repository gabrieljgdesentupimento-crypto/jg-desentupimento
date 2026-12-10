/* ==========================================================================
   JG Desentupimento — medição
   O gtag.js carrega uma vez (async) e configura o GA4 e o Google Ads.
   Cookies de análise e de publicidade só ficam ativos depois do consentimento.
   ADS_LABEL_CALL e ADS_LABEL_WHATSAPP são os rótulos das ações de conversão
   do Google Ads. Com rótulo, o clique vai ao GA4 e a conversão vai uma vez
   ao Ads. Sem rótulo, o clique segue para os dois no próprio evento.
   ========================================================================== */
const TRACKING_CONFIG = {
  GA4_ID: 'G-LWL9T9SXPH',
  ADS_ID: 'AW-18597294603',
  ADS_LABEL_CALL: 'QthQCOb20MQdEIvk8KNF',
  ADS_LABEL_WHATSAPP: 'SWIBCIX70MQdEIvk8KNF',
};

/* Link da avaliação no Google. Vazio = o convite fica escondido. */
const REVIEW_URL = 'https://g.page/r/Cej2g5ejpmgiEBM/review';

/* Nota e número de avaliações no Google. Alterar só aqui.
   O texto das páginas de anúncio lê estes dois valores. */
const GOOGLE_REVIEWS = {
  rating: 5,
  count: 11,
};

/* Chave pública do Web3Forms (é pública por desenho).
   Substituir WEB3FORMS_ACCESS_KEY_PLACEHOLDER pela access key da conta.
   Enquanto for o placeholder, o formulário não envia e pede chamada ou WhatsApp. */
const WEB3FORMS_ACCESS_KEY = 'WEB3FORMS_ACCESS_KEY_PLACEHOLDER';

const CONSENT_KEY = 'jg-consent-v1';

(function initTracking() {
  const lang = (document.documentElement.lang || 'pt-PT').toLowerCase();
  const english = lang.startsWith('en');

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };

  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted',
    wait_for_update: 500,
  });

  function ensureTags() {
    if (window.__jgGtagLoaded) return;
    const measurementId = TRACKING_CONFIG.GA4_ID || TRACKING_CONFIG.ADS_ID;
    if (!measurementId) return;
    window.__jgGtagLoaded = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    window.gtag('js', new Date());
    if (TRACKING_CONFIG.GA4_ID) {
      window.gtag('config', TRACKING_CONFIG.GA4_ID);
    }
    if (TRACKING_CONFIG.ADS_ID) {
      window.gtag('config', TRACKING_CONFIG.ADS_ID);
    }
  }

  function grantConsent() {
    const update = {};
    if (TRACKING_CONFIG.GA4_ID) update.analytics_storage = 'granted';
    if (TRACKING_CONFIG.ADS_ID) {
      update.ad_storage = 'granted';
      update.ad_user_data = 'granted';
      update.ad_personalization = 'granted';
    }
    if (Object.keys(update).length) window.gtag('consent', 'update', update);
  }

  ensureTags();

  function readChoice() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (error) { return null; }
  }

  function storeChoice(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (error) { /* privado */ }
  }

  function applyChoice(value) {
    storeChoice(value);
    const banner = document.querySelector('.consent-banner');
    if (banner) banner.remove();
    document.body.classList.remove('has-consent-banner');
    if (value === 'granted') grantConsent();
  }

  if (readChoice() === 'granted') {
    grantConsent();
  } else if (!readChoice()) {
    mountBanner();
  }

  function mountBanner() {
    const privacyHref = english ? '/en/privacy/' : '/politica-de-privacidade/';
    const banner = document.createElement('div');
    banner.className = 'consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', english ? 'Cookies' : 'Cookies');
    banner.innerHTML = english
      ? `<p class="consent-long">We use optional analytics and advertising cookies only if you accept. The form is used only to reply to your request. <a href="${privacyHref}">Privacy and cookies</a></p>
         <p class="consent-short">Analytics and ad cookies only if you accept. <a href="${privacyHref}">Privacy</a></p>
         <div class="consent-actions">
           <button type="button" class="btn btn-green" data-consent="granted">Accept</button>
           <button type="button" class="btn btn-outline" data-consent="denied">Decline</button>
         </div>`
      : `<p class="consent-long">Usamos cookies de análise e de publicidade apenas se aceitar. Os dados do formulário servem só para responder ao seu pedido. <a href="${privacyHref}">Política de Privacidade</a></p>
         <p class="consent-short">Cookies de análise e publicidade só se aceitar. <a href="${privacyHref}">Política</a></p>
         <div class="consent-actions">
           <button type="button" class="btn btn-green" data-consent="granted">Aceitar</button>
           <button type="button" class="btn btn-outline" data-consent="denied">Recusar</button>
         </div>`;
    document.body.appendChild(banner);
    document.body.classList.add('has-consent-banner');
    banner.addEventListener('click', (event) => {
      const choice = event.target.closest('[data-consent]')?.getAttribute('data-consent');
      if (choice) applyChoice(choice);
    });
    banner.querySelector('button')?.focus();
  }

  function placeOf(link) {
    if (link.classList.contains('wa-float')) return 'flutuante';
    if (link.closest('.mobile-cta-bar')) return 'mobile';
    if (link.closest('header, .site-header')) return 'header';
    if (link.closest('.hero, .hero-carousel, .page-hero')) return 'hero';
    if (link.closest('#contacto, #contact, .lead-form')) return 'contacto';
    if (link.closest('.cta-final')) return 'cta';
    if (link.closest('footer, .site-footer')) return 'footer';
    const section = link.closest('[id]');
    return section ? section.id : 'page';
  }

  function isWhatsapp(href) {
    return href.includes('wa.me') || href.includes('api.whatsapp');
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const shared = {
      link_url: link.href,
      page_location: window.location.href,
      page_language: english ? 'en' : 'pt-PT',
      page_path: window.location.pathname,
      link_location: placeOf(link),
      transport_type: 'beacon',
    };
    if (link.hasAttribute('data-review-link')) {
      window.gtag('event', 'click_review', {
        send_to: TRACKING_CONFIG.GA4_ID,
        link_location: placeOf(link),
        link_url: link.href,
        transport_type: 'beacon',
      });
      return;
    }
    if (href.startsWith('tel:')) {
      sendClick('click_call', TRACKING_CONFIG.ADS_LABEL_CALL, Object.assign({
        phone_number: decodeURIComponent(href.slice(4)),
      }, shared));
      return;
    }
    if (isWhatsapp(href)) {
      if (link.closest('.js-lead-form')) return;
      sendClick('click_whatsapp', TRACKING_CONFIG.ADS_LABEL_WHATSAPP, shared);
    }
  });

  function trackWhatsapp(linkLocation) {
    sendClick('click_whatsapp', TRACKING_CONFIG.ADS_LABEL_WHATSAPP, {
      link_url: 'https://wa.me/351924845099',
      page_location: window.location.href,
      page_language: english ? 'en' : 'pt-PT',
      page_path: window.location.pathname,
      link_location: linkLocation || 'formulario',
      transport_type: 'beacon',
    });
  }

  window.jgTrackWhatsapp = trackWhatsapp;

  function fillReviewFigures() {
    const rating = GOOGLE_REVIEWS.rating.toFixed(1);
    const shown = english ? rating : rating.replace('.', ',');
    const text = english
      ? `${shown} · ${GOOGLE_REVIEWS.count} Google reviews`
      : `${shown} · ${GOOGLE_REVIEWS.count} avaliações`;
    const label = english
      ? `${shown} on Google, ${GOOGLE_REVIEWS.count} reviews`
      : `${shown} no Google, ${GOOGLE_REVIEWS.count} avaliações`;
    document.querySelectorAll('[data-ad-trust]').forEach((block) => {
      const figures = block.querySelector('[data-review-figures]');
      if (figures) figures.textContent = text;
      const score = block.querySelector('.ad-trust-score');
      if (score) score.setAttribute('aria-label', label);
    });
  }

  fillReviewFigures();

  function sendClick(eventName, label, params) {
    const adsId = (TRACKING_CONFIG.ADS_ID || '').trim();
    const conversionLabel = (label || '').trim();
    if (adsId && conversionLabel && TRACKING_CONFIG.GA4_ID) {
      params.send_to = TRACKING_CONFIG.GA4_ID;
    } else if (adsId && !conversionLabel) {
      params.send_to = [TRACKING_CONFIG.GA4_ID, adsId].filter(Boolean);
    }
    window.gtag('event', eventName, params);
    if (adsId && conversionLabel) {
      window.gtag('event', 'conversion', {
        send_to: `${adsId}/${conversionLabel}`,
        transport_type: 'beacon',
      });
    }
  }

  function applyReviewLinks() {
    const url = (REVIEW_URL || '').trim();
    document.querySelectorAll('[data-review]').forEach((el) => {
      el.hidden = !url;
    });
    document.querySelectorAll('[data-review-link]').forEach((link) => {
      if (!url) return;
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.hidden = false;
    });
    document.querySelectorAll('[data-review-empty]').forEach((el) => {
      el.hidden = Boolean(url);
    });
  }

  applyReviewLinks();

  const complaintForms = document.querySelectorAll('.js-complaint-form');
  const downText = english
    ? 'We could not send this just now. Call 924 845 099 or message us on WhatsApp.'
    : 'Não foi possível enviar agora. Ligue 924 845 099 ou escreva no WhatsApp.';
  const hintText = english
    ? 'For a quicker reply, call 924 845 099 or send a WhatsApp message.'
    : 'Para um contacto mais rápido, ligue 924 845 099 ou envie WhatsApp.';
  complaintForms.forEach((form) => {
    const keyField = form.querySelector('input[name="access_key"]');
    if (keyField) keyField.value = WEB3FORMS_ACCESS_KEY;
    if (WEB3FORMS_ACCESS_KEY === 'WEB3FORMS_ACCESS_KEY_PLACEHOLDER') {
      const hint = form.querySelector('.js-complaint-hint');
      if (hint) {
        hint.hidden = false;
        hint.textContent = hintText;
      }
    }
  });

  document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.classList.contains('js-complaint-form')) return;
    event.preventDefault();
    const note = form.querySelector('.js-complaint-note');
    const button = form.querySelector('button[type="submit"]');
    const okText = english
      ? 'We received your message and will reply using the contact you gave.'
      : 'Recebemos a sua mensagem. Vamos responder pelo contacto que indicou.';
    const errText = english
      ? 'We could not send this. Try again, or call 924 845 099.'
      : 'Não foi possível enviar. Tente outra vez ou ligue 924 845 099.';
    if (form.querySelector('input[name="botcheck"]')?.checked) return;
    if (WEB3FORMS_ACCESS_KEY === 'WEB3FORMS_ACCESS_KEY_PLACEHOLDER') {
      if (note) note.textContent = downText;
      return;
    }
    if (note) note.textContent = '';
    if (button) button.disabled = true;
    const data = new FormData(form);
    const contacto = String(data.get('contacto') || '');
    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: 'Sugestão/reclamação — site JG',
      from_name: 'Site JG Desentupimento',
      name: data.get('nome'),
      message: String(data.get('mensagem') || ''),
      contacto,
      botcheck: false,
    };
    if (contacto.includes('@')) payload.email = contacto;
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success) {
        if (note) note.textContent = okText;
        form.reset();
        const keyField = form.querySelector('input[name="access_key"]');
        if (keyField) keyField.value = WEB3FORMS_ACCESS_KEY;
        window.gtag('event', 'form_submit_reclamacao', {
          send_to: TRACKING_CONFIG.GA4_ID,
          transport_type: 'beacon',
          page_language: english ? 'en' : 'pt-PT',
          page_path: window.location.pathname,
        });
      } else if (note) {
        note.textContent = errText;
      }
    } catch (error) {
      if (note) note.textContent = errText;
    } finally {
      if (button) button.disabled = false;
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.classList.contains('js-lead-form')) return;
    if (!form.checkValidity()) return;
    window.dataLayer.push({
      event: 'generate_lead',
      form_language: form.dataset.lang === 'en' || english ? 'en' : 'pt-PT',
      page_location: window.location.href,
    });
  });
}());
