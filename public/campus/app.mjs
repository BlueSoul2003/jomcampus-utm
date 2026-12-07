import {places,states,summarize,profile,coverageAt,matchLocation,isUsableFix} from './catalog.mjs';
import {freshStatuses, matchesNow, placeURL} from './discovery.mjs';
import {createAccountUI} from './account.mjs';
import {campusMap,categoryMark} from './map.mjs';

const $=s=>document.querySelector(s);
const paths={
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18m3-12h5m-5 4h4"/>',
 bolt:'<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
 play:'<path d="m8 5 10 7-10 7z"/>',
 layers:'<path d="m2 8 10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 rotate:'<path d="M20 9a8 8 0 1 0 .3 6M20 4v5h-5"/>',
 food:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M18 21V3c-3 2-4 5-4 10h4"/>',
 cafe:'<path d="M4 7h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 8h2a3 3 0 1 1 0 6h-2M3 21h16M8 2v2m4-2v2"/>',
 parking:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 17V7h4a3 3 0 1 1 0 6H9"/>',
 radio:'<circle cx="12" cy="12" r="2"/><path d="M7.7 7.7a6 6 0 0 0 0 8.6m8.6-8.6a6 6 0 0 1 0 8.6M4.7 4.7a10 10 0 0 0 0 14.6m14.6-14.6a10 10 0 0 1 0 14.6"/>',
 target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 cross:'<path d="M18 6 6 18M6 6l12 12"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 stamp:'<path d="m12 2 3 3 4 .7.7 4 2.3 2.3-2.3 3-.7 4-4 .7-3 2.3-3-2.3-4-.7-.7-4L2 12l2.3-2.3.7-4 4-.7z"/><path d="m8 12 3 3 5-6"/>'
};
const ico=k=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg></i>';
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=ico(e.dataset.icon));
document.querySelectorAll('[data-category-icon]').forEach(e=>e.outerHTML=categoryMark(e.dataset.categoryIcon));
const icon=p=>ico(p.kind==='parking'?'parking':p.group==='Coffee outlet'?'cafe':'food');

