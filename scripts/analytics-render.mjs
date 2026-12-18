// Attach the consent-gated measurement bundle without altering existing page logic.
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const sections={
 en:'<section id="analytics-privacy"><h2>Optional analytics</h2><p>With your permission, Google Analytics 4 measures page visits and interactions, including clicks that open an email draft or share link and direct inquiries accepted by the form service. A click does not mean a message was sent, and acceptance does not guarantee email delivery. Google may process usage data, device information, approximate location, referrer and IP address, and may use cookies. Analytics is not loaded before consent. Use Analytics preferences in the footer to withdraw consent and delete analytics cookies. Your choice is stored in your browser. Google’s privacy policy applies to its processing.</p></section>',
 ar:'<section id="analytics-privacy"><h2>التحليلات الاختيارية</h2><p>بموافقتك، يقيس Google Analytics 4 زيارات الصفحات والتفاعلات، بما فيها النقر لفتح مسودة بريد أو رابط مشاركة والاستفسارات المباشرة التي تقبلها خدمة النماذج. النقر لا يعني إرسال رسالة، ولا يضمن القبول وصول البريد. قد تعالج Google بيانات الاستخدام ومعلومات الجهاز والموقع التقريبي ومصدر الزيارة وعنوان IP، وقد تستخدم ملفات تعريف الارتباط. لا تُحمّل التحليلات قبل الموافقة. يمكنك سحب الموافقة وحذف ملفات التحليلات من تفضيلات التحليلات أسفل الصفحة. يُحفظ اختيارك في متصفحك، وتنطبق سياسة خصوصية Google على معالجتها.</p></section>',
 fr:'<section id="analytics-privacy"><h2>Mesure facultative</h2><p>Avec votre accord, Google Analytics 4 mesure les visites et interactions, notamment les clics ouvrant un brouillon ou un lien de partage et les demandes directes acceptées par le service de formulaire. Un clic ne signifie pas qu’un message a été envoyé et l’acceptation ne garantit pas la livraison du courriel. Google peut traiter les données d’utilisation, les informations sur l’appareil, la localisation approximative, la provenance et l’adresse IP, et utiliser des cookies. Aucun outil de mesure n’est chargé avant votre accord. Vous pouvez retirer celui-ci et supprimer les cookies de mesure via les préférences en bas de page. Votre choix est conservé dans votre navigateur. La politique de confidentialité de Google s’applique à son traitement.</p></section>'
};
const inquirySections={
 en:'<section id="direct-inquiry-privacy"><h2>Direct inquiry service</h2><p>If you submit the direct inquiry form, Formspree processes your name, email address, selected project, inquiry type and message to deliver the request to Ahmed. Formspree may also process technical information such as IP address and may store submissions under its own terms. Avoid sending sensitive information. You can instead use the email link. See <a href="https://formspree.io/legal/privacy-policy/">Formspree’s privacy policy</a> and contact Ahmed about your request.</p></section>',
 ar:'<section id="direct-inquiry-privacy"><h2>خدمة الاستفسار المباشر</h2><p>عند إرسال نموذج الاستفسار المباشر، تعالج Formspree اسمك وبريدك الإلكتروني والمشروع المختار ونوع الاستفسار والرسالة لإيصال الطلب إلى أحمد. وقد تعالج معلومات تقنية مثل عنوان IP وتحتفظ بالطلبات وفق شروطها. تجنب إرسال معلومات حساسة، ويمكنك بدلًا من ذلك استخدام رابط البريد. راجع <a href="https://formspree.io/legal/privacy-policy/">سياسة خصوصية Formspree</a> وتواصل مع أحمد بشأن طلبك.</p></section>',
 fr:'<section id="direct-inquiry-privacy"><h2>Service de demande directe</h2><p>Lorsque vous envoyez le formulaire de demande directe, Formspree traite votre nom, votre adresse e-mail, le projet choisi, le type de demande et votre message afin de transmettre la demande à Ahmed. Formspree peut aussi traiter des informations techniques, comme l’adresse IP, et conserver les demandes selon ses propres conditions. Évitez les données sensibles ; vous pouvez utiliser le lien de courriel à la place. Consultez la <a href="https://formspree.io/legal/privacy-policy/">politique de confidentialité de Formspree</a> et contactez Ahmed au sujet de votre demande.</p></section>'
};
export function analyticsTags(site){
 const id=site.ga4MeasurementId || '';
 if(!id) return '';
 if(!/^G-[A-Z0-9]+$/.test(id)) throw new Error('Invalid GA4 measurement ID');
 return `<link rel="stylesheet" href="/assets/analytics.css" media="print" onload="this.media='all'"><script src="/assets/analytics.js" data-measurement-id="${id}" data-production-origin="${site.origin}" defer></script>`;
}
export async function renderAnalytics(root,site){
 const tags=analyticsTags(site);
 for(const lang of ['en','ar','fr']) for(const privacy of [false,true]){
  const prefix=lang==='en'?'':`${lang}/`;
  const file=path.join(root,'public',prefix,privacy?'privacy/index.html':'index.html');
  let html=await readFile(file,'utf8');
  html=html.replace(/<link rel="stylesheet" href="\/assets\/analytics\.css"[^>]*><script src="\/assets\/analytics\.js"[^>]*><\/script>/g,'');
  if(privacy){
    html=html.replace(/<section id="analytics-privacy">[\s\S]*?<\/section>/,'').replace(/<section id="direct-inquiry-privacy">[\s\S]*?<\/section>/,'');
    html=html.replace('The inquiry form opens a draft', 'The portfolio’s original inquiry form opens a draft').replace('يفتح نموذج الاستفسار مسودة', 'يفتح نموذج الاستفسار الأصلي في المحفظة مسودة').replace('Le formulaire ouvre un brouillon', 'Le formulaire original du portfolio ouvre un brouillon');
    if(tags) html=html.replace('</main>',sections[lang]+'</main>');
    if(site.formspreeEndpoint) html=html.replace('</main>',inquirySections[lang]+'</main>');
  }
  if(tags) html=html.replace('</head>',tags+'</head>');
  await writeFile(file,html);
 }
}
