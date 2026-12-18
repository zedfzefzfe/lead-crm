// Zethnika — "L'Atelier Bouquet by Zethnika" (make-your-own scented bouquet, Casablanca).
// Same CRM as Crea'rt (statuses, deposit, call attempts, form answers, follow-up), with
// Zethnika's own brand colours and a 150 DH deposit. Own Supabase project
// (supabase/schema-zethnika.sql) and own deployment (VITE_CLIENT=zethnika).
// Leads come from the landing page /atelier-bouquet in the zethnika repo (src/pages/Reservation.tsx).
export default {
  brand: {
    name: 'Zethnika',
    tagline: 'Atelier Bouquet · CRM',
    title: 'Zethnika CRM',
    logo: '/clients/zethnika-logo.png', // script logo in brand brown (from the client's white logo)
    logoBig: true, // shown large: full sidebar width, big on the login page
    favicon: '/clients/zethnika-favicon.png',
  },
  // Zethnika site palette: brown #8b6d4b (main), warm #b9a79e, dark #423d3f.
  theme: {
    '--color-cream': '#f7f5f3',
    '--color-sand': '#efebe7',
    '--color-line': '#e3ddd8',
    '--color-ink': '#2f2a2b',
    '--color-muted': '#696969',
    '--color-gold': '#8b6d4b', // brand brown (buttons, badges, charts)
    '--color-gold-dark': '#735a3d', // hover
    '--color-on-gold': '#ffffff',
    '--color-gold-ink': '#735a3d', // links and phone numbers on white
  },

  statuts: ['Nouveau', 'Contacté', 'Pas de réponse', 'Intéressée', 'Acompte payé', 'Confirmée', 'Perdue'],
  statutStyles: {
    Nouveau: 'bg-blue-500',
    Contacté: 'bg-stone-400',
    'Pas de réponse': 'bg-orange-500',
    Intéressée: 'bg-amber-400',
    'Acompte payé': 'bg-emerald-500',
    Confirmée: 'bg-green-600',
    Perdue: 'bg-red-500',
  },
  aRelancer: ['Nouveau', 'Pas de réponse', 'Intéressée'],
  won: ['Acompte payé', 'Confirmée'],
  closed: ['Confirmée', 'Perdue'],
  lost: 'Perdue',
  raisons: ['Prix', 'Date / créneau', 'Distance', 'Pas de réponse', 'Réfléchit', 'Autre'],

  sourceLabels: { landing: 'Landing page', whatsapp: 'WhatsApp', instagram: 'Instagram', autre: 'Autre' },

  // Atelier session. The landing page sends ATELIER.crm.atelier ("Bouquet Casa"); when you open a
  // dated session, change it there and add it here (first = pre-filled on "Ajouter un lead").
  item: { key: 'atelier', label: 'Atelier', plural: 'ateliers', default: 'Bouquet Casa', options: ['Bouquet Casa', 'Bouquet Casa · groupe privé'] },
  extraFields: [],
  showAcompte: true,
  showContactPref: false, // the landing page puts the contact choice in the form answers (📞)
  quickRelance: false,
  relance: { statuts: ['Contacté', 'Pas de réponse'], maxAttempts: 6 },
  interestedPage: 'Intéressée',
  waRelance: false,
  passwordDelete: true,

  // "Éligible" = 150 DH deposit paid. Sets "Acompte payé"; Meta "Purchase" (Conversions API)
  // ~2 h later once supabase/zethnika-capi-cron.sql is run and META_CAPI_TOKEN is set.
  eligibleButton: true,
  eligibleStatuses: ['Contacté', 'Intéressée', 'Acompte payé', 'Confirmée'],
  eligibleSetsStatus: 'Acompte payé',
  eligibleCheck: true,
  capiStatus: true,
  followUp: true,
  texts: {
    'col.note': { fr: 'Réponses formulaire', en: 'Form answers', ar: 'أجوبة الاستمارة' },
    'add.notes': { fr: 'Suivi', en: 'Follow-up', ar: 'المتابعة' },
    'lead.notes': { fr: 'Réponses du formulaire', en: 'Form answers', ar: 'أجوبة الاستمارة' },
    'col.eligible': { fr: 'Acompte', en: 'Deposit', ar: 'العربون' },
    'eligible.mark': { fr: 'Marquer éligible', en: 'Mark eligible', ar: 'تحديد كمؤهلة' },
    'eligible.on': { fr: 'Éligible', en: 'Eligible', ar: 'مؤهلة' },
    'eligible.tooltip': {
      fr: 'Cliquez seulement quand la cliente a payé l’acompte de 150 DH.',
      en: 'Click only once the customer has paid the 150 MAD deposit.',
      ar: 'اضغطي فقط عندما تدفع العميلة العربون (150 درهم).',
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
      fr: 'Je confirme avoir reçu l’acompte de 150 DH (virement, CashPlus ou espèces).',
      en: 'I confirm I received the 150 MAD deposit (transfer, CashPlus or cash).',
      ar: 'أؤكد أنني استلمت العربون 150 درهم (تحويل، كاش بلوس أو نقداً).',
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
    `C'est Zethnika. Merci pour votre intérêt pour ${item ? `l'atelier ${item}` : "L'Atelier Bouquet"} 💐\n` +
    `Wach ba9i mhtama? Nqdro nkmlo l'inscription dyalk w njawbk 3la ay so2al 🌸`,
}