const I18N={
 en:{
  placesTab:'Places',journalTab:'Journal',guideTitle:'Campus guide',journalTitle:'My journal',
  mastSub:'Live student checks for food & parking',
  studentReports:'Student reports',sampleReports:'Sample reports',offline:'Offline',
  refresh:'Refresh',boardUpdated:'Board updated',
  campusMapTab:'Live Map',googleMapTab:'Google Map',openGmapExt:'Open in Google Maps ↗',
  checkIn:'Check in',hideMap:'Hide',showMap:'Show',keyOk:'Quiet',keyMix:'Mixed',keyWarn:'Busy',keyAvailable:'Available',keyBusyFull:'Busy / Full',
  placesHeading:'Places',filterAll:'All',filterFood:'Food',filterParking:'Parking',
  freshAll:'Confirmed quiet places or free parking',freshFood:'Confirmed quiet places only',freshPark:'Confirmed spaces only',
  recentHeading:'Latest observations',recentEmpty:'Fresh observations will appear here after an on-site report.',
  footerNote:'UTM Johor Bahru · Student pilot',
  shareUpdate:'Share an update',tryUpdate:'Try an update',viewOnGmap:'Google Map',sharePlace:'Share place',
  confirmBtn:'Still true · Confirm',checkingGps:'Checking GPS…',confirming:'Confirming…',
  confirmedToast:'Confirmed',updateShared:'Update shared',practiceSaved:'Practice saved',
  noMatchesTitle:'No confirmed matches',noMatchesBody:'This filter needs two matching reports. Show all places to see individual updates.',showAllPlaces:'Show all places',
  status:{quiet:'Quiet',busy:'Busy',open:'Open',closed:'Closed',spaces:'Spaces available',full:'Full'},
  desc:{quiet:'< 5 min wait',busy:'> 15 min wait',open:'Serving now',closed:'Not serving',spaces:'Open bays visible',full:'No bays left'},
  dim:{crowd:'Crowd',service:'Opening',parking:'Parking'},
  group:{'Food court':'Food court','Coffee outlet':'Coffee outlet','Restaurant':'Restaurant','Parking zone':'Parking zone'},
  searchPlaceholder:'Search Arked, cafe, or parking (e.g. Meranti, N28, PSZ)…',
  noSearchTitle:'No matching places',noSearchBody:'Try another keyword or clear your search filter.',clearSearch:'Clear search',
  differ:'reports differ',matching:'matching reports',recentReps:'recent reports',
  unconfirmed:'One report · Unconfirmed',needsUpdate:'Needs update',loading:'Loading',unavailable:'Unavailable',
  tapToUpdate:'Tap to view or share an update',checkingLatest:'Checking latest student reports…',reconnectDemo:'Reconnect or try Demo',
  justNow:'Just now',minAgo:'min ago',moreStatus:'status',
  sheetPractice:'Practice report',sheetLive:'On-site report',sheetTitle:'What’s it like?',
  placeLabel:'Place',autoGps:'Auto-match GPS',chooseObs:'Choose one observation',chooseStatus:'Choose a status',
  sharePrefix:'Share',tryAgain:'Try again',
  hintDemo:'Practice reports stay on this device.',hintLive:'Sending checks your location once.',
  oneGpsCheck:'One on-site location check',savingReport:'Saving your report…',
  shareDialogTitle:'Share this place',copyLinkLabel:'Copy this link',linkCopied:'Place link copied',
  demoGpsMatched:'Demo GPS · Selected',locating:'Finding nearest spot…',nearestPrefix:'Nearest:',
  journalEyebrow:'Scout progress',levelPrefix:'Level',xpEarned:'XP earned',xpToNext:'XP to level',
  sharedUpdates:'shared updates',ofPlaces:'of',placesFresh:'places have a fresh report.',
  stampsEyebrow:'Places visited',stampsTitle:'Campus stamps',stampsCopy:'Your first report at each place unlocks its stamp.',
  collected:'Collected',toDiscover:'Still to discover',
  ranks:['Freshie Scout','Arked Explorer','Parking Hero','UTM Legend'],
  gpsWelcomeEyebrow:'UTM Campus Check-In',gpsWelcomeTitle:'Use GPS to find your spot?',
  gpsWelcomeDesc:'Detect your nearest UTM food court or parking zone and share a 1-tap update.',
  gpsAllowBtn:'Allow GPS & Detect Location',gpsDemoAllowBtn:'Detect Demo GPS (UTM)',gpsSkipBtn:'Skip · Browse map',
  gpsConfirmEyebrow:'Location Detected',gpsConfirmTitle:'Is this your current location?',
  gpsYesBtn:'Yes, update now',gpsChangeBtn:'Change place',gpsBrowseBtn:'Browse map',
  gpsRadius:'Check-in radius',gpsRetry:'Check GPS again',
  gpsFarNote:'Outside the check-in area. Move closer and check again.',
  gpsImprecise:'GPS needs a fresh reading accurate to 65 m or better. Try again in an open area.',
  gpsPickTitle:'Choose your UTM location',gpsPickDesc:'Select where you are right now to open quick buttons.',
  gpsTryDemoBtn:'Try Demo mode',
  qsBack:'Map',qsKicker:'One-tap quick update',qsTitle:'Tap the current status',
  xpThanks:'Update live! Thanks for helping UTM',xpEncourage:'Keep the campus live — update another nearby spot to earn more XP.',
  xpLevelUp:'Level Up!',xpStampNew:'New stamp unlocked:',xpTotal:'Total',xpAnotherBtn:'Update another location',xpBackMapBtn:'View live campus map',
  xpCooldownHeadline:'Thanks!',xpCooldownSub:'Your fresh update is live. Visit another place or return in 15 min for more XP.',
  errPracticeDup:'Practice update already saved. Try another status or place.',
  errBoardOffline:'The live board is offline. Try again when connected.',
  errSaveFailed:'Unable to save your report.',
  errLiveFetch:'Live connection unavailable. Try Demo or reconnect to see current reports.',
  errNoGeo:'Location is unavailable. Try a phone on HTTPS.',
  errGeoDenied:'Location permission is off. Allow location in your browser and try again.',
  errGeoTimeout:'Location timed out. Try again near the entrance.',
  errGeoOther:'Location is unavailable. Move outside and try again.'
 },
 bm:{
  placesTab:'Lokasi',journalTab:'Jurnal',guideTitle:'Panduan kampus',journalTitle:'Jurnal saya',
  mastSub:'Semakan masa nyata makanan & parkir oleh pelajar',
  studentReports:'Laporan pelajar',sampleReports:'Laporan contoh',offline:'Luar talian',
  refresh:'Muat semula',boardUpdated:'Status dikemas kini',
  campusMapTab:'Peta Langsung',googleMapTab:'Google Map',openGmapExt:'Buka di Google Maps ↗',
  checkIn:'Daftar lokasi',hideMap:'Sembunyi',showMap:'Papar',keyOk:'Lengang',keyMix:'Bercampur',keyWarn:'Sesak',keyAvailable:'Tersedia',keyBusyFull:'Sesak / Penuh',
  placesHeading:'Lokasi',filterAll:'Semua',filterFood:'Makanan',filterParking:'Parkir',
  freshAll:'Lokasi lengang atau parkir kosong yang disahkan',freshFood:'Lokasi lengang disahkan sahaja',freshPark:'Parkir ada kosong disahkan sahaja',
  recentHeading:'Laporan terkini',recentEmpty:'Laporan baharu akan muncul selepas kemas kini di lokasi.',
  footerNote:'UTM Johor Bahru · Projek pelajar',
  shareUpdate:'Kongsi status',tryUpdate:'Cuba kemas kini',viewOnGmap:'Google Map',sharePlace:'Kongsi lokasi',
  confirmBtn:'Sahkan betul',checkingGps:'Menyemak GPS…',confirming:'Mengesahkan…',
  confirmedToast:'Disahkan',updateShared:'Status dikongsi',practiceSaved:'Latihan disimpan',
  noMatchesTitle:'Tiada padanan disahkan',noMatchesBody:'Penapis ini perlukan dua laporan sepadan. Papar semua lokasi untuk lihat laporan tunggal.',showAllPlaces:'Papar semua lokasi',
  status:{quiet:'Lengang',busy:'Sesak',open:'Buka',closed:'Tutup',spaces:'Ada parkir',full:'Penuh'},
  desc:{quiet:'Tunggu < 5 min',busy:'Tunggu > 15 min',open:'Sedang beroperasi',closed:'Tidak beroperasi',spaces:'Petak kosong ada',full:'Tiada petak kosong'},
  dim:{crowd:'Orang ramai',service:'Operasi',parking:'Parkir'},
  group:{'Food court':'Medan selera','Coffee outlet':'Kedai kopi','Restaurant':'Restoran','Parking zone':'Zon parkir'},
  searchPlaceholder:'Cari Arked, kafe, atau parkir (cth. Meranti, N28, PSZ)…',
  noSearchTitle:'Tiada lokasi sepadan',noSearchBody:'Cuba kata kunci lain atau padam carian.',clearSearch:'Padam carian',
  differ:'laporan berbeza',matching:'laporan sepadan',recentReps:'laporan terkini',
  unconfirmed:'1 laporan · Belum disahkan',needsUpdate:'Perlu kemas kini',loading:'Memuatkan',unavailable:'Tidak tersedia',
  tapToUpdate:'Ketik untuk lihat atau kongsi status',checkingLatest:'Menyemak laporan pelajar terkini…',reconnectDemo:'Sambung semula atau cuba Demo',
  justNow:'Baru sahaja',minAgo:'min lalu',moreStatus:'status lagi',
  sheetPractice:'Laporan latihan',sheetLive:'Laporan di lokasi',sheetTitle:'Macam mana di sini?',
  placeLabel:'Lokasi',autoGps:'Auto GPS',chooseObs:'Pilih satu pemerhatian',chooseStatus:'Pilih status dahulu',
  sharePrefix:'Kongsi',tryAgain:'Cuba lagi',
  hintDemo:'Laporan latihan hanya disimpan pada peranti ini.',hintLive:'Menghantar akan semak lokasi anda sekali.',
  oneGpsCheck:'Satu semakan GPS di lokasi',savingReport:'Menyimpan laporan…',
  shareDialogTitle:'Kongsi lokasi ini',copyLinkLabel:'Salin pautan ini',linkCopied:'Pautan lokasi disalin',
  demoGpsMatched:'GPS Demo · Dipilih',locating:'Mencari lokasi terdekat…',nearestPrefix:'Terdekat:',
  journalEyebrow:'Kemajuan pengakap',levelPrefix:'Tahap',xpEarned:'XP terkumpul',xpToNext:'XP ke tahap',
  sharedUpdates:'kemas kini dikongsi',ofPlaces:'daripada',placesFresh:'lokasi ada laporan baharu.',
  stampsEyebrow:'Lokasi dilawati',stampsTitle:'Cop kampus',stampsCopy:'Laporan pertama di setiap lokasi membuka copnya.',
  collected:'Diperoleh',toDiscover:'Belum diterokai',
  ranks:['Pengakap Baru','Penjelajah Arked','Wira Parkir','Legenda UTM'],
  gpsWelcomeEyebrow:'Semakan Lokasi UTM',gpsWelcomeTitle:'Guna GPS untuk kesan lokasi?',
  gpsWelcomeDesc:'Kesan medan selera atau parkir terdekat dan kongsi status dengan 1 ketikan.',
  gpsAllowBtn:'Benarkan GPS & Kesan Lokasi',gpsDemoAllowBtn:'Kesan GPS Demo (UTM)',gpsSkipBtn:'Langkau · Lihat peta',
  gpsConfirmEyebrow:'Lokasi Dikesan',gpsConfirmTitle:'Adakah ini lokasi semasa anda?',
  gpsYesBtn:'Ya, kemas kini sekarang',gpsChangeBtn:'Tukar lokasi',gpsBrowseBtn:'Lihat peta',
  gpsRadius:'Jejari daftar lokasi',gpsRetry:'Semak GPS semula',
  gpsFarNote:'Di luar kawasan daftar lokasi. Bergerak lebih dekat dan semak semula.',
  gpsImprecise:'GPS memerlukan bacaan baharu dengan ketepatan 65 m atau lebih baik. Cuba lagi di kawasan terbuka.',
  gpsPickTitle:'Pilih lokasi UTM anda',gpsPickDesc:'Pilih lokasi anda sekarang untuk paparan butang pantas.',
  gpsTryDemoBtn:'Cuba mod Demo',
  qsBack:'Peta',qsKicker:'Kemas kini pantas 1 ketikan',qsTitle:'Ketik status semasa',
  xpThanks:'Status disiarkan! Terima kasih',xpEncourage:'Terus bantu rakan UTM — kemas kini lokasi lain untuk tambah XP.',
  xpLevelUp:'Naik Tahap!',xpStampNew:'Cop baharu dibuka:',xpTotal:'Jumlah',xpAnotherBtn:'Kemas kini lokasi lain',xpBackMapBtn:'Lihat peta kampus',
  xpCooldownHeadline:'Terima kasih!',xpCooldownSub:'Status baharu telah disiarkan. Cuba lokasi lain atau kembali dalam 15 min untuk XP lagi.',
  errPracticeDup:'Status latihan sudah disimpan. Cuba status atau lokasi lain.',
  errBoardOffline:'Papan langsung luar talian. Cuba lagi bila bersambung.',
  errSaveFailed:'Gagal menyimpan laporan anda.',
  errLiveFetch:'Sambungan langsung tidak tersedia. Cuba Demo atau sambung semula.',
  errNoGeo:'Lokasi tidak tersedia. Gunakan telefon dengan HTTPS.',
  errGeoDenied:'Kebenaran lokasi dimatikan. Benarkan lokasi dalam pelayar dan cuba lagi.',
  errGeoTimeout:'Semakan lokasi tamat tempoh. Cuba lagi berhampiran pintu masuk.',
  errGeoOther:'Lokasi tidak tersedia. Bergerak ke ruang terbuka dan cuba lagi.'
 },
 zh:{
  placesTab:'地点',journalTab:'记录',guideTitle:'校园实况',journalTitle:'我的记录',
  mastSub:'UTM 学生现场回报食堂人流与停车位',
  studentReports:'学生实况',sampleReports:'演示数据',offline:'离线',
  refresh:'刷新',boardUpdated:'看板已更新',
  campusMapTab:'校园实景图',googleMapTab:'Google 地图',openGmapExt:'在 Google Maps 打开 ↗',
  checkIn:'定位速报',hideMap:'收起',showMap:'展开',keyOk:'顺畅',keyMix:'有分歧',keyWarn:'拥挤',keyAvailable:'可用',keyBusyFull:'人多／已满',
  placesHeading:'地点列表',filterAll:'全部',filterFood:'餐饮',filterParking:'停车',
  freshAll:'仅看已确认人少或有空位',freshFood:'仅看已确认人少的餐饮',freshPark:'仅看已确认有空位的停车区',
  recentHeading:'最新动态',recentEmpty:'有同学现场上报后，最新状态会显示在这里。',
  footerNote:'UTM Johor Bahru · 学生试点',
  shareUpdate:'上报实况',tryUpdate:'试着上报',viewOnGmap:'Google 地图',sharePlace:'分享地点',
  confirmBtn:'仍属实 · 确认',checkingGps:'正在核对定位…',confirming:'正在确认…',
  confirmedToast:'已确认',updateShared:'已上报实况',practiceSaved:'演示记录已保存',
  noMatchesTitle:'暂无已确认地点',noMatchesBody:'此筛选需要至少两位同学交叉印证。显示全部地点即可查看单条实况。',showAllPlaces:'显示全部地点',
  status:{quiet:'人少',busy:'人多',open:'营业中',closed:'已打烊',spaces:'有空位',full:'已满'},
  desc:{quiet:'排队 < 5 分钟',busy:'排队 > 15 分钟',open:'正常开放',closed:'暂停营业',spaces:'可见空车位',full:'暂无空位'},
  dim:{crowd:'人流',service:'营业',parking:'车位'},
  group:{'Food court':'食堂','Coffee outlet':'咖啡店','Restaurant':'餐厅','Parking zone':'停车区'},
  searchPlaceholder:'搜索食堂、咖啡店或停车场（如 Meranti、N28、PSZ）…',
  noSearchTitle:'没有找到匹配地点',noSearchBody:'请换个关键词或清空搜索条件。',clearSearch:'清空搜索',
  differ:'上报存在分歧',matching:'条一致上报',recentReps:'条近期上报',
  unconfirmed:'1 条上报 · 待交叉确认',needsUpdate:'待更新',loading:'加载中',unavailable:'暂不可用',
  tapToUpdate:'点击查看详情或上报实况',checkingLatest:'正在读取最新实况…',reconnectDemo:'重连网络或切换 Demo',
  justNow:'刚刚',minAgo:'分钟前',moreStatus:'项状态',
  sheetPractice:'演示上报',sheetLive:'现场上报',sheetTitle:'现在情况如何？',
  placeLabel:'地点',autoGps:'定位匹配',chooseObs:'选择一项实况',chooseStatus:'请先选择状态',
  sharePrefix:'提交',tryAgain:'重试',
  hintDemo:'演示上报只保存在本机浏览器中。',hintLive:'提交时会校验一次你的现场位置。',
  oneGpsCheck:'仅做一次现场定位校验',savingReport:'正在提交实况…',
  shareDialogTitle:'分享该地点',copyLinkLabel:'复制链接',linkCopied:'地点链接已复制',
  demoGpsMatched:'演示定位 · 已选中',locating:'正在查找最近地点…',nearestPrefix:'最近地点：',
  journalEyebrow:'探索进度',levelPrefix:'等级',xpEarned:'已获得 XP',xpToNext:'XP 升至下一级',
  sharedUpdates:'次实况分享',ofPlaces:'/',placesFresh:'个地点已有新鲜实况。',
  stampsEyebrow:'去过的地点',stampsTitle:'校园印章',stampsCopy:'每个地点首次有效上报即可解锁对应印章。',
  collected:'已收集',toDiscover:'待解锁',
  ranks:['校园新手','食堂达人','找位能手','UTM 传奇'],
  gpsWelcomeEyebrow:'UTM 校园定位打卡',gpsWelcomeTitle:'开启 GPS 定位当前地点？',
  gpsWelcomeDesc:'自动识别你身边的食堂或停车区，核对后直接进入全屏大按钮一键速报。',
  gpsAllowBtn:'允许 GPS 并识别位置',gpsDemoAllowBtn:'使用演示定位（UTM）',gpsSkipBtn:'跳过 · 先看地图',
  gpsConfirmEyebrow:'已检测到附近地点',gpsConfirmTitle:'这是你当前所在的位置吗？',
  gpsYesBtn:'正确，立即速报',gpsChangeBtn:'换一个地点',gpsBrowseBtn:'先看地图',
  gpsRadius:'上报半径',gpsRetry:'重新定位',
  gpsFarNote:'当前位置超出上报范围。靠近地点后请重新定位。',
  gpsImprecise:'需要新的定位读数，误差须在 65 米以内。请到空旷处重试。',
  gpsPickTitle:'选择你所在的 UTM 地点',gpsPickDesc:'点选任一地点，直接进入全屏大按钮速报页。',
  gpsTryDemoBtn:'切换 Demo 体验',
  qsBack:'地图',qsKicker:'全屏一键速报',qsTitle:'现在这里情况如何？',
  xpThanks:'实况已上线！感谢帮助 UTM 同学',xpEncourage:'继续更新附近其他地点，解锁更多校园印章和经验值！',
  xpLevelUp:'等级提升！',xpStampNew:'解锁新印章：',xpTotal:'当前累计',xpAnotherBtn:'继续更新其他地点',xpBackMapBtn:'返回实时校园地图',
  xpCooldownHeadline:'感谢分享！',xpCooldownSub:'最新实况已更新。去附近其他地点或 15 分钟后再来可继续赚取 XP。',
  errPracticeDup:'这条演示状态刚刚提交过，试试其他状态或地点。',
  errBoardOffline:'实时看板离线，请联网后重试。',
  errSaveFailed:'无法保存上报，请稍后再试。',
  errLiveFetch:'暂无法连接实时看板，请切换 Demo 或重连网络。',
  errNoGeo:'无法读取定位，请用手机通过 HTTPS 打开。',
  errGeoDenied:'定位权限已关闭，请在浏览器允许定位后重试。',
  errGeoTimeout:'定位超时，请移至空旷处或入口附近重试。',
  errGeoOther:'暂时无法定位，请移步室外后重试。'
 }
};

