(()=>{'use strict';
const cfg=window.BEDOX_CONFIG||{};
const isConfigured=()=>Boolean(cfg.supabaseUrl&&cfg.supabaseAnonKey&&!String(cfg.supabaseUrl).includes('YOUR-PROJECT')&&!String(cfg.supabaseAnonKey).includes('YOUR_'));
const $=selector=>document.querySelector(selector);
const status=$('#status'),loginView=$('#loginView'),control=$('#control'),panel=$('#panel');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const definitions={
 projects:{title:'پروژه‌ها',table:'bedox_projects',publishedDefault:false,fields:[
  ['title','عنوان','text',true],['slug','شناسه انگلیسی','slug',true],['summary','خلاصه','textarea'],['description','توضیحات','textarea'],['cover_url','آدرس تصویر','url'],['category','دسته‌بندی','text'],['status','وضعیت','text']
 ]},
 posts:{title:'مقالات و آموزش',table:'bedox_posts',publishedDefault:false,fields:[
  ['title','عنوان','text',true],['slug','شناسه انگلیسی','slug',true],['excerpt','خلاصه','textarea'],['content','متن کامل','textarea'],['cover_url','آدرس تصویر','url'],['category','دسته‌بندی','text']
 ]},
 services:{title:'خدمات',table:'bedox_services',publishedDefault:true,fields:[
  ['title','عنوان','text',true],['summary','توضیحات کوتاه','textarea'],['icon','آیکون','text'],['sort_order','ترتیب نمایش','number']
 ]}
};
let db=null,section='overview',editing=null,renderVersion=0;
function say(message){if(status)status.textContent=message}
function notice(message,type='info'){
 if(!panel)return;
 let node=panel.querySelector('[data-admin-notice]');
 if(!node){node=document.createElement('p');node.dataset.adminNotice='';node.className='admin-notice';panel.prepend(node)}
 node.textContent=message;node.dataset.type=type;
}
function setBusy(button,busy,label){
 if(!button)return;
 if(busy){button.dataset.originalText=button.textContent;button.textContent=label||'در حال انجام…';button.disabled=true}
 else{button.textContent=button.dataset.originalText||button.textContent;button.disabled=false;delete button.dataset.originalText}
}
function client(){
 if(!isConfigured())throw new Error('ابتدا آدرس پروژه و کلید عمومی Supabase را در فایل bedox-config.js تنظیم کن.');
 if(!window.supabase||typeof window.supabase.createClient!=='function')throw new Error('کتابخانه Supabase بارگذاری نشد؛ اتصال اینترنت یا CDN را بررسی کن.');
 if(!db)db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 return db;
}
function failMessage(error,fallback='عملیات انجام نشد.'){
 return error&&error.message?error.message:fallback;
}
function show(){
 if(loginView)loginView.style.display='none';
 if(control)control.classList.add('ready');
 render().catch(error=>notice(failMessage(error,'بارگذاری پنل با مشکل روبه‌رو شد.'),'error'));
}
function setActiveTab(){
 document.querySelectorAll('[data-tab]').forEach(button=>{
  const active=button.dataset.tab===section;
  button.classList.toggle('active',active);
  button.setAttribute('aria-current',active?'page':'false');
 });
}
async function render(){
 const version=++renderVersion;
 if(!panel)return;
 setActiveTab();
 if(!db)client();
 if(section==='overview')return renderOverview(version);
 if(section==='settings')return renderSettings(version);
 if(section==='messages')return renderMessages(version);
 if(section==='media')return renderMedia(version);
 const definition=definitions[section];
 if(definition)return renderRecords(version,definition);
 panel.innerHTML='<h2>بخش پیدا نشد</h2><p class="muted">این بخش در پنل تعریف نشده است.</p>';
}
async function renderOverview(version){
 const tables=['bedox_projects','bedox_posts','bedox_services','bedox_messages'];
 const labels=['پروژه‌ها','مقالات','خدمات','پیام‌ها'];
 const results=await Promise.all(tables.map(table=>db.from(table).select('id',{count:'exact',head:true})));
 if(version!==renderVersion)return;
 const failed=results.some(result=>result.error);
 panel.innerHTML='<h2>داشبورد Bedox</h2><p class="muted">خلاصه وضعیت محتوای ذخیره‌شده در Supabase.</p><div class="stats">'+labels.map((label,index)=>'<div><small>'+label+'</small><b>'+(results[index].count??'—')+'</b></div>').join('')+'</div><p class="muted" style="margin-top:20px">'+(failed?'بعضی آمارها به‌دلیل خطای دسترسی یا اتصال نمایش داده نشدند.':'برای مدیریت هر بخش، از منوی کنار استفاده کن.')+'</p>';
 if(failed)notice(results.find(result=>result.error)?.error.message||'خطا در خواندن آمار.','error');
}
async function renderSettings(version){
 const {data,error}=await db.from('bedox_settings').select('*').order('key');
 if(version!==renderVersion)return;
 panel.innerHTML='<h2>تنظیمات CMS</h2><p class="muted">مقادیر JSON ذخیره‌شده در جدول تنظیمات. تغییر این موارد به‌تنهایی محتوای ثابت صفحات را تغییر نمی‌دهد.</p><form id="settingForm" class="adminform"><label>کلید تنظیمات<input name="key" maxlength="120" required placeholder="مثلاً company.contactEmail"></label><label class="wide">مقدار JSON<textarea name="value" required rows="5" placeholder="{&#10;  &quot;value&quot;: &quot;...&quot;&#10;}"></textarea></label><div class="wide"><button class="btn primary" type="submit">ذخیره تنظیم</button></div></form><div class="records">'+(error?'<p class="muted">'+escapeHtml(error.message)+'</p>':(data||[]).map(item=>'<article class="record"><div><b>'+escapeHtml(item.key)+'</b><br><small>'+escapeHtml(JSON.stringify(item.value))+'</small></div><button type="button" data-delete-setting="'+escapeHtml(item.key)+'">حذف</button></article>').join('')||'<p class="muted">هنوز تنظیمی ثبت نشده است.</p>')+'</div>';
 const form=$('#settingForm');
 form.addEventListener('submit',async event=>{
  event.preventDefault();const button=form.querySelector('[type=submit]');setBusy(button,true);
  try{
   const values=new FormData(form),key=String(values.get('key')||'').trim(),raw=String(values.get('value')||'');
   if(!key||key.length>120)throw new Error('کلید تنظیمات باید بین ۱ تا ۱۲۰ نویسه باشد.');
   let value;try{value=JSON.parse(raw)}catch(_){throw new Error('مقدار واردشده JSON معتبر نیست.')}
   const result=await db.from('bedox_settings').upsert({key,value});
   if(result.error)throw result.error;
   editing=null;await render();notice('تنظیم با موفقیت ذخیره شد.','success');
  }catch(error){notice(failMessage(error),'error')}
  finally{setBusy(button,false)}
 });
 panel.querySelectorAll('[data-delete-setting]').forEach(button=>button.addEventListener('click',async()=>{
  if(!window.confirm('این تنظیم حذف شود؟'))return;
  setBusy(button,true);
  try{const result=await db.from('bedox_settings').delete().eq('key',button.dataset.deleteSetting);if(result.error)throw result.error;await render();notice('تنظیم حذف شد.','success')}
  catch(error){notice(failMessage(error),'error');setBusy(button,false)}
 }));
 if(error)notice(failMessage(error,'خواندن تنظیمات ناموفق بود.'),'error');
}
async function renderMessages(version){
 const {data,error}=await db.from('bedox_messages').select('*').order('created_at',{ascending:false});
 if(version!==renderVersion)return;
 panel.innerHTML='<h2>پیام‌های دریافتی</h2>'+(error?'<p class="muted">'+escapeHtml(error.message)+'</p>':(data||[]).map(item=>{
  const date=item.created_at?new Date(item.created_at).toLocaleString('fa-IR'):'—';
  return '<article class="record"><div><b>'+escapeHtml(item.name)+' — '+escapeHtml(item.topic)+'</b><br><small>'+escapeHtml(item.email)+' · '+escapeHtml(item.status)+' · '+escapeHtml(date)+'</small><p>'+escapeHtml(item.message)+'</p></div><button type="button" data-delete-message="'+escapeHtml(item.id)+'">حذف</button></article>';
 }).join('')||'<p class="muted">پیامی ثبت نشده است.</p>');
 panel.querySelectorAll('[data-delete-message]').forEach(button=>button.addEventListener('click',async()=>{
  if(!window.confirm('این پیام حذف شود؟'))return;
  setBusy(button,true);
  try{const result=await db.from('bedox_messages').delete().eq('id',button.dataset.deleteMessage);if(result.error)throw result.error;await render();notice('پیام حذف شد.','success')}
  catch(error){notice(failMessage(error),'error');setBusy(button,false)}
 }));
}
function safeMediaName(name){
 return String(name||'image').normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g,'-').replace(/-+/g,'-').replace(/^[.-]+/,'').slice(0,100)||'image';
}
async function renderMedia(version){
 const {data,error}=await db.storage.from('bedox-media').list('',{limit:80,sortBy:{column:'created_at',order:'desc'}});
 if(version!==renderVersion)return;
 panel.innerHTML='<h2>رسانه‌ها</h2><p class="muted">فقط تصویرهای PNG، JPEG، WebP، GIF و AVIF تا سقف ۸ مگابایت بارگذاری می‌شوند.</p><form id="mediaForm"><input type="file" id="upload" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" required><button class="btn primary" type="submit">بارگذاری تصویر</button></form><p id="uploadStatus" class="muted" role="status"></p><div id="mediaList" class="records">'+(error?'<p class="muted">'+escapeHtml(error.message)+'</p>':(data||[]).filter(file=>file.id).map(file=>{
  const url=db.storage.from('bedox-media').getPublicUrl(file.name).data.publicUrl;
  return '<article class="record media-record"><div><img src="'+escapeHtml(url)+'" alt="" loading="lazy" width="64" height="64" style="width:64px;height:64px;object-fit:cover;border-radius:9px"><b>'+escapeHtml(file.name)+'</b><br><small>'+escapeHtml(file.metadata?.mimetype||'image')+'</small><br><a href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer">مشاهده تصویر ↗</a></div><button type="button" data-delete-media="'+escapeHtml(file.name)+'">حذف</button></article>';
 }).join('')||'<p class="muted">هنوز تصویری بارگذاری نشده است.</p>')+'</div>';
 const form=$('#mediaForm'),input=$('#upload'),uploadStatus=$('#uploadStatus');
 form.addEventListener('submit',async event=>{
  event.preventDefault();const file=input.files?.[0];if(!file)return;
  const allowed=new Set(['image/png','image/jpeg','image/webp','image/gif','image/avif']);
  if(!allowed.has(file.type)){uploadStatus.textContent='فرمت فایل مجاز نیست.';return}
  if(file.size>8*1024*1024){uploadStatus.textContent='حجم تصویر نباید بیشتر از ۸ مگابایت باشد.';return}
  const button=form.querySelector('[type=submit]');setBusy(button,true);uploadStatus.textContent='در حال بارگذاری…';
  try{
   const suffix=window.crypto?.randomUUID?window.crypto.randomUUID():String(Date.now());
   const path=Date.now()+'-'+suffix+'-'+safeMediaName(file.name);
   const result=await db.storage.from('bedox-media').upload(path,file,{upsert:false,contentType:file.type,cacheControl:'3600'});
   if(result.error)throw result.error;
   await render();notice('تصویر بارگذاری شد.','success');
  }catch(error){uploadStatus.textContent=failMessage(error,'بارگذاری تصویر ناموفق بود.')}
  finally{setBusy(button,false)}
 });
 panel.querySelectorAll('[data-delete-media]').forEach(button=>button.addEventListener('click',async()=>{
  if(!window.confirm('این تصویر برای همیشه از فضای رسانه حذف شود؟'))return;
  setBusy(button,true);
  try{const result=await db.storage.from('bedox-media').remove([button.dataset.deleteMedia]);if(result.error)throw result.error;await render();notice('تصویر حذف شد.','success')}
  catch(error){notice(failMessage(error),'error');setBusy(button,false)}
 }));
}
function fieldMarkup(field){
 const [key,label,type='text',required=false]=field;
 const wide=['summary','description','excerpt','content'].includes(key)?'wide':'';
 const requiredAttr=required?' required':'';
 if(type==='textarea')return '<label class="'+wide+'">'+label+'<textarea name="'+key+'" rows="'+(key==='content'?8:4)+'"'+requiredAttr+'></textarea></label>';
 if(type==='slug')return '<label>'+label+'<input name="slug" type="text" inputmode="latin" autocomplete="off" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="120" placeholder="my-project-name" required></label>';
 if(type==='number')return '<label>'+label+'<input name="'+key+'" type="number" min="0" step="1" value="0"></label>';
 if(type==='url')return '<label>'+label+'<input name="'+key+'" type="text" inputmode="url" placeholder="https://… یا assets/images/…"></label>';
 return '<label>'+label+'<input name="'+key+'" type="text" maxlength="'+(key==='title'?180:500)+'"'+requiredAttr+'></label>';
}
function normalizeSlug(value){
 return String(value||'').trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120);
}
function safeHttpOrRelativeUrl(value){
 const raw=String(value||'').trim();if(!raw)return true;
 if(/[\u0000-\u001f]/.test(raw))return false;
 try{const parsed=new URL(raw,window.location.href);return parsed.protocol==='https:'||parsed.protocol==='http:'}
 catch(_){return false}
}
async function renderRecords(version,definition){
 const {data,error}=await db.from(definition.table).select('*').order('created_at',{ascending:false});
 if(version!==renderVersion)return;
 const isProjects=section==='projects';
 panel.innerHTML='<h2>'+definition.title+'</h2><form class="adminform" id="itemForm">'+definition.fields.map(fieldMarkup).join('')+'<label>انتشار عمومی<select name="published"><option value="false">پیش‌نویس</option><option value="true"'+(definition.publishedDefault?' selected':'')+'>منتشر شده</option></select></label>'+(isProjects?'<label>ویژه<select name="featured"><option value="false">خیر</option><option value="true">بله</option></select></label>':'')+'<div class="wide"><button class="btn primary" type="submit">'+(editing?'ذخیره تغییرات':'افزودن مورد')+'</button> <button class="btn" type="button" id="clearForm">پاک کردن فرم</button></div></form><div class="records">'+(error?'<p class="muted">'+escapeHtml(error.message)+'</p>':(data||[]).map(item=>'<article class="record"><div><b>'+escapeHtml(item.title)+'</b><br><small>'+(item.published?'منتشر شده':'پیش‌نویس')+' · '+escapeHtml(item.slug||'')+'</small></div><div><button type="button" data-edit="'+escapeHtml(item.id)+'">ویرایش</button> <button type="button" data-delete="'+escapeHtml(item.id)+'">حذف</button></div></article>').join('')||'<p class="muted">موردی ثبت نشده است.</p>')+'</div>';
 const form=$('#itemForm'),submit=form.querySelector('[type=submit]');
 if(editing){
  const existing=(data||[]).find(item=>String(item.id)===String(editing));
  if(existing){
   Object.entries(existing).forEach(([key,value])=>{const element=form.elements.namedItem(key);if(element)element.value=String(value??'')});
   submit.textContent='ذخیره تغییرات';
  }else editing=null;
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();setBusy(submit,true,'در حال ذخیره…');
  try{
   const values=new FormData(form),payload={};
   for(const [key,value] of values.entries())payload[key]=typeof value==='string'?value.trim():value;
   payload.title=String(payload.title||'').trim();
   if('slug'in payload){payload.slug=normalizeSlug(payload.slug);if(!payload.slug)throw new Error('شناسه انگلیسی معتبر وارد کن؛ مثل my-project-name.')}
   if(!safeHttpOrRelativeUrl(payload.cover_url))throw new Error('آدرس تصویر باید یک URL از نوع HTTP/HTTPS یا مسیر نسبی معتبر باشد.');
   payload.published=payload.published==='true';
   if(isProjects)payload.featured=payload.featured==='true';
   if('sort_order'in payload)payload.sort_order=Number(payload.sort_order||0);
   if(section==='projects'){payload.category=payload.category||'Software';payload.status=payload.status||'In development'}
   if(section==='posts')payload.category=payload.category||'Article';
   if(section==='services'){payload.icon=payload.icon||'✳';payload.published=payload.published===undefined?true:payload.published}
   const result=editing?await db.from(definition.table).update(payload).eq('id',editing):await db.from(definition.table).insert(payload);
   if(result.error)throw result.error;
   editing=null;await render();notice('اطلاعات با موفقیت ذخیره شد.','success');
  }catch(error){notice(failMessage(error),'error')}
  finally{setBusy(submit,false)}
 });
 $('#clearForm').addEventListener('click',()=>{editing=null;form.reset();submit.textContent='افزودن مورد'});
 panel.querySelectorAll('[data-edit]').forEach(button=>button.addEventListener('click',()=>{
  const item=(data||[]).find(entry=>String(entry.id)===String(button.dataset.edit));if(!item)return;
  editing=item.id;Object.entries(item).forEach(([key,value])=>{const element=form.elements.namedItem(key);if(element)element.value=String(value??'')});
  submit.textContent='ذخیره تغییرات';form.scrollIntoView({behavior:'smooth',block:'start'});
 }));
 panel.querySelectorAll('[data-delete]').forEach(button=>button.addEventListener('click',async()=>{
  if(!window.confirm('این مورد برای همیشه حذف شود؟'))return;
  setBusy(button,true);
  try{const result=await db.from(definition.table).delete().eq('id',button.dataset.delete);if(result.error)throw result.error;editing=null;await render();notice('مورد حذف شد.','success')}
  catch(error){notice(failMessage(error),'error');setBusy(button,false)}
 }));
 if(error)notice(failMessage(error,'خواندن اطلاعات ناموفق بود.'),'error');
}
document.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>{
 section=button.dataset.tab;editing=null;render().catch(error=>notice(failMessage(error),'error'));
}));
const login=$('#login');
if(login)login.addEventListener('submit',async event=>{
 event.preventDefault();const button=login.querySelector('[type=submit]');setBusy(button,true,'در حال ورود…');say('');
 try{
  const clientInstance=client();
  const {data,error}=await clientInstance.auth.signInWithPassword({email:$('#email').value.trim(),password:$('#password').value});
  if(error)throw error;
  if(data.user?.app_metadata?.role!=='admin'){await clientInstance.auth.signOut();throw new Error('این حساب مجوز مدیریت Bedox را ندارد.')}
  show();
 }catch(error){say('ورود ناموفق: '+failMessage(error,'اتصال برقرار نشد.'))}
 finally{setBusy(button,false)}
});
const logout=$('#logout');
if(logout)logout.addEventListener('click',async()=>{
 setBusy(logout,true,'در حال خروج…');
 try{if(db){const {error}=await db.auth.signOut();if(error)throw error}if(control)control.classList.remove('ready');if(loginView)loginView.style.display='grid';say('از حساب خارج شدی.')}
 catch(error){notice(failMessage(error,'خروج ناموفق بود.'),'error')}
 finally{setBusy(logout,false)}
});
async function restoreAdminSession(){
 if(!isConfigured())return;
 try{
  const clientInstance=client(),{data,error}=await clientInstance.auth.getSession();
  if(error)throw error;
  const user=data.session?.user;
  if(user?.app_metadata?.role==='admin')show();
  else if(user)await clientInstance.auth.signOut();
 }catch(error){say('بررسی نشست مدیر انجام نشد: '+failMessage(error))}
}
if(!isConfigured())say('پنل آماده اتصال است؛ ابتدا Supabase را طبق راهنمای BEDOX-CMS-SETUP.md تنظیم کن.');
restoreAdminSession();
})();