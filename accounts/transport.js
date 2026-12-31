// This file only runs inside the dedicated, local-only accounts WebView.
// Its cookie and storage APIs are scoped to a single provider and never touch browser cookies.
let accountState = {jar:[], values:{}};
const pendingHttp = new Map();
let httpTicket = 0;
const cookieDomain = value => String(value||'').toLowerCase().replace(/^\./,'');
const cookieMatches = (host,domain) => host===domain || host.endsWith('.'+domain);
function scopedCookies({url,domain,name}={}){
  const host=url?new URL(url).hostname:'', scope=cookieDomain(domain);
  return accountState.jar.filter(row=>(!name||row.name===name) &&
    (!row.expires||row.expires>Date.now()) &&
    (!host||cookieMatches(host,row.domain)) && (!scope||cookieMatches(row.domain,scope)));
}
function rememberCookie({url,domain,name,value,expires}){
  const host=new URL(url).hostname, scope=cookieDomain(domain)||host;
  if(!cookieMatches(host,scope)||!scope.includes('.')||!/^[\w.-]{1,100}$/.test(name))return;
  accountState.jar=accountState.jar.filter(x=>!(x.name===name&&x.domain===scope));
  if(value&&String(value).length<=16384&&(!expires||expires>Date.now())){
    accountState.jar.push({name,domain:scope,value:String(value),expires});
  }
}
const accountChrome = {
  storage:{local:{
    async get(keys){
      const store=accountState.values;
      if(!keys)return {...store};
      const out={};
      for(const key of Array.isArray(keys)?keys:[keys])if(Object.prototype.hasOwnProperty.call(store,key))out[key]=store[key];
      return out;
    },
    async set(patch){Object.assign(accountState.values,patch)},
    async remove(keys){for(const key of Array.isArray(keys)?keys:[keys])delete accountState.values[key]}
  }},
  cookies:{
    async getAll(details){return scopedCookies(details)},
    async get(details){return scopedCookies(details).pop()||null},
    async set(details){rememberCookie(details);return details},
    async remove(details){const gone=new Set(scopedCookies(details));accountState.jar=accountState.jar.filter(x=>!gone.has(x));return details}
  }
};

function responseCookies(url,headers){
  for(const line of headers){
    const [pair,...attrs]=line.split(';'),eq=pair.indexOf('=');
    if(eq<=0)continue;
    const entry={url,name:pair.slice(0,eq).trim(),value:pair.slice(eq+1).trim()};
    for(const attr of attrs){
      const [key,value]=attr.trim().split('=');
      if(/^domain$/i.test(key))entry.domain=value;
      if(/^max-age$/i.test(key))entry.expires=Date.now()+Number(value)*1000;
      if(/^expires$/i.test(key)&&!entry.expires)entry.expires=Date.parse(value);
    }
    rememberCookie(entry);
  }
}
function httpDone(ticket,result){
  const job=pendingHttp.get(ticket);
  if(!job)return;
  pendingHttp.delete(ticket);
  job.finish(result);
}
function nativeHttp(spec,signal){
  return new Promise((resolve,reject)=>{
    const ticket=++httpTicket;
    const abort=()=>{AccountHost.abort(ticket);httpDone(ticket,null)};
    if(signal?.aborted)return reject(new DOMException('Aborted','AbortError'));
    pendingHttp.set(ticket,{finish(result){
      signal?.removeEventListener('abort',abort);
      if(signal?.aborted)reject(new DOMException('Aborted','AbortError'));
      else if(result)resolve(result);
      else reject(new TypeError('Network error'));
    }});
    signal?.addEventListener('abort',abort,{once:true});
    AccountHost.http(ticket,JSON.stringify(spec));
  });
}
async function accountFetch(input,init={}){
  let url=new URL(String(input)),method=(init.method||'GET').toUpperCase(),body=init.body;
  const headers={};
  new Headers(init.headers||{}).forEach((value,name)=>headers[name]=value);
  if(body instanceof URLSearchParams){
    headers['content-type'] ||= 'application/x-www-form-urlencoded;charset=UTF-8';
    body=body.toString();
  }
  if(body!=null&&typeof body!=='string')throw Error('Unsupported request body');
  for(let hops=0;hops<6;hops++){
    const req={...headers};
    if(init.credentials!=='omit'&&!req.cookie){
      req.cookie=scopedCookies({url:url.href}).map(c=>c.name+'='+c.value).join('; ');
    }
    const r=await nativeHttp({url:url.href,method,body,headers:req,timeout:init.foliaTimeoutMs},init.signal);
    if(init.credentials!=='omit')responseCookies(url.href,r.cookies);
    if([301,302,303,307,308].includes(r.status)&&r.location&&init.redirect!=='manual'){
      if(init.redirect==='error')throw Error('Redirect');
      const next=new URL(r.location,url);
      if(next.origin!==url.origin){delete headers.cookie;if(method==='POST'&&r.status>=307)throw Error('Redirect')}
      url=next;
      if(r.status<=303){method='GET';body=undefined;delete headers['content-type']}
      continue;
    }
    const binary=atob(r.body),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const response=new Response([204,205,304].includes(r.status)?null:bytes,{status:r.status,
      headers:{'content-type':r.mime||'application/json',location:r.location||''}});
    response.headers.getSetCookie=()=>r.cookies;
    Object.defineProperty(response,'url',{value:url.href});
    return response;
  }
  throw Error('Redirect limit');
}