const langKey='jomcampus-lang-v1';
const onboardKey='jomcampus-onboard-v1';
let lang='en';
try{const saved=localStorage.getItem(langKey);if(saved&&Object.hasOwn(I18N,saved))lang=saved}catch{}
const t=k=>I18N[lang][k]??I18N.en[k]??k;
const statusLabel=s=>I18N[lang].status[s]||states[s][0];
const statusDesc=s=>I18N[lang].desc[s]||'';
const groupLabel=g=>I18N[lang].group[g]||g;
const rankTitle=level=>{const list=I18N[lang].ranks;return list[Math.min(list.length-1,Math.max(0,level-1))]};

const blank=()=>({live:{},recent:[],me:profile(0,[],0)});
let board=blank(),liveError='',demo=false,filter='all',chosen=places[0],view='map',generation=0,posting=false,timer;
let freshOnly=false, searchQuery='', mapView='campus', gmapLoadedFor=null;
let ready=false, pendingRead=null, modalToken=0;
let lastGpsFix=null, activeQuickPlace=null;
const map=campusMap($('#model'),$('#pins'),id=>selectPlace(id));
const accounts=createAccountUI({
 getLanguage:()=>lang,
 isDemo:()=>demo,
 onAuthChange:async()=>{
   generation++;
   ready=false;
   board=demo?practice():blank();
   render();
   await refresh();
 }
});
function accountHeaders(){
 return accounts.expectsAccount()?{'X-JomCampus-Account':'required'}:{};
}

