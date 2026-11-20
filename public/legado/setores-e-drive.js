/* ============================================================
   MM IBNM — PAPÉIS DE SETOR + ANEXOS + DRIVE (legado)
   A TELA do Financeiro foi migrada para React:
     src/modulos/financeiro/
   Aqui ficou só o que outros arquivos antigos ainda usam:
   • carregaPapeis / podeSetor  (papeis.js, extras.js, inventario.js)
   • anexoCompleto              (inventario.js)
   • cardSetores e afins        (Painel do ADM no index.html)
   • driveSinc                  (cópia das fotos para o Drive)
   Quando esses consumidores forem migrados, este arquivo some.
============================================================ */
(function(){
'use strict';
const ehPdf=f=>!!f&&(/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||''));
const e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAPEIS={};
/* ---------- papéis de ADM por setor ---------- */
window.carregaPapeis=async function(){
  try{ if(typeof sb==='undefined'||!sb) return; const {data}=await sb.from('adm_papeis').select('*');
    Object.keys(PAPEIS).forEach(k=>delete PAPEIS[k]);
    (data||[]).forEach(r=>PAPEIS[r.user_id]={financeiro:!!r.financeiro,inventario:!!r.inventario});
    try{ if(typeof montaMenu==='function'&&!_finPapelRT){ _finPapelRT=true; const ch=sb.channel('papel-rt');
      ch.on('postgres_changes',{event:'*',schema:'public',table:'adm_papeis'},()=>carregaPapeis()); ch.subscribe(); } }catch(_){}
  }catch(err){}
};
let _finPapelRT=false;
window.podeSetor=function(p){
  try{ if(window.modoUsuario&&modoUsuario()) return false; }catch(_){} /* v68: modo usuário = membro comum */
  try{ if(typeof ehAdmin==='function'&&ehAdmin()) return true; }catch(_){}
  const u=(typeof usuarioAtual==='function')?usuarioAtual():null; if(!u) return false;
  const r=PAPEIS[u.id]; return !!(r&&r[p]);
};

/* Foto: SEMPRE no app (bucket anexos) p/ todos verem; e, se o aparelho
   estiver conectado ao Drive, copia na hora pro Drive do ADM principal. */
async function anexoCompleto(caminhoBucket,file,nomeArq,pastaDriveNome){
  const _pdf=ehPdf(file); let b=file; if(!_pdf){ try{ b=await reduzImagem(file,1600,0.8); }catch(_){} }
  const path=caminhoBucket+'/'+Date.now()+'_'+Math.random().toString(36).slice(2,7)+(_pdf?'.pdf':'.jpg');
  const up=await sb.storage.from('anexos').upload(path,b,{contentType:_pdf?'application/pdf':'image/jpeg',cacheControl:'31536000'});
  if(up.error) throw new Error(up.error.message);
  const url=sb.storage.from('anexos').getPublicUrl(path).data.publicUrl;
  let drive='';
  try{ const D=window.__drive;
    if(D&&D.ok&&D.ok()&&D.conectado&&D.conectado()&&pastaDriveNome&&(typeof ehAdmin!=='function'||ehAdmin())){
      const fid=await D.sobe(b,_pdf?String(nomeArq).replace(/\.\w+$/,'')+'.pdf':nomeArq,pastaDriveNome);
      drive='https://drive.google.com/file/d/'+fid+'/view';
    } }catch(_){}
  return {url:url,drive:drive};
}
window.anexoCompleto=anexoCompleto;

/* ============================================================
   PAINEL DO ADM — designação de setores
============================================================ */
window.cardSetores=function(){
  try{ if(typeof ehAdmin!=='function'||!ehAdmin()) return ''; }catch(_){ return ''; }
  const us=(typeof DB!=='undefined'&&DB.usuarios)||[];
  const meu=(typeof usuarioAtual==='function')?usuarioAtual():{};
  const souEu=u=>u.email&&meu.email&&u.email===meu.email;
  let h='<div class="card"><h3>👑 Painel de ADMs</h3>'+
    '<p style="font-size:12.5px;color:#789;margin-bottom:10px">'+
    '<b>👑 Principal</b> = acesso TOTAL (e pode designar outros). '+
    '<b>🛠 Setor</b> = cuida só daquela área (💰 financeiro / 🔧 inventário). '+
    '<b>👤 Membro</b> = só visualiza.</p>';
  /* ---- Principais ---- */
  h+='<div style="font-size:11.5px;font-weight:800;color:#8a9;letter-spacing:1px;text-transform:uppercase;margin:2px 0 6px">👑 Principais (acesso total)</div>';
  us.filter(u=>u.admin).forEach(u=>{
    h+='<div class="info-row"><span class="v" style="text-align:left;font-weight:700">'+e(u.nome)+
      '<br><span style="font-weight:400;font-size:12px;color:#789">'+e(u.email||'')+'</span></span>'+
      '<span>'+(souEu(u)?'<span style="font-size:11.5px;color:#1c7a4e;font-weight:800">você</span>':
        '<button class="mini-btn sec" onclick="painelToggleAdmin(\''+u.id+'\')">Remover 👑</button>')+'</span></div>';
  });
  /* ---- designar novo principal ---- */
  const futuros=us.filter(u=>!u.admin);
  if(futuros.length){
    h+='<div style="font-size:11.5px;font-weight:800;color:#8a9;letter-spacing:1px;text-transform:uppercase;margin:10px 0 6px">➕ Tornar alguém principal</div>';
    futuros.forEach(u=>{
      h+='<div class="info-row"><span class="v" style="text-align:left;font-weight:700">'+e(u.nome)+
        '<br><span style="font-weight:400;font-size:12px;color:#789">'+e(u.email||'')+'</span></span>'+
        '<span><button class="mini-btn" onclick="painelToggleAdmin(\''+u.id+'\')" style="background:#b8860b;color:#fff">Tornar 👑</button></span></div>';
    });
  }
  /* ---- setores ---- */
  h+='<div style="font-size:11.5px;font-weight:800;color:#8a9;letter-spacing:1px;text-transform:uppercase;margin:10px 0 6px">🛠 ADMs de setor (exclusivo da área)</div>';
  const setados=futuros.filter(u=>{ const p2=PAPEIS[u.id]||{}; return p2.financeiro||p2.inventario; });
  const semSet=futuros.filter(u=>setados.indexOf(u)<0);
  const linhaSet=u=>{ const p2=PAPEIS[u.id]||{};
    return '<div class="info-row"><span class="v" style="text-align:left;font-weight:700">'+e(u.nome)+
      (p2.financeiro?' <span class="admin-tag" style="background:#1c7a4e;color:#fff">💰</span>':'')+
      (p2.inventario?' <span class="admin-tag" style="background:#356;color:#fff">🔧</span>':'')+
      '<br><span style="font-weight:400;font-size:12px;color:#789">'+e(u.email||'')+'</span></span>'+
      '<span style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">'+
      '<label style="font-size:12.5px;display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" '+(p2.financeiro?'checked':'')+' onchange="setorToggle(\''+u.id+'\',\'financeiro\',this.checked)"> 💰</label>'+
      '<label style="font-size:12.5px;display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" '+(p2.inventario?'checked':'')+' onchange="setorToggle(\''+u.id+'\',\'inventario\',this.checked)"> 🔧</label>'+
      '</span></div>'; };
  h+=setados.map(linhaSet).join('');
  if(!setados.length) h+='<p style="font-size:12.5px;color:#789;margin:2px 0 6px">Ninguém designado ainda — marque 💰/🔧 abaixo para dar acesso exclusivo a um membro.</p>';
  if(semSet.length){
    h+='<div style="font-size:11.5px;font-weight:800;color:#8a9;letter-spacing:1px;text-transform:uppercase;margin:10px 0 6px">Membros sem setor</div>';
    h+=semSet.map(linhaSet).join('');
  }
  return h+'<p style="font-size:11.5px;color:#789;margin-top:8px">💾 As mudanças são salvas na hora no banco do app.</p></div>';
};
window.painelToggleAdmin=async function(uid){
  try{
    const u=(typeof DB!=='undefined'&&DB.usuarios||[]).find(x=>x.id===uid); if(!u) return;
    const meu=(typeof usuarioAtual==='function')?usuarioAtual():{};
    if(u.email&&meu.email&&u.email===meu.email) return toast('Você já é o ADM principal 👑');
    const admins=(typeof DB!=='undefined'&&DB.usuarios||[]).filter(x=>x.admin);
    if(u.admin && admins.length<=1) return toast('Precisa existir ao menos 1 principal 👑');
    if(u.admin){
      if(!confirm('Remover o principal de '+u.nome+'? Ele vira membro comum.')) return;
    }else{
      if(!confirm('Tornar '+u.nome+' ADM PRINCIPAL? Ele terá acesso TOTAL ao app (como você).')) return;
    }
    const novo=!u.admin;
    const {error}=await sb.from('perfis').update({admin:novo}).eq('id',u.id);
    if(error) throw new Error(error.message);
    u.admin=novo;
    toast(novo?'👑 '+u.nome+' agora é ADM principal!':'Removido de principal.');
    try{ go('admin'); }catch(_){}
  }catch(err){ toast('Erro: '+(err.message||err)); }
};
window.setorToggle=async function(uid,campo,checked){
  try{
    const cur=PAPEIS[uid]||{};
    const novo={user_id:uid,
      financeiro:campo==='financeiro'?!!checked:!!cur.financeiro,
      inventario:campo==='inventario'?!!checked:!!cur.inventario,
      atualizado_por:((typeof usuarioAtual==='function'&&usuarioAtual())||{}).nome||'',
      atualizado_em:new Date().toISOString()};
    const {error}=await sb.from('adm_papeis').upsert(novo);
    if(error) throw new Error(error.message);
    PAPEIS[uid]={financeiro:novo.financeiro,inventario:novo.inventario};
    toast('Permissão atualizada ✓');
  }catch(err){ toast('Erro: '+(err.message||err)); go('admin'); }
};

/* ============================================================
   SINCRONIZAÇÃO PRO DRIVE DO ADM PRINCIPAL
   • Toda foto nova já é salva no app (bucket) — todos veem.
   • Se o aparelho estiver conectado ao Drive, copia na hora.
   • Este aparelho (ADM principal, conectado) também varre o que
     falta e sobe automático: ao abrir o app, ao voltar pro
     primeiro plano, a cada5 min e ao conectar o Drive.
   • Secundários/membros: nunca precisam de Drive.
============================================================ */
let _sincRodando=false;
window.driveSinc=async function(){
  if(_sincRodando) return 0;
  try{
    const D=window.__drive;
    if(!D||!D.ok||!D.ok()||!D.conectado||!D.conectado()) return 0;
    if(typeof ehAdminReal!=='function'||!ehAdminReal()) return 0; /* v68: so aparelho de principal sincroniza (em qualquer modo) */
    if(typeof sb==='undefined'||!sb) return 0;
    _sincRodando=true;
    let n=0;
    const isBucket=u=>/\/storage\/v1\/object\/public\/(anexos|fotos)\//.test(String(u||''));
    const isDrive=u=>/drive\.google\.com/.test(String(u||''));
    const sobe=async(tabela,colUrl,colDrive,id,tipo)=>{
      try{
        const {data}=await sb.from(tabela).select('id,'+colUrl+','+colDrive);
        for(const r of (data||[])){
          const u=r[colUrl]||'';
          if(!u) continue;
          if(isDrive(u)){ if(!r[colDrive]) await sb.from(tabela).update({[colDrive]:u}).eq('id',r.id); continue; }
          if(r[colDrive]||!isBucket(u)) continue;
          try{
            const blob=await (await fetch(u)).blob();
            const pasta=tabela==='financeiro'?(r.tipo==='entrada'?'Setor Financeiro/Entradas':'Setor Financeiro/Saídas'):
                        tabela==='inventario'?'Inventário':tabela==='perfis'?'Perfil':'Setor Financeiro/Doações';
            const nome=tabela+'_'+r.id+'.jpg';
            const fid=await D.sobe(blob,nome,pasta);
            const novo='https://drive.google.com/file/d/'+fid+'/view';
            const up=await sb.from(tabela).update({[colDrive]:novo}).eq('id',r.id);
            if(!up.error) n++;
          }catch(_){}
        }
      }catch(_){}
    };
    await sobe('financeiro','anexo_url','anexo_drive');
    await sobe('inventario','foto_url','foto_drive');
    await sobe('doacoes','comprovante_url','comprovante_drive');
    await sobe('perfis','foto','foto_drive');
    if(n) try{ toast('☁️ '+n+' foto(s) copiadas pro seu Google Drive ✓'); }catch(_){}
    return n;
  }catch(_){ return 0; }
  finally{ _sincRodando=false; }
};
/* conexão silenciosa do Drive (só ADM completo, só uma vez por sessão) */
let _silTentou=false;
function driveSilencioso(){ return new Promise((res,rej)=>{
  try{
    const cid=(typeof driveClientId==='function')?driveClientId():'';
    if(!cid) return rej(new Error('sem client id'));
    const go=()=>{ try{
      const tc=google.accounts.oauth2.initTokenClient({client_id:cid,scope:'https://www.googleapis.com/auth/drive.file',
        callback:r=>{ if(r&&r.access_token){ try{ _gisTok=r.access_token; _gisExp=Date.now()+((r.expires_in||3600)*1000); }catch(_){} res(true); } else rej(new Error('negado')); }});
      tc.requestAccessToken({prompt:''});
    }catch(e){ rej(e); } };
    if(window.google&&window.google.accounts&&window.google.accounts.oauth2) go();
    else if(typeof carregarGIS==='function') carregarGIS().then(go).catch(rej);
    else rej(new Error('sem GIS'));
  }catch(e){ rej(e); } }); }
if(!window.__sincAgendada){
  window.__sincAgendada=true;
  try{ document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') setTimeout(()=>{ try{ driveSinc(); }catch(_){} },1500); }); }catch(_){}
  setInterval(()=>{ try{ driveSinc(); }catch(_){} },30*60*1000);
  setTimeout(()=>{ try{
    const souAdm=(typeof ehAdminReal==='function')&&ehAdminReal(); /* v68: fundo não depende do modo de vista */
    const D=window.__drive;
    if(false){ /* v1.5: sem janela do Google automática — só abre quando a pessoa tocar em Conectar/Enviar */
      _silTentou=true;
      driveSilencioso().then(()=>{ try{ driveSinc(); }catch(_){} }).catch(()=>{});
    }else{ driveSinc(); }
  }catch(_){} },9000);
  /* ao tocar em "Conectar ao Drive", sincroniza na hora */
  try{ const _cd=window.conectarDrive;
    if(typeof _cd==='function'){ window.conectarDrive=function(){ const r=_cd.apply(this,arguments);
      Promise.resolve(r).then(ok=>{ if(ok) setTimeout(()=>{ try{ driveSinc(); }catch(_){} },900); }).catch(()=>{});
      return r; }; } }catch(_){}
}
/* primeira carga */
setTimeout(()=>{ try{ carregaPapeis(); }catch(_){} },1500);
})();
