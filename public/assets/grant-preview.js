(()=>{
 const button=document.getElementById('grant'),status=document.getElementById('status');
 const scope='https://www.googleapis.com/auth/analytics.manage.users';
 const client='1073099635747-7aef5hrrdth2507dcl13kkkdme99cdlp.apps.googleusercontent.com';
 const permitted='ahmed-becetti-git-arena-41cfaa77-ahmed-becett-b69500-ahmed-d33b.vercel.app';
 if(location.hostname!==permitted||location.protocol!=='https:'){button.disabled=true;status.textContent='هذه الأداة تعمل من رابط المعاينة المخصص فقط.';return;}
 button.addEventListener('click',()=>{
  if(!window.google?.accounts?.oauth2){status.textContent='لم تُحمّل مكتبة Google. أعد تحميل الصفحة وتحقق من الاتصال.';return;}
  button.disabled=true;status.textContent='جارٍ طلب إذن Google…';
  try{google.accounts.oauth2.initTokenClient({client_id:client,scope,include_granted_scopes:false,callback:async r=>{
   if(r.error||!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,scope)){status.textContent='لم يُمنح الإذن. لم تُضف الصلاحية.';button.disabled=false;return;}
   status.textContent='جارٍ إضافة صلاحية Viewer…';
   try{const response=await fetch('https://analyticsadmin.googleapis.com/v1alpha/properties/558231626/accessBindings',{method:'POST',headers:{Authorization:'Bearer '+r.access_token,'Content-Type':'application/json'},body:JSON.stringify({user:'portfolio-trending@ahmed-portfolio-analytics.iam.gserviceaccount.com',roles:['predefinedRoles/viewer']}),cache:'no-store',signal:AbortSignal.timeout(15000)});
    r.access_token='';
    if(response.ok){status.textContent='نجح طلب الإضافة. تحقق من ظهور الحساب بدور Viewer في إدارة الوصول للخاصية.';}else{status.textContent=`لم تنجح الإضافة. رمز Google HTTP ${response.status}. لا تكرر الطلب قبل التحقق من قائمة المستخدمين وإبلاغنا بالرمز.`;}
   }catch{r.access_token='';status.textContent='انقطع الاتصال أو انتهت المهلة. تحقق أولًا من قائمة المستخدمين: ربما نجحت الإضافة رغم انقطاع الرد.';}
  },error_callback:()=>{button.disabled=false;status.textContent='أُغلقت نافذة Google أو تعذر تسجيل الدخول. لم يُرسل طلب الإضافة.';}}).requestAccessToken({prompt:'consent'});}catch{button.disabled=false;status.textContent='تعذر فتح نافذة Google. لم يُرسل طلب الإضافة.';}
 });
})();