let sampleTime=Date.now();
const starter=[
 ['meranti','quiet',2],['meranti','quiet',1],['meranti','open',3],
 ['cengal','busy',4],['cengal','quiet',3],
 ['richiamo','open',9],['zus','quiet',3],['tealive-meranti','open',4],
 ['angkasa','quiet',3],['angkasa','quiet',2],
 ['p19-cafe','busy',3],['p19-cafe','busy',1],
 ['heandshe','quiet',2],['lestari','open',4],
 ['ktf','spaces',2],['ktf','spaces',1],
 ['park-l50','full',2],['park-l50','full',1],
 ['park-psz','full',3],
 ['park-n28','spaces',2],['park-n28','spaces',1],
 ['park-p19','spaces',3]
];
const demoRows=starter.map(([place,status,min],i)=>({place,status,time:sampleTime-min*60000,seq:i+1,visitor:"sample-"+i,own:false,xp:0}));
const demoKey='jomcampus-practice-v1';
try{
 const stored=JSON.parse(sessionStorage.getItem(demoKey)||'[]');
 for(const row of stored)if(places.some(p=>p.id===row.place)&&Object.hasOwn(states,row.status)&&Number.isFinite(row.time)&&row.own)demoRows.push({...row,visitor:"practice-self"});
}catch{}

function practice(){
 const own=demoRows.filter(x=>x.own);
 return {live:summarize(demoRows),recent:[...demoRows].sort((a,b)=>b.time-a.time).slice(0,8),me:profile(own.length,[...new Set(own.map(x=>x.place))],own.reduce((n,x)=>n+x.xp,0))};
}

const age=tm=>{const m=Math.max(0,Math.floor((Date.now()-tm)/60000));return m===0?t('justNow'):(lang==='zh'?m+t('minAgo'):m+' '+t('minAgo'))};
function entries(p){return freshStatuses(p,board.live)}

function observation(x){
 const dimName=I18N[lang].dim[states[x.status][1]];
 if(x.confidence==='mixed'){
   return {
     label:lang==='zh'?dimName+t('differ'):dimName+' '+t('differ'),
     tone:'mixed',
     source:lang==='zh'?x.reports+t('recentReps'):x.reports+' '+t('recentReps')
   };
 }
 return {
   label:statusLabel(x.status),
   tone:x.status,
   source:x.confidence==='corroborated'?(lang==='zh'?x.reports+t('matching'):x.reports+' '+t('matching')):t('unconfirmed')
 };
}

function chips(p,allowConfirm=false){
 const arr=entries(p);
 if(!arr.length)return '<span class="chip">'+(liveError&&!demo?t('unavailable'):ready||demo?t('needsUpdate'):t('loading'))+'</span>';
 return arr.map(x=>{
   const info=observation(x);
   const confirmHtml=allowConfirm&&x.confidence==='single'
     ?'<button type="button" class="confirm-btn" data-confirm-status="'+x.status+'">'+ico('check')+'<span>'+t('confirmBtn')+'</span></button>'
     :'';
   return '<span class="observation"><span class="chip '+info.tone+'">'+info.label+'</span><small>'+info.source+' · '+age(x.time)+'</small>'+confirmHtml+'</span>';
 }).join('');
}

function placeCardState(p){
 const arr=entries(p);
 if(!arr.length){
   const label=liveError&&!demo?t('unavailable'):ready||demo?t('needsUpdate'):t('loading');
   const meta=liveError&&!demo?t('reconnectDemo'):ready||demo?t('tapToUpdate'):t('checkingLatest');
   return {badge:'<span class="chip">'+label+'</span>',label,meta,tone:'idle'};
 }
 const primary=arr.find(x=>x.confidence==='mixed' || x.status==='closed') || arr.find(x=>states[x.status][1]==='crowd') || arr[0];
 const info=observation(primary);
 const extra=arr.length>1?' · +'+(arr.length-1)+(lang==='zh'?t('moreStatus'):' '+t('moreStatus')):'';
 return {
   badge:'<span class="chip '+info.tone+'">'+info.label+'</span>',
   label:info.label+' · '+info.source,
   meta:info.source+' · '+age(primary.time)+extra,
   tone:info.tone
 };
}

function setNotice(text){const n=$('#notice');n.textContent=text;n.hidden=!text}
function toast(s){const n=$('#toast');clearTimeout(timer);n.textContent=s;n.hidden=false;timer=setTimeout(()=>n.hidden=true,3800)}

function syncGoogleMap(p){
 if(mapView!=='google')return;
 const key=p.id+'|'+lang;
 if(gmapLoadedFor===key)return;
 gmapLoadedFor=key;
 const hl=lang==='zh'?'zh-CN':lang==='bm'?'ms':'en';
 $('#gmapframe').src='https://maps.google.com/maps?q='+encodeURIComponent(p.name+' UTM Johor Bahru')+'&ll='+p.lat+','+p.lon+'&z=17&hl='+hl+'&output=embed';
}

function setMapView(mode,expand=false){
 mapView=mode;
 $('#tab-campusmap').classList.toggle('active',mode==='campus');
 $('#tab-campusmap').setAttribute('aria-pressed',String(mode==='campus'));
 $('#tab-gmap').classList.toggle('active',mode==='google');
 $('#tab-gmap').setAttribute('aria-pressed',String(mode==='google'));
 $('#tilewrap').hidden=mode!=='campus';
 $('#gmapwrap').hidden=mode!=='google';
 if(expand){
   $('#mapcard').classList.remove('collapsed');
   $('#maptoggle').setAttribute('aria-expanded','true');
   $('#maptoggle .maptoggle-label').textContent=t('hideMap');
 }
 if(mode==='google')syncGoogleMap(chosen);
 else requestAnimationFrame(()=>map.draw());
}

function updateStaticCopy(){
 document.documentElement.lang=lang==='zh'?'zh-Hans':lang==='bm'?'ms':'en';
 $('#maptab').textContent=t('placesTab');
 $('#journaltab').textContent=t('journalTab');
 $('#refreshlabel').textContent=t('refresh');
 $('#tab-campusmap').textContent=t('campusMapTab');
 $('#tab-gmap').textContent=t('googleMapTab');
 $('#locatelabel').textContent=t('checkIn');
 const open=$('#maptoggle').getAttribute('aria-expanded')==='true';
 $('#maptoggle .maptoggle-label').textContent=open?t('hideMap'):t('showMap');
 $('#placesheading').textContent=t('placesHeading');
 $('#placesearch').placeholder=t('searchPlaceholder');
 $('[data-filter="all"]').textContent=t('filterAll');
 $('.filters').setAttribute('aria-label',t('placesTab'));
 $('[data-filter="food"] .filter-label').textContent=t('filterFood');
 $('[data-filter="parking"] .filter-label').textContent=t('filterParking');
 $('#recentheading').textContent=t('recentHeading');
 $('#footernote').textContent=t('footerNote');
 $('#qs-backlabel').textContent=t('qsBack');
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
}

