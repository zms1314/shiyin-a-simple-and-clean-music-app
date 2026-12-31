// This bootstrap runs in a dedicated worker. Only public music metadata is passed in.
(()=>{
  const emit=self.postMessage.bind(self);
  const pending=new Map(),events=new Map(),enc=new TextEncoder();
  let sequence=0;
  const EVENT_NAMES=Object.freeze({request:'request',inited:'inited',updateAlert:'updateAlert'});
  const bytes=(v,type='utf8')=>{
    if(typeof v!=='string')return new Uint8Array(v);
    if(type==='base64')return Uint8Array.from(atob(v),c=>c.charCodeAt(0));
    if(type==='hex')return Uint8Array.from(v.match(/../g)||[],n=>parseInt(n,16));
    return enc.encode(v);
  };
  const buffer={from:bytes,bufToString(val,type='utf8'){
    const v=bytes(val);
    if(type==='base64'){let s='';for(let i=0;i<v.length;i+=4096)s+=String.fromCharCode(...v.subarray(i,i+4096));return btoa(s)}
    if(type==='hex')return [...v].map(n=>n.toString(16).padStart(2,'0')).join('');
    return new TextDecoder().decode(v);
  }};
  const request=(url,options,callback)=>{
    const o=options||{},id=++sequence,headers={...o.headers};
    let body=o.body;
    if(o.form){body=new URLSearchParams(o.form).toString();headers['Content-Type']='application/x-www-form-urlencoded'}
    else if(body&&typeof body!=='string'){body=JSON.stringify(body);headers['Content-Type']||='application/json'}
    const timeout=Math.min(12000,Math.max(1000,Number(o.timeout)||7500));
    const timer=setTimeout(()=>{pending.delete(id);callback(new Error('请求超时'))},timeout);
    pending.set(id,(data)=>{
      clearTimeout(timer);
      if(!data){callback(new Error('网络请求失败'));return}
      if(typeof data.body==='string'&&/^\s*[[{]/.test(data.body))try{data.body=JSON.parse(data.body)}catch{}
      callback(null,data,data.body);
    });
    emit({kind:'http',id,spec:{url:String(url),method:o.method||'GET',headers,body,timeout}});
    return ()=>{clearTimeout(timer);pending.delete(id)};
  };
  self.lx=Object.freeze({version:'2.0.0',env:'mobile',EVENT_NAMES,request,utils:{buffer},
    on:(event,fn)=>{events.set(event,fn);return Promise.resolve()},
    send:(event,obj)=>{
      if(event===EVENT_NAMES.inited)emit({kind:'ready',sources:obj?.sources||{}});
      return Promise.resolve();
    }
  });
  self.onmessage=async({data:m})=>{
    if(m.kind==='http'){
      const fn=pending.get(m.id);pending.delete(m.id);if(fn)fn(m.value);
    }else if(m.kind==='resolve'){
      try{
        const value=await events.get(EVENT_NAMES.request)(m.job);
        emit({kind:'answer',id:m.id,value});
      }catch{emit({kind:'answer',id:m.id,value:null})}
    }
  };
})();
