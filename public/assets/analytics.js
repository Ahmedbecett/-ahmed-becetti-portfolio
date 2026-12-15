/* GA4 is loaded only after opt-in and only on the production origin. */
(() => {
  'use strict';
  const script = document.currentScript;
  const id = script?.dataset.measurementId;
  const productionOrigin = script?.dataset.productionOrigin;
  if (!/^G-[A-Z0-9]+$/.test(id || '') || location.origin !== productionOrigin) return;
  const lang = ['ar', 'fr'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
  const text = {
    en: {notice:'With your permission, Google Analytics measures visits and interactions to improve this site. No analytics is loaded until you accept.', policy:'Privacy policy', accept:'Accept analytics', reject:'Reject analytics', settings:'Analytics preferences', error:'Your preference could not be saved. Please enable browser storage to use analytics.'},
    ar: {notice:'بموافقتك، يستخدم الموقع Google Analytics لقياس الزيارات والتفاعلات وتحسين الموقع. لن تُحمّل التحليلات قبل موافقتك.', policy:'سياسة الخصوصية', accept:'قبول التحليلات', reject:'رفض التحليلات', settings:'تفضيلات التحليلات', error:'تعذر حفظ اختيارك. فعّل تخزين المتصفح لاستخدام التحليلات.'},
    fr: {notice:'Avec votre accord, Google Analytics mesure les visites et interactions afin d’améliorer ce site. Aucun outil de mesure ne sera chargé avant votre accord.', policy:'Politique de confidentialité', accept:'Accepter la mesure', reject:'Refuser la mesure', settings:'Préférences de mesure', error:'Impossible d’enregistrer votre choix. Activez le stockage du navigateur pour utiliser la mesure.'}
  }[lang];
  const key = 'ab_analytics_consent_v1';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = value => { try { localStorage.setItem(key, value); return localStorage.getItem(key) === value; } catch { return false; } };
  let loaded = false;
  const safePage = () => location.origin + location.pathname;
  const safeReferrer = () => { try { return document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch { return ''; } };
  const track = (event, params = {}) => {
    if (!loaded || read() !== 'granted' || window[`ga-disable-${id}`]) return;
    window.gtag('event', event, params);
  };
  function start() {
    if (read() !== 'granted') return;
    if (loaded) {
      window[`ga-disable-${id}`] = false;
      window.gtag('consent', 'update', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
      return;
    }
    loaded = true;
    window[`ga-disable-${id}`] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', id, {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false, page_location:safePage(), page_referrer:safeReferrer()});
    track('page_view', {page_location:safePage(), page_referrer:safeReferrer(), page_title:document.title});
    const tag = document.createElement('script'); tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }
  function removeAnalyticsCookies() {
    // Delete analytics cookies at the current host and parent-domain variants.
    const parts = location.hostname.split('.');
    for (const pair of document.cookie.split(';')) {
      const name = pair.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
      for (let i=0; i<parts.length-1; i++) document.cookie = `${name}=; Max-Age=0; path=/; domain=${parts.slice(i).join('.')}; SameSite=Lax`;
    }
  }
  function stop() {
    window[`ga-disable-${id}`] = true;
    if (loaded && window.gtag) window.gtag('consent', 'update', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    removeAnalyticsCookies();
  }
  const banner=document.createElement('aside'); banner.className='analytics-banner'; banner.setAttribute('aria-label',text.settings); banner.hidden=true;
  const message=document.createElement('p'); message.textContent=text.notice+' ';
  const policy=document.createElement('a'); policy.href=(lang==='en'?'':`/${lang}`)+'/privacy/'; policy.textContent=text.policy; message.append(policy);
  const actions=document.createElement('div'); actions.className='analytics-actions';
  const accept=document.createElement('button'); accept.type='button'; accept.textContent=text.accept;
  const reject=document.createElement('button'); reject.type='button'; reject.textContent=text.reject;
  const error=document.createElement('span'); error.className='analytics-error'; error.hidden=true; error.setAttribute('role','status');
  actions.append(accept,reject); banner.append(message,actions,error); document.body.append(banner);
  accept.addEventListener('click', () => { if (!save('granted')) {error.textContent=text.error; error.hidden=false; return;} error.hidden=true; banner.hidden=true; start(); });
  reject.addEventListener('click', () => { save('denied'); stop(); banner.hidden=true; });
  const settings=document.createElement('button'); settings.type='button'; settings.className='analytics-settings'; settings.textContent=text.settings;
  settings.addEventListener('click', () => {error.hidden=true; banner.hidden=false; accept.focus();});
  (document.querySelector('footer') || document.body).append(settings);
  const preference=read(); if(preference==='granted') start(); else if(preference!=='denied') banner.hidden=false;
  document.addEventListener('click', event => {
    const anchor=event.target.closest?.('a'); if (!anchor) return;
    const url=anchor.getAttribute('href') || '';
    if (url.startsWith('mailto:')) track('contact_draft_click', {page_path:location.pathname});
    else if (anchor.closest('#share')) track('project_share_click', {page_path:location.pathname});
  });
  document.addEventListener('submit', event => {if (event.target.matches?.('.inquiry-form')) track('contact_draft_click', {page_path:location.pathname});});
  document.addEventListener('ab:inquiry-accepted', () => track('inquiry_accepted', {page_path:location.pathname}));
})();