function render(){
 const previousFocus=document.activeElement,focusId=previousFocus?.id,focusPlace=previousFocus?.dataset.place;
 if(demo)board=practice();
 accounts.sync(demo?null:board.account);
 updateStaticCopy();
 $('#xp').textContent=board.me.xp+' XP';
 $('#live').setAttribute('aria-pressed',String(!demo));
 $('#demo').setAttribute('aria-pressed',String(demo));
 $('#refreshbtn').hidden=demo;
 setNotice(demo?'':liveError);
 $('#modehint').textContent=demo?t('sampleReports'):liveError?t('offline'):t('studentReports');
 document.body.classList.toggle('in-journal',view==='journal');
 $('#maptab').classList.toggle('active',view==='map');
 $('#journaltab').classList.toggle('active',view==='journal');
 $('#quickdock').hidden=view!=='map';
 $('#mapview').hidden=view!=='map';
 $('#journal').hidden=view!=='journal';
 $('#pagetitle').textContent=view==='map'?t('guideTitle'):t('journalTitle');

 if(view==='journal'){renderJournal();return}
 const q=searchQuery.trim().toLowerCase();
 const list=places.filter(place=>{
   if(filter!=='all'&&place.kind!==filter)return false;
   if(freshOnly&&!matchesNow(place,board.live))return false;
   if(q&&!(place.name+' '+place.area+' '+place.group+' '+groupLabel(place.group)).toLowerCase().includes(q))return false;
   return true;
 });
 if(list.length&&!list.some(place=>place.id===chosen.id))chosen=list[0];
 const p=chosen;
 $('[data-key="ok"]').textContent=filter==='all'?t('keyAvailable'):filter==='parking'?statusLabel('spaces'):t('keyOk');
 $('[data-key="mix"]').textContent=t('keyMix');
 $('[data-key="warn"]').textContent=filter==='all'?t('keyBusyFull'):filter==='parking'?statusLabel('full'):t('keyWarn');
 $('[data-key="idle"]').textContent=t('needsUpdate');
 $('#dockplace').textContent=p.name;
 $('#quickreport span').textContent=demo?t('tryUpdate'):t('shareUpdate');
 const d=$('#detail');
 d.className=p.kind;
 d.innerHTML='<p class="detailMeta">'+categoryMark(p.kind)+groupLabel(p.group)+' · '+p.area+'</p><h2>'+p.name+'</h2><div class="chips">'+chips(p,true)+'</div><div class="detailfoot"><button id="report" class="action">'+ico('radio')+' '+(demo?t('tryUpdate'):t('shareUpdate'))+'</button></div>';
 if(list.length){
   $('#report').onclick=()=>openQuickScreen(p);
   d.querySelectorAll('[data-confirm-status]').forEach(btn=>{
     btn.onclick=()=>confirmObservation(p,btn.dataset.confirmStatus,btn);
   });
   const links=document.createElement('div');links.className='placeactions';
   const gmapBtn=document.createElement('button');
   gmapBtn.type='button';gmapBtn.textContent=t('viewOnGmap');
   gmapBtn.onclick=()=>{
     setMapView('google',true);
     $('#mapcard').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   };
   links.append(gmapBtn);
   if(location.protocol==='https:'||location.protocol==='http:'){
     const share=document.createElement('button');share.type='button';share.textContent=t('sharePlace');
     share.onclick=()=>sharePlace(p);links.append(share);
   }
   d.querySelector('.detailfoot').append(links);
 }else{
   d.className='no-match';
   if(q){
     d.innerHTML='<h2>'+t('noSearchTitle')+'</h2><p>'+t('noSearchBody')+'</p><button class="action" id="resetmatches">'+t('clearSearch')+'</button>';
     $('#resetmatches').onclick=()=>{searchQuery='';$('#placesearch').value='';render()};
   }else{
     d.innerHTML='<h2>'+t('noMatchesTitle')+'</h2><p>'+t('noMatchesBody')+'</p><button class="action" id="resetmatches">'+t('showAllPlaces')+'</button>';
     $('#resetmatches').onclick=()=>{freshOnly=false;render()};
   }
 }
 $('#freshonly').checked=freshOnly;
 $('#freshlabel').textContent=filter==='parking'?t('freshPark'):filter==='food'?t('freshFood'):t('freshAll');
 $('#placecount').textContent=list.length;
 $('#placelist').innerHTML=list.map(place=>{
   const card=placeCardState(place);
   return '<button type="button" class="place '+place.kind+(place.id===chosen.id?' sel':'')+'" data-place="'+place.id+'" aria-pressed="'+(place.id===chosen.id)+'"><span class="place-top"><span class="place-id">'+categoryMark(place.kind)+'<span class="place-titles"><strong>'+place.name+'</strong><small>'+groupLabel(place.group)+' · '+place.area+'</small></span></span><span class="placestate">'+card.badge+'</span></span><span class="place-meta">'+card.meta+'</span></button>';
 }).join('');
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
   selectPlace(b.dataset.place);
   if(matchMedia('(max-width:700px)').matches){
     const detail=$('#detail');
     if(detail.getBoundingClientRect().top<56){
       detail.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
     }
   }
 });
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 const recent=places.flatMap(place=>entries(place).map(entry=>({place,entry}))).sort((x,y)=>y.entry.time-x.entry.time);
 $('#recent').innerHTML=recent.length?recent.slice(0,4).map(({place,entry})=>{
   const info=observation(entry);
   return '<div class="feedline">'+icon(place)+'<div class="feedmain"><b>'+place.name+'</b><div class="feedsub"><span class="chip '+info.tone+'">'+info.label+'</span><span>'+info.source+'</span></div></div><small>'+age(entry.time)+'</small></div>';
 }).join(''):'<p class="empty">'+t('recentEmpty')+'</p>';

 const markerInfo=Object.fromEntries(list.map(place=>{
   const card=placeCardState(place);
   return [place.id,{tone:card.tone,label:place.name+' · '+groupLabel(place.group)+' · '+card.label}];
 }));
 map.select(list.length?p.id:null,filter,list.map(place=>place.id),markerInfo);
 syncGoogleMap(p);

 if(previousFocus && !previousFocus.isConnected && !sheet.open && $('#gpsmodal').hidden && $('#quickscreen').hidden && $('#xpscreen').hidden){
   const next=focusPlace?document.querySelector('[data-place="'+focusPlace+'"]'):focusId?document.getElementById(focusId):null;
   next?.focus({preventScroll:true});
 }
}

function renderJournal(){
 const m=board.me,covered=places.filter(p=>entries(p).length).length;
 const xpLine=lang==='zh'
   ? ('已获 '+m.xp+' XP · 还差 '+(m.next-m.xp)+' XP 升至等级 '+(m.level+1))
   : (m.xp+' '+t('xpEarned')+' · '+(m.next-m.xp)+' '+t('xpToNext')+' '+(m.level+1));
 const placeCount=[covered,t('ofPlaces'),places.length].join(lang==='zh'?'':' ');
 const countLine=m.count+' '+t('sharedUpdates')+' · '+placeCount+' '+t('placesFresh');
 const orderedStamps=[...places].sort((a,b)=>Number(m.stampIds.includes(b.id))-Number(m.stampIds.includes(a.id)));
 $('#journalprogress').innerHTML='<article><div class="eyebrow">'+t('journalEyebrow')+'</div><h2>'+t('levelPrefix')+' '+m.level+' · '+rankTitle(m.level)+'</h2><p class="copy">'+xpLine+'</p><div class="progress"><div style="width:'+(m.xp%50)*2+'%"></div></div><p class="mini">'+countLine+'</p></article><article><div class="eyebrow">'+t('stampsEyebrow')+' · '+m.stampIds.length+'/'+places.length+'</div><h2>'+t('stampsTitle')+'</h2><p class="copy">'+t('stampsCopy')+'</p><div class="stampgrid">'+orderedStamps.map(p=>'<div class="stamp '+(m.stampIds.includes(p.id)?'earned':'')+'"><span class="stampicon">'+icon(p)+'</span><div><b>'+p.name+'</b><small>'+(m.stampIds.includes(p.id)?t('collected'):t('toDiscover'))+'</small></div></div>').join('')+'</div></article>';
}

