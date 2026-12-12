/*
 * Neelam Films cookie & tracking consent. One file for the React site and the
 * static landing pages. Nothing that tracks (Google tag, Meta Pixel) and no
 * embedded media (YouTube, Google Maps) loads until the visitor allows it.
 *
 * Use:  <script src="/consent.js" data-gtag="AW-…,G-…" data-pixel="…"></script>
 * API:  window.nfConsent.get()  -> { ads, media, ts, version } | null
 *       window.nfConsent.open() -> show the settings
 *       window 'nf-consent' event fires on every change.
 * Any element with [data-cookie-settings] opens the settings when clicked.
 */
;(function () {
  var VERSION = '1.0' // bump with the Privacy Policy; old choices are asked again
  var KEY = 'nf_consent'
  var me = document.currentScript
  var GTAG_IDS = ((me && me.getAttribute('data-gtag')) || '').split(',').filter(Boolean)
  var PIXEL = (me && me.getAttribute('data-pixel')) || ''

  // ---- stored choice -------------------------------------------------------
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null')
      return c && c.version === VERSION ? c : null
    } catch (e) {
      return null
    }
  }
  function save(c) {
    try {
      localStorage.setItem(KEY, JSON.stringify(c))
    } catch (e) {
      /* private mode: the choice lasts for this page only */
    }
  }

  // ---- Google tag: Consent Mode v2, denied until allowed --------------------
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments) }
  var gDenied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' }
  window.gtag('consent', 'default', gDenied)
  var gLoaded = false
  function loadGtag() {
    if (gLoaded || !GTAG_IDS.length) return
    gLoaded = true
    window.gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' })
    window.gtag('js', new Date())
    GTAG_IDS.forEach(function (id) { window.gtag('config', id) })
    var s = document.createElement('script')
    s.async = true
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GTAG_IDS[0]
    document.head.appendChild(s)
  }

  // ---- Meta Pixel: calls wait in a local queue until allowed ----------------
  var pQueue = []
  var pLoaded = false
  if (PIXEL && !window.fbq) window.fbq = function () { pQueue.push(arguments) }
  function loadPixel() {
    if (pLoaded || !PIXEL) return
    pLoaded = true
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('consent', 'grant')
    // No automatic form scraping (advanced matching / auto events): only the events we send.
    window.fbq('set', 'autoConfig', false, PIXEL)
    window.fbq('init', PIXEL)
    window.fbq('track', 'PageView')
    pQueue.forEach(function (a) {
      if (a[0] === 'track' && a[1] === 'PageView') return
      window.fbq.apply(null, a)
    })
    pQueue = []
  }

  function apply(c) {
    if (c && c.ads) {
      if (gLoaded) window.gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' })
      loadGtag()
      if (pLoaded) window.fbq('consent', 'grant')
      loadPixel()
    } else {
      if (gLoaded) window.gtag('consent', 'update', gDenied)
      if (pLoaded) window.fbq('consent', 'revoke')
      pQueue = []
    }
  }

  function choose(ads, media) {
    var c = { ads: !!ads, media: !!media, ts: new Date().toISOString(), version: VERSION }
    save(c)
    current = c
    apply(c)
    hide()
    try {
      window.dispatchEvent(new CustomEvent('nf-consent', { detail: c }))
    } catch (e) {}
  }

  // ---- banner -----------------------------------------------------------------
  var css =
    '#nf-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:560px;margin:0 auto;background:#f3eee7;color:#120a0d;border:1px solid #d9cfc2;border-radius:3px;box-shadow:0 12px 40px rgba(18,10,13,.18);font:15px/1.5 Archivo,system-ui,sans-serif;padding:20px}' +
    '#nf-cc h2{font:600 17px/1.3 Archivo,system-ui,sans-serif;margin:0 0 6px}' +
    '#nf-cc p{margin:0 0 14px;color:#3d3236}' +
    '#nf-cc a{color:#7a0e2c;text-decoration:underline;text-underline-offset:3px}' +
    '#nf-cc .nf-row{display:flex;flex-wrap:wrap;gap:10px}' +
    '#nf-cc button{flex:1 1 140px;min-height:46px;padding:0 16px;border-radius:3px;font:600 15px Archivo,system-ui,sans-serif;cursor:pointer;border:1.5px solid #7a0e2c}' +
    '#nf-cc .nf-main{background:#7a0e2c;color:#f3eee7}' +
    '#nf-cc .nf-ghost{background:transparent;color:#7a0e2c}' +
    '#nf-cc button:focus-visible{outline:2px solid #120a0d;outline-offset:2px}' +
    '#nf-cc fieldset{border:0;margin:0 0 14px;padding:0}' +
    '#nf-cc label{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid #e2d8cb;cursor:pointer}' +
    '#nf-cc input{width:20px;height:20px;margin-top:2px;accent-color:#7a0e2c;flex:none}' +
    '#nf-cc small{display:block;color:#5e5458;font-size:13.5px}' +
    '@media (min-width:768px){#nf-cc{left:auto;right:24px;bottom:24px;margin:0;max-width:520px}}' +
    '@media (max-width:480px){#nf-cc{left:8px;right:8px;bottom:8px;padding:16px}}'

  var box = null
  var current = read()

  function hide() {
    if (box) box.style.display = 'none'
  }

  function open(customize) {
    if (!box) {
      var st = document.createElement('style')
      st.textContent = css
      document.head.appendChild(st)
      box = document.createElement('section')
      box.id = 'nf-cc'
      box.setAttribute('role', 'region')
      box.setAttribute('aria-label', 'Cookie choices')
      document.body.appendChild(box)
    }
    var c = current || { ads: false, media: false }
    box.innerHTML =
      '<h2>Cookies and tracking</h2>' +
      '<p>We use cookies for ads and visit statistics (Google, Meta), and to play YouTube videos and Google Maps. ' +
      'None of these load unless you allow them. You can change this any time from "Cookie settings" at the bottom of every page. ' +
      '<a href="/privacy#cookies">Privacy &amp; cookie policy</a></p>' +
      (customize
        ? '<fieldset><legend class="nf-sr" style="position:absolute;left:-9999px">Choose cookies</legend>' +
          '<label><input type="checkbox" id="nf-ads"' + (c.ads ? ' checked' : '') + '><span>Ads &amp; analytics<small>Google Ads, Google Analytics and Meta Pixel measure visits and ad results.</small></span></label>' +
          '<label><input type="checkbox" id="nf-media"' + (c.media ? ' checked' : '') + '><span>Embedded media<small>YouTube videos and Google Maps load inside our pages.</small></span></label>' +
          '</fieldset><div class="nf-row"><button type="button" class="nf-main" data-nf="save">Save choices</button><button type="button" class="nf-ghost" data-nf="reject">Reject all</button></div>'
        : '<div class="nf-row"><button type="button" class="nf-main" data-nf="accept">Accept all</button><button type="button" class="nf-main" data-nf="reject">Reject all</button><button type="button" class="nf-ghost" data-nf="custom">Customize</button></div>')
    box.style.display = 'block'
    var first = box.querySelector('button')
    if (first && current) first.focus()
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-nf],[data-cookie-settings]')
    if (!t) return
    if (t.hasAttribute('data-cookie-settings')) {
      e.preventDefault()
      return open(true)
    }
    var a = t.getAttribute('data-nf')
    if (a === 'accept') choose(true, true)
    else if (a === 'reject') choose(false, false)
    else if (a === 'custom') open(true)
    else if (a === 'save') choose(box.querySelector('#nf-ads').checked, box.querySelector('#nf-media').checked)
  })

  window.nfConsent = {
    version: VERSION,
    get: function () { return current },
    open: function () { open(true) },
    allow: function (kind) {
      // Turn one category on (e.g. "media" after the visitor clicks "Load map"), keeping the other as it was.
      var c = current || { ads: false, media: false }
      choose(kind === 'ads' ? true : c.ads, kind === 'media' ? true : c.media)
    },
  }

  apply(current)
  if (!current) {
    if (document.body) open(false)
    else document.addEventListener('DOMContentLoaded', function () { open(false) })
  }
})()
