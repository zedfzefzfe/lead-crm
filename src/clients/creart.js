// Crea'rt Workshops — creative workshops (candles, resin, soap, perfume…).
export default {
  brand: {
    name: "Crea'rt",
    tagline: 'Workshops · CRM',
    title: "Crea'rt CRM",
    logo: '/clients/creart-logo.png', // sidebar, login, phone header
    favicon: '/clients/creart-favicon.png', // browser tab icon
  },
  // Same look as Bajaj (neutral greys), with the Crea'rt logo colours: orange #FD924E + black.
  theme: {
    '--color-cream': '#f6f6f5',
    '--color-sand': '#f0efed',
    '--color-line': '#e5e3e0',
    '--color-ink': '#141414',
    '--color-muted': '#6b6965',
    '--color-gold': '#fd924e', // logo orange (buttons, badges, charts)
    '--color-gold-dark': '#f57f33', // hover
    '--color-on-gold': '#101010', // logo black on orange (readable; white on this orange is not)
    '--color-gold-ink': '#b85513', // deeper orange for links and phone numbers on white
  },

  statuts: ['Nouveau', 'Contacté', 'Pas de réponse', 'Intéressée', 'Acompte payé', 'Confirmée', 'Perdue'],
  // Colour of the small dot shown next to each status.
  statutStyles: {
    Nouveau: 'bg-blue-500',
    Contacté: 'bg-stone-400',
    'Pas de réponse': 'bg-orange-500',
    Intéressée: 'bg-amber-400',
    'Acompte payé': 'bg-emerald-500',
    Confirmée: 'bg-green-600',
    Perdue: 'bg-red-500',
  },
  aRelancer: ['Nouveau', 'Pas de réponse', 'Intéressée'], // still need a call back
  won: ['Acompte payé', 'Confirmée'], // counted in the conversion rate
  closed: ['Confirmée', 'Perdue'], // no follow-up reminder any more
  lost: 'Perdue',
  raisons: ['Prix', 'Date / samedi', 'Distance', 'Pas de réponse', 'Réfléchit', 'Autre'],

  sourceLabels: { landing: 'Landing page', whatsapp: 'WhatsApp', instagram: 'Instagram', autre: 'Autre' },

  // What the lead is interested in (column name in the leads table).
  item: { key: 'atelier', label: 'Atelier', plural: 'ateliers', default: 'Bougies Casa 26 Déc', options: ['Bougies Casa 26 Déc', 'Bougies Casa 12 Déc', 'Bougies Casa 15 Nov', 'Bougies Tanger 21 Nov'] },
  // Focus: the CRM shows only these ateliers (each = words that must all be in the atelier name).
  // Other leads are hidden, never deleted; "Afficher tous les ateliers" on the Leads page shows them.
  focusAteliers: [
    { key: 'casa12dec', label: 'Casa 12 Déc', words: ['casa', '12 dec'] },
    { key: 'casa26dec', label: 'Casa 26 Déc', words: ['casa', '26 dec'] },
  ],
  focusLabel: 'Casa 12 Déc · Casa 26 Déc',
  extraFields: [], // more dropdown fields, e.g. payment method
  showAcompte: true,
  showContactPref: true, // "Contact souhaité" column, filled by the landing page pop-up
  quickRelance: false, // no follow-up date column in the list (it stays on the lead page)
  // "À relancer": only leads called without an answer; max 6 unanswered calls, then Perdue
  // (supabase/migrations/20261109_creart_call_attempts.sql).
  relance: { statuts: ['Contacté', 'Pas de réponse'], maxAttempts: 6 },
  interestedPage: 'Intéressée', // "Intéressées" page in the menu: leads with this status
  // "Relance WhatsApp" page: QR + paced sending from the secondary number (whatsapp-relance/,
  // supabase/migrations/20261110_creart_whatsapp_relance.sql).
  waRelance: true,
  passwordDelete: true, // trash button on each lead, asks for the delete password (supabase/delete-password.sql)

  // "Éligible" button = deposit paid and confirmed. Marking it (2 steps: tick + confirm) also sets
  // the status to "Acompte payé" and sends a Meta "Purchase" (200 MAD) through the Conversions API
  // ~2 h later (supabase/migrations/20261204_creart_eligible_capi.sql, api/capi-qualified.js).
  eligibleButton: true,
  eligibleStatuses: ['Contacté', 'Intéressée', 'Acompte payé', 'Confirmée'], // the client was reached
  eligibleSetsStatus: 'Acompte payé', // status set when marking, unless already Acompte payé / Confirmée
  eligibleCheck: true, // 2nd step: a box to tick before the confirm button works
  capiStatus: true, // "Éligibles" page shows whether each lead was sent to Meta
  // "Suivi" column: the team's follow-up notes (leads.suivi), apart from the form answers (notes),
  // which become "Réponses formulaire", read-only in the list (supabase/migrations/20261205_creart_suivi.sql).
  followUp: true,
  texts: {
    'col.note': { fr: 'Réponses formulaire', en: 'Form answers', ar: 'أجوبة الاستمارة' },
    'add.notes': { fr: 'Suivi', en: 'Follow-up', ar: 'المتابعة' },
    'lead.notes': { fr: 'Réponses du formulaire', en: 'Form answers', ar: 'أجوبة الاستمارة' },
    'col.eligible': { fr: 'Acompte', en: 'Deposit', ar: 'العربون' },
    'eligible.mark': { fr: 'Marquer éligible', en: 'Mark eligible', ar: 'تحديد كمؤهلة' },
    'eligible.on': { fr: 'Éligible', en: 'Eligible', ar: 'مؤهلة' },
    'eligible.tooltip': {
      fr: 'Cliquez seulement quand la cliente a payé l’acompte de 200 DH.',
      en: 'Click only once the customer has paid the 200 MAD deposit.',
      ar: 'اضغطي فقط عندما تدفع العميلة العربون (200 درهم).',
    },
    'eligible.locked': {
      fr: 'Acompte payé, envoyé à Meta. Ce choix est définitif.',
      en: 'Deposit paid, sent to Meta. This is final.',
      ar: 'تم دفع العربون وإرساله إلى ميتا. هذا القرار نهائي.',
    },
    'eligible.notYet': {
      fr: 'Disponible après l’appel (Contacté, Intéressée, Acompte payé ou Confirmée)',
      en: 'Available after the call (Contacted, Interested, Deposit paid or Confirmed)',
      ar: 'متاح بعد المكالمة (تم الاتصال، مهتمة، تم دفع العربون أو مؤكدة)',
    },
    'eligible.confirmTitle': { fr: 'Acompte bien reçu ?', en: 'Deposit received?', ar: 'هل تم استلام العربون؟' },
    'eligible.confirmText': {
      fr: '{x} passera « Éligible » et « Acompte payé », et Meta sera informé de cette réservation (Conversions API). Ce choix est définitif.',
      en: '{x} will become “Eligible” and “Deposit paid”, and Meta will be told about this booking (Conversions API). This is final.',
      ar: 'ستصبح {x} «مؤهلة» و«تم دفع العربون»، وسيتم إبلاغ ميتا بهذا الحجز. هذا القرار نهائي.',
    },
    'eligible.check': {
      fr: 'Je confirme avoir reçu l’acompte de 200 DH (virement, CashPlus ou espèces).',
      en: 'I confirm I received the 200 MAD deposit (transfer, CashPlus or cash).',
      ar: 'أؤكد أنني استلمت العربون 200 درهم (تحويل، كاش بلوس أو نقداً).',
    },
    'eligible.confirmYes': { fr: 'Oui, acompte reçu', en: 'Yes, deposit received', ar: 'نعم، تم الاستلام' },
    'eligible.undoText': {
      fr: '{x} ne sera plus éligible et quittera la page Éligibles. Si Meta a déjà reçu la réservation, elle reste chez Meta. À utiliser seulement en cas d’erreur.',
      en: '{x} will no longer be eligible and will leave the Eligible page. If Meta already received the booking, it stays there. Use only if it was a mistake.',
      ar: 'لن تبقى {x} مؤهلة وستُزال من صفحة المؤهلات. إذا كانت ميتا قد استلمت الحجز فسيبقى لديها. استخدمي هذا فقط في حالة الخطأ.',
    },
    'nav.eligible': { fr: 'Éligibles', en: 'Eligible', ar: 'المؤهلات' },
    'elig.title': { fr: 'Éligibles · acompte payé', en: 'Eligible · deposit paid', ar: 'المؤهلات · تم دفع العربون' },
    'elig.subtitle': { fr: '{x} ayant payé l’acompte · envoyés à Meta (CAPI)', en: '{x} who paid the deposit · sent to Meta (CAPI)', ar: '{x} دفعن العربون · مُرسَلات إلى ميتا' },
    'elig.emptyTitle': { fr: 'Aucune cliente éligible pour le moment', en: 'No eligible customers yet', ar: 'لا توجد عميلات مؤهلات حالياً' },
    'elig.emptyText': {
      fr: 'Quand une cliente paie l’acompte, cliquez sur « Marquer éligible » dans la liste des leads.',
      en: 'When a customer pays the deposit, click “Mark eligible” in the leads list.',
      ar: 'عندما تدفع العميلة العربون، اضغطي على «تحديد كمؤهلة» في قائمة العملاء.',
    },
  },

  whatsappMessage: (prenom, item) =>
    `Salam ${prenom} 😊\n` +
    `C'est Crea'rt Workshops. Merci pour votre intérêt pour ${item ? `l'atelier ${item}` : 'nos ateliers'} ✨\n` +
    `Wach ba9i mhtama? Nqdro nkmlo l'inscription dyalk w njawbk 3la ay so2al 🌸`,
}
