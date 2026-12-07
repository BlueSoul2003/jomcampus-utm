const accountCopy = {
 en: {
  signIn:'Sign in', signUp:'Create account', account:'My account', guest:'Guest journal', signed:'Signed in', demo:'Practice journal',
  guestHelp:'Sign in to use your journal on another device.', demoHelp:'Practice progress stays on this device.',
  intro:'Use your email to open your campus journal.', signupHelp:'Use any email address. We’ll send a link to verify it.',
  email:'Email address', password:'Password', newPassword:'New password', forgot:'Forgot password?', back:'Back to sign in',
  recover:'Reset password', recoverHelp:'Enter your email to request a password reset link.', send:'Send reset link',
  reset:'Choose a new password', save:'Save password', signOut:'Sign out', close:'Close', retry:'Try again',
  check:'Check your inbox', verifyMail:'Open the verification link in your email to finish creating your account.',
  resetMail:'If this email has an account, you’ll receive a password reset link.',
  verified:'Verified email', saved:'Password updated.', claimed:'Device progress added to your account.',
  claim:'Add this device’s progress', claimHelp:'This browser has guest progress. Add it only if it belongs to you.',
  wait:'Checking your account…', unconfirmed:'Could not verify this session. Retry or sign in again.',expired:'Your session ended. Sign in again to use your account.', loading:'Loading sign-in…', unavailable:'Sign-in is temporarily unavailable. You can still browse campus.',
  offline:'Practice mode keeps reports on this device. Switch to Live to sign in.',
  badLink:'This email link is invalid or has already been used. If you verified your email, sign in with your password.', denied:'Check your email and password.', needsConfirmation:'Open the verification link in your registration email, then sign in.',
  failed:'Unable to complete this action. Please try again.', limited:'Too many attempts. Please wait before trying again.',
  signupError:'Unable to create this account. Check your email and password, or try signing in.', busy:'Please wait…'
 },
 bm: {
  signIn:'Log masuk', signUp:'Cipta akaun', account:'Akaun saya', guest:'Jurnal tetamu', signed:'Sudah log masuk', demo:'Jurnal latihan',
  guestHelp:'Log masuk untuk menggunakan jurnal anda pada peranti lain.', demoHelp:'Kemajuan latihan disimpan pada peranti ini.',
  intro:'Gunakan e-mel anda untuk membuka jurnal kampus.', signupHelp:'Gunakan mana-mana alamat e-mel. Kami akan menghantar pautan pengesahan.',
  email:'Alamat e-mel', password:'Kata laluan', newPassword:'Kata laluan baharu', forgot:'Lupa kata laluan?', back:'Kembali ke log masuk',
  recover:'Tetapkan semula kata laluan', recoverHelp:'Masukkan e-mel anda untuk meminta pautan tetapan semula.', send:'Hantar pautan',
  reset:'Pilih kata laluan baharu', save:'Simpan kata laluan', signOut:'Log keluar', close:'Tutup', retry:'Cuba lagi',
  check:'Semak peti masuk', verifyMail:'Buka pautan pengesahan dalam e-mel untuk melengkapkan pendaftaran.',
  resetMail:'Jika akaun wujud untuk alamat ini, anda akan menerima pautan tetapan semula.',
  verified:'E-mel disahkan', saved:'Kata laluan dikemas kini.', claimed:'Kemajuan peranti telah ditambah ke akaun anda.',
  claim:'Tambah kemajuan peranti ini', claimHelp:'Pelayar ini menyimpan kemajuan tetamu. Tambah hanya jika kemajuan ini milik anda.',
  wait:'Menyemak akaun…', unconfirmed:'Sesi ini belum dapat disahkan. Cuba lagi atau log masuk semula.',expired:'Sesi anda telah tamat. Log masuk semula untuk menggunakan akaun anda.', loading:'Memuatkan log masuk…', unavailable:'Log masuk tidak tersedia buat sementara. Anda masih boleh melihat peta kampus.',
  offline:'Mod latihan menyimpan laporan pada peranti ini. Tukar ke mod Langsung untuk log masuk.',
  badLink:'Pautan ini tidak sah atau telah digunakan. Jika e-mel sudah disahkan, log masuk dengan kata laluan anda.', denied:'Semak e-mel dan kata laluan.', needsConfirmation:'Buka pautan pengesahan dalam e-mel pendaftaran, kemudian log masuk.',
  failed:'Tindakan ini gagal. Sila cuba lagi.', limited:'Terlalu banyak percubaan. Sila tunggu sebelum mencuba lagi.',
  signupError:'Akaun gagal dicipta. Semak e-mel dan kata laluan atau cuba log masuk.', busy:'Sila tunggu…'
 },
 zh: {
  signIn:'登录', signUp:'注册账户', account:'我的账户', guest:'访客记录', signed:'已登录', demo:'练习记录',
  guestHelp:'登录后，可在其他设备上查看自己的校园记录。', demoHelp:'练习进度保存在这台设备上。',
  intro:'使用邮箱登录，查看你的校园记录。', signupHelp:'可以使用任何邮箱。注册后，请打开邮件中的验证链接。',
  email:'邮箱地址', password:'密码', newPassword:'新密码', forgot:'忘记密码？', back:'返回登录',
  recover:'重设密码', recoverHelp:'输入注册邮箱，获取重设密码的链接。', send:'发送重设链接',
  reset:'设置新密码', save:'保存密码', signOut:'退出登录', close:'关闭', retry:'重试',
  check:'查看你的邮箱', verifyMail:'请打开验证邮件中的链接，完成注册。', resetMail:'如果这个邮箱已注册，你会收到重设密码的邮件。',
  verified:'邮箱已验证', saved:'密码已更新。', claimed:'这台设备的访客进度已加入你的账户。',
  claim:'导入此设备的进度', claimHelp:'这个浏览器存有访客进度。如果是你自己的记录，可以将它导入账户。',
  wait:'正在核对账户…', unconfirmed:'暂时无法验证本次登录。请重试或重新登录。',expired:'本次登录已失效，请重新登录。', loading:'正在加载登录功能…', unavailable:'登录暂时不可用。你仍可浏览校园地图。',
  offline:'练习记录保存在本设备。请切换到实时模式后登录。',
  badLink:'这个邮件链接无效或已使用。如果邮箱已经验证，请用原密码登录。', denied:'请核对邮箱和密码。', needsConfirmation:'请打开注册邮件中的验证链接，然后登录。',
  failed:'操作未完成，请重试。', limited:'尝试次数过多，请稍后重试。', signupError:'注册失败。请检查邮箱和密码，或尝试登录。', busy:'请稍候…'
 }
};

