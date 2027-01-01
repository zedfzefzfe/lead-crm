// Bajaj Maroc — motorcycle test-ride requests from bajajmaroc.com.

// Job situations accepted for the 0 % credit (same rule as the website form and its Meta pixel).
const CREDIT_OK = ['Salarié CDI (plus d’1 an)', 'Auto-entrepreneur', 'Chef d’entreprise / Société', 'Auto-école', 'Retraité']
// Written by the form or the WhatsApp agent: unfinished, no licence, or buying later.
// "Essai d'abord" is fine: the website counts these people as a Meta Lead too.
const NOT_READY = /⏸|⚠️ Non éligible|Permis: Non|📅 plus tard/i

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
  // "Leads qualifiés" page: fills itself from the answers (cash, or credit with an accepted
  // situation), before any call. Not the same as "Éligibles", which the team marks by hand for Meta.
  qualified: (l) =>
    l.eligible === true ||
    (!NOT_READY.test(l.notes || '') &&
      (l.paiement === 'Au comptant' || (l.paiement === 'Crédit à 0 %' && CREDIT_OK.includes(l.situation_pro)))),
  adsPage: true, // "Publicités" page: lead quality per ad (needs utm_* columns)
  // The button only shows once the client was reached on the phone (an eligible lead keeps its badge whatever the status).
  eligibleStatuses: ['Contacté', 'Intéressé', 'Essai programmé', 'Vendu'],

  // "Note" column = the sales team's own notes (leads.suivi), kept apart from the
  // read-only form signature ("Formulaire" = the notes column, written by the website
  // test-ride form). The form answers can no longer be edited/erased by mistake in the
  // list (supabase/migrations/20261211_bajaj_suivi.sql).
  followUp: true,
  // Leads list defaults to TODAY's leads, with quick chips (today / 7 / 30 days / all)
  // to widen the window. Keeps the board focused on fresh leads.
  quickView: true,
  texts: {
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
