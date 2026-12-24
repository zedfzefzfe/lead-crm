// Girl's House — fashion shop: orders from Instagram / WhatsApp (added by hand) and from the
// landing page (landing-page/girlhouse-crm-order.js). Own Supabase project
// (supabase/schema-girlhouse.sql) and own Vercel deployment (VITE_CLIENT=girlhouse).
export default {
  brand: {
    name: "Girl's House",
    tagline: 'Commandes · CRM',
    title: "Girl's House CRM",
    logo: '/clients/girlhouse-logo.png', // same logo as the landing page
    favicon: '/clients/girlhouse-logo.png',
  },
  // Logo colours: slate blue-green of the mannequin (buttons) + blossom pink (Confirmée).
  theme: {
    '--color-cream': '#f7f6f5',
    '--color-sand': '#efedeb',
    '--color-line': '#e4e1de',
    '--color-ink': '#15130f',
    '--color-muted': '#6b6459',
    '--color-gold': '#4f6f76', // logo slate (buttons, badges)
    '--color-gold-dark': '#3e5960',
    '--color-on-gold': '#ffffff',
    '--color-gold-ink': '#3e5960', // links and phone numbers on white
  },

  statuts: ['Nouveau', 'Contacté', 'Pas de réponse', 'Confirmée', 'Expédiée', 'Livrée', 'Annulée', 'Retournée'],
  statutStyles: {
    Nouveau: 'bg-blue-500',
    Contacté: 'bg-stone-400',
    'Pas de réponse': 'bg-orange-500',
    Confirmée: 'bg-pink-400', // logo blossom pink
    Expédiée: 'bg-violet-500',
    Livrée: 'bg-green-600',
    Annulée: 'bg-red-500',
    Retournée: 'bg-red-300',
  },
  aRelancer: ['Nouveau', 'Pas de réponse', 'Contacté'], // still need a call to confirm the order
  won: ['Confirmée', 'Expédiée', 'Livrée'], // confirmed orders (dashboard conversion)
  closed: ['Livrée', 'Annulée', 'Retournée'],
  lost: 'Annulée',
  raisons: ['Pas de réponse', 'Prix', 'Taille indisponible', 'Frais de livraison', "A changé d'avis", 'Commande en double', 'Faux numéro', 'Autre'],

  sourceLabels: { landing: 'Site web', whatsapp: 'WhatsApp', instagram: 'Instagram', autre: 'Autre' },

  // Articles sold: "Ajouter un lead" offers article -> colour -> size -> quantity and fills the total.
  // To add an article: one more line here (name, price in DH, colours, sizes)
  // and its picture in public/clients/girlhouse/ (portrait 3:4; optional).
  catalog: [
    { name: 'Manteau long à épaulettes en cachemire', photo: '/clients/girlhouse/manteau-long.jpg', price: 599, colors: ['Gris', 'Écru', 'Anthracite', 'Noir'], sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
    { name: 'Manteau à ceinture', photo: '/clients/girlhouse/manteau-a-ceinture.jpg', price: 549, colors: ['Prune', 'Taupe'], sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
    { name: 'Manteau court ceinturé', photo: '/clients/girlhouse/manteau-court.jpg', price: 450, colors: ['Prune', 'Noir', 'Beige', 'Taupe'], sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
    { name: 'Jacket peau lainée', photo: '/clients/girlhouse/jacket.jpg', price: 450, colors: ['Noir', 'Marron'], sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
    { name: 'Ensemble veste + pantalon', photo: '/clients/girlhouse/ensemble.jpg', price: 369, colors: ['Bleu marine', 'Marron', 'Noir', 'Bordeaux'], sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
  ],
  item: { key: 'produit', label: 'Produit', plural: 'produits', default: 'Manteau long à épaulettes en cachemire', options: ['Manteau long à épaulettes en cachemire', 'Manteau à ceinture', 'Manteau court ceinturé', 'Jacket peau lainée', 'Ensemble veste + pantalon'] },
  extraFields: [
    { key: 'taille', label: 'Taille', options: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
    { key: 'couleur', label: 'Couleur', options: ['Gris', 'Écru', 'Anthracite', 'Noir', 'Prune', 'Taupe', 'Beige', 'Marron', 'Bleu marine', 'Bordeaux'] },
  ],
  // Swatch shown next to each colour: same hex as the landing page swatches (product.html);
  // Prune / Taupe picked from the photos of the Manteau à ceinture.
  swatches: { Gris: '#8e9aa1', Écru: '#e4ddcc', Anthracite: '#47484c', Noir: '#1a1a1c', Prune: '#5b2d4e', Taupe: '#857a74', Beige: '#cdbb9a', Marron: '#6b4327', 'Bleu marine': '#28334f', Bordeaux: '#6e2a38' },
  showAcompte: true, // montant_acompte = order total, shown as "Total"
  showContactPref: false,
  quickRelance: false,

  // "Commande confirmée" = the customer confirmed on the phone (product, size, address, price).
  // Marking it (tick + confirm) sets the status to Confirmée and sends a Meta "Purchase" (value =
  // order total) ~2 h later (supabase/schema-girlhouse.sql + girlhouse-capi-cron.sql, api/capi-qualified.js).
  eligibleButton: true,
  eligibleStatuses: ['Contacté', 'Confirmée', 'Expédiée', 'Livrée'], // the customer was reached
  eligibleSetsStatus: 'Confirmée',
  eligibleCheck: true,
  capiStatus: true,
  texts: {
    'col.eligible': { fr: 'Confirmation', en: 'Confirmation', ar: 'التأكيد' },
    'eligible.mark': { fr: 'Confirmer la commande', en: 'Confirm order', ar: 'تأكيد الطلب' },
    'eligible.on': { fr: 'Confirmée', en: 'Confirmed', ar: 'مؤكدة' },
    'eligible.tooltip': {
      fr: 'Cliquez seulement quand la cliente a confirmé au téléphone : produit, taille, adresse et prix.',
      en: 'Click only once the customer confirmed on the phone: product, size, address and price.',
      ar: 'اضغطي فقط عندما تؤكد العميلة عبر الهاتف: المنتج، المقاس، العنوان والسعر.',
    },
    'eligible.locked': {
      fr: 'Commande confirmée, envoyée à Meta. Ce choix est définitif.',
      en: 'Order confirmed, sent to Meta. This is final.',
      ar: 'تم تأكيد الطلب وإرساله إلى ميتا. هذا القرار نهائي.',
    },
    'eligible.notYet': {
      fr: 'Disponible après l’appel (Contacté, Confirmée, Expédiée ou Livrée)',
      en: 'Available after the call (Contacted, Confirmed, Shipped or Delivered)',
      ar: 'متاح بعد المكالمة (تم الاتصال، مؤكدة، تم الشحن أو تم التسليم)',
    },
    'eligible.confirmTitle': { fr: 'Commande confirmée par la cliente ?', en: 'Order confirmed by the customer?', ar: 'هل أكدت العميلة الطلب؟' },
    'eligible.confirmText': {
      fr: 'La commande de {x} passera « Confirmée », et Meta sera informé de cet achat (Conversions API). Ce choix est définitif.',
      en: '{x}’s order will become “Confirmed”, and Meta will be told about this purchase (Conversions API). This is final.',
      ar: 'سيصبح طلب {x} «مؤكداً»، وسيتم إبلاغ ميتا بهذا الشراء. هذا القرار نهائي.',
    },
    'eligible.check': {
      fr: 'La cliente a confirmé au téléphone le produit, la taille, l’adresse et le prix.',
      en: 'The customer confirmed the product, size, address and price on the phone.',
      ar: 'أكدت العميلة عبر الهاتف المنتج والمقاس والعنوان والسعر.',
    },
    'eligible.confirmYes': { fr: 'Oui, commande confirmée', en: 'Yes, order confirmed', ar: 'نعم، الطلب مؤكد' },
    'eligible.adminUndo': {
      fr: 'Administratrice : cliquez pour annuler la confirmation (en cas d’erreur).',
      en: 'Admin: click to remove the confirmation (if it was a mistake).',
      ar: 'المسؤولة: اضغطي لإلغاء التأكيد (في حالة الخطأ).',
    },
    'eligible.undoTitle': { fr: 'Annuler la confirmation ?', en: 'Remove the confirmation?', ar: 'إلغاء التأكيد؟' },
    'eligible.undoText': {
      fr: 'La commande de {x} ne sera plus confirmée. Si Meta a déjà reçu l’achat, il reste chez Meta. À utiliser seulement en cas d’erreur.',
      en: '{x}’s order will no longer be confirmed. If Meta already received the purchase, it stays there. Use only if it was a mistake.',
      ar: 'لن يبقى طلب {x} مؤكداً. إذا كانت ميتا قد استلمت الشراء فسيبقى لديها. استخدمي هذا فقط في حالة الخطأ.',
    },
    'nav.eligible': { fr: 'Confirmées', en: 'Confirmed', ar: 'المؤكدة' },
    'elig.title': { fr: 'Commandes confirmées', en: 'Confirmed orders', ar: 'الطلبات المؤكدة' },
    'elig.subtitle': { fr: '{x} confirmées au téléphone · envoyées à Meta (CAPI)', en: '{x} confirmed on the phone · sent to Meta (CAPI)', ar: '{x} مؤكدة عبر الهاتف · مُرسلة إلى ميتا' },
    'elig.emptyTitle': { fr: 'Aucune commande confirmée pour le moment', en: 'No confirmed orders yet', ar: 'لا توجد طلبات مؤكدة حالياً' },
    'elig.emptyText': {
      fr: 'Après l’appel, cliquez sur « Confirmer la commande » dans la liste des leads.',
      en: 'After the call, click “Confirm order” in the leads list.',
      ar: 'بعد المكالمة، اضغطي على «تأكيد الطلب» في قائمة العملاء.',
    },
    // montant_acompte holds the order total
    deposit: { fr: 'Total {x}', en: 'Total {x}', ar: 'المجموع {x}' },
    'lead.deposit': { fr: 'Total commande (DH)', en: 'Order total (DH)', ar: 'مجموع الطلب (درهم)' },
    'hist.deposit': { fr: 'Total', en: 'Total', ar: 'المجموع' },
    'dash.deposits': { fr: 'Total des commandes', en: 'Orders total', ar: 'مجموع الطلبات' },
  },

  whatsappMessage: (prenom, item) =>
    `Salam ${prenom} 💕\n` +
    `C'est Girl's House. Merci pour votre commande${item ? ` (${item})` : ''} 🛍️\n` +
    `Bghina nconfirmiw m3ak la taille w l'adresse dyal la livraison 😊`,
}
