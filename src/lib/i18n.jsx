import { createContext, useContext, useEffect, useState } from 'react'
import CLIENT from '../clients'

// Interface languages. Data stays in French in the database (statuses, reasons…);
// only what is shown on screen is translated, with tv() for those stored values.

export const LANGS = [
  { code: 'fr', label: 'Français', short: 'FR', locale: 'fr-FR', dir: 'ltr' },
  { code: 'en', label: 'English', short: 'EN', locale: 'en-GB', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'ع', locale: 'ar-MA', dir: 'rtl' },
]

// UI text. {x} placeholders are filled by t(key, { x: … }).
const UI = {
  // Navigation & layout
  'nav.dashboard': { fr: 'Tableau de bord', en: 'Dashboard', ar: 'لوحة القيادة' },
  'nav.dashboard.short': { fr: 'Accueil', en: 'Home', ar: 'الرئيسية' },
  'nav.leads': { fr: 'Leads', en: 'Leads', ar: 'العملاء' },
  'nav.qualified': { fr: 'Leads qualifiés', en: 'Qualified leads', ar: 'العملاء المستوفون للشروط' },
  'nav.qualified.short': { fr: 'Qualif.', en: 'Qualif.', ar: 'مستوفون' },
  'qualified.sold': { fr: 'Vendus : {x} sur {y}', en: 'Sold: {x} of {y}', ar: 'تم البيع: {x} من {y}' },
  'nav.relances': { fr: 'À relancer', en: 'Follow-ups', ar: 'للمتابعة' },
  'nav.relances.short': { fr: 'Relances', en: 'Follow-ups', ar: 'المتابعة' },
  'nav.add': { fr: 'Ajouter un lead', en: 'Add a lead', ar: 'إضافة عميل' },
  'nav.add.short': { fr: 'Ajouter', en: 'Add', ar: 'إضافة' },
  'nav.ads': { fr: 'Publicités', en: 'Ads', ar: 'الإعلانات' },
  'nav.ads.short': { fr: 'Pubs', en: 'Ads', ar: 'إعلانات' },
  logout: { fr: 'Se déconnecter', en: 'Log out', ar: 'تسجيل الخروج' },
  'logout.short': { fr: 'Déconnexion', en: 'Log out', ar: 'خروج' },
  language: { fr: 'Langue', en: 'Language', ar: 'اللغة' },
  loading: { fr: 'Chargement…', en: 'Loading…', ar: 'جارٍ التحميل…' },
  error: { fr: 'Erreur : {x}', en: 'Error: {x}', ar: 'خطأ: {x}' },
  newLead: { fr: 'Nouveau lead : {x}', en: 'New lead: {x}', ar: 'عميل جديد: {x}' },
  configMissing: {
    fr: "Configuration manquante : ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans les variables d'environnement.",
    en: 'Missing configuration: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the environment variables.',
    ar: 'الإعداد غير مكتمل: أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY إلى متغيرات البيئة.',
  },

  // Login
  'login.title': { fr: 'Connexion', en: 'Sign in', ar: 'تسجيل الدخول' },
  'login.email': { fr: 'Email', en: 'Email', ar: 'البريد الإلكتروني' },
  'login.password': { fr: 'Mot de passe', en: 'Password', ar: 'كلمة المرور' },
  'login.submit': { fr: 'Se connecter', en: 'Sign in', ar: 'دخول' },
  'login.busy': { fr: 'Connexion…', en: 'Signing in…', ar: 'جارٍ الدخول…' },
  'login.error': { fr: 'Email ou mot de passe incorrect.', en: 'Wrong email or password.', ar: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' },

  // Dashboard
  'dash.total': { fr: '{x} leads au total', en: '{x} leads in total', ar: '{x} عميل في المجموع' },
  'dash.today': { fr: "Aujourd'hui", en: 'Today', ar: 'اليوم' },
  'dash.week': { fr: 'Cette semaine', en: 'This week', ar: 'هذا الأسبوع' },
  'dash.month': { fr: 'Ce mois', en: 'This month', ar: 'هذا الشهر' },
  'dash.conversion': { fr: 'Taux de conversion', en: 'Conversion rate', ar: 'نسبة التحويل' },
  'dash.deposits': { fr: 'Acomptes encaissés', en: 'Deposits collected', ar: 'العربون المحصل' },
  'dash.pipeline': { fr: 'Pipeline', en: 'Pipeline', ar: 'مراحل البيع' },
  'dash.lostReasons': { fr: 'Raisons des leads perdus', en: 'Why leads were lost', ar: 'أسباب ضياع العملاء' },
  'dash.noLost': { fr: 'Aucun lead perdu', en: 'No lost leads', ar: 'لا يوجد عملاء ضائعون' },
  'dash.noData': { fr: 'Aucune donnée', en: 'No data', ar: 'لا توجد بيانات' },
  'dash.by': { fr: 'Par {x}', en: 'By {x}', ar: 'حسب {x}' },
  'dash.source': { fr: 'source', en: 'source', ar: 'المصدر' },

  // Leads list
  'leads.count': { fr: '{x} leads', en: '{x} leads', ar: '{x} عميل' },
  'leads.countOf': { fr: '{x} sur {y} leads', en: '{x} of {y} leads', ar: '{x} من {y} عميل' },
  'leads.search': { fr: 'Nom ou téléphone…', en: 'Name or phone…', ar: 'الاسم أو الهاتف…' },
  'leads.status': { fr: 'Statut', en: 'Status', ar: 'الحالة' },
  'leads.source': { fr: 'Source', en: 'Source', ar: 'المصدر' },
  'leads.from': { fr: 'Du', en: 'From', ar: 'من' },
  'leads.to': { fr: 'Au', en: 'To', ar: 'إلى' },
  'leads.reset': { fr: 'Réinitialiser', en: 'Reset', ar: 'إعادة تعيين' },
  'leads.empty': { fr: 'Aucun lead', en: 'No leads', ar: 'لا يوجد عملاء' },
  'leads.emptyFiltered': { fr: 'Aucun lead ne correspond à ces filtres.', en: 'No lead matches these filters.', ar: 'لا يوجد عميل يطابق هذه الفلاتر.' },
  'leads.emptyAll': { fr: 'Les nouveaux leads apparaîtront ici automatiquement.', en: 'New leads will show up here automatically.', ar: 'سيظهر العملاء الجدد هنا تلقائياً.' },
  'col.client': { fr: 'Client', en: 'Customer', ar: 'العميل' },
  'col.note': { fr: 'Note', en: 'Note', ar: 'ملاحظة' },
  'col.suivi': { fr: 'Suivi', en: 'Follow-up', ar: 'المتابعة' },
  'suivi.add': { fr: 'Ajouter un suivi…', en: 'Add a follow-up…', ar: 'إضافة متابعة…' },
  'suivi.placeholder': { fr: 'Résultat de l’appel, prochaine étape…', en: 'Result of the call, next step…', ar: 'نتيجة المكالمة، الخطوة التالية…' },
  'lead.suivi': { fr: 'Suivi (équipe)', en: 'Follow-up (team)', ar: 'المتابعة (الفريق)' },
  'hist.suivi': { fr: 'Suivi', en: 'Follow-up', ar: 'المتابعة' },
  'col.contactPref': { fr: 'Contact souhaité', en: 'Preferred contact', ar: 'طريقة التواصل المفضلة' },
  'col.eligible': { fr: 'Éligibilité', en: 'Eligibility', ar: 'الأهلية' },
  'eligible.mark': { fr: 'Marquer éligible', en: 'Mark eligible', ar: 'تحديد كمؤهل' },
  'eligible.on': { fr: 'Éligible', en: 'Eligible', ar: 'مؤهل' },
  'eligible.tooltip': {
    fr: 'Cliquez uniquement si le client est confirmé éligible au crédit ou cash (au téléphone).',
    en: 'Click only if the customer is confirmed eligible for credit or cash (on the phone).',
    ar: 'اضغط فقط إذا تم تأكيد أهلية العميل للقرض أو الدفع نقداً (عبر الهاتف).',
  },
  'eligible.locked': {
    fr: 'Confirmé éligible au téléphone. Ce choix est définitif.',
    en: 'Confirmed eligible on the phone. This is final.',
    ar: 'تم تأكيد الأهلية عبر الهاتف. هذا القرار نهائي.',
  },
  'eligible.notYet': {
    fr: 'Disponible après l’appel (Contacté, Intéressé, Essai programmé ou Vendu)',
    en: 'Available after the call (Contacted, Interested, Test ride booked or Sold)',
    ar: 'متاح بعد المكالمة (تم الاتصال، مهتم، تجربة مبرمجة أو تم البيع)',
  },
  'eligible.adminUndo': {
    fr: 'Administrateur : cliquez pour retirer l’éligibilité (en cas d’erreur).',
    en: 'Admin: click to remove eligibility (if it was a mistake).',
    ar: 'المسؤول: اضغط لإلغاء الأهلية (في حالة الخطأ).',
  },
  'eligible.undoTitle': { fr: 'Retirer l’éligibilité ?', en: 'Remove eligibility?', ar: 'إلغاء الأهلية؟' },
  'eligible.undoText': {
    fr: '{x} ne sera plus éligible et quittera la page Éligibles. À utiliser seulement en cas d’erreur.',
    en: '{x} will no longer be eligible and will leave the Eligible page. Use only if it was a mistake.',
    ar: 'لن يكون {x} مؤهلاً بعد الآن وسيُزال من صفحة المؤهلين. استخدم هذا فقط في حالة الخطأ.',
  },
  'eligible.undoYes': { fr: 'Oui, retirer', en: 'Yes, remove', ar: 'نعم، إلغاء' },
  'eligible.confirmTitle': { fr: 'Confirmer l’éligibilité ?', en: 'Confirm eligibility?', ar: 'تأكيد الأهلية؟' },
  'eligible.confirmText': {
    fr: 'Avez-vous confirmé au téléphone que {x} est éligible (crédit ou cash) ? Ce choix est définitif.',
    en: 'Did you confirm on the phone that {x} is eligible (credit or cash)? This is final.',
    ar: 'هل تأكدت عبر الهاتف من أن {x} مؤهل (قرض أو نقداً)؟ هذا القرار نهائي.',
  },
  'eligible.confirmYes': { fr: 'Oui, confirmé', en: 'Yes, confirmed', ar: 'نعم، تم التأكيد' },
  'chips.all': { fr: 'Tous', en: 'All', ar: 'الكل' },
  'chips.label': { fr: 'Filtrer par atelier', en: 'Filter by workshop', ar: 'تصفية حسب الورشة' },
  'cat.article': { fr: 'Article', en: 'Item', ar: 'المنتج' },
  'cat.color': { fr: 'Couleur', en: 'Colour', ar: 'اللون' },
  'cat.size': { fr: 'Taille', en: 'Size', ar: 'المقاس' },
  'cat.qty': { fr: 'Quantité', en: 'Quantity', ar: 'الكمية' },
  'cat.total': { fr: 'Total (DH)', en: 'Total (DH)', ar: 'المجموع (درهم)' },
  'cat.price': { fr: '{x} DH / pièce', en: '{x} DH each', ar: '{x} درهم للقطعة' },
  'cat.qtyNote': { fr: 'Quantité : {x}', en: 'Quantity: {x}', ar: 'الكمية: {x}' },
  'focus.on': { fr: 'Affichage :', en: 'Showing:', ar: 'العرض:' },
  'focus.hidden': { fr: '{x} leads d’autres ateliers masqués (pas supprimés)', en: '{x} leads from other workshops hidden (not deleted)', ar: '{x} عميل من ورشات أخرى مخفيون (غير محذوفين)' },
  'focus.showAll': { fr: 'Afficher tous les ateliers', en: 'Show all workshops', ar: 'عرض كل الورشات' },
  'focus.all': { fr: 'Tous les ateliers sont affichés.', en: 'All workshops are shown.', ar: 'كل الورشات معروضة.' },
  'focus.back': { fr: 'Revenir à Casa 15 Nov · Tanger 21 Nov', en: 'Back to Casa 15 Nov · Tanger 21 Nov', ar: 'العودة إلى Casa 15 Nov · Tanger 21 Nov' },
  'view.label': { fr: 'Afficher :', en: 'Show:', ar: 'عرض:' },
  'view.today': { fr: "Aujourd'hui", en: 'Today', ar: 'اليوم' },
  'view.7d': { fr: '7 jours', en: '7 days', ar: '7 أيام' },
  'view.30d': { fr: '30 jours', en: '30 days', ar: '30 يوم' },
  'view.all': { fr: 'Tout', en: 'All', ar: 'الكل' },
  'view.hidden': { fr: '{x} leads plus anciens masqués', en: '{x} older leads hidden', ar: '{x} عملاء أقدم مخفيون' },
  'nav.interested': { fr: 'Intéressées', en: 'Interested', ar: 'المهتمّات' },
  'nav.interested.short': { fr: 'Intéressées', en: 'Interested', ar: 'المهتمّات' },
  'int.title': { fr: 'Clientes intéressées', en: 'Interested customers', ar: 'العميلات المهتمّات' },
  'int.subtitle': { fr: '{x} au statut « Intéressée » · les plus récents en premier', en: '{x} with status “Interested” · most recent first', ar: '{x} بحالة «مهتمة» · الأحدث أولاً' },
  'int.emptyTitle': { fr: 'Aucune cliente intéressée pour le moment', en: 'No interested customers yet', ar: 'لا توجد عميلات مهتمّات حالياً' },
  'int.emptyText': {
    fr: 'Passez le statut d’un lead à « Intéressée » après l’appel : il apparaîtra ici.',
    en: 'Set a lead’s status to “Interested” after the call and it will show up here.',
    ar: 'غيّر حالة العميلة إلى «مهتمة» بعد المكالمة وستظهر هنا.',
  },
  'nav.eligible': { fr: 'Éligibles', en: 'Eligible', ar: 'المؤهلون' },
  'capi.sent': { fr: '✓ Envoyé à Meta · {x}', en: '✓ Sent to Meta · {x}', ar: '✓ أُرسل إلى ميتا · {x}' },
  'capi.pending': { fr: '⏳ Envoi à Meta automatique (environ 2 h après le marquage)', en: '⏳ Sent to Meta automatically (about 2 h after marking)', ar: '⏳ سيُرسل إلى ميتا تلقائياً (بعد حوالي ساعتين)' },
  'capi.tooOld': { fr: 'Non envoyé : plus de 7 jours (limite de Meta)', en: 'Not sent: older than 7 days (Meta’s limit)', ar: 'لم يُرسل: أقدم من 7 أيام (حدّ ميتا)' },
  'elig.title': { fr: 'Leads éligibles', en: 'Eligible leads', ar: 'العملاء المؤهلون' },
  'elig.subtitle': { fr: '{x} confirmés éligibles au téléphone', en: '{x} confirmed eligible on the phone', ar: '{x} تم تأكيد أهليتهم عبر الهاتف' },
  'elig.emptyTitle': { fr: 'Aucun lead éligible', en: 'No eligible leads', ar: 'لا يوجد عملاء مؤهلون' },
  'elig.emptyText': {
    fr: 'Cliquez sur « Marquer éligible » dans la liste des leads après l’appel.',
    en: 'Click “Mark eligible” in the leads list after the call.',
    ar: 'اضغط على «تحديد كمؤهل» في قائمة العملاء بعد المكالمة.',
  },
  'col.relance': { fr: 'Relance', en: 'Follow-up', ar: 'المتابعة' },
  'col.received': { fr: 'Reçu', en: 'Received', ar: 'تاريخ الاستلام' },
  deposit: { fr: 'Acompte {x}', en: 'Deposit {x}', ar: 'عربون {x}' },
  contact: { fr: 'Contact : {x}', en: 'Contact: {x}', ar: 'التواصل: {x}' },

  // Quick edit
  'note.add': { fr: 'Ajouter une note…', en: 'Add a note…', ar: 'أضف ملاحظة…' },
  'note.placeholder': { fr: "Résultat de l'appel…", en: 'Result of the call…', ar: 'نتيجة المكالمة…' },
  'relance.tomorrow': { fr: 'Demain', en: 'Tomorrow', ar: 'غداً' },
  'relance.tomorrowTitle': { fr: 'Relancer demain', en: 'Follow up tomorrow', ar: 'المتابعة غداً' },
  'relance.remove': { fr: 'Retirer la relance', en: 'Remove follow-up', ar: 'إلغاء المتابعة' },

  // Follow-ups page
  'rel.title': { fr: "À relancer aujourd'hui", en: 'Follow up today', ar: 'للمتابعة اليوم' },
  'rel.subtitle': { fr: '{x} à appeler · les plus anciens en premier', en: '{x} to call · oldest first', ar: '{x} للاتصال · الأقدم أولاً' },
  'rel.leads': { fr: '{x} leads', en: '{x} leads', ar: '{x} عميل' },
  'rel.lead': { fr: '1 lead', en: '1 lead', ar: 'عميل واحد' },
  'rel.subtitleCalls': {
    fr: '{x} appelés sans réponse · {y} appels maximum, puis Perdue',
    en: '{x} called without an answer · {y} calls max, then Lost',
    ar: '{x} بدون رد · {y} مكالمات كحد أقصى ثم ضائع',
  },
  'rel.emptyTextCalls': {
    fr: 'Aucun lead « Contacté » sans réponse. Les nouveaux leads sont dans Leads (statut Nouveau).',
    en: 'No “Contacted” leads without an answer. New leads are in Leads (status New).',
    ar: 'لا يوجد عملاء «تم الاتصال» بدون رد. العملاء الجدد في صفحة العملاء (الحالة جديد).',
  },
  'att.count': { fr: 'Appel {x}/{y}', en: 'Call {x}/{y}', ar: 'مكالمة {x}/{y}' },
  'att.title': { fr: 'Appels sans réponse', en: 'Unanswered calls', ar: 'مكالمات بلا رد' },
  'att.last': { fr: 'Dernier appel : {x}', en: 'Last call: {x}', ar: 'آخر مكالمة: {x}' },
  'att.button': { fr: 'Pas de réponse +1', en: 'No answer +1', ar: 'لا رد +1' },
  'att.buttonTitle': {
    fr: 'Vous avez appelé et la cliente n’a pas répondu',
    en: 'You called and the customer did not answer',
    ar: 'اتصلت ولم تُجب العميلة',
  },
  'att.confirmTitle': { fr: '{x}e appel sans réponse ?', en: 'Unanswered call number {x}?', ar: 'المكالمة رقم {x} بدون رد؟' },
  'att.confirmText': {
    fr: '« {x} » n’a pas répondu {y} fois. Le lead passera en « Perdue » (raison : Pas de réponse) et quittera À relancer.',
    en: '“{x}” did not answer {y} times. The lead will become “Lost” (reason: No answer) and leave Follow-ups.',
    ar: 'لم تُجب «{x}» {y} مرات. سيصبح العميل «ضائع» (السبب: لا رد) ويُزال من قائمة المتابعة.',
  },
  'att.confirmYes': { fr: 'Oui, passer en Perdue', en: 'Yes, mark as Lost', ar: 'نعم، تحويل إلى ضائع' },
  'att.lost': { fr: '« {x} » : 6 appels sans réponse → Perdue', en: '“{x}”: 6 unanswered calls → Lost', ar: '«{x}»: 6 مكالمات بدون رد ← ضائع' },
  'rel.emptyTitle': { fr: 'Rien à relancer', en: 'Nothing to follow up', ar: 'لا شيء للمتابعة' },
  'rel.emptyText': { fr: "Tous les leads ont été traités pour aujourd'hui.", en: 'All leads have been handled for today.', ar: 'تمت معالجة جميع العملاء لهذا اليوم.' },
  'rel.today': { fr: "Relance aujourd'hui", en: 'Follow-up today', ar: 'متابعة اليوم' },
  'rel.planned': { fr: 'Relance prévue le {x}', en: 'Follow-up planned on {x}', ar: 'متابعة مبرمجة يوم {x}' },
  'rel.late': { fr: ' · en retard', en: ' · overdue', ar: ' · متأخرة' },

  // Lead page
  'lead.back': { fr: 'Leads', en: 'Leads', ar: 'العملاء' },
  'lead.notFound': { fr: 'Lead introuvable.', en: 'Lead not found.', ar: 'العميل غير موجود.' },
  'lead.call': { fr: 'Appeler', en: 'Call', ar: 'اتصال' },
  'lead.followUp': { fr: 'Suivi', en: 'Follow-up', ar: 'المتابعة' },
  'lead.info': { fr: 'Informations', en: 'Details', ar: 'المعلومات' },
  'lead.history': { fr: 'Historique', en: 'History', ar: 'السجل' },
  'lead.status': { fr: 'Statut', en: 'Status', ar: 'الحالة' },
  'lead.reason': { fr: 'Raison', en: 'Reason', ar: 'السبب' },
  'lead.deposit': { fr: 'Montant acompte (DH)', en: 'Deposit amount (DH)', ar: 'مبلغ العربون (درهم)' },
  'lead.nextFollowUp': { fr: 'Prochaine relance', en: 'Next follow-up', ar: 'المتابعة القادمة' },
  'lead.notes': { fr: 'Notes', en: 'Notes', ar: 'ملاحظات' },
  'lead.notesPlaceholder': { fr: 'Ce qui a été dit, disponibilités…', en: 'What was said, availability…', ar: 'ما قيل، أوقات التوفر…' },
  save: { fr: 'Enregistrer', en: 'Save', ar: 'حفظ' },
  cancel: { fr: 'Annuler', en: 'Cancel', ar: 'إلغاء' },
  'info.phone': { fr: 'Téléphone', en: 'Phone', ar: 'الهاتف' },
  'info.city': { fr: 'Ville', en: 'City', ar: 'المدينة' },
  'info.contactPref': { fr: 'Préférence de contact', en: 'Contact preference', ar: 'طريقة التواصل المفضلة' },
  'info.source': { fr: 'Source', en: 'Source', ar: 'المصدر' },
  'info.received': { fr: 'Reçu le', en: 'Received', ar: 'تاريخ الاستلام' },
  'info.updated': { fr: 'Modifié', en: 'Updated', ar: 'آخر تعديل' },
  'hist.status': { fr: 'Statut', en: 'Status', ar: 'الحالة' },
  'hist.reason': { fr: 'Raison', en: 'Reason', ar: 'السبب' },
  'hist.deposit': { fr: 'Acompte', en: 'Deposit', ar: 'العربون' },
  'hist.attempts': { fr: 'Appels sans réponse', en: 'Unanswered calls', ar: 'مكالمات بلا رد' },
  'hist.notes': { fr: 'Notes', en: 'Notes', ar: 'الملاحظات' },
  'hist.notesChanged': { fr: ' modifiées', en: ' changed', ar: ' عُدّلت' },
  'hist.system': { fr: 'système', en: 'system', ar: 'النظام' },
  'hist.created': { fr: 'Lead créé le {x}', en: 'Lead created on {x}', ar: 'أُنشئ العميل يوم {x}' },

  // Administration (admins only)
  'nav.admin': { fr: 'Administration', en: 'Administration', ar: 'الإدارة' },
  'nav.admin.short': { fr: 'Admin', en: 'Admin', ar: 'الإدارة' },

  // Relance WhatsApp (Crea'rt): paced WhatsApp sending from the secondary number
  'nav.wa': { fr: 'Relance WhatsApp', en: 'WhatsApp follow-up', ar: 'متابعة واتساب' },
  'nav.wa.short': { fr: 'WhatsApp', en: 'WhatsApp', ar: 'واتساب' },
  'wa.title': { fr: 'Relance WhatsApp', en: 'WhatsApp follow-up', ar: 'متابعة واتساب' },
  'wa.subtitle': {
    fr: 'Scanner le QR avec le téléphone secondaire, tester, puis lancer l’envoi cadencé.',
    en: 'Scan the QR with the secondary phone, test, then start the paced sending.',
    ar: 'امسحي رمز QR بالهاتف الثانوي، جرّبي، ثم ابدئي الإرسال التدريجي.',
  },
  'wa.secondaryWarning': {
    fr: '⚠️ Uniquement avec le numéro SECONDAIRE, jamais le numéro qui sert à closer. L’envoi automatique peut faire bloquer le numéro.',
    en: '⚠️ SECONDARY number only, never the number used to close sales. Automated sending can get the number banned.',
    ar: '⚠️ بالرقم الثانوي فقط، وليس أبداً الرقم المستعمل للبيع. الإرسال الآلي قد يؤدي إلى حظر الرقم.',
  },
  'wa.connection': { fr: 'Connexion WhatsApp', en: 'WhatsApp connection', ar: 'ربط واتساب' },
  'wa.sending': { fr: 'Envoi', en: 'Sending', ar: 'الإرسال' },
  'wa.offlineText': {
    fr: 'Le programme d’envoi n’est pas lancé (ou l’ordinateur est éteint). Démarre-le pour afficher le QR.',
    en: 'The sending program is not running (or the computer is off). Start it to show the QR.',
    ar: 'برنامج الإرسال غير مشغّل (أو الحاسوب مطفأ). شغّليه ليظهر رمز QR.',
  },
  'wa.starting': { fr: 'Ouverture de WhatsApp…', en: 'Opening WhatsApp…', ar: 'جارٍ فتح واتساب…' },
  'wa.scan1': { fr: 'Sur le téléphone SECONDAIRE, ouvre WhatsApp.', en: 'On the SECONDARY phone, open WhatsApp.', ar: 'في الهاتف الثانوي، افتحي واتساب.' },
  'wa.scan2': { fr: 'Menu ⋮ (ou Réglages) › Appareils connectés › Connecter un appareil.', en: 'Menu ⋮ (or Settings) › Linked devices › Link a device.', ar: 'القائمة ⋮ (أو الإعدادات) › الأجهزة المرتبطة › ربط جهاز.' },
  'wa.scan3': { fr: 'Scanne ce QR.', en: 'Scan this QR.', ar: 'امسحي هذا الرمز.' },
  'wa.qrRefresh': { fr: 'Le QR change toutes les ~20 s, la page se met à jour toute seule.', en: 'The QR changes every ~20 s; the page updates by itself.', ar: 'يتغير الرمز كل ~20 ثانية، والصفحة تتحدث تلقائياً.' },
  'wa.codeTitle': { fr: 'Le QR est sur le même téléphone ? Lier avec un code', en: 'QR on the same phone? Link with a code', ar: 'الرمز على نفس الهاتف؟ اربطي بكود' },
  'wa.codeHelp': {
    fr: 'Tape le numéro SECONDAIRE : seul ce numéro pourra se connecter.',
    en: 'Type the SECONDARY number: only that number can link.',
    ar: 'اكتبي الرقم الثانوي: هذا الرقم فقط يمكنه الارتباط.',
  },
  'wa.getCode': { fr: 'Obtenir le code', en: 'Get code', ar: 'الحصول على الكود' },
  'wa.codeFor': { fr: 'Code pour {x} :', en: 'Code for {x}:', ar: 'الكود لـ {x}:' },
  'wa.codeSteps': {
    fr: 'WhatsApp › Appareils connectés › Connecter un appareil › « Connecter avec le numéro de téléphone » › tape ce code (ou touche la notification WhatsApp).',
    en: 'WhatsApp › Linked devices › Link a device › “Link with phone number instead” › type this code (or tap the WhatsApp notification).',
    ar: 'واتساب › الأجهزة المرتبطة › ربط جهاز › «الربط برقم الهاتف بدلاً من ذلك» › اكتبي هذا الكود (أو اضغطي على إشعار واتساب).',
  },
  'wa.connectedAs': { fr: 'Connecté avec', en: 'Connected as', ar: 'متصل بالرقم' },
  'wa.checkNumber': {
    fr: 'Vérifie que c’est bien le numéro secondaire. Sinon, clique sur « Déconnecter ce numéro ».',
    en: 'Check this is the secondary number. If not, click “Disconnect this number”.',
    ar: 'تأكدي أن هذا هو الرقم الثانوي. وإلا اضغطي «فصل هذا الرقم».',
  },
  'wa.logout': { fr: 'Déconnecter ce numéro', en: 'Disconnect this number', ar: 'فصل هذا الرقم' },
  'wa.confirmLogout': { fr: 'Déconnecter {x} ? Un nouveau QR s’affichera.', en: 'Disconnect {x}? A new QR will appear.', ar: 'فصل {x}؟ سيظهر رمز QR جديد.' },
  'wa.statRemaining': { fr: 'Restants', en: 'Remaining', ar: 'المتبقّي' },
  'wa.statSent': { fr: 'Envoyés', en: 'Sent', ar: 'أُرسلت' },
  'wa.statTested': { fr: 'Testés', en: 'Tested', ar: 'تمت تجربتها' },
  'wa.statErrors': { fr: 'Erreurs / pas WhatsApp', en: 'Errors / not on WhatsApp', ar: 'أخطاء / بدون واتساب' },
  'wa.testRun': { fr: 'Test (rien envoyé)', en: 'Test (nothing sent)', ar: 'تجربة (لا شيء أُرسل)' },
  'wa.realRun': { fr: 'Envoi réel', en: 'Real sending', ar: 'إرسال فعلي' },
  'wa.nextIn': { fr: 'prochain dans {x}', en: 'next in {x}', ar: 'التالي بعد {x}' },
  'wa.test': { fr: 'Tester (sans envoyer)', en: 'Test (no sending)', ar: 'تجربة (بدون إرسال)' },
  'wa.start': { fr: 'Lancer l’envoi', en: 'Start sending', ar: 'بدء الإرسال' },
  'wa.resume': { fr: 'Reprendre l’envoi', en: 'Resume sending', ar: 'استئناف الإرسال' },
  'wa.pause': { fr: 'Pause', en: 'Pause', ar: 'إيقاف مؤقت' },
  'wa.confirmStart': {
    fr: 'Envoyer pour de vrai à {x} personne(s) depuis {y} ?\nVérifie que {y} est bien le numéro SECONDAIRE.',
    en: 'Really send to {x} people from {y}?\nCheck that {y} is the SECONDARY number.',
    ar: 'إرسال فعلي إلى {x} شخص من {y}؟\nتأكدي أن {y} هو الرقم الثانوي.',
  },
  'wa.sentCmd': { fr: 'Commande envoyée au programme.', en: 'Command sent to the program.', ar: 'تم إرسال الأمر إلى البرنامج.' },
  'wa.pacing': {
    fr: 'Lots de 25 · 50–90 s entre deux messages · ~45 min entre les lots · reprend où il s’est arrêté.',
    en: 'Batches of 25 · 50–90 s between messages · ~45 min between batches · resumes where it stopped.',
    ar: 'دفعات من 25 · 50–90 ثانية بين الرسائل · ~45 دقيقة بين الدفعات · يستأنف من حيث توقف.',
  },
  'wa.log': { fr: 'Journal', en: 'Log', ar: 'السجل' },
  'wa.logEmpty': { fr: 'Rien pour l’instant.', en: 'Nothing yet.', ar: 'لا شيء بعد.' },
  'wa.keyTitle': { fr: 'Clé du programme d’envoi (admin)', en: 'Sending program key (admin)', ar: 'مفتاح برنامج الإرسال (للمسؤول)' },
  'wa.keyHelp': {
    fr: 'À mettre dans whatsapp-relance/.env (RELANCE_TOKEN). Ne la partage pas.',
    en: 'Goes in whatsapp-relance/.env (RELANCE_TOKEN). Do not share it.',
    ar: 'توضع في whatsapp-relance/.env (RELANCE_TOKEN). لا تشاركيه.',
  },
  'wa.showKey': { fr: 'Afficher la clé', en: 'Show key', ar: 'إظهار المفتاح' },
  'wa.copy': { fr: 'Copier', en: 'Copy', ar: 'نسخ' },
  'wa.notInstalled': {
    fr: 'Page pas encore installée : lance supabase/migrations/20261110_creart_whatsapp_relance.sql dans Supabase (SQL Editor).',
    en: 'Page not installed yet: run supabase/migrations/20261110_creart_whatsapp_relance.sql in Supabase (SQL Editor).',
    ar: 'الصفحة غير مثبتة بعد: شغّل supabase/migrations/20261110_creart_whatsapp_relance.sql في Supabase (SQL Editor).',
  },
  'wa.status.offline': { fr: 'Programme arrêté', en: 'Program off', ar: 'البرنامج متوقف' },
  'wa.status.starting': { fr: 'Démarrage', en: 'Starting', ar: 'جارٍ التشغيل' },
  'wa.status.qr': { fr: 'À scanner', en: 'Scan needed', ar: 'في انتظار المسح' },
  'wa.status.connected': { fr: 'Connecté', en: 'Connected', ar: 'متصل' },
  'wa.status.paused': { fr: 'En pause', en: 'Paused', ar: 'متوقف مؤقتاً' },
  'wa.status.testing': { fr: 'Test en cours', en: 'Testing', ar: 'تجربة جارية' },
  'wa.status.sending': { fr: 'Envoi en cours', en: 'Sending', ar: 'الإرسال جارٍ' },
  'wa.status.done': { fr: 'Terminé', en: 'Done', ar: 'انتهى' },
  'wa.status.error': { fr: 'Erreur', en: 'Error', ar: 'خطأ' },
  'admin.subtitle': { fr: 'Sélectionnez les leads à supprimer définitivement.', en: 'Select the leads to delete permanently.', ar: 'اختر العملاء الذين تريد حذفهم نهائياً.' },
  'admin.selectAll': { fr: 'Tout sélectionner', en: 'Select all', ar: 'تحديد الكل' },
  'admin.selected': { fr: '{x} sélectionné(s)', en: '{x} selected', ar: '{x} محدد' },
  'admin.delete': { fr: 'Supprimer', en: 'Delete', ar: 'حذف' },
  'admin.deleteN': { fr: 'Supprimer ({x})', en: 'Delete ({x})', ar: 'حذف ({x})' },
  'admin.clear': { fr: 'Désélectionner', en: 'Clear selection', ar: 'إلغاء التحديد' },
  'admin.confirmTitle': { fr: 'Supprimer {x} lead(s) ?', en: 'Delete {x} lead(s)?', ar: 'حذف {x} عميل؟' },
  'admin.confirmText': {
    fr: 'Les leads sélectionnés et leur historique seront supprimés définitivement pour toute l’équipe. Cette action est irréversible.',
    en: 'The selected leads and their history will be permanently deleted for the whole team. This cannot be undone.',
    ar: 'سيتم حذف العملاء المحددين وسجلهم نهائياً لكل الفريق. لا يمكن التراجع عن هذا الإجراء.',
  },
  'del.button': { fr: 'Supprimer', en: 'Delete', ar: 'حذف' },
  'del.title': { fr: 'Supprimer ce lead ?', en: 'Delete this lead?', ar: 'حذف هذا العميل؟' },
  'del.text': {
    fr: '« {x} » et son historique seront supprimés définitivement pour toute l’équipe. Cette action est irréversible.',
    en: '“{x}” and its history will be permanently deleted for the whole team. This cannot be undone.',
    ar: 'سيتم حذف «{x}» وسجله نهائياً لكل الفريق. لا يمكن التراجع عن هذا الإجراء.',
  },
  'del.password': { fr: 'Mot de passe de suppression', en: 'Delete password', ar: 'كلمة مرور الحذف' },
  'del.confirm': { fr: 'Supprimer définitivement', en: 'Delete permanently', ar: 'حذف نهائي' },
  'del.wrong': { fr: 'Mot de passe incorrect.', en: 'Wrong password.', ar: 'كلمة المرور غير صحيحة.' },
  'del.notConfigured': {
    fr: 'La suppression par mot de passe n’est pas encore activée (supabase/delete-password.sql).',
    en: 'Password delete is not set up yet (supabase/delete-password.sql).',
    ar: 'الحذف بكلمة المرور غير مفعّل بعد (supabase/delete-password.sql).',
  },
  'del.done': { fr: '« {x} » supprimé', en: '“{x}” deleted', ar: 'تم حذف «{x}»' },
  'admin.deleting': { fr: 'Suppression…', en: 'Deleting…', ar: 'جارٍ الحذف…' },
  'admin.deleted': { fr: '{x} lead(s) supprimé(s)', en: '{x} lead(s) deleted', ar: 'تم حذف {x} عميل' },
  'admin.notAllowed': { fr: "Suppression refusée : ce compte n'est pas administrateur.", en: 'Delete refused: this account is not an admin.', ar: 'تم رفض الحذف: هذا الحساب ليس مسؤولاً.' },
  'admin.noAccess': { fr: 'Cette page est réservée aux administrateurs.', en: 'This page is for admins only.', ar: 'هذه الصفحة مخصصة للمسؤولين فقط.' },
  'admin.badge': { fr: 'Admin', en: 'Admin', ar: 'مسؤول' },

  // Add lead
  'add.subtitle': { fr: 'Pour les demandes reçues sur WhatsApp, Instagram ou par téléphone.', en: 'For requests received on WhatsApp, Instagram or by phone.', ar: 'للطلبات الواردة عبر واتساب أو انستغرام أو الهاتف.' },
  'add.name': { fr: 'Nom *', en: 'Name *', ar: 'الاسم *' },
  'add.phone': { fr: 'Téléphone *', en: 'Phone *', ar: 'الهاتف *' },
  'add.city': { fr: 'Ville', en: 'City', ar: 'المدينة' },
  'add.source': { fr: 'Source', en: 'Source', ar: 'المصدر' },
  'add.status': { fr: 'Statut', en: 'Status', ar: 'الحالة' },
  'add.notes': { fr: 'Notes', en: 'Notes', ar: 'ملاحظات' },
  'add.duplicate': { fr: 'Ce numéro existe déjà : {x} ({y})', en: 'This number already exists: {x} ({y})', ar: 'هذا الرقم موجود مسبقاً: {x} ({y})' },
  'add.submit': { fr: 'Enregistrer le lead', en: 'Save lead', ar: 'حفظ العميل' },
  'add.busy': { fr: 'Enregistrement…', en: 'Saving…', ar: 'جارٍ الحفظ…' },
}

// Values stored in the database (French) → how they are shown in each language.
const VALUES = {
  // Statuses
  Nouveau: { en: 'New', ar: 'جديد' },
  Contacté: { en: 'Contacted', ar: 'تم الاتصال' },
  'Pas de réponse': { en: 'No answer', ar: 'لا يرد' },
  Intéressée: { en: 'Interested', ar: 'مهتمة' },
  Intéressé: { en: 'Interested', ar: 'مهتم' },
  'Acompte payé': { en: 'Deposit paid', ar: 'دفع العربون' },
  Confirmée: { en: 'Confirmed', ar: 'مؤكدة' },
  Perdue: { en: 'Lost', ar: 'ضائعة' },
  Expédiée: { en: 'Shipped', ar: 'تم الشحن' },
  Livrée: { en: 'Delivered', ar: 'تم التسليم' },
  Annulée: { en: 'Cancelled', ar: 'ملغاة' },
  Retournée: { en: 'Returned', ar: 'مرتجعة' },
  'Taille indisponible': { en: 'Size unavailable', ar: 'المقاس غير متوفر' },
  'Frais de livraison': { en: 'Delivery fee', ar: 'تكلفة التوصيل' },
  "A changé d'avis": { en: 'Changed her mind', ar: 'غيّرت رأيها' },
  'Commande en double': { en: 'Duplicate order', ar: 'طلب مكرر' },
  'Faux numéro': { en: 'Wrong number', ar: 'رقم خاطئ' },
  Produit: { en: 'Product', ar: 'المنتج' },
  produits: { en: 'products', ar: 'منتجات' },
  Taille: { en: 'Size', ar: 'المقاس' },
  Couleur: { en: 'Colour', ar: 'اللون' },
  Gris: { en: 'Grey', ar: 'رمادي' },
  Écru: { en: 'Ecru', ar: 'أبيض عاجي' },
  'Manteau long à épaulettes en cachemire': { en: 'Long cashmere coat with shoulder pads', ar: 'معطف طويل من الكشمير بكتّافات' },
  'Manteau à ceinture': { en: 'Belted coat', ar: 'معطف بحزام' },
  Prune: { en: 'Plum', ar: 'برقوقي' },
  Anthracite: { en: 'Charcoal', ar: 'رمادي فحمي' },
  Noir: { en: 'Black', ar: 'أسود' },
  Taupe: { en: 'Taupe', ar: 'رمادي بني' },
  'Essai programmé': { en: 'Test ride booked', ar: 'تجربة مبرمجة' },
  Vendu: { en: 'Sold', ar: 'تم البيع' },
  Perdu: { en: 'Lost', ar: 'ضائع' },
  // Reasons
  Prix: { en: 'Price', ar: 'السعر' },
  'Date / samedi': { en: 'Date / Saturday', ar: 'التاريخ / السبت' },
  Distance: { en: 'Distance', ar: 'المسافة' },
  Réfléchit: { en: 'Thinking it over', ar: 'يفكر في الأمر' },
  Autre: { en: 'Other', ar: 'أخرى' },
  'Crédit refusé': { en: 'Credit refused', ar: 'رفض القرض' },
  'Concessionnaire trop loin': { en: 'Dealer too far', ar: 'الوكيل بعيد' },
  'Acheté ailleurs': { en: 'Bought elsewhere', ar: 'اشترى من مكان آخر' },
  // Payment
  'Au comptant': { en: 'Cash', ar: 'نقداً' },
  'Crédit à 0 %': { en: '0% credit', ar: 'قرض بدون فوائد' },
  // Sources
  'Landing page': { en: 'Landing page', ar: 'صفحة الهبوط' },
  'Site web': { en: 'Website', ar: 'الموقع الإلكتروني' },
  WhatsApp: { en: 'WhatsApp', ar: 'واتساب' },
  Instagram: { en: 'Instagram', ar: 'انستغرام' },
  'Instagram / Facebook': { en: 'Instagram / Facebook', ar: 'انستغرام / فيسبوك' },
  // Contact preference (Crea'rt landing page)
  'Appel maintenant': { en: 'Call now', ar: 'اتصال الآن' },
  'Appel ce soir': { en: 'Call tonight', ar: 'اتصال هذا المساء' },
  'Appel demain matin': { en: 'Call tomorrow morning', ar: 'اتصال غداً صباحاً' },
  // Field names from the client config
  Atelier: { en: 'Workshop', ar: 'الورشة' },
  ateliers: { en: 'workshops', ar: 'الورشات' },
  Modèle: { en: 'Model', ar: 'الموديل' },
  modèles: { en: 'models', ar: 'الموديلات' },
  Paiement: { en: 'Payment', ar: 'طريقة الدفع' },
  'Non renseigné': { en: 'Not specified', ar: 'غير محدد' },
  // Employment status (Bajaj credit buyers)
  'Situation pro.': { en: 'Employment', ar: 'الوضعية المهنية' },
  'Salarié CDI (plus d’1 an)': { en: 'Permanent employee (1+ year)', ar: 'أجير بعقد دائم (أكثر من سنة)' },
  'Salarié CDD': { en: 'Fixed-term employee', ar: 'أجير بعقد محدد المدة' },
  'Auto-entrepreneur': { en: 'Self-employed', ar: 'مقاول ذاتي' },
  'Chef d’entreprise / Société': { en: 'Business owner / Company', ar: 'صاحب مقاولة / شركة' },
  'Retraité': { en: 'Retired', ar: 'متقاعد' },
  'Militaire / Forces auxiliaires': { en: 'Military / Auxiliary forces', ar: 'عسكري / القوات المساعدة' },
  'Secteur informel': { en: 'Informal sector', ar: 'القطاع غير المهيكل' },
}

const STORAGE_KEY = 'crm-lang'
let current = 'fr'
try {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (LANGS.some((l) => l.code === saved)) current = saved
} catch {
  // private mode: keep French
}

export function currentLang() {
  return LANGS.find((l) => l.code === current)
}

export function t(key, vars = {}) {
  // A client config can reword any text (CLIENT.texts), e.g. Crea'rt's "Éligible" means "deposit paid".
  const entry = CLIENT.texts?.[key] || UI[key]
  let text = entry ? entry[current] ?? entry.fr : key
  for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, v)
  return text
}

// Translate a stored value (status, reason, payment…); unknown values are shown as they are.
export function tv(value) {
  if (value === null || value === undefined || current === 'fr') return value
  return VALUES[value]?.[current] ?? value
}

function applyToDocument() {
  const l = currentLang()
  document.documentElement.lang = l.code
  document.documentElement.dir = l.dir
}
applyToDocument()

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(current)

  useEffect(() => {
    current = lang
    applyToDocument()
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  const setLang = (code) => {
    current = code // so t()/tv() are already right during the re-render
    setLangState(code)
  }

  // key={lang} re-renders the whole app in the new language.
  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <div key={lang} className="contents">{children}</div>
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