function accountElement(tag, className, text) {
 const el=document.createElement(tag);
 if(className)el.className=className;
 if(text)el.textContent=text;
 return el;
}

export function createAccountUI({getLanguage,isDemo,onAuthChange}) {
 const copy=()=>accountCopy[getLanguage()] || accountCopy.en;
 const dialog=accountElement('dialog','account-dialog');
 dialog.setAttribute('aria-labelledby','account-title');
 const close=accountElement('button','account-close','×');
 close.type='button';
 close.onclick=()=>dialog.close();
 const title=accountElement('h2','account-title');
 title.id='account-title';title.tabIndex=-1;
 const body=accountElement('div','account-body');
 const feedback=accountElement('p','account-feedback');
 feedback.setAttribute('role','status');
 dialog.append(close,title,body,feedback);
 document.body.append(dialog);

 let sdk, settings, started, expected=false, account=null, busy=false;
 let view='login', notice='', locale, journalKey, lastJournal, lastDemo;
 let resetPending=false, checkingSession=false, clientEmail, listening=false, signingOut;
 const canRegister=()=>settings?.providers.email && !settings.disableSignup && settings.autoconfirm===false;
 const isVerified=()=>account?.verified===true;
 const expectsAccount=()=>!isDemo() && (expected || isVerified());
 const hasCallback=()=>/^(?:#|.*&)(?:confirmation_token|recovery_token|access_token|invite_token|email_change_token|error)=/.test(location.hash);

 function button(label, action, className='account-link'){
  const el=accountElement('button',className,label);
  el.type='button';el.onclick=action;
  return el;
 }

 function entries(){
  const t=copy(), demo=isDemo(), signed=!demo && isVerified();
  const entry=document.getElementById('accountentry');
  if(entry){
   entry.textContent=demo?t.demo:signed?t.account:t.signIn;
   entry.setAttribute('aria-haspopup','dialog');
   entry.onclick=open;
  }
  const journal=document.getElementById('journalaccount');
  const key=[getLanguage(),demo,signed,account?.email].join('|');
  if(!journal || (journal===lastJournal && key===journalKey))return;
  journalKey=key;lastJournal=journal;
  const text=accountElement('div','account-journal-copy');
  text.append(accountElement('strong',null,demo?t.demo:signed?t.signed:t.guest),
   accountElement('p',null,demo?t.demoHelp:signed?account.email:t.guestHelp));
  journal.replaceChildren(text);
  if(!demo)journal.append(button(signed?t.account:t.signIn,open,'account-journal-action'));
 }

 function sync(next){
  const wasSigned=isVerified(), oldEmail=account?.email, couldClaim=account?.canClaimGuest;
  const lang=getLanguage(), demo=isDemo();
  const accountChanged=wasSigned!==(next?.verified===true) || oldEmail!==next?.email || couldClaim!==next?.canClaimGuest;
  account=next?.verified===true?next:null;
  if(demo!==lastDemo && dialog.open)dialog.close();
  entries();
  if(dialog.open && (locale!==lang || (accountChanged && ['profile','pending'].includes(view))))draw();
  lastDemo=demo;locale=lang;
 }

 function select(next){
  view=next;notice='';
  draw();
  if(dialog.open)(body.querySelector('input') || title).focus();
 }

 function show(){
  draw();
  if(!dialog.open)dialog.showModal();
  (body.querySelector('input') || title).focus();
 }

 function open(){
  if(isDemo())view='demo';
  else if(resetPending)view='reset';
  else if(expectsAccount())view='profile';
  else view='login';
  notice='';
  show();
  if(!isDemo())void init();
 }

 function setBusy(value){
  busy=value;dialog.setAttribute('aria-busy',String(value));
  for(const el of body.querySelectorAll('input,button'))el.disabled=value;
 }

 function message(key){
  notice=key;feedback.textContent=copy()[key] || '';
 }

 function paragraph(text){
  body.append(accountElement('p','account-description',text));
 }

 function field(form, label, type, autocomplete){
  const wrap=accountElement('label','account-field',label);
  const input=accountElement('input');
  input.type=type;input.name=type;input.autocomplete=autocomplete;input.required=true;
  if(type==='email'){input.autocapitalize='none';input.spellcheck=false}
  wrap.append(input);form.append(wrap);return input;
 }

 function draw(){
  const t=copy();
  close.setAttribute('aria-label',t.close);
  feedback.textContent=t[notice] || '';
  body.replaceChildren();
  const primary=(label,fn)=>body.append(button(label,fn,'account-primary'));
  if(isDemo()){
   title.textContent=t.demo;paragraph(t.offline);return;
  }
  if(view==='profile' || view==='pending'){
   title.textContent=t.account;
   if(isVerified()){
    paragraph(t.verified);body.append(accountElement('strong','account-email',account.email));
    if(account.canClaimGuest){paragraph(t.claimHelp);primary(t.claim,()=>act('claim'))}
   }else{
    paragraph(checkingSession?t.wait:t.unconfirmed);
    if(!checkingSession){body.append(button(t.retry,()=>act('refresh')),button(t.signIn,()=>select('login')))}
   }
   body.append(button(t.signOut,()=>act('logout'),'account-secondary'));return;
  }
  if(view==='confirmedMail' || view==='recoveryMail'){
   title.textContent=t.check;paragraph(view==='confirmedMail'?t.verifyMail:t.resetMail);
   primary(t.back,()=>select('login'));return;
  }
  if(view==='badLink'){
   title.textContent=t.account;paragraph(t.badLink);primary(t.back,()=>select('login'));
   body.append(button(t.recover,()=>select('recover')));return;
  }
  if(view!=='reset' && !settings?.providers.email){
   title.textContent=t.signIn;paragraph(!settings?t.loading:t.unavailable);
   if(settings)primary(t.retry,()=>{settings=undefined;started=undefined;show();void init()});
   return;
  }
  const isLogin=view==='login', signup=view==='signup', recovering=view==='recover', reset=view==='reset';
  title.textContent=isLogin?t.signIn:signup?t.signUp:recovering?t.recover:t.reset;
  if(!reset)paragraph(isLogin?t.intro:signup?t.signupHelp:t.recoverHelp);
  const form=accountElement('form','account-form');
  const email=!reset && field(form,t.email,'email','email');
  const pass=!recovering && field(form,reset?t.newPassword:t.password,'password',isLogin?'current-password':'new-password');
  const submit=accountElement('button','account-primary',isLogin?t.signIn:signup?t.signUp:recovering?t.send:t.save);
  submit.type='submit';form.append(submit);body.append(form);
  form.onsubmit=e=>{e.preventDefault();void act(view,email?.value?.trim(),pass?.value)};
  if(isLogin){
   body.append(button(t.forgot,()=>select('recover')));
   if(canRegister())body.append(button(t.signUp,()=>select('signup'),'account-secondary'));
  }else if(!reset)body.append(button(t.back,()=>select('login')));
 }

 async function updateSession(wantAccount,email){
  expected=wantAccount;clientEmail=email;account=null;checkingSession=wantAccount;entries();
  try{await onAuthChange(wantAccount)}
  finally{
   checkingSession=false;
   if(dialog.open && view==='profile')draw();
  }
 }

 function endBrowserSession(){
  if(signingOut)return signingOut;
  signingOut=(async()=>{
   try{await sdk?.logout()}
   catch{
    // The SDK leaves its cookies in place when remote token revocation fails.
    for(const name of ['nf_jwt','nf_refresh'])document.cookie=name+'=; Path=/; Max-Age=0; Secure; SameSite=Lax';
    await sdk.getUser();
    await sdk.logout();
   }
  })().finally(()=>{signingOut=undefined});
  return signingOut;
 }

 async function sessionExpired(){
  if(!expectsAccount())return;
  resetPending=false;expected=false;account=null;clientEmail=undefined;checkingSession=false;
  entries();
  if(dialog.open){if(!['login','signup','recover'].includes(view))select('login');message('expired')}
  try{await endBrowserSession()}finally{await onAuthChange(false)}
 }

 function listen(){
  if(listening)return;
  listening=true;
  sdk.onAuthChange((event,user)=>{
   if(isDemo() || busy || signingOut)return;
   if(event==='logout' && expectsAccount()){
    resetPending=false;
    if(dialog.open)select('login');
    void updateSession(false);
   }else if(event==='login' && user && (!expectsAccount() || (user.email && user.email!==(clientEmail || account?.email)))){
    if(dialog.open){view='profile';draw()}
    void updateSession(true,user.email);
   }
  });
 }

 async function act(action,email,password){
  if(busy || isDemo())return;
  notice='';setBusy(true);feedback.textContent=copy().busy;
  try{
   if(action==='login'){
    await signingOut;
    const user=await sdk.login(email,password);view='profile';draw();await updateSession(true,user.email);
   }else if(action==='signup'){
    if(!canRegister())throw Error();
    await sdk.signup(email,password);select('confirmedMail');
   }else if(action==='recover'){
    await sdk.requestPasswordRecovery(email);select('recoveryMail');
   }else if(action==='reset'){
    const user=await sdk.updateUser({password});resetPending=false;view='profile';draw();await updateSession(true,user.email);message('saved');
   }else if(action==='logout'){
    await endBrowserSession();
    resetPending=false;view='login';await updateSession(false);dialog.close();
   }else if(action==='claim'){
    const res=await fetch('/api/account/claim',{method:'POST',headers:{'X-JomCampus-Account':'required'},credentials:'same-origin'});
    if(res.status===401){await sessionExpired();return}
    if(!res.ok)throw Error();
    const {claimed}=await res.json();await onAuthChange(true);
    if(claimed)message('claimed');
   }else if(action==='refresh')await updateSession(true,clientEmail);
  }catch(err){
   const status=err?.status ?? err?.cause?.status;
   if(status===429)message('limited');
   else if(action==='login' && [400,401,403].includes(status)){
    const detail=err.cause?.json?.error_description || err.message;
    message(/(?:email|user).*not confirmed|unconfirmed/i.test(detail)?'needsConfirmation':'denied');
   }else if(action==='login')message('unavailable');
   else message(action==='signup'?'signupError':'failed');
  }finally{
   setBusy(false);if(!notice)feedback.textContent='';
  }
 }

 async function boot(){
  const callback=hasCallback();
  try{
   sdk=await import('/campus/identity-client.mjs');
   if(isDemo()){started=undefined;return}
   let result;
   if(callback){
    try{result=await sdk.handleAuthCallback()}
    catch{}
    if(!result?.user){history.replaceState(history.state,'',location.pathname+location.search);view='badLink';show()}
   }
   const user=result?.user || await sdk.getUser();
   if(isDemo()){started=undefined;return}
   listen();
   if(result?.user){
    resetPending=result.type==='recovery';view=resetPending?'reset':'profile';show();
   }
   if(user && !expected)await updateSession(true,user.email);
   settings=await sdk.getSettings();
  }catch{
   settings={providers:{email:false}};
   if(callback && !dialog.open){view='badLink';show()}
  }finally{
   if(dialog.open && !isDemo() && !body.querySelector('input'))draw();
  }
 }

 function init(){
  if(isDemo())return Promise.resolve();
  if(!started)started=boot();
  return started;
 }

 dialog.addEventListener('close',()=>{body.replaceChildren();feedback.textContent='';notice=''});
 return {init,sync,open,expectsAccount,sessionExpired};
}