/* =========================================================================
   4-Step Guided Flow: GPS Prompt -> Confirm -> Full-Screen Buttons -> XP Pop
   ========================================================================= */

function markOnboardSeen(){
 try{sessionStorage.setItem(onboardKey,'1')}catch{}
}

function closeGpsModal(){
 markOnboardSeen();
 $('#gpsmodal').hidden=true;
}

function openGpsWelcome(startCheck=false){
 const card=$('#gpscard');
 card.innerHTML='<div class="gps-iconring">'+ico('target')+'</div><div class="eyebrow">'+t('gpsWelcomeEyebrow')+'</div><h2 id="gpsmodal-title">'+t('gpsWelcomeTitle')+'</h2><p class="gps-desc">'+t('gpsWelcomeDesc')+'</p><div class="gps-actions"><button type="button" id="gps-allow" class="action">'+ico('target')+'<span>'+(demo?t('gpsDemoAllowBtn'):t('gpsAllowBtn'))+'</span></button><button type="button" id="gps-skip" class="gps-ghost">'+t('gpsSkipBtn')+'</button></div>';
 $('#gpsmodal').hidden=false;
 $('#gps-skip').onclick=closeGpsModal;
 const checkGps=async()=>{
   const btn=$('#gps-allow');
   btn.disabled=true;
   btn.querySelector('span').textContent=t('locating');
   if(demo){
     const target=chosen||places[0];
     map.setUserLocation(target.lat,target.lon);
     showGpsConfirm({place:target,distanceM:18,inRange:true});
     return;
   }
   try{
     const pos=await readGpsFix();
     showGpsConfirm(matchLocation(pos.lat,pos.lon));
   }catch(e){
     btn.disabled=false;
     btn.querySelector('span').textContent=t('gpsAllowBtn');
     const existing=card.querySelector('.gps-note');
     if(existing)existing.textContent=e.message||t('errGeoOther');
     else card.insertAdjacentHTML('beforeend','<p class="gps-note">'+(e.message||t('errGeoOther'))+'</p>');
   }
 };
 $('#gps-allow').onclick=checkGps;
 if(startCheck)checkGps();
}

function formatDistance(metres){
 return metres<1000?Math.ceil(metres)+' m':(metres/1000).toFixed(1)+' km';
}
function radiusLabel(place){return t('gpsRadius')+' · '+place.radiusM+' m'}
function outsideMessage({place,distanceM}){
 return place.name+' · '+formatDistance(distanceM)+' ('+radiusLabel(place)+'). '+t('gpsFarNote');
}
function showGpsConfirm({place,distanceM,inRange}){
 const card=$('#gpscard');
 card.innerHTML='<div class="gps-category">'+categoryMark(place.kind)+'</div><div class="eyebrow">'+t('gpsConfirmEyebrow')+'</div>'+
   '<h2 id="gpsmodal-title">'+t('gpsConfirmTitle')+'</h2><div class="gps-detected"><div class="gps-detected-top">'+
   '<div><strong>'+place.name+'</strong><small>'+groupLabel(place.group)+' · '+place.area+'</small><small>'+radiusLabel(place)+'</small></div>'+
   '<span class="gps-dist'+(inRange?'':' far')+'">'+formatDistance(distanceM)+'</span></div>'+
   (inRange?'':'<p class="gps-note">'+t('gpsFarNote')+'</p>')+'</div><div class="gps-actions">'+
   '<button type="button" id="gps-yes" class="action">'+ico(inRange?'check':'target')+'<span>'+t(inRange?'gpsYesBtn':'gpsRetry')+'</span></button>'+
   '<div class="gps-row"><button type="button" id="gps-change" class="gps-secondary">'+t('gpsChangeBtn')+'</button>'+
   '<button type="button" id="gps-browse" class="gps-secondary">'+t('gpsBrowseBtn')+'</button></div>'+
   (inRange?'':'<button type="button" id="gps-switch-demo" class="gps-ghost">'+t('gpsTryDemoBtn')+'</button>')+'</div>';
 $('#gpsmodal').hidden=false;
 chosen=place;
 render();
 $('#gps-yes').onclick=()=>{
   if(!inRange){openGpsWelcome(true);return}
   closeGpsModal();
   openQuickScreen(place);
 };
 $('#gps-change').onclick=()=>showGpsPicker();
 $('#gps-browse').onclick=()=>closeGpsModal();
 const switchDemoBtn=$('#gps-switch-demo');
 if(switchDemoBtn)switchDemoBtn.onclick=()=>{
   switchMode(true);
   closeGpsModal();
   openQuickScreen(place);
 };
}

function showGpsPicker(){
 const card=$('#gpscard');
 card.innerHTML='<div class="eyebrow">'+t('gpsWelcomeEyebrow')+'</div><h2 id="gpsmodal-title">'+t('gpsPickTitle')+'</h2><p class="gps-desc">'+t('gpsPickDesc')+'</p><div class="searchwrap">'+ico('search')+'<input id="gps-pick-search" type="search" class="searchinput" placeholder="'+t('searchPlaceholder')+'" autocomplete="off"></div><div class="gps-picker" id="gps-picker-list"></div><button type="button" id="gps-cancel-pick" class="gps-ghost">'+t('gpsBrowseBtn')+'</button>';
 $('#gpsmodal').hidden=false;
 const renderList=(term='')=>{
   const q=term.trim().toLowerCase();
   const items=places.filter(p=>!q||(p.name+' '+p.area+' '+p.group+' '+groupLabel(p.group)).toLowerCase().includes(q));
   const box=$('#gps-picker-list');
   box.innerHTML=items.map(p=>'<button type="button" class="gps-pick-item" data-pick-place="'+p.id+'">'+categoryMark(p.kind)+'<span><b>'+p.name+'</b><small>'+groupLabel(p.group)+' · '+p.area+'</small></span></button>').join('');
   box.querySelectorAll('[data-pick-place]').forEach(btn=>{
     btn.onclick=()=>{
       const p=places.find(x=>x.id===btn.dataset.pickPlace)||places[0];
       chosen=p;
       render();
       closeGpsModal();
       openQuickScreen(p);
     };
   });
 };
 renderList();
 $('#gps-pick-search').oninput=e=>renderList(e.target.value);
 $('#gps-cancel-pick').onclick=closeGpsModal;
}

function openQuickScreen(place){
 activeQuickPlace=place;
 chosen=place;
 $('#qs-backlabel').textContent=t('qsBack');
 $('#qs-kicker').textContent=demo?t('sheetPractice'):radiusLabel(place);
 $('#qs-title').textContent=t('qsTitle');
 $('#qs-placepill').innerHTML=categoryMark(place.kind)+'<span>'+place.name+'</span>';
 $('#qs-placepill').setAttribute('aria-label',groupLabel(place.group)+' · '+place.name);
 const values=place.kind==='parking'?['spaces','full']:['quiet','busy','open','closed'];
 const grid=$('#qs-grid');
 grid.className='qs-grid'+(values.length===2?' two-stack':'');
 const qsIcon={quiet:'check',spaces:'check',open:'radio',busy:'bolt',full:'cross',closed:'cross'};
 grid.innerHTML=values.map(value=>'<button type="button" class="qs-btn tone-'+value+'" data-qs-status="'+value+'"><span class="qs-btn-dot" aria-hidden="true">'+ico(qsIcon[value]||'check')+'</span><strong>'+statusLabel(value)+'</strong><small>'+statusDesc(value)+'</small></button>').join('');
 const statusBox=$('#qs-status');
 statusBox.hidden=true;
 statusBox.innerHTML='';
 grid.querySelectorAll('[data-qs-status]').forEach(btn=>{
   btn.onclick=()=>submitQuick(place,btn.dataset.qsStatus,btn);
 });
 $('#quickscreen').hidden=false;
}

