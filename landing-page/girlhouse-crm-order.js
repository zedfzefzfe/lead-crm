/* Girl's House — send each landing-page order to the CRM (Supabase).
   Fire-and-forget: errors are only logged in the console, so it never blocks the order,
   the "Merci" screen, the Meta Pixel or anything else on the page.

   1. Put this file on the landing page and load it:  <script src="/girlhouse-crm-order.js" defer></script>
   2. Fill SUPABASE_URL and SUPABASE_KEY below (Supabase > Girl's House project > Connect:
      Project URL + the publishable / anon key). NEVER the secret / service_role key.
   3. In the order form's submit handler, after the order is accepted, call:
        window.ghSaveOrder({
          nom: 'Salma B', telephone: '0612345678', ville: 'Casablanca', adresse: '12 rue …',
          produit: 'Robe satin noire', taille: 'M', couleur: 'Noir', quantite: 1, total: 349
        })
      Only nom and telephone are required; leave out what the form does not have. */
(function () {
  'use strict';
  var SUPABASE_URL = 'PASTE_SUPABASE_URL';            // e.g. https://abcd1234.supabase.co
  var SUPABASE_KEY = 'PASTE_SUPABASE_PUBLISHABLE_KEY'; // sb_publishable_… (public, safe in the page)

  function readCookie(name) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }
  // Meta identifiers, so the CRM's "Purchase" can be matched to the ad click (read-only).
  function metaIds() {
    var fbc = readCookie('_fbc'), fbp = readCookie('_fbp'), fbclid = '';
    try { fbclid = new URLSearchParams(window.location.search).get('fbclid') || ''; } catch (e) {}
    if (!fbc && fbclid) fbc = 'fb.1.' + Date.now() + '.' + fbclid;
    return { fb_fbc: fbc || null, fb_fbp: fbp || null, fb_fbclid: fbclid || null };
  }
  var s = function (v) { return v == null ? '' : String(v).trim(); };

  window.ghSaveOrder = function (o) {
    try {
      if (SUPABASE_URL.indexOf('PASTE_') === 0 || !window.fetch || !o) return;
      var details = [];
      if (s(o.quantite)) details.push('Quantité : ' + s(o.quantite));
      if (s(o.adresse)) details.push('Adresse : ' + s(o.adresse));
      if (s(o.message)) details.push(s(o.message));
      var total = Number(String(o.total || '').replace(',', '.').replace(/[^\d.]/g, ''));
      var ids = metaIds();
      var row = {
        nom: s(o.nom) || 'Sans nom',
        telephone: s(o.telephone),
        ville: s(o.ville) || null,
        produit: s(o.produit) || null,
        taille: s(o.taille) || null,
        couleur: s(o.couleur) || null,
        montant_acompte: isFinite(total) && total > 0 && total <= 100000 ? total : 0,
        notes: details.join(' · '),
        source: 'landing',
        fb_fbc: ids.fb_fbc, fb_fbp: ids.fb_fbp, fb_fbclid: ids.fb_fbclid
      };
      fetch(SUPABASE_URL + '/rest/v1/leads', {
        method: 'POST',
        keepalive: true,
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(row)
      }).then(function (r) {
        if (!r.ok) r.text().then(function (t) { console.warn('CRM', r.status, t); });
      }).catch(function (err) { console.warn('CRM', err); });
    } catch (err) { console.warn('CRM', err); }
  };
})();
