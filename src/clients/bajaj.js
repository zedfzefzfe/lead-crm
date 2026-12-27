// Bajaj Maroc — motorcycle test-ride requests from bajajmaroc.com.
export default {
  brand: {
    name: 'Bajaj Maroc',
    tagline: 'Leads · CRM',
    title: 'Bajaj Maroc CRM',
    logo: '/clients/bajaj-logo.png', // full logo (sidebar, login, phone header)
    favicon: '/clients/bajaj-favicon.png', // browser tab icon
  },
  // Overrides the colour tokens from index.css: cool greys + Bajaj blue.
  theme: {
    '--color-cream': '#f6f7f9',
    '--color-sand': '#eff1f5',
    '--color-line': '#e3e6ec',
    '--color-ink': '#111827',
    '--color-muted': '#6b7280',
    '--color-gold': '#0061b0', // Bajaj logo blue
    '--color-gold-dark': '#004e8f',
    '--color-on-gold': '#ffffff',
    '--color-gold-ink': '#0061b0',
  },

  statuts: ['Nouveau', 'Contacté', 'Pas de réponse', 'Intéressé', 'Essai programmé', 'Vendu', 'Perdu'],
  // Colour of the small dot shown next to each status.
  statutStyles: {
    Nouveau: 'bg-blue-500',
    Contacté: 'bg-slate-400',
    'Pas de réponse': 'bg-orange-500',
    Intéressé: 'bg-amber-400',
    'Essai programmé': 'bg-violet-500',
    Vendu: 'bg-green-600',
    Perdu: 'bg-red-500',
  },
  aRelancer: ['Nouveau', 'Pas de réponse', 'Intéressé'],
  won: ['Vendu'],
  closed: ['Vendu', 'Perdu'],
  lost: 'Perdu',
  raisons: ['Prix', 'Crédit refusé', 'Concessionnaire trop loin', 'Pas de réponse', 'Réfléchit', 'Acheté ailleurs', 'Autre'],

  sourceLabels: { landing: 'Site web', whatsapp: 'WhatsApp', instagram: 'Instagram / Facebook', autre: 'Autre' },

  item: {
    key: 'modele',
    label: 'Modèle',
    plural: 'modèles',
    default: '',
    options: ['Pulsar N125', 'Pulsar N250', 'Pulsar RS200', 'Pulsar NS 400Z'],
  },
  extraFields: [
    { key: 'paiement', label: 'Paiement', options: ['Au comptant', 'Crédit à 0 %'] },
    {
      key: 'situation_pro', // filled by the website form, only for credit buyers (optional)
      label: 'Situation pro.',
      options: ['Salarié CDI (plus d’1 an)', 'Salarié CDD', 'Auto-entrepreneur', 'Chef d’entreprise / Société', 'Auto-école', 'Retraité', 'Militaire / Forces auxiliaires', 'Secteur informel', 'Autre'],
    },
  ],
  showAcompte: true,
  showContactPref: false,
  quickRelance: false, // the list shows Paiement instead (date stays on the lead page)
  eligibleButton: true, // "Marquer éligible" toggle in the leads list (credit/cash qualified)
  adsPage: true, // "Publicités" page: lead quality per ad (needs utm_* columns)
  // The button only shows once the client was reached on the phone (an eligible lead keeps its badge whatever the status).
  eligibleStatuses: ['Contacté', 'Intéressé', 'Essai programmé', 'Vendu'],

  // "Note" column = the sales team's own notes (leads.suivi), kept apart from the
  // read-only form signature ("Formulaire" = the notes column, written by the website
  // test-ride form). The form answers can no longer be edited/erased by mistake in the
  // list (supabase/migrations/20261211_bajaj_suivi.sql).
  // Leads list is split in two so the team calls the hot leads first. Same rule as the
  // Meta pixel on the website (test-ride form): finished form, not "essai d'abord",
  // cash, or credit with a status that can be financed.
  priority: (lead) => {
    const form = lead.notes || ''
    if (form.startsWith('⏸') || form.startsWith('⚠') || /essai d'abord/i.test(form)) return false
    if (/comptant/i.test(lead.paiement || '')) return true
    const situation = lead.situation_pro || ''
    if (!situation || situation === 'Autre') return false
    return !/militaire|informel/i.test(situation)
  },
  followUp: true,
  // Leads list defaults to TODAY's leads, with quick chips (today / 7 / 30 days / all)
  // to widen the window. Keeps the board focused on fresh leads.
  quickView: true,
  texts: {
    'prio.hot': { fr: 'Leads chauds', en: 'Hot leads', ar: 'عملاء مهمين' },
    'prio.hot.short': { fr: 'Chauds', en: 'Hot', ar: 'مهمين' },
    'prio.hot.hint': { fr: 'À appeler en premier', en: 'Call first', ar: 'اتصل بهم أولا' },
    'prio.check': { fr: 'À vérifier avec le commercial', en: 'To check', ar: 'للتحقق' },
    'prio.check.short': { fr: 'À vérifier', en: 'To check', ar: 'للتحقق' },
    'prio.check.hint': { fr: 'Moins qualifiés, à appeler ensuite', en: 'Less qualified, call next', ar: 'أقل تأهيلا، اتصل بهم بعد ذلك' },
    'prio.empty': { fr: 'Aucun lead ici.', en: 'No leads here.', ar: 'لا يوجد عملاء هنا.' },
    'prio.call': { fr: 'Appeler', en: 'Call', ar: 'اتصال' },
    'prio.permis': { fr: 'Permis', en: 'Licence', ar: 'رخصة السياقة' },
    'prio.why.incomplete': { fr: 'Formulaire incomplet', en: 'Incomplete form', ar: 'استمارة غير مكتملة' },
    'prio.why.testride': { fr: 'Veut un essai d’abord', en: 'Wants a test ride first', ar: 'يريد تجربة أولا' },
    'prio.why.nopayment': { fr: 'Paiement non renseigné', en: 'No payment answer', ar: 'طريقة الأداء غير محددة' },
    'prio.why.nosituation': { fr: 'Situation non renseignée', en: 'No job status', ar: 'الوضعية غير محددة' },
    'prio.why.other': { fr: 'Éligibilité à vérifier', en: 'Eligibility to check', ar: 'الأهلية للتحقق' },
    'col.note': { fr: 'Formulaire', en: 'Form', ar: 'الاستمارة' },
    'col.suivi': { fr: 'Note', en: 'Note', ar: 'ملاحظة' },
    'lead.notes': { fr: 'Réponses du formulaire', en: 'Form answers', ar: 'أجوبة الاستمارة' },
    'lead.suivi': { fr: 'Note commerciale', en: 'Sales note', ar: 'ملاحظة تجارية' },
    'add.notes': { fr: 'Note', en: 'Note', ar: 'ملاحظة' },
    'suivi.add': { fr: 'Ajouter une note…', en: 'Add a note…', ar: 'أضف ملاحظة…' },
    'suivi.placeholder': { fr: 'Résultat de l’appel, rappel, disponibilité…', en: 'Result of the call, callback, availability…', ar: 'نتيجة المكالمة، معاودة الاتصال، التوفر…' },
  },

  whatsappMessage: (prenom, item) =>
    `Salam ${prenom} 👋\n` +
    `C'est Bajaj Maroc. Merci pour votre demande d'essai${item ? ` de la ${item}` : ''} 🏍️\n` +
    `Imta ywaf9ek ndiro l'essai? Njawbek 3la ay so2al 3la l'prix wla l'crédit.`,
}