function closeQuickScreen(){
 $('#quickscreen').hidden=true;
 activeQuickPlace=null;
}

async function performReport(p,status,onProgress){
 const prevXp=board.me.xp,prevLevel=board.me.level,hadStamp=board.me.stampIds.includes(p.id);
 let xp=0;
 if(demo){
   const now=Date.now(),same=demoRows.filter(x=>x.own&&x.place===p.id);
   if(same.some(x=>states[x.status][1]===states[status][1]&&now-x.time<600000))throw Error(t('errPracticeDup'));
   xp=same.some(x=>now-x.time<900000)?0:10;
   demoRows.push({place:p.id,status,time:now,seq:demoRows.length+1,own:true,visitor:"practice-self",xp});
   try{sessionStorage.setItem(demoKey,JSON.stringify(demoRows.filter(x=>x.own)))}catch{}
 }else{
   if(!ready){await refresh();if(!ready)throw Error(t('errBoardOffline'))}
   let position=lastGpsFix;
   if(!position || Date.now()-position.measuredAt>=55000 || !coverageAt(p,position.lat,position.lon).inRange){
     onProgress?.(t('checkingGps'));
     position=await readGpsFix();
   }
   const match=coverageAt(p,position.lat,position.lon);
   if(!match.inRange)throw Error(outsideMessage(match));
   onProgress?.(t('savingReport'));
   const headers=accountHeaders();
   const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({place:p.id,status,lat:position.lat,lon:position.lon,accuracy:position.accuracy,measuredAt:position.measuredAt})});
   if(r.status===401 && headers['X-JomCampus-Account'])accounts.sessionExpired();
   const data=await r.json();
   if(!r.ok)throw Error(data.error||t('errSaveFailed'));
   xp=data.xp;generation++;await refresh();
 }
 freshOnly=false;
 if(filter!=='all'&&filter!==p.kind)filter=p.kind;
 chosen=p;
 render();
 return {xp,prevXp,prevLevel,unlockedStamp:!hadStamp&&board.me.stampIds.includes(p.id)};
}

async function submitQuick(place,status,clickedBtn){
 if(posting)return;
 posting=true;
 const btns=[...$('#qs-grid').querySelectorAll('button')];
 btns.forEach(b=>b.disabled=true);
 const statusBox=$('#qs-status');
 statusBox.hidden=true;
 const smallEl=clickedBtn.querySelector('small');
 const originalDesc=smallEl.textContent;
 try{
   const res=await performReport(place,status,msg=>{smallEl.textContent=msg});
   closeQuickScreen();
   showXpCelebration(place,status,res);
 }catch(e){
   smallEl.textContent=originalDesc;
   btns.forEach(b=>b.disabled=false);
   statusBox.hidden=false;
   statusBox.innerHTML='<div>'+(e.message||t('tryAgain'))+'</div>'+(!demo?'<div class="qs-status-actions"><button type="button" id="qs-try-demo" class="gps-secondary">'+t('gpsTryDemoBtn')+'</button></div>':'');
   const demoBtn=$('#qs-try-demo');
   if(demoBtn)demoBtn.onclick=()=>{switchMode(true);openQuickScreen(place)};
 }finally{posting=false}
}

function showXpCelebration(place,status,{xp,prevXp,prevLevel,unlockedStamp}){
 const m=board.me;
 const leveledUp=m.level>prevLevel;
 const startPct=(prevXp%50)*2;
 const endPct=leveledUp?100:(m.xp%50)*2;
 const headline=xp>0?'+'+xp+' XP':t('xpCooldownHeadline');
 const badgeText=leveledUp?(t('xpLevelUp')+' · '+t('levelPrefix')+' '+m.level):(place.name+' · '+statusLabel(status));
 const subText=xp>0?t('xpEncourage'):t('xpCooldownSub');
 $('#xpcontent').innerHTML=
   '<div class="xp-badge">'+ico('stamp')+'<span>'+badgeText+'</span></div>'+
   '<div class="xp-gain">'+headline+'</div>'+
   '<h2 id="xp-title">'+t('xpThanks')+'</h2>'+
   '<p class="xp-sub">'+subText+'</p>'+
   '<div class="xp-meter-card">'+
     '<div class="xp-meter-top"><span>'+t('levelPrefix')+' '+m.level+' · '+rankTitle(m.level)+'</span><span id="xp-counter">'+prevXp+' XP</span></div>'+
     '<div class="xp-bar"><div class="xp-bar-fill" id="xp-bar-fill" style="width:'+startPct+'%"></div></div>'+
     (unlockedStamp?'<div class="xp-stamp-unlocked">'+ico('stamp')+'<span>'+t('xpStampNew')+' '+place.name+'</span></div>':'')+
   '</div>'+
   '<div class="xp-actions">'+
     '<button type="button" id="xp-another" class="xp-primary">'+t('xpAnotherBtn')+'</button>'+
     '<button type="button" id="xp-done" class="xp-secondary">'+t('xpBackMapBtn')+'</button>'+
   '</div>';

 const screen=$('#xpscreen');
 screen.classList.remove('active');
 screen.hidden=false;
 requestAnimationFrame(()=>{
   screen.classList.add('active');
   const fill=$('#xp-bar-fill');
   if(fill)fill.style.width=endPct+'%';
 });

 // Animate XP counter roll-up smoothly
 const counter=$('#xp-counter');
 const targetXp=m.xp;
 if(counter&&targetXp>prevXp&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const start=performance.now(),dur=650;
   const step=now=>{
     const k=Math.min(1,(now-start)/dur);
     counter.textContent=Math.round(prevXp+(targetXp-prevXp)*k)+' XP';
     if(k<1)requestAnimationFrame(step);
   };
   requestAnimationFrame(step);
 }else if(counter){
   counter.textContent=targetXp+' XP';
 }

 $('#xp-another').onclick=()=>{screen.hidden=true;screen.classList.remove('active');showGpsPicker()};
 $('#xp-done').onclick=()=>{screen.hidden=true;screen.classList.remove('active')};
}

async function refresh(){
 if(demo)return;
 const current=generation;
 if(pendingRead?.generation===current)return pendingRead.task;
 const task=(async()=>{try{
   const headers=accountHeaders();
   const r=await fetch('/api/board',{cache:'no-store',headers});
   if(current!==generation)return;
   if(r.status===401 && headers['X-JomCampus-Account'])accounts.sessionExpired();
   if(!r.ok)throw Error();
   const data=await r.json();if(current!==generation)return;board=data;ready=true;liveError='';
 }catch{if(current!==generation)return;liveError=t('errLiveFetch');ready=false;board=blank()}
 if(current===generation)render()})();
 pendingRead={generation:current,task};try{await task}finally{if(pendingRead?.task===task)pendingRead=null}
}

async function sharePlace(p){
 const url=placeURL(location.origin,p.id,demo);
 try{
   if(navigator.share){await navigator.share({title:p.name+' · JomCampus',url});return}
   await navigator.clipboard.writeText(url);toast(t('linkCopied'));return;
 }catch(error){if(error.name==='AbortError')return}
 $('#sheetbody').innerHTML='<h2 id="sheet-title" class="dialogtitle">'+t('shareDialogTitle')+'</h2><label class="fieldlabel" for="sharelink">'+t('copyLinkLabel')+'</label><input id="sharelink" class="shareinput" readonly>';
 const input=$('#sharelink');input.value=url;sheet.showModal();input.select();
}

async function locateNearest(onSelect){
 if(demo){
   const sample=places[0];
   if(onSelect)onSelect(sample);
   else{filter='all';selectPlace(sample.id)}
   toast(t('demoGpsMatched')+' '+sample.name);
   return;
 }
 toast(t('locating'));
 try{
   const pos=await readGpsFix();
   const match=matchLocation(pos.lat,pos.lon);
   if(!match.inRange){toast(outsideMessage(match));return}
   const {place:nearest,distanceM}=match;
   if(onSelect)onSelect(nearest);
   else{filter='all';selectPlace(nearest.id)}
   toast(t('nearestPrefix')+' '+nearest.name+' ('+formatDistance(distanceM)+')');
 }catch(e){toast(e.message||t('errGeoOther'))}
}

async function confirmObservation(p,status,button){
 if(posting)return;
 posting=true;
 const labelEl=button.querySelector('span');
 button.disabled=true;
 try{
   const res=await performReport(p,status,msg=>{if(labelEl)labelEl.textContent=msg});
   showXpCelebration(p,status,res);
 }catch(e){
   button.disabled=false;
   if(labelEl)labelEl.textContent=t('confirmBtn');
   toast(e.message||t('tryAgain'));
 }finally{posting=false}
}

$('#freshonly').onchange=e=>{freshOnly=e.target.checked;render()};
$('#placesearch').oninput=e=>{searchQuery=e.target.value;render()};
function selectPlace(id){chosen=places.find(p=>p.id===id)||chosen;render()}
function switchMode(value){if(posting||demo===value)return;demo=value;generation++;ready=false;liveError='';board=value?practice():blank();render();if(!demo){accounts.init();refresh()}}
function switchView(v){view=v;if(location.protocol!=='file:')history.replaceState(null,'','#'+v);render()}

document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
 if(lang===b.dataset.lang)return;
 lang=b.dataset.lang;
 try{localStorage.setItem(langKey,lang)}catch{}
 if(liveError)liveError=t('errLiveFetch');
 render();
});
$('#maptab').onclick=()=>switchView('map');
$('.brand').onclick=e=>{e.preventDefault();switchView('map')};
$('#journaltab').onclick=$('#xpbutton').onclick=()=>switchView('journal');
$('#demo').onclick=()=>switchMode(true);
$('#live').onclick=()=>switchMode(false);
$('#refreshbtn').onclick=async()=>{
 if(demo)return;
 const btn=$('#refreshbtn');
 btn.classList.add('is-spinning');
 await refresh();
 btn.classList.remove('is-spinning');
 if(!liveError)toast(t('boardUpdated'));
};
$('#tab-campusmap').onclick=()=>setMapView('campus');
$('#tab-gmap').onclick=()=>setMapView('google');
$('#locatebtn').onclick=()=>openGpsWelcome();
$('#qs-close').onclick=closeQuickScreen;
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;if(filter!=='all'&&chosen.kind!==filter)chosen=places.find(p=>p.kind===filter);render()});
$('#maptoggle').onclick=()=>{
 const button=$('#maptoggle');
 const card=$('#mapcard');
 const open=button.getAttribute('aria-expanded')!=='true';
 button.setAttribute('aria-expanded',String(open));
 card.classList.toggle('collapsed',!open);
 button.querySelector('.maptoggle-label').textContent=open?t('hideMap'):t('showMap');
 if(open){
   if(mapView==='google')syncGoogleMap(chosen);
   else requestAnimationFrame(()=>map.draw());
 }
};
$('#quickreport').onclick=()=>openQuickScreen(chosen);
$('#rotate').onclick=()=>map.rotate();
$('#bigger').onclick=()=>map.zoom(.14);
$('#smaller').onclick=()=>map.zoom(-.14);

const sheet=$('#sheet');$('#close').onclick=()=>sheet.close();sheet.onclose=()=>{modalToken++};
function openSheet(){
 if(posting||sheet.open)return;
 modalToken++;
 const body=$('#sheetbody');
 body.innerHTML='<div class="sheetkind">'+(demo?t('sheetPractice'):t('sheetLive'))+'</div><h2 id="sheet-title" class="dialogtitle">'+t('sheetTitle')+'</h2><div class="fieldrow"><label class="fieldlabel" for="reportplace">'+t('placeLabel')+'</label><button type="button" id="modalgps" class="modal-gps-btn">'+ico('target')+'<span>'+t('autoGps')+'</span></button></div><select id="reportplace"></select><fieldset id="statusset"><legend>'+t('chooseObs')+'</legend><div class="options"></div></fieldset><p class="hint" id="feedback" role="status"></p><button type="button" class="action" id="sendreport" disabled>'+t('chooseStatus')+'</button>';
 const select=$('#reportplace'),options=body.querySelector('.options'),send=$('#sendreport');
 for(const p of places)select.add(new Option(p.name,p.id));
 select.value=chosen.id;
 let place,selected;
 function showOptions(){
   place=places.find(p=>p.id===select.value);selected=null;send.disabled=true;send.textContent=t('chooseStatus');
   $('#feedback').textContent=demo?t('hintDemo'):radiusLabel(place);
   const values=place.kind==='parking'?['spaces','full']:['quiet','busy','open','closed'];
   options.innerHTML=values.map(value=>'<button type="button" class="pick tone-'+value+'" data-status="'+value+'" aria-pressed="false"><span class="pick-label"><span class="pick-dot" aria-hidden="true"></span><span class="pick-text"><span>'+statusLabel(value)+'</span><small class="pick-desc">'+statusDesc(value)+'</small></span></span><i class="choice-mark" aria-hidden="true"></i></button>').join('');
   for(const button of options.children)button.onclick=()=>{
     selected=button.dataset.status;
     for(const b of options.children)b.setAttribute('aria-pressed',String(b===button));
     send.disabled=false;send.textContent=t('sharePrefix')+' “'+statusLabel(selected)+'”';
     $('#feedback').textContent=place.name+' · '+(demo?t('sheetPractice'):radiusLabel(place));
   };
 }
 $('#modalgps').onclick=()=>locateNearest(nearest=>{select.value=nearest.id;showOptions()});
 select.onchange=showOptions;showOptions();send.onclick=()=>{if(selected)submit(place,selected)};
 sheet.showModal();
}

async function readGpsFix(){
 if(!navigator.geolocation)throw Error(t('errNoGeo'));
 const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,
   err=>reject(Error(t(err.code===1?'errGeoDenied':err.code===3?'errGeoTimeout':'errGeoOther'))),
   {enableHighAccuracy:true,maximumAge:0,timeout:13000}));
 const fix={lat:pos.coords.latitude,lon:pos.coords.longitude,accuracy:pos.coords.accuracy,measuredAt:pos.timestamp};
 if(!isUsableFix(fix))throw Error(t('gpsImprecise'));
 lastGpsFix=fix;
 map.setUserLocation(fix.lat,fix.lon);
 return fix;
}

async function submit(p,status){
 if(posting)return;posting=true;const token=modalToken;
 const buttons=[...sheet.querySelectorAll('[data-status],#sendreport,#reportplace,#modalgps')];buttons.forEach(b=>b.disabled=true);
 const feedback=$('#feedback');
 try{
   const res=await performReport(p,status,msg=>{if(token===modalToken)feedback.textContent=msg});
   if(token===modalToken)sheet.close();
   showXpCelebration(p,status,res);
 }catch(e){if(token===modalToken){feedback.textContent=e.message||t('tryAgain');$('#sendreport').textContent=t('tryAgain')}}
 finally{posting=false;buttons.forEach(b=>b.disabled=false)}
}

const linkedPlace=new URLSearchParams(location.search).get('place');
chosen=places.find(p=>p.id===linkedPlace)||chosen;
view=location.hash==='#journal'?'journal':'map';
demo=$('#live').disabled || new URLSearchParams(location.search).get('demo')==='1';
const browsingHash=['','#map','#journal'].includes(location.hash);
render();accounts.init();refresh();
let alreadyOnboarded=false;
try{alreadyOnboarded=sessionStorage.getItem(onboardKey)==='1'}catch{}
if(view==='map'&&!alreadyOnboarded&&browsingHash)openGpsWelcome();
setInterval(()=>{if(!document.hidden){if(demo)render();else refresh()}},10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
