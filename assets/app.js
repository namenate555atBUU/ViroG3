
/* =============================== helpers =============================== */
var S = { role:null, pin:null, cred:null, data:null, tab:'entry', stab:'home', curLab:null, boot:null, itemDraft:{}, openLab:{}, ph:{}, gph:{}, viewAs:false, ck:null, rv:null, ckSid:null, sch:'cal' };

var NEED_FNS=["bootstrap", "studentLogin", "studentUpdateProfile", "teacherLogin", "importRoster", "addStudents", "updateStudent", "deleteStudent", "addLab", "updateLab", "updateLabItems", "deleteLab", "saveRecord", "setAllForLab", "saveQuizBulk", "saveScore", "setAllScoreStatus", "saveScoreBulk", "updateWeights", "updateCourse", "changePin", "applyCoursePreset", "buildSummarySheet", "stuChangePassword", "stuSaveEmail", "stuSavePhoto", "stuDelPhoto", "stuSeen", "stuPhotos", "stuTestEmail", "stuRefresh", "grpCreate", "grpSearch", "grpInvite", "grpCancelInvite", "grpRespond", "grpLeave", "grpRename", "admPhotos", "admResetPassword", "admSetEmail", "admClearPhoto", "admViewAs", "admGroups", "admGroupCfg", "admGroupSave", "admGroupDelete", "admMove", "admAutoGroup", "admClearGroups", "admCases", "admCaseCfg", "admCaseSave", "admCaseDelete", "admCaseAssign", "admCaseAuto", "admCaseRelease", "admNotify", "admNotifs", "admHealth", "admRepair", "admLog", "admTestMail", "admSetAppUrl", "admExportGroups", "stuAttProbe", "stuCheckIn", "attGet", "attSave", "attOpen", "attClose", "attCode", "attLive", "attPhoto", "attSet", "attClear", "applySyllabus", "labsSaveAll", "taskSave", "taskDelete", "taskNotify", "admX3Settings", "rvList", "rvSave", "rvDelete", "rvSetStatus", "rvRenameTopic", "rvImport", "rvHome", "rvPlay", "rvFinish", "exportSession", "exportSessionSheet", "exportSummary", "buildMatrixSheet", "quizGet", "quizSave", "stuQuizLink", "attSetAll", "calGet", "calSaveDefaults", "calSaveSession", "calSaveEvent", "calDeleteEvent", "calRemind", "calRemindPreview", "docList", "docBegin", "docPutPage", "docFinish", "docSet", "docDelete", "docPage", "stuDocPage"];
function el(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(n,d){d=d==null?1:d;var p=Math.pow(10,d);return (Math.round((Number(n)||0)*p)/p).toString();}
var loadingCount=0;
function busy(on){loadingCount+=on?1:-1;if(loadingCount<0)loadingCount=0;
  var o=el('ov'); if(loadingCount>0&&!o){var d=document.createElement('div');d.id='ov';d.className='overlay';d.innerHTML='<div class="spin"></div>';document.body.appendChild(d);}
  if(loadingCount===0&&o)o.remove();}
function toast(msg,err){var t=el('toast');t.textContent=msg;t.className='toast show'+(err?' err':'');setTimeout(function(){t.className='toast'+(err?' err':'');},2600);}

var ATT=[{v:'present',l:'มา',c:'ok'},{v:'late',l:'สาย',c:'warn'},{v:'absent',l:'ขาด',c:'bad'},{v:'',l:'–',c:'na'}];
var WRK=[{v:'sign',l:'ส่ง',c:'ok'},{v:'nosign',l:'ไม่ส่ง',c:'bad'},{v:'',l:'–',c:'na'}];
var HON=[{v:'sign',l:'ครบ',c:'ok'},{v:'nosign',l:'ไม่ครบ',c:'bad'},{v:'',l:'–',c:'na'}];
function opt(map,v){for(var i=0;i<map.length;i++)if(map[i].v===(v||''))return map[i];return map[map.length-1];}
function nextVal(map,v){var arr=map.filter(function(x){return x.v!=='';});var i=arr.map(function(x){return x.v;}).indexOf(v||'');return arr[(i+1)%arr.length].v;}
function pill(map,v){var o=opt(map,v);return '<span class="pill '+o.c+'">'+o.l+'</span>';}

/* ============================ รายการประเมินรายบท ============================ */
var BASE_TYPES=['attend','quiz','worksheet','honesty'];
function isBase(it){return BASE_TYPES.indexOf(it.type)>=0;}
function onItems(lab){return ((lab&&lab.items)||[]).filter(function(i){return i.on;});}
function labById(id){return S.data.labs.filter(function(l){return l.id===id;})[0];}
function curLabObj(){return labById(S.curLab)||S.data.labs[0];}
function getRec(sid,lid){return ((S.data.records[sid]||{})[lid])||{};}
function getSc(sid,lid){return (((S.data.scores||{})[sid]||{})[lid])||{};}
function setScLocal(sid,lid,iid,val){
  S.data.scores=S.data.scores||{};
  S.data.scores[sid]=S.data.scores[sid]||{};
  S.data.scores[sid][lid]=S.data.scores[sid][lid]||{};
  S.data.scores[sid][lid][iid]=val;
}
function itemVal(it,r,x){return isBase(it)?r[it.type]:x[it.id];}
function hasVal(v){return !(v===''||v==null);}
function cellHtml(it,val){
  var t=it.type;
  if(t==='attend')return pill(ATT,val);
  if(t==='worksheet'||t==='status')return pill(WRK,val);
  if(t==='honesty')return pill(HON,val);
  return '<b>'+(hasVal(val)?esc(val):'–')+'</b><span class="muted">/'+esc(it.max)+'</span>';
}
function noteHtml(it){
  if(isBase(it))return '';
  if(Number(it.pts)>0)return '<div class="note">นับ '+fmt(it.pts,2)+' คะแนน</div>';
  if(it.type==='status')return '<div class="note">ติดตามการส่ง</div>';
  return '';
}

/* =============================== compute =============================== */
// ต้องตรงกับ computeStudent_ ใน Code.gs
//  - หมวดหลัก 4 หมวด: คิดเฉพาะบทที่เปิดรายการนั้น  ที่ได้รวม / เต็มรวม x สัดส่วนหมวด
//  - รายการที่เพิ่มเอง: คิดตามคะแนน (pts) ของรายการ  pts = 0 คือติดตามอย่างเดียว
function groupNames(){
  var seen={},out=[];
  S.data.labs.forEach(function(l){(l.items||[]).forEach(function(it){
    if(it.on&&(it.type==='score'||it.type==='status')&&Number(it.pts)>0){var n=it.group||'อื่น ๆ';if(!seen[n]){seen[n]=1;out.push(n);}}
  });});
  return out;
}
function trackNames(){
  var seen={},out=[];
  S.data.labs.forEach(function(l){(l.items||[]).forEach(function(it){
    if(it.on&&it.type==='status'&&!(Number(it.pts)>0)){var n=it.name||'รายการ';if(!seen[n]){seen[n]=1;out.push(n);}}
  });});
  return out;
}
// หมวดคะแนนที่แสดง (เฉพาะหมวดที่มีรายการเปิดอยู่)
/* =============================== LOGIN ================================= */
/* ============================== TEACHER =============================== */


/* --------- Entry --------- */
function tabEntry(){
  var v=el('tabview');
  if(!S.data.labs.length){v.innerHTML='<div class="card muted center">ยังไม่มีบทปฏิบัติการ — เพิ่มที่เมนู “บทปฏิบัติการ”</div>';return;}
  if(!S.data.students.length){v.innerHTML='<div class="card muted center">ยังไม่มีรายชื่อนิสิต — ไปที่เมนู “รายชื่อนิสิต” เพื่อดึงรายชื่อจาก Sheet</div>';return;}
  S.curLab=curLabObj().id;
  v.innerHTML=
  '<div class="card">'+
    '<div class="row" style="justify-content:space-between">'+
      '<div class="row grow"><select id="labSel" class="in" style="width:100%">'+labOptions(S.curLab)+'</select></div>'+
      '<button id="bulkBtn" class="btn ghost sm">วางคะแนนทั้งกลุ่ม</button>'+
    '</div>'+
    '<div class="row" id="quick" style="margin-top:12px;gap:6px;flex-wrap:wrap"></div>'+
    '<div id="bulkBox"></div>'+
  '</div>'+
  '<div class="card" style="padding:0;overflow-x:auto"><div id="entryTable"></div>'+
    '<div class="muted" style="padding:8px 12px">แตะป้ายเพื่อสลับสถานะ · พิมพ์คะแนนแล้วกดออกจากช่อง · บันทึกอัตโนมัติ · เปิด/ปิดรายการของแต่ละบทได้ที่เมนู “บทปฏิบัติการ”</div></div>';
  el('labSel').onchange=function(){S.curLab=this.value;el('bulkBox').innerHTML='';drawQuick();drawEntry();};
  el('bulkBtn').onclick=toggleBulk;
  drawQuick();
  drawEntry();
}
function drawQuick(){
  var lab=curLabObj(),h='';
  onItems(lab).forEach(function(it){
    if(it.type==='attend')h+='<button class="btn ghost sm" data-all="attend|present|มา">\u2713 มาทุกคน</button>';
    else if(it.type==='worksheet')h+='<button class="btn ghost sm" data-all="worksheet|sign|ส่ง">\u2713 ส่งใบงานทุกคน</button>';
    else if(it.type==='honesty')h+='<button class="btn ghost sm" data-all="honesty|sign|ครบ">\u2713 ซื่อสัตย์ครบทุกคน</button>';
    else if(it.type==='status')h+='<button class="btn ghost sm" data-allst="'+esc(it.id)+'">\u2713 ส่ง “'+esc(it.name)+'” ทุกคน</button>';
  });
  var q=el('quick');
  q.innerHTML=h?'<span class="muted" style="font-size:12px">ตั้งทั้งกลุ่มแล้วค่อยแก้รายคน:</span>'+h:'';
  q.onclick=function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-all')){var p=b.getAttribute('data-all').split('|');setAll(p[0],p[1],p[2]);}
    else if(b.hasAttribute('data-allst')){setAllStatus(b.getAttribute('data-allst'));}
  };
}
function setAll(field,val,labelText){
  if(!confirm('ตั้งให้นิสิตทุกคนเป็น "'+labelText+'" สำหรับบทนี้?\n(กดตกลงแล้วค่อยไปแก้เฉพาะคนที่ไม่ตรงได้)'))return;
  busy(true);
  run('setAllForLab',S.pin,S.curLab,field,val).then(function(d){S.data=d;busy(false);toast('ตั้งค่าทั้งกลุ่มแล้ว');drawEntry();}).catch(function(e){busy(false);toast(e.message,true);});
}
function setAllStatus(itemId){
  var it=curLabObj().items.filter(function(x){return x.id===itemId;})[0];
  if(!confirm('ตั้งให้นิสิตทุกคนเป็น "ส่ง" สำหรับ “'+(it?it.name:'')+'” ?\n(กดตกลงแล้วค่อยไปแก้เฉพาะคนที่ไม่ตรงได้)'))return;
  busy(true);
  run('setAllScoreStatus',S.pin,S.curLab,itemId,'sign').then(function(d){S.data=d;busy(false);toast('ตั้งค่าทั้งกลุ่มแล้ว');drawEntry();}).catch(function(e){busy(false);toast(e.message,true);});
}
function drawEntry(){
  var lab=curLabObj(),items=onItems(lab),t=el('entryTable');
  if(!items.length){
    t.innerHTML='<div class="muted center" style="padding:24px">บทนี้ยังไม่ได้เปิดรายการประเมินใด ๆ — ไปที่เมนู “บทปฏิบัติการ” แล้วกด “ปรับรายการประเมิน”</div>';
    t.onclick=null;t.onchange=null;return;
  }
  var head='<th>นิสิต</th>'+items.map(function(it){
    return '<th class="center">'+esc(it.name)+((it.type==='quiz'||it.type==='score')?' /'+esc(it.max):'')+'</th>';
  }).join('');
  var rows=S.data.students.map(function(s){
    var r=getRec(s.id,lab.id),x=getSc(s.id,lab.id);
    var sub=esc(s.id)+(s.nickname?' · '+esc(s.nickname):'')+(s.labGroupNo?' · กลุ่ม '+esc(s.labGroupNo):'');
    return '<tr><td><div style="font-weight:600">'+esc(s.name)+'</div><div class="mono">'+sub+'</div></td>'+
      items.map(function(it){
        var ty=it.type;
        if(ty==='attend'||ty==='worksheet'||ty==='honesty'){
          var map=ty==='attend'?ATT:ty==='worksheet'?WRK:HON,o=opt(map,r[ty]);
          return '<td class="center"><button class="pill '+o.c+'" data-cyc="'+ty+'" data-s="'+esc(s.id)+'">'+o.l+'</button></td>';
        }
        if(ty==='quiz')return '<td class="center"><input class="num" data-q="'+esc(s.id)+'" value="'+(hasVal(r.quiz)?esc(r.quiz):'')+'" inputmode="decimal"></td>';
        if(ty==='score')return '<td class="center"><input class="num" data-sc="'+esc(it.id)+'" data-s="'+esc(s.id)+'" value="'+(hasVal(x[it.id])?esc(x[it.id]):'')+'" inputmode="decimal"></td>';
        var o2=opt(WRK,x[it.id]);
        return '<td class="center"><button class="pill '+o2.c+'" data-st="'+esc(it.id)+'" data-s="'+esc(s.id)+'">'+o2.l+'</button></td>';
      }).join('')+'</tr>';
  }).join('');
  t.innerHTML='<table><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>';
  t.onclick=function(e){
    var b=e.target.closest('[data-cyc],[data-st]');if(!b)return;
    var sid=b.getAttribute('data-s');
    if(b.hasAttribute('data-cyc')){
      var f=b.getAttribute('data-cyc'),map=f==='attend'?ATT:f==='worksheet'?WRK:HON;
      setRec(sid,f,nextVal(map,getRec(sid,S.curLab)[f]||''));drawEntry();
    }else{
      var iid=b.getAttribute('data-st'),nv=nextVal(WRK,getSc(sid,S.curLab)[iid]||'');
      setScLocal(sid,S.curLab,iid,nv);drawEntry();
      run('saveScore',S.pin,sid,S.curLab,iid,nv).then(function(){toast('บันทึกแล้ว');}).catch(function(e2){toast(e2.message,true);});
    }
  };
  t.onchange=function(e){
    var inp=e.target;
    if(inp.hasAttribute('data-q'))setRec(inp.getAttribute('data-q'),'quiz',inp.value);
    else if(inp.hasAttribute('data-sc'))setScoreVal(inp.getAttribute('data-s'),inp.getAttribute('data-sc'),inp);
  };
}
function setRec(sid,field,val){
  S.data.records[sid]=S.data.records[sid]||{};
  S.data.records[sid][S.curLab]=S.data.records[sid][S.curLab]||{attend:'',quiz:'',worksheet:'',honesty:''};
  S.data.records[sid][S.curLab][field]=val;
  run('saveRecord',S.pin,sid,S.curLab,field,val).then(function(){toast('บันทึกแล้ว');}).catch(function(e){toast(e.message,true);});
}
function setScoreVal(sid,iid,inp){
  var lab=S.curLab,val=inp.value.trim(),prev=getSc(sid,lab)[iid];
  run('saveScore',S.pin,sid,lab,iid,val).then(function(){
    setScLocal(sid,lab,iid,val===''?'':Number(val));toast('บันทึกแล้ว');
  }).catch(function(e){inp.value=hasVal(prev)?prev:'';toast(e.message,true);});
}
function toggleBulk(){
  var box=el('bulkBox');
  if(box.innerHTML){box.innerHTML='';return;}
  var lab=curLabObj(),targets=onItems(lab).filter(function(i){return i.type==='quiz'||i.type==='score';});
  if(!targets.length){toast('บทนี้ไม่มีรายการคะแนนให้วางทั้งกลุ่ม',true);return;}
  box.innerHTML='<div style="background:var(--wash);border-radius:10px;padding:12px;margin-top:12px">'+
    '<div class="row" style="margin-bottom:8px"><span class="muted">ลงคะแนนให้:</span><select id="bulkTarget" class="in" style="width:auto">'+
      targets.map(function(it){return '<option value="'+esc(it.id)+'">'+esc(it.name)+' (เต็ม '+esc(it.max)+')</option>';}).join('')+'</select></div>'+
    '<div class="muted" style="margin-bottom:6px">วางทีละบรรทัด รูปแบบ <span class="mono">รหัสนิสิต คะแนน</span> (คั่นด้วยเว้นวรรคหรือจุลภาค) ระบบจับคู่ตามรหัสอัตโนมัติ</div>'+
    '<textarea id="bulkTa" class="in" rows="6" placeholder="67030053 5&#10;67030055 4&#10;67030057, 3"></textarea>'+
    '<button id="bulkGo" class="btn sm" style="margin-top:8px">ตรวจสอบและลงคะแนน</button></div>';
  el('bulkGo').onclick=function(){
    var lines=el('bulkTa').value.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
    var pairs=[];
    lines.forEach(function(line){var p=line.split(/[,\t\s]+/).filter(Boolean);if(p.length>=2)pairs.push({id:p[0],score:p[p.length-1]});});
    if(!pairs.length){toast('ไม่พบข้อมูล',true);return;}
    var iid=el('bulkTarget').value,it=targets.filter(function(x){return x.id===iid;})[0];
    busy(true);
    var call=it.type==='quiz'?run('saveQuizBulk',S.pin,S.curLab,pairs):run('saveScoreBulk',S.pin,S.curLab,iid,pairs);
    call.then(function(res){
      S.data=res.data;busy(false);
      toast('ลงคะแนนสำเร็จ '+res.matched+' คน'+(res.unmatched.length?' · ไม่พบรหัส '+res.unmatched.length:'')+((res.invalid&&res.invalid.length)?' · คะแนนไม่ถูกต้อง '+res.invalid.length:''));
      el('bulkBox').innerHTML='';drawEntry();
    }).catch(function(e){busy(false);toast(e.message,true);});
  };
}

/* --------- Roster --------- */


/* --------- Labs (รวมการปรับรายการประเมินรายบท) --------- */
function tabLabs(){
  var v=el('tabview');
  v.innerHTML=
  '<datalist id="grpList"></datalist>'+
  '<div class="card"><h3 style="font-size:15px">เพิ่มบทปฏิบัติการ</h3>'+
    '<div class="row" style="margin-top:10px"><input id="labName" class="in grow" placeholder="ชื่อบท เช่น บทปฏิบัติการที่ 14">'+
    '<input id="labQ" class="in" style="width:110px" type="number" value="10" title="Quiz เต็ม"><button id="labAdd" class="btn sm">เพิ่ม</button></div>'+
    '<label class="muted" style="display:block;margin-top:8px"><input type="checkbox" id="labBlank" class="chk"> สร้างเป็นรายการว่าง (ไม่มีเช็คชื่อ/Quiz/ใบงาน/ซื่อสัตย์ ไว้ใส่รายการเอง เช่น งานมอบหมาย)</label></div>'+
  '<div class="card"><h3 style="font-size:15px;margin-bottom:10px">บทปฏิบัติการทั้งหมด ('+S.data.labs.length+')</h3><div id="labList"></div></div>';
  el('labAdd').onclick=function(){var n=el('labName').value.trim();if(!n)return;busy(true);run('addLab',S.pin,n,el('labQ').value,el('labBlank').checked).then(function(d){S.data=d;busy(false);renderTeacher();}).catch(function(e){busy(false);toast(e.message,true);});};
  var gl=el('grpList');
  var names=['ทักษะปฏิบัติรายบุคคล','งานมอบหมาย'];
  S.data.labs.forEach(function(l){(l.items||[]).forEach(function(it){if(!isBase(it)&&it.group&&names.indexOf(it.group)<0)names.push(it.group);});});
  gl.innerHTML=names.map(function(n){return '<option value="'+esc(n)+'">';}).join('');
  drawLabs();
}
function summaryLine(items){
  var parts=(items||[]).filter(function(i){return i.on;}).map(function(it){
    var s=esc(it.name);
    if(it.type==='quiz')s+=' (เต็ม '+esc(it.max)+')';
    else if(it.type==='score'||it.type==='status'){if(Number(it.pts)>0)s+=' (นับ '+fmt(it.pts,2)+')';else if(it.type==='status')s+=' (ติดตามอย่างเดียว)';}
    return s;
  });
  return parts.length?parts.join(' · '):'ยังไม่เปิดรายการประเมิน';
}
function draftOf(labId){
  if(!S.itemDraft[labId])S.itemDraft[labId]=JSON.parse(JSON.stringify(labById(labId).items||[]));
  return S.itemDraft[labId];
}
function newItemId(){return 'c'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);}
function itemRow(it,idx){
  var base=isBase(it),h='<div class="irow'+(it.on?'':' off')+'" data-i="'+idx+'">';
  h+='<input type="checkbox" class="chk" data-f="on" title="เปิด/ปิดรายการนี้ในบท" '+(it.on?'checked':'')+'>';
  h+='<input class="sm-in" style="min-width:150px;flex:1" data-f="name" value="'+esc(it.name)+'">';
  if(base)h+='<span class="badge gray">รายการหลัก</span>';
  else h+='<span class="badge">'+(it.type==='score'?'คะแนน':'ส่ง/ไม่ส่ง')+'</span>';
  if(it.type==='quiz'||it.type==='score')h+='<label class="muted">เต็ม <input class="num" type="number" min="0" step="any" data-f="max" value="'+esc(it.max)+'"></label>';
  if(!base){
    h+='<label class="muted">นับเป็น <input class="num" type="number" min="0" step="any" data-f="pts" value="'+esc(it.pts==null?0:it.pts)+'"> คะแนน</label>';
    h+='<input class="sm-in" style="width:150px" list="grpList" placeholder="หมวด (ไว้สรุป)" data-f="group" value="'+esc(it.group||'')+'">';
    if(it.type==='score'&&!(Number(it.pts)>0))h+='<span class="badge warn">ยังไม่นับรวม</span>';
    if(it.type==='status'&&!(Number(it.pts)>0))h+='<span class="badge gray">ติดตามอย่างเดียว</span>';
    h+='<button class="btn icon" data-idel title="ลบรายการ">ลบ</button>';
  }
  return h+'</div>';
}
function itemsEditor(labId){
  var items=draftOf(labId);
  var h='<div class="muted" style="margin-bottom:4px">ติ๊กเพื่อเปิด/ปิดรายการในบทนี้ — ปิดแล้วข้อมูลที่กรอกไว้ยังอยู่ครบ เปิดกลับมาก็เห็นเหมือนเดิม</div>';
  h+=items.map(function(it,i){return itemRow(it,i);}).join('');
  h+='<div class="row" style="margin-top:10px"><span class="muted">เพิ่มรายการ:</span>'+
    '<button class="btn ghost sm" data-add="score">+ คะแนน</button>'+
    '<button class="btn ghost sm" data-add="status">+ ส่ง/ไม่ส่ง</button>'+
    '<button class="btn ghost sm" data-add="skill">+ ทักษะปฏิบัติ</button>'+
    '<button class="btn ghost sm" data-add="report">+ ส่งรายงาน (ไม่คิดคะแนน)</button></div>';
  h+='<div class="row" style="margin-top:12px"><button class="btn sm" data-isave>บันทึกรายการของบทนี้</button>'+
    '<button class="btn ghost sm" data-icancel>ยกเลิกการแก้ไข</button></div>';
  return h;
}
function labCard(l,i){
  var open=!!S.openLab[l.id],hasBase=(l.items||[]).some(function(it){return it.on&&isBase(it);});
  return '<div class="lab" data-lab="'+esc(l.id)+'">'+
    '<div class="row"><span class="idx">'+(hasBase||!l.items.some(function(it){return it.on;})?(i+1):'')+'</span>'+
    '<input class="in grow" style="min-width:150px" data-lf="name" value="'+esc(l.name)+'">'+
    '<button class="btn ghost sm" data-toggle>'+(open?'ซ่อนรายการประเมิน':'ปรับรายการประเมิน')+'</button>'+
    '<button class="btn icon" data-ldel title="ลบบท">ลบ</button></div>'+
    '<div class="muted" style="margin-top:6px">'+summaryLine(l.items)+'</div>'+
    (open?'<div class="ibox">'+itemsEditor(l.id)+'</div>':'')+
  '</div>';
}
function drawLabs(){
  var box=el('labList');
  if(!S.data.labs.length){box.innerHTML='<div class="muted center" style="padding:16px">ยังไม่มีบทปฏิบัติการ</div>';return;}
  box.innerHTML=S.data.labs.map(labCard).join('');
  box.onchange=function(e){
    var t=e.target,card=t.closest('[data-lab]');if(!card)return;
    var lid=card.getAttribute('data-lab');
    if(t.hasAttribute('data-lf')){
      var val=t.value;
      run('updateLab',S.pin,lid,'name',val).then(function(){toast('บันทึกแล้ว');var l=labById(lid);if(l)l.name=val;}).catch(function(er){toast(er.message,true);});
      return;
    }
    if(t.type==='checkbox'&&t.getAttribute('data-f')==='on'){
      var row=t.closest('[data-i]');if(!row)return;
      draftOf(lid)[+row.getAttribute('data-i')].on=t.checked;
      redrawBox(card,lid);
    }
  };
  box.oninput=function(e){
    var t=e.target;if(t.type==='checkbox')return;
    var f=t.getAttribute('data-f'),row=t.closest('[data-i]'),card=t.closest('[data-lab]');
    if(!f||!row||!card)return;
    var lid=card.getAttribute('data-lab'),it=draftOf(lid)[+row.getAttribute('data-i')];
    if(f==='max'||f==='pts')it[f]=Math.max(Number(t.value)||0,0);
    else it[f]=t.value;
  };
  box.onclick=function(e){
    var b=e.target.closest('button');if(!b)return;
    var card=b.closest('[data-lab]');if(!card)return;
    var lid=card.getAttribute('data-lab');
    if(b.hasAttribute('data-toggle')){S.openLab[lid]=!S.openLab[lid];drawLabs();return;}
    if(b.hasAttribute('data-ldel')){
      if(!confirm('ลบบทนี้และคะแนนที่เกี่ยวข้อง?'))return;
      busy(true);
      run('deleteLab',S.pin,lid).then(function(d){S.data=d;delete S.itemDraft[lid];S.curLab=(d.labs[0]||{}).id||null;busy(false);renderTeacher();}).catch(function(er){busy(false);toast(er.message,true);});
      return;
    }
    if(b.hasAttribute('data-add')){
      var k=b.getAttribute('data-add'),d=draftOf(lid);
      if(k==='score')d.push({id:newItemId(),type:'score',name:'รายการคะแนนใหม่',on:true,max:10,pts:0,group:''});
      else if(k==='status')d.push({id:newItemId(),type:'status',name:'รายการส่งใหม่',on:true,pts:0,group:''});
      else if(k==='skill')d.push({id:newItemId(),type:'score',name:'ทักษะปฏิบัติ',on:true,max:10,pts:5,group:'ทักษะปฏิบัติรายบุคคล'});
      else d.push({id:newItemId(),type:'status',name:'ส่งรายงานปฏิบัติการฉบับสมบูรณ์',on:true,pts:0,group:''});
      redrawBox(card,lid);return;
    }
    if(b.hasAttribute('data-idel')){
      var row=b.closest('[data-i]'),dd=draftOf(lid),idx=+row.getAttribute('data-i');
      if(!confirm('ลบรายการ “'+dd[idx].name+'” ออกจากบทนี้?\n(คะแนนที่เคยกรอกจะยังอยู่ในชีตซ่อน _Scores แต่จะไม่แสดงและไม่นับ ถ้าแค่ต้องการซ่อน ให้เอาติ๊กออกแทน)'))return;
      dd.splice(idx,1);redrawBox(card,lid);return;
    }
    if(b.hasAttribute('data-icancel')){delete S.itemDraft[lid];redrawBox(card,lid);return;}
    if(b.hasAttribute('data-isave')){
      var items=draftOf(lid);
      for(var i=0;i<items.length;i++){if(!String(items[i].name||'').trim()){toast('กรุณาตั้งชื่อให้ครบทุกรายการ',true);return;}}
      busy(true);
      run('updateLabItems',S.pin,lid,items).then(function(d){S.data=d;delete S.itemDraft[lid];busy(false);toast('บันทึกรายการประเมินแล้ว');drawLabs();}).catch(function(er){busy(false);toast(er.message,true);});
    }
  };
}
function redrawBox(card,lid){
  var ib=card.querySelector('.ibox');if(ib)ib.innerHTML=itemsEditor(lid);
}



/* --------- Summary --------- */
/* ============================== STUDENT =============================== */
function qb(label,pts,mx){return '<div class="b"><div style="opacity:.85">'+esc(label)+'</div><div style="font-weight:700">'+fmt(pts,2)+'<span style="opacity:.7;font-weight:400">/'+fmt(mx,2)+'</span></div></div>';}

/* ====================== เชื่อมต่อเซิร์ฟเวอร์ (Apps Script API) ====================== */
var API_URL=(function(){
  var c=(window.VIRO_CONFIG&&window.VIRO_CONFIG.api)||'',s='';
  try{s=localStorage.getItem('viro_api')||'';}catch(e){}
  return String(c||s).trim();
})();
function apiOk(u){return /^https:\/\/script\.google\.com\/(?:a\/macros\/[^\/]+|macros)\/s\/[\w-]+\/exec$/.test(u);}
// โหมดประหยัด: ปิดฉากหลัง 3 มิติ (เลือกเอง หรือเครื่องสเปกต่ำ)
function liteMode(){try{var v=localStorage.getItem('viro_lite');if(v==='1')return true;if(v==='0')return false;}catch(e){}return !!((navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2));}
if(liteMode())document.documentElement.classList.add('no3d');
function siteUrl(){return location.origin+location.pathname.replace(/index\.html$/,'');}
function run(fn){
  var args=[].slice.call(arguments,1);
  if(!API_URL)return Promise.reject(new Error('ยังไม่ได้ตั้งค่าลิงก์เซิร์ฟเวอร์ (ไฟล์ config.js)'));
  var ctl=typeof AbortController!=='undefined'?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort();},70000);
  return fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,args:args}),redirect:'follow',credentials:'omit',cache:'no-store',signal:ctl?ctl.signal:undefined})
    .then(function(r){return r.text();})
    .then(function(t){
      clearTimeout(to);var j;
      try{j=JSON.parse(t);}catch(e){
        throw new Error(/doPost|Script function not found/i.test(t)?'เซิร์ฟเวอร์ยังเป็นเวอร์ชันเก่า — ต้องวาง Code.gs ใหม่แล้ว Deploy เป็น New version':
          /accounts\.google\.com|ServiceLogin|sign in/i.test(t)?'เซิร์ฟเวอร์ยังไม่เปิดให้ใช้จากภายนอก — ตอน Deploy ต้องตั้ง Who has access เป็น Anyone':'เซิร์ฟเวอร์ตอบกลับไม่ถูกต้อง ลองใหม่อีกครั้ง');}
      if(!j||!j.ok)throw new Error((j&&j.error)||'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์');
      return j.data;})
    .catch(function(e){
      clearTimeout(to);
      if(e&&e.name==='AbortError')throw new Error('เซิร์ฟเวอร์ตอบช้าเกินไป ลองใหม่อีกครั้ง');
      if(e instanceof TypeError)throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ — ตรวจอินเทอร์เน็ต หรือการตั้งค่า Deploy (Who has access = Anyone)');
      throw e;});
}
var FIX_STEPS='วิธีแก้: เปิด Apps Script → วางโค้ดไฟล์ Code.gs ใหม่ทับทั้งไฟล์ → บันทึก → Deploy → Manage deployments → ปุ่มดินสอ → Version: New version → Deploy (ลิงก์เดิมใช้ต่อได้)';
function checkServer(){
  run('ping').then(function(p){
    var have={};(p.fns||[]).forEach(function(n){have[n]=1;});
    var miss=NEED_FNS.filter(function(n){return !have[n];}),b=document.getElementById('verwarn');if(!b)return;
    if(!miss.length){b.style.display='none';b.innerHTML='';return;}
    b.style.display='block';
    b.innerHTML='<b>Code.gs ฝั่งเซิร์ฟเวอร์ยังไม่ตรงกับหน้าเว็บนี้</b> — ยังไม่พบฟังก์ชัน: '+miss.map(function(n){return '<code>'+n+'</code>';}).join(' ')+
      '<br>ปุ่มที่ใช้ฟังก์ชันเหล่านี้จะบันทึกไม่ได้ (ข้อมูลเดิมไม่เสียหาย)<br>'+esc(FIX_STEPS);
  }).catch(function(){});
}
// หน้าตั้งค่าครั้งแรก (แสดงเมื่อ config.js ยังไม่ได้ใส่ลิงก์)
function renderSetup(){
  el('view').innerHTML='<div class="wrap wrap-sm" style="padding-top:48px"><div class="card"><h2 style="font-size:20px">ตั้งค่าการเชื่อมต่อ</h2>'+
    '<p class="muted" style="margin:8px 0 14px;line-height:1.7;font-size:14px">เว็บนี้ยังไม่ทราบลิงก์เซิร์ฟเวอร์ (Apps Script) วางลิงก์ที่ได้จากการ Deploy ที่ลงท้ายด้วย <span class="mono">/exec</span> ด้านล่าง เพื่อลองใช้งานบนเครื่องนี้ก่อน '+
    'ถ้าจะให้นิสิตทุกคนใช้ ให้แก้ไฟล์ <span class="mono">config.js</span> บน GitHub ตามคู่มือ</p>'+
    '<input id="apiIn" class="in" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"><div id="apiErr"></div>'+
    '<button id="apiGo" class="btn" style="margin-top:12px">บันทึกและเริ่มใช้งาน</button></div></div>';
  el('apiGo').onclick=function(){var u=el('apiIn').value.trim();
    if(!apiOk(u)){el('apiErr').innerHTML='<div class="err">ลิงก์ไม่ถูกต้อง ต้องขึ้นต้นด้วย https://script.google.com/ และลงท้ายด้วย /exec</div>';return;}
    try{localStorage.setItem('viro_api',u);}catch(e){}location.reload();};
}
// ลิงก์จาก QR หน้าห้อง: ?ck=<รหัสคาบ>
(function(){try{var m=/[?&]ck=([^&#]+)/.exec(location.search);if(m){S.ckLink=decodeURIComponent(m[1]).slice(0,40);history.replaceState(null,'',location.pathname+location.hash);}}catch(e){}})();

/* ====================== ยูทิลิตี้ใหม่ (รุ่น 2) ====================== */
function act(p,msg,cb){busy(true);return p.then(function(r){busy(false);if(msg)toast(msg);if(cb)cb(r);return r;}).catch(function(e){busy(false);toast((e&&e.message)||String(e),true);});}
function srun(fn){var a=[].slice.call(arguments,1);if(S.viewAs)return Promise.reject(new Error('โหมดดูเท่านั้น — แก้ไขข้อมูลแทนนิสิตไม่ได้'));return run.apply(null,[fn,S.cred.id,S.cred.pw].concat(a));}
function trun(fn){var a=[].slice.call(arguments,1);return run.apply(null,[fn,S.pin].concat(a));}
function initial(n){n=String(n||'').replace(/^(นางสาว|นาย|นาง|น\.ส\.|Mr\.?|Ms\.?|Mrs\.?)\s*/,'').trim();return n?Array.from(n)[0]:'?';}
function av(name,photo,cls){return '<span class="av '+(cls||'')+'">'+(photo?'<img alt="" src="'+esc(photo)+'">':esc(initial(name)))+'</span>';}
function tshort(a){a=String(a||'');return a.length>=16?a.slice(8,10)+'/'+a.slice(5,7)+' '+a.slice(11,16):a;}
function nl(s){return esc(s).replace(/\n/g,'<br>');}
function openModal(html,lock){closeModal();var m=document.createElement('div');m.className='modal';m.id='mdl';m.innerHTML='<div class="sheet">'+html+'</div>';if(!lock)m.addEventListener('mousedown',function(e){if(e.target===m)closeModal();});document.body.appendChild(m);return m;}
function closeModal(){var m=el('mdl');if(m)m.remove();}
function copyText(t){
  function fb(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('คัดลอกแล้ว');}catch(e){toast('คัดลอกไม่ได้ กรุณาเลือกข้อความแล้วคัดลอกเอง',true);}a.remove();}
  try{navigator.clipboard.writeText(t).then(function(){toast('คัดลอกแล้ว');},fb);}catch(e){fb();}
}
/* เลือกรูป -> ครอปกลางเป็นจัตุรัส 200px -> JPEG ขนาดเล็ก (เก็บในเซลล์ Sheet ได้) */
function pickPhoto(cb){
  var f=document.createElement('input');f.type='file';f.accept='image/*';
  f.onchange=function(){
    var file=f.files&&f.files[0];if(!file)return;
    if(!/^image\//.test(file.type)){toast('กรุณาเลือกไฟล์รูปภาพ',true);return;}
    var r=new FileReader();
    r.onload=function(){
      var im=new Image();
      im.onload=function(){
        var s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=200;
        var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,200,200);
        x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,200,200);
        var q=0.82,d=c.toDataURL('image/jpeg',q);
        while(d.length>38000&&q>0.3){q-=0.1;d=c.toDataURL('image/jpeg',q);}
        cb(d);
      };
      im.onerror=function(){toast('อ่านรูปนี้ไม่ได้ ลองเลือกรูปอื่น (JPG/PNG)',true);};
      im.src=r.result;
    };
    r.readAsDataURL(file);
  };
  f.click();
}
function appUrl(){return siteUrl();}
function statCell(k,v,warn){return '<div class="cell"'+(warn?' style="background:var(--warn-bg)"':'')+'><div class="k">'+esc(k)+'</div><div style="font-size:18px;font-weight:700;color:var(--violet-d)">'+esc(v)+'</div></div>';}

/* ====================== ตัวสร้าง QR Code (byte mode, ECC M) ====================== */
var QR=(function(){
  var ECW=[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
  var NB=[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
  function rawMods(v){var r=(16*v+128)*v+64;if(v>=2){var n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36;}return r;}
  function dataCw(v){return Math.floor(rawMods(v)/8)-ECW[v]*NB[v];}
  function mul(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z;}
  function rsDiv(data,deg){
    var g=[];for(var i=0;i<deg-1;i++)g.push(0);g.push(1);var root=1;
    for(i=0;i<deg;i++){for(var j=0;j<g.length;j++){g[j]=mul(g[j],root);if(j+1<g.length)g[j]^=g[j+1];}root=mul(root,2);}
    var res=g.map(function(){return 0;});
    data.forEach(function(b){var f=b^res.shift();res.push(0);g.forEach(function(c,k){res[k]^=mul(c,f);});});
    return res;
  }
  function utf8(s){var o=[];unescape(encodeURIComponent(s)).split('').forEach(function(c){o.push(c.charCodeAt(0));});return o;}
  function encode(text){
    var bytes=utf8(text),v,i;
    for(v=1;v<=40;v++){var cc=v<10?8:16;if(4+cc+bytes.length*8<=dataCw(v)*8)break;}
    if(v>40)throw new Error('ลิงก์ยาวเกินไปสำหรับ QR');
    var bits=[];function put(val,n){for(var k=n-1;k>=0;k--)bits.push((val>>>k)&1);}
    put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(function(b){put(b,8);});
    var cap=dataCw(v)*8;put(0,Math.min(4,cap-bits.length));put(0,(8-bits.length%8)%8);
    for(var pad=0xEC;bits.length<cap;pad^=0xEC^0x11)put(pad,8);
    var data=[];for(i=0;i<bits.length;i+=8){var b=0;for(var k=0;k<8;k++)b=(b<<1)|bits[i+k];data.push(b);}
    var nb=NB[v],ec=ECW[v],raw=Math.floor(rawMods(v)/8),sh=nb-raw%nb,sl=Math.floor(raw/nb),blocks=[],off=0;
    for(i=0;i<nb;i++){var dl=sl-ec+(i<sh?0:1),d=data.slice(off,off+dl);off+=dl;var r=rsDiv(d,ec);if(i<sh)d.push(0);blocks.push(d.concat(r));}
    var out=[];for(i=0;i<blocks[0].length;i++)blocks.forEach(function(bl,j){if(i!==sl-ec||j>=sh)out.push(bl[i]);});
    return {v:v,cw:out};
  }
  function build(text){
    var e=encode(text),v=e.v,n=v*4+17,M=[],F=[],i,j;
    for(i=0;i<n;i++){M.push([]);F.push([]);for(j=0;j<n;j++){M[i].push(false);F[i].push(false);}}
    function set(x,y,d){if(x>=0&&x<n&&y>=0&&y<n){M[y][x]=d;F[y][x]=true;}}
    for(i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
    function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4);}}
    finder(3,3);finder(n-4,3);finder(3,n-4);
    var al=[];if(v>1){var na=Math.floor(v/7)+2,st=v===32?26:Math.ceil((v*4+4)/(na*2-2))*2;al=[6];for(var p=n-7;al.length<na;p-=st)al.splice(1,0,p);}
    al.forEach(function(a,ia){al.forEach(function(b,ib){if((ia===0&&ib===0)||(ia===0&&ib===al.length-1)||(ia===al.length-1&&ib===0))return;
      for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)set(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);});});
    function fmt(mask){
      var d=(0<<3)|mask,r=d;for(var k=0;k<10;k++)r=(r<<1)^((r>>>9)*0x537);
      var bits=((d<<10)|r)^0x5412;function g(k){return ((bits>>>k)&1)!==0;}
      for(var k=0;k<=5;k++)set(8,k,g(k));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(k=9;k<15;k++)set(14-k,8,g(k));
      for(k=0;k<8;k++)set(n-1-k,8,g(k));for(k=8;k<15;k++)set(8,n-15+k,g(k));set(8,n-8,true);
    }
    fmt(0);
    if(v>=7){var r=v;for(i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);var vb=(v<<12)|r;
      for(i=0;i<18;i++){var bt=((vb>>>i)&1)!==0,a=n-11+i%3,b=Math.floor(i/3);set(a,b,bt);set(b,a,bt);}}
    var bi=0,total=e.cw.length*8;
    for(var right=n-1;right>=1;right-=2){if(right===6)right=5;
      for(var vert=0;vert<n;vert++)for(j=0;j<2;j++){var x=right-j,up=((right+1)&2)===0,y=up?n-1-vert:vert;
        if(!F[y][x]&&bi<total){M[y][x]=((e.cw[bi>>>3]>>>(7-(bi&7)))&1)!==0;bi++;}}}
    function masked(mask){
      var C=M.map(function(r,y){return r.map(function(c,x){if(F[y][x])return c;var inv;
        switch(mask){case 0:inv=(x+y)%2===0;break;case 1:inv=y%2===0;break;case 2:inv=x%3===0;break;case 3:inv=(x+y)%3===0;break;
          case 4:inv=(Math.floor(x/3)+Math.floor(y/2))%2===0;break;case 5:inv=x*y%2+x*y%3===0;break;case 6:inv=(x*y%2+x*y%3)%2===0;break;default:inv=((x+y)%2+x*y%3)%2===0;}
        return c!==inv;});});
      return C;
    }
    function penalty(C){
      var s=0,k,x,y;
      function runs(get){for(var a=0;a<n;a++){var run=1;for(var b=1;b<n;b++){if(get(a,b)===get(a,b-1)){run++;}else{if(run>=5)s+=run-2;run=1;}}if(run>=5)s+=run-2;}}
      runs(function(a,b){return C[a][b];});runs(function(a,b){return C[b][a];});
      for(y=0;y<n-1;y++)for(x=0;x<n-1;x++){var c=C[y][x];if(c===C[y][x+1]&&c===C[y+1][x]&&c===C[y+1][x+1])s+=3;}
      var pat=[1,0,1,1,1,0,1,0,0,0,0],pr=[0,0,0,0,1,0,1,1,1,0,1];
      function fin(get){for(var a=0;a<n;a++)for(var b=0;b<=n-11;b++){var m1=true,m2=true;for(k=0;k<11;k++){var q=get(a,b+k)?1:0;if(q!==pat[k])m1=false;if(q!==pr[k])m2=false;}if(m1||m2)s+=40;}}
      fin(function(a,b){return C[a][b];});fin(function(a,b){return C[b][a];});
      var dark=0;C.forEach(function(r){r.forEach(function(c){if(c)dark++;});});
      s+=Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10;return s;
    }
    var best=0,bp=1e9,bc=null;
    for(var mk=0;mk<8;mk++){var C=masked(mk);fmt(mk);
      // เขียนบิตรูปแบบลงใน C (fmt เขียนลง M/F) -> ผสมกลับ
      var C2=C.map(function(r,y){return r.map(function(c,x){return F[y][x]?M[y][x]:c;});});
      var pn=penalty(C2);if(pn<bp){bp=pn;best=mk;bc=C2;}}
    return bc;
  }
  function draw(text,px){
    var m=build(text),q=4,n=m.length,s=Math.max(2,Math.floor(px/(n+q*2))),c=document.createElement('canvas');
    c.width=c.height=(n+q*2)*s;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#111';
    for(var y=0;y<n;y++)for(var k=0;k<n;k++)if(m[y][k])x.fillRect((k+q)*s,(y+q)*s,s,s);
    return c;
  }
  return {matrix:build,draw:draw};
})();

/* ===================== ไวรัสแบบต่าง ๆ (วาดด้วย SVG ใน JS) ===================== */
var VID=0;
var VKINDS=[
  {k:'phage',n:'แบคเทอริโอเฟจ',a:'#4a9fe8',b:'#a5d4ff'},
  {k:'corona',n:'โคโรนาไวรัส',a:'#f0705a',b:'#ffb8a8'},
  {k:'icosa',n:'ไวรัสทรงยี่สิบหน้า',a:'#8c7bf5',b:'#c9c0ff'},
  {k:'helix',n:'ไวรัสรูปกระสุน',a:'#f2a33a',b:'#ffd98f'},
  {k:'flu',n:'อินฟลูเอนซา',a:'#1cab9d',b:'#92e4d9'},
  {k:'hiv',n:'เรโทรไวรัส',a:'#ee70af',b:'#ffb9d8'}
];
function vPt(cx,cy,r,t){return [cx+Math.cos(t)*r,cy+Math.sin(t)*r];}
function vF(n){return (Math.round(n*10)/10).toString();}
function vDefs(i,a,b){
  return '<defs><radialGradient id="'+i+'g" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></radialGradient>'+
    '<radialGradient id="'+i+'h"><stop offset="0" stop-color="'+b+'" stop-opacity=".5"/><stop offset="1" stop-color="'+a+'" stop-opacity="0"/></radialGradient></defs>';
}
function vSpikes(cx,cy,r1,r2,n,col,w,knob,off){
  var s='';
  for(var k=0;k<n;k++){var t=k/n*Math.PI*2+(off||0),p=vPt(cx,cy,r1,t),q=vPt(cx,cy,r2,t);
    s+='<line x1="'+vF(p[0])+'" y1="'+vF(p[1])+'" x2="'+vF(q[0])+'" y2="'+vF(q[1])+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>';
    if(knob)s+='<circle cx="'+vF(q[0])+'" cy="'+vF(q[1])+'" r="'+knob+'" fill="'+col+'"/>';}
  return s;
}
function vBody(kind,i,a,b){
  var s='<circle cx="100" cy="100" r="98" fill="url(#'+i+'h)"/>',k,t,p,q;
  if(kind==='corona'){
    s+=vSpikes(100,100,54,76,22,b,4.5,8,0)+'<circle cx="100" cy="100" r="58" fill="url(#'+i+'g)"/>'+
      '<circle cx="82" cy="84" r="9" fill="#fff" opacity=".12"/><circle cx="118" cy="116" r="5" fill="#fff" opacity=".1"/>';
  }else if(kind==='icosa'){
    var hx=[];for(k=0;k<6;k++)hx.push(vPt(100,100,62,k*Math.PI/3+Math.PI/6));
    var hs=hx.map(function(h){return vF(h[0])+','+vF(h[1]);}).join(' ');
    for(k=0;k<6;k++){p=vPt(100,100,62,k*Math.PI/3+Math.PI/6);q=vPt(100,100,86,k*Math.PI/3+Math.PI/6);
      s+='<line x1="'+vF(p[0])+'" y1="'+vF(p[1])+'" x2="'+vF(q[0])+'" y2="'+vF(q[1])+'" stroke="'+b+'" stroke-width="3"/><circle cx="'+vF(q[0])+'" cy="'+vF(q[1])+'" r="7" fill="'+b+'"/>';}
    s+='<polygon points="'+hs+'" fill="url(#'+i+'g)" stroke="'+b+'" stroke-width="2" stroke-linejoin="round"/>';
    var inner=hx.map(function(h){return vF(100+(h[0]-100)*.5)+','+vF(100+(h[1]-100)*.5);}).join(' ');
    s+='<polygon points="'+inner+'" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>';
    for(k=0;k<6;k++)s+='<line x1="'+vF(hx[k][0])+'" y1="'+vF(hx[k][1])+'" x2="'+vF(100+(hx[k][0]-100)*.5)+'" y2="'+vF(100+(hx[k][1]-100)*.5)+'" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>';
  }else if(kind==='flu'){
    for(k=0;k<26;k++){t=k/26*Math.PI*2;p=vPt(100,100,56,t);
      if(k%3===0){q=vPt(100,100,82,t);s+='<line x1="'+vF(p[0])+'" y1="'+vF(p[1])+'" x2="'+vF(q[0])+'" y2="'+vF(q[1])+'" stroke="'+b+'" stroke-width="3.2" stroke-linecap="round"/><circle cx="'+vF(q[0])+'" cy="'+vF(q[1])+'" r="5.5" fill="'+b+'"/>';}
      else{q=vPt(100,100,74,t);s+='<line x1="'+vF(p[0])+'" y1="'+vF(p[1])+'" x2="'+vF(q[0])+'" y2="'+vF(q[1])+'" stroke="'+b+'" stroke-width="6" stroke-linecap="round"/>';}}
    s+='<circle cx="100" cy="100" r="58" fill="url(#'+i+'g)"/>';
    for(k=0;k<7;k++){t=k/7*Math.PI*2+.3;p=vPt(100,100,24,t);s+='<ellipse cx="'+vF(p[0])+'" cy="'+vF(p[1])+'" rx="5" ry="17" transform="rotate('+vF(t*57.3+90)+' '+vF(p[0])+' '+vF(p[1])+')" fill="#fff" fill-opacity=".38"/>';}
  }else if(kind==='hiv'){
    for(k=0;k<14;k++){t=k/14*Math.PI*2+.2;p=vPt(100,100,58,t);q=vPt(100,100,72,t);
      s+='<line x1="'+vF(p[0])+'" y1="'+vF(p[1])+'" x2="'+vF(q[0])+'" y2="'+vF(q[1])+'" stroke="'+b+'" stroke-width="3"/>';
      for(var j=0;j<3;j++){var u=vPt(q[0],q[1],6,t+j*2.094+.5);s+='<circle cx="'+vF(u[0])+'" cy="'+vF(u[1])+'" r="4.6" fill="'+b+'"/>';}}
    s+='<circle cx="100" cy="100" r="60" fill="url(#'+i+'g)"/><polygon points="78,84 122,78 112,124 96,128" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M88 96c8-8 14 8 22 0M90 110c8-8 12 6 20-1" fill="none" stroke="'+b+'" stroke-width="3" stroke-linecap="round"/>';
  }else if(kind==='helix'){
    s+='<g transform="rotate(-38 100 100)">';
    for(k=0;k<9;k++){var x=50+k*11;s+='<line x1="'+x+'" y1="62" x2="'+x+'" y2="46" stroke="'+b+'" stroke-width="4" stroke-linecap="round"/><circle cx="'+x+'" cy="44" r="4.4" fill="'+b+'"/>'+
      '<line x1="'+x+'" y1="138" x2="'+x+'" y2="154" stroke="'+b+'" stroke-width="4" stroke-linecap="round"/><circle cx="'+x+'" cy="156" r="4.4" fill="'+b+'"/>';}
    s+='<path d="M44 62H138A38 38 0 0 1 138 138H44Z" fill="url(#'+i+'g)"/>';
    var d='M52 100';for(k=0;k<4;k++)d+='q5.5 -26 11 0t11 0';
    s+='<path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3.2" stroke-linecap="round"/>'+
      '<path d="M52 82h86M52 118h86" stroke="#fff" stroke-opacity=".18" stroke-width="3"/></g>';
  }else{ // phage T4
    s='<circle cx="100" cy="100" r="98" fill="url(#'+i+'h)"/>';
    var hd='100,22 132,40 132,76 100,94 68,76 68,40';
    s+='<polygon points="'+hd+'" fill="url(#'+i+'g)" stroke="'+b+'" stroke-width="2.5" stroke-linejoin="round"/>'+
      '<polyline points="100,22 100,94 68,40 132,76 68,76 132,40" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>'+
      '<rect x="90" y="94" width="20" height="9" rx="3" fill="'+b+'"/>';
    for(k=0;k<7;k++)s+='<rect x="92" y="'+(105+k*9)+'" width="16" height="7" rx="2.5" fill="url(#'+i+'g)" stroke="'+b+'" stroke-opacity=".6"/>';
    s+='<polygon points="86,170 114,170 120,180 80,180" fill="'+b+'"/>';
    var L=[[80,180,52,196],[84,181,66,198],[116,181,134,198],[120,180,148,196],[92,181,86,199],[108,181,114,199]];
    L.forEach(function(l){s+='<polyline points="'+l[0]+','+l[1]+' '+(l[0]+(l[2]-l[0])*.4)+','+(l[1]+4)+' '+l[2]+','+l[3]+'" fill="none" stroke="'+b+'" stroke-width="3" stroke-linecap="round"/>';});
  }
  return s;
}
function virusSvg(kind,size,pal){
  var d=VKINDS.filter(function(x){return x.k===kind;})[0]||VKINDS[0],i='v'+(++VID),a=(pal&&pal[0])||d.a,b=(pal&&pal[1])||d.b;
  return '<svg viewBox="0 0 200 200" width="'+size+'" height="'+size+'" aria-hidden="true" focusable="false">'+vDefs(i,a,b)+vBody(d.k,i,a,b)+'</svg>';
}
function virusAt(i){return VKINDS[((i%VKINDS.length)+VKINDS.length)%VKINDS.length];}
// ฉากหลังเป็นภาพ 3 มิติ (canvas) แล้ว จึงไม่ต้องวาด SVG ซ้ำ
function virusBg(){return '';}
function ic(n){
  var P={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    list:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
    chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    game:'<path d="M12 3l2.2 5.3 5.8.5-4.4 3.8 1.4 5.6L12 15l-5 3.2 1.4-5.6L4 8.8l5.8-.5z"/>',
    more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    pin:'<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.4-5 7-5s6.2 1.5 7 5M16 5a3.5 3.5 0 0 1 0 7M18 15c2.2.6 3.6 2 4 5"/>',
    file:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    sum:'<path d="M5 4h14l-7 8 7 8H5"/>',
    send:'<path d="M3 11l18-8-8 18-2-8z"/>',
    tool:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.5 2.5 0 0 1-4-4l9-9z"/>',
    book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    quiz:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4h6v3H9zM8.5 13.5l2.2 2.2 4.8-4.8"/>'};
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[n]||'')+'</svg>';
}

/* ===================== วันที่ / คำนวณคะแนน / ตำแหน่ง / กล้อง ===================== */
var TH_M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
var TH_D=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
function p2(n){return (n<10?'0':'')+n;}
function bkk(){var n=new Date();return new Date(n.getTime()+(n.getTimezoneOffset()+420)*60000);}
function todayYmd(){var d=bkk();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());}
function ymdParts(s){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?{y:+m[1],m:+m[2],d:+m[3]}:null;}
function dayNum(s){var p=ymdParts(s);return p?Date.UTC(p.y,p.m-1,p.d)/86400000:null;}
function diffDays(s){var a=dayNum(s),b=dayNum(todayYmd());return a==null?null:a-b;}
function thShort(s){var p=ymdParts(s);return p?p.d+' '+TH_M[p.m-1]:'';}
function thWd(s){var p=ymdParts(s);return p?TH_D[new Date(Date.UTC(p.y,p.m-1,p.d)).getUTCDay()]:'';}
function thFull(s){var p=ymdParts(s);return p?thWd(s)+'ที่ '+p.d+' '+TH_M[p.m-1]+' '+(p.y+543):'';}
function countdown(s){var d=diffDays(s);return d==null?'':d===0?'วันนี้':d===1?'พรุ่งนี้':d>0?'อีก '+d+' วัน':'ผ่านมา '+(-d)+' วัน';}
function clock(a){a=String(a||'');return a.length>=16?a.slice(11,16):'';}
var KIND_TH={intro:'ปฐมนิเทศ',lab:'ปฏิบัติการ',lec:'บรรยาย',mid:'สอบกลางภาค',fin:'สอบปลายภาค',extra:'คะแนนอื่น'};
function labShort(l){var n=String(l.name||'');var i=n.indexOf(':');return i>0&&i<22?n.slice(0,i):n;}
function labRest(l){var n=String(l.name||''),i=n.indexOf(':');return i>0&&i<22?n.slice(i+1).trim():'';}

// ต้องตรงกับ computeStudent_ ใน Code.gs (เช็คชื่อบรรยายแยกจากปฏิบัติการ)
function computeFor(rec,sc){
  var labs=S.data.labs,w=S.data.weights,pts=S.data.points;
  var aR=0,aD=0,lR=0,lD=0,qR=0,qD=0,wR=0,wD=0,hR=0,hD=0,g={},t={};
  labs.forEach(function(l){
    var r=(rec&&rec[l.id])||{},x=(sc&&sc[l.id])||{};
    (l.items||[]).forEach(function(it){
      if(!it.on)return;
      var ty=it.type;
      if(ty==='attend'){var got=0;if(r.attend==='present')got=pts.presence;else if(r.attend==='late')got=pts.late;
        if(l.kind==='lec'){lD+=pts.presence;lR+=got;}else{aD+=pts.presence;aR+=got;}}
      else if(ty==='quiz'){qD+=Number(it.max)||0;qR+=Number(r.quiz)||0;}
      else if(ty==='worksheet'){wD++;if(r.worksheet==='sign')wR++;}
      else if(ty==='honesty'){hD++;if(r.honesty==='sign')hR++;}
      else{
        var p=Number(it.pts)||0,val=x[it.id];
        if(p>0){
          var gn=it.group||'อื่น ๆ';
          g[gn]=g[gn]||{got:0,pts:0};
          g[gn].pts+=p;
          if(ty==='score'){var m=Number(it.max)||0;if(m>0&&hasVal(val))g[gn].got+=Math.min(Math.max(Number(val)||0,0)/m,1)*p;}
          else if(val==='sign')g[gn].got+=p;
        }else if(ty==='status'){
          var tn=it.name||'รายการ';
          t[tn]=t[tn]||{got:0,den:0};
          t[tn].den++;if(val==='sign')t[tn].got++;
        }
      }
    });
  });
  function part(raw,den,wt){return {raw:raw,den:den,pts:den?raw/den*wt:0,max:den?wt:0};}
  var att=part(aR,aD,w.attendance),lec=part(lR,lD,w.attendanceLec||0),quiz=part(qR,qD,w.quiz),ws=part(wR,wD,w.worksheet),hon=part(hR,hD,w.honesty);
  var fin=att.pts+lec.pts+quiz.pts+ws.pts+hon.pts,mx=att.max+lec.max+quiz.max+ws.max+hon.max;
  Object.keys(g).forEach(function(k){fin+=g[k].got;mx+=g[k].pts;});
  return {att:att,lec:lec,quiz:quiz,ws:ws,hon:hon,groups:g,track:t,final:fin,max:mx};
}
function cats(c){
  var o=[];
  if(c.att.max)o.push({k:'เข้าเรียนปฏิบัติ',p:c.att.pts,m:c.att.max});
  if(c.lec&&c.lec.max)o.push({k:'เข้าเรียนบรรยาย',p:c.lec.pts,m:c.lec.max});
  if(c.quiz.max)o.push({k:'Quiz',p:c.quiz.pts,m:c.quiz.max});
  if(c.ws.max)o.push({k:'ใบงาน',p:c.ws.pts,m:c.ws.max});
  if(c.hon.max)o.push({k:'ซื่อสัตย์',p:c.hon.pts,m:c.hon.max});
  groupNames().forEach(function(n){var gg=c.groups[n]||{got:0,pts:0};o.push({k:n,p:gg.got,m:gg.pts});});
  return o;
}
function x3(){return (S.data&&S.data.extra&&S.data.extra.x3)||(S.data&&S.data.x3)||{};}
function absLimits(){return x3().abs||{lab:4,lec:3};}
function missCount(rec){
  var h=x3().held||{},m={lab:0,lec:0};
  S.data.labs.forEach(function(l){
    if(!h[l.id]||!(l.items||[]).some(function(i){return i.type==='attend'&&i.on;}))return;
    var a=((rec||{})[l.id]||{}).attend;
    if(a!=='present'){if(l.kind==='lec')m.lec++;else m.lab++;}
  });
  return m;
}
function gradeOf(x){var t=[[80,'A'],[75,'B+'],[70,'B'],[60,'C+'],[50,'C'],[45,'D+'],[40,'D']];for(var i=0;i<t.length;i++)if(x>=t[i][0])return t[i][1];return 'F';}


/* ---- ตำแหน่ง / กล้อง / รหัสอุปกรณ์ ---- */
function getPos(ok,bad){
  if(!navigator.geolocation){bad('เบราว์เซอร์นี้อ่านตำแหน่งไม่ได้ ลองเปิดด้วย Chrome หรือ Safari');return;}
  navigator.geolocation.getCurrentPosition(function(p){ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy});},function(e){
    bad(e.code===1?'ยังไม่ได้อนุญาตให้อ่านตำแหน่ง: เปิดสิทธิ์ตำแหน่งให้เบราว์เซอร์และหน้าเว็บนี้ แล้วลองใหม่':e.code===3?'อ่านตำแหน่งนานเกินไป ลองออกไปที่โล่งหรือเปิด GPS แล้วลองใหม่':'อ่านตำแหน่งไม่สำเร็จ ลองเปิด GPS แล้วลองใหม่');
  },{enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
function devId(){try{var k=localStorage.getItem('vdev');if(!k){k='d'+Math.random().toString(36).slice(2,12)+Date.now().toString(36);localStorage.setItem('vdev',k);}return k;}catch(e){return '';}}
function capturePhoto(cb){
  var f=document.createElement('input');f.type='file';f.accept='image/*';f.setAttribute('capture','user');
  f.onchange=function(){
    var file=f.files&&f.files[0];if(!file)return;
    var r=new FileReader();
    r.onload=function(){
      var im=new Image();
      im.onload=function(){
        var k=Math.min(1,360/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        var q=0.7,d=c.toDataURL('image/jpeg',q);
        while(d.length>43000&&q>0.25){q-=0.08;d=c.toDataURL('image/jpeg',q);}
        cb(d);
      };
      im.onerror=function(){toast('อ่านรูปนี้ไม่ได้ ลองถ่ายใหม่',true);};
      im.src=r.result;
    };
    r.readAsDataURL(file);
  };
  f.click();
}
function meters(m){m=Number(m);return isNaN(m)?'':m>=1000?(m/1000).toFixed(1)+' กม.':Math.round(m)+' ม.';}
function attLabel(a){return a==='present'?'มาเรียน':a==='late'?'สาย (นับเป็นขาด)':a==='absent'?'ขาด':'';}

/* ====================== QR / ติดตั้งเป็นแอป ====================== */
function installGuide(){
  function d(t,h,o){return '<details style="margin-top:8px"'+(o?' open':'')+'><summary style="cursor:pointer;font-weight:600">'+t+'</summary><div class="muted" style="margin-top:6px;line-height:1.7">'+h+'</div></details>';}
  return '<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:12px"><div style="font-weight:700">ติดตั้งเป็นแอปบนหน้าจอโฮม</div>'+
    d('iPhone / iPad (Safari)','1) เปิดลิงก์นี้ด้วย <b>Safari</b><br>2) แตะปุ่ม <b>แชร์</b> (สี่เหลี่ยมมีลูกศรชี้ขึ้น)<br>3) เลื่อนเลือก <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วแตะ <b>เพิ่ม</b><br>จากนั้นเปิดจากไอคอนบนหน้าจอโฮมได้เลย',true)+
    d('Android (Chrome)','1) เปิดลิงก์ด้วย <b>Chrome</b><br>2) แตะเมนู <b>&#8942;</b> มุมขวาบน<br>3) เลือก <b>ติดตั้งแอป</b> หรือ <b>เพิ่มลงในหน้าจอหลัก</b>')+
    d('คอมพิวเตอร์ (Chrome / Edge)','แถบที่อยู่จะมีไอคอน <b>ติดตั้ง</b> ทางขวา หรือเมนู &#8942; &rarr; <b>ส่ง บันทึก และแชร์</b> &rarr; <b>ติดตั้งหน้านี้เป็นแอป</b>')+
    '<div class="muted" style="margin-top:10px;font-size:12px">หมายเหตุ: ติดตั้งแล้วจะเปิดแบบเต็มจอเหมือนแอป มีไอคอนของวิชา ต้องมีอินเทอร์เน็ตตอนใช้งาน (ไม่ใช่แอปออฟไลน์)</div></div>';
}
function showAppQR(){
  var u=appUrl(),isT=false,h='<div class="row" style="justify-content:space-between"><h3 style="font-size:16px">QR Code เข้าระบบ</h3><button id="qX" class="btn ghost sm">ปิด</button></div>';
  if(u)h+='<div class="center" style="margin-top:10px"><div id="qrBox"></div><div class="mono" style="word-break:break-all;margin:8px 0">'+esc(u)+'</div><div class="row" style="justify-content:center"><button id="qCopy" class="btn ghost sm">คัดลอกลิงก์</button></div><div class="muted" style="margin-top:6px">บนมือถือ: กดค้างที่ภาพ QR เพื่อบันทึก/แชร์ · บนคอมพิวเตอร์: คลิกขวา &rarr; บันทึกรูปภาพ</div></div>';
  else h+='<div class="callout warn" style="margin-top:10px">ระบบยังไม่ทราบลิงก์ของเว็บแอป'+(isT?' — วางลิงก์ที่ได้จาก Deploy (ขึ้นต้น https://script.google.com/…/exec) ด้านล่างแล้วกดบันทึก':' กรุณาแจ้งอาจารย์')+'</div>';
  if(isT)h+='<div class="row" style="margin-top:10px"><input id="qUrl" class="in grow" placeholder="https://script.google.com/…/exec" value="'+esc(u)+'"><button id="qSave" class="btn sm">บันทึกลิงก์</button></div>';
  h+=installGuide();
  h+='<div class="row" style="margin-top:14px;justify-content:space-between"><span class="muted">ฉากหลัง 3 มิติ'+(liteMode()?' (ปิดอยู่)':'')+'</span><button id="qLite" class="btn ghost sm">'+(liteMode()?'เปิดใช้งาน':'ปิดเพื่อประหยัดแบตเตอรี่')+'</button></div>';
  openModal(h);
  el('qLite').onclick=function(){try{localStorage.setItem('viro_lite',liteMode()?'0':'1');}catch(e){}location.reload();};
  el('qX').onclick=closeModal;
  if(u){try{var c=QR.draw(u,300),im=new Image();im.alt='QR Code';im.src=c.toDataURL('image/png');im.style.cssText='width:260px;max-width:80%;border:1px solid var(--line);border-radius:12px';el('qrBox').appendChild(im);}catch(e){el('qrBox').innerHTML='<div class="err">สร้าง QR ไม่สำเร็จ: '+esc(e.message)+'</div>';}
    el('qCopy').onclick=function(){copyText(u);};}
  if(isT)el('qSave').onclick=function(){act(trun('admSetAppUrl',el('qUrl').value),'บันทึกลิงก์แล้ว',function(r){S.boot.appUrl=r;closeModal();showAppQR();});};
}

/* ============================== LOGIN ================================= */
function renderLogin(tab){
  document.body.classList.remove('dense');tab=tab||'student';var c=S.boot.course,en=c.name==='ไวรัสวิทยา'?'Virology':'';
  el('view').innerHTML=virusBg()+
  '<div class="login"><div class="head"><h1 class="t1">'+esc(c.name)+'</h1>'+(en?'<div class="t2">'+en+'</div>':'')+
    '<p>เช็คชื่อเข้าเรียน ดูคะแนน และทบทวนก่อนสอบ ได้ในที่เดียว</p>'+
    '<div class="art"><span class="vfloat" style="animation-duration:30s">'+virusSvg('phage',92)+'</span><span class="vfloat" style="animation-duration:40s;animation-delay:-9s">'+virusSvg('flu',70)+'</span><span class="vfloat" style="animation-duration:34s;animation-delay:-17s">'+virusSvg('hiv',58)+'</span></div></div>'+
    '<div class="panel">'+(S.ckLink?'<div class="callout info" style="margin-bottom:12px">เข้าสู่ระบบเพื่อเช็คชื่อเข้าเรียน</div>':'')+'<div class="muted" style="margin:0 2px 12px">'+esc(c.group)+' ปีการศึกษา '+esc(c.year)+'</div><div class="seg"><button id="tS" class="'+(tab==='student'?'active':'')+'">นิสิต</button><button id="tT" class="'+(tab==='teacher'?'active':'')+'">อาจารย์</button></div>'+
    '<div style="padding:16px 2px 4px">'+
      (tab==='student'?'<label class="fld" style="margin-bottom:12px"><span class="l">รหัสนิสิต</span><input id="sid" class="in" inputmode="numeric" autocomplete="username" placeholder="เช่น 67030053"></label>':'')+
      '<label class="fld"><span class="l">'+(tab==='teacher'?'รหัสอาจารย์':'รหัสผ่าน')+'</span><input id="pin" class="in" type="password" autocomplete="current-password" placeholder="รหัสผ่าน"></label>'+
      '<div id="loginErr"></div><button id="go" class="btn" style="width:100%;margin-top:14px;padding:12px">เข้าสู่ระบบ</button>'+
      (tab==='student'?'<div class="muted" style="margin-top:12px">ลืมรหัสผ่าน? แจ้งอาจารย์ให้รีเซ็ต รหัสผ่านจะกลับเป็นรหัสนิสิต และตั้งใหม่ได้ทันที</div>':'')+
    '</div><div style="margin-top:12px"><button id="lq" class="btn ghost sm">QR Code และติดตั้งเป็นแอป</button></div></div></div>';
  el('tS').onclick=function(){renderLogin('student');};el('tT').onclick=function(){renderLogin('teacher');};
  el('go').onclick=function(){doLogin(tab);};el('lq').onclick=showAppQR;
  el('pin').addEventListener('keydown',function(e){if(e.key==='Enter')doLogin(tab);});
  if(el('sid'))el('sid').addEventListener('keydown',function(e){if(e.key==='Enter')el('pin').focus();});
}
function doLogin(tab){
  var pin=el('pin').value;el('loginErr').innerHTML='';busy(true);
  function fail(e){busy(false);el('loginErr').innerHTML='<div class="err">'+esc(e.message)+'</div>';}
  if(tab==='teacher'){
    run('teacherLogin',pin).then(function(d){S.role='teacher';S.pin=pin;S.data=d;S.curLab=pickLabId(d.labs);S.tab='checkin';busy(false);renderTeacher();}).catch(fail);
  }else{
    var sid=String(el('sid').value).trim();pin=pin.trim();
    run('studentLogin',sid,pin).then(function(d){S.role='student';S.cred={id:sid,pw:pin};S.data=d;S.stab=S.ckLink?'checkin':'home';S.ckLink=null;busy(false);renderStudent();stuWelcome();}).catch(fail);
  }
}
function logout(){closeModal();S={role:null,pin:null,cred:null,data:null,tab:'checkin',stab:'home',curLab:null,boot:S.boot,itemDraft:{},openLab:{},ph:{},gph:{},viewAs:false,ck:{},rv:{home:null,play:null}};renderLogin();}
// คาบที่ควรเปิดเป็นค่าเริ่มต้น: วันนี้ > คาบถัดไป > คาบสุดท้ายที่ผ่านมา
function pickLabId(labs){
  var t=todayYmd(),L=labs.filter(function(l){return l.date&&l.kind!=='lec'&&l.kind!=='extra';}).sort(function(a,b){return a.date<b.date?-1:1;});
  var x=L.filter(function(l){return l.date>=t;})[0]||L[L.length-1]||labs[0];return x?x.id:null;
}


/* ======================= เข้าครั้งแรก / เปลี่ยนรหัส / อีเมล ======================= */
function stuWelcome(){var p=S.data.extra.profile;if(p.must){pwModal(true);return;}if(!p.email&&!S.emailAsked){S.emailAsked=true;emailModal();}}
function pwModal(forced){
  openModal('<h3 style="font-size:16px">'+(forced?'ตั้งรหัสผ่านใหม่':'เปลี่ยนรหัสผ่าน')+'</h3>'+
    (forced?'<div class="callout warn" style="margin:10px 0">อาจารย์รีเซ็ตรหัสผ่านให้คุณ กรุณาตั้งรหัสผ่านใหม่ก่อนใช้งานต่อ</div>':'')+
    (forced?'':'<label class="fld" style="margin-top:10px"><span class="l">รหัสผ่านปัจจุบัน</span><input id="pw0" class="in" type="password" autocomplete="current-password"></label>')+
    '<label class="fld" style="margin-top:10px"><span class="l">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร ห้ามเป็นรหัสนิสิต)</span><input id="pw1" class="in" type="password" autocomplete="new-password"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">พิมพ์รหัสใหม่อีกครั้ง</span><input id="pw2" class="in" type="password" autocomplete="new-password"></label>'+
    '<div id="pwErr"></div><div class="row" style="margin-top:14px;justify-content:flex-end">'+(forced?'':'<button id="pwX" class="btn ghost sm">ยกเลิก</button>')+'<button id="pwOk" class="btn sm">บันทึกรหัสผ่าน</button></div>',forced);
  if(!forced)el('pwX').onclick=closeModal;
  el('pwOk').onclick=function(){
    var a=el('pw1').value,b=el('pw2').value,old=forced?S.cred.pw:el('pw0').value;
    if(a!==b){el('pwErr').innerHTML='<div class="err">รหัสผ่านใหม่สองช่องไม่ตรงกัน</div>';return;}
    if(S.viewAs){el('pwErr').innerHTML='<div class="err">โหมดดูเท่านั้น</div>';return;}
    busy(true);run('stuChangePassword',S.cred.id,old,a).then(function(){busy(false);S.cred.pw=a.trim();S.data.extra.profile.must=false;S.data.extra.profile.pwDefault=false;closeModal();toast('เปลี่ยนรหัสผ่านแล้ว');renderStudent();if(forced)stuWelcome();})
    .catch(function(e){busy(false);el('pwErr').innerHTML='<div class="err">'+esc(e.message)+'</div>';});
  };
}
function emailModal(){
  openModal('<h3 style="font-size:16px">กรอกอีเมลของคุณ</h3><div class="muted" style="margin:6px 0 10px">อาจารย์จะใช้ส่งข้อมูล/ประกาศเกี่ยวกับรายวิชา (การแจ้งเตือนในระบบใช้งานได้เสมอ แม้ไม่กรอก)</div>'+
    '<input id="em" class="in" type="email" inputmode="email" autocomplete="email" placeholder="เช่น 67030053@go.buu.ac.th"><div id="emErr"></div>'+
    '<div class="row" style="margin-top:14px;justify-content:flex-end"><button id="emX" class="btn ghost sm">ไว้ทีหลัง</button><button id="emOk" class="btn sm">บันทึกอีเมล</button></div>');
  el('emX').onclick=closeModal;
  el('emOk').onclick=function(){busy(true);srun('stuSaveEmail',el('em').value).then(function(r){busy(false);S.data.extra.profile.email=r;closeModal();toast('บันทึกอีเมลแล้ว');if(S.stab==='me')drawStab();}).catch(function(e){busy(false);el('emErr').innerHTML='<div class="err">'+esc(e.message)+'</div>';});};
}


/* ============================== นิสิต ============================== */
var SDOCK=[['home','วันนี้','home'],['checkin','เช็คชื่อ','check'],['cal','ปฏิทิน','cal'],['scores','คะแนน','chart'],['review','ทบทวน','game'],['more','เพิ่มเติม','more']];
var SUBT={group:'กลุ่มทำงาน',case:'เคสศึกษา',notif:'แจ้งเตือน',me:'โปรไฟล์ของฉัน',tasks:'งานและกำหนดส่ง',docs:'เอกสารประกอบการเรียน'};
function openCk(){var a=((x3().att||{}).open)||[];return a.filter(function(o){return !o.done;});}
function renderStudent(){
  document.body.classList.remove('dense');
  var d=S.data,x=d.extra||{},un=(x.notifs||{}).unread||0,ph=(x.profile||{}).photo,sub=!!SUBT[S.stab],cur=sub?'more':S.stab,live=openCk().length>0;
  el('view').innerHTML=virusBg()+
  (S.viewAs?'<div class="verwarn" style="position:static;background:var(--info-bg);color:var(--info-fg);border-color:var(--blue)">กำลังดูในมุมมองของ <b>'+esc(d.student.name)+'</b> (โหมดดูเท่านั้น) <button id="vaBack" class="btn sm" style="margin-left:8px">กลับแผงอาจารย์</button></div>':'')+
  '<div class="sshell"><div class="sbar">'+
    (sub?'<button id="sback" class="back" style="margin:0">&larr; '+SUBT[S.stab]+'</button>':'<div class="brand">'+av(d.student.name,ph,'')+'<div><div style="font-weight:600;line-height:1.25">'+esc(d.student.name)+'</div><div class="muted">'+esc(d.student.id)+'</div></div></div>')+
    (S.viewAs?'':'<button id="lo" class="btn ghost sm">ออก</button>')+'</div><div id="stab"></div></div>'+
  '<nav class="dock" id="dock" aria-label="เมนูหลัก">'+SDOCK.map(function(t){
    return '<button data-t="'+t[0]+'" class="'+(cur===t[0]?'on':'')+(t[0]==='checkin'&&live?' live':'')+'" aria-label="'+t[1]+'">'+ic(t[2])+'<span>'+t[1]+'</span>'+(t[0]==='more'&&un?'<i class="bd">'+un+'</i>':'')+'</button>';}).join('')+'</nav>';
  if(el('lo'))el('lo').onclick=logout;
  if(el('sback'))el('sback').onclick=function(){S.stab='more';renderStudent();};
  if(el('vaBack'))el('vaBack').onclick=function(){var t=S._t;S.viewAs=false;S.role='teacher';S.data=t.data;S.tab=t.tab;S.cred=null;renderTeacher();};
  el('dock').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.stab=b.getAttribute('data-t');renderStudent();window.scrollTo(0,0);if(S.stab!=='home'&&S.stab!=='me'&&S.stab!=='scores')refreshExtra();});
  drawStab();
}
function drawStab(){({home:stuToday,checkin:stuCheckin,scores:stuScores,review:stuReview,more:stuMore,group:stuGroup,case:stuCase,notif:stuNotif,me:stuMe,tasks:stuTasks,cal:stuCal,docs:stuDocs}[S.stab]||stuToday)();}
function refreshExtra(cb){
  if(S.viewAs)return;var tab=S.stab;
  srun('stuRefresh').then(function(x){var old=S.data.extra;x.profile.photo=old.profile.photo;var changed=JSON.stringify(x)!==JSON.stringify(old)||!!S._stale;S.data.extra=x;S._stale=changed&&S.stab!==tab;
    if(cb)cb();
    else if(changed&&S.stab===tab&&(S._stale=false,true)&&!el('mdl')&&!S.ckBusy&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))renderStudent();}).catch(function(){});
}

function stuMore(){
  var un=((S.data.extra.notifs||{}).unread)||0,g=S.data.extra.group,cs=S.data.extra.caseInfo||{};
  function row(t,ic2,title,sub2,badge){return '<button class="card" data-go="'+t+'" style="display:flex;width:100%;gap:14px;align-items:center;text-align:left;margin:0 0 10px"><span class="logo" style="flex:none">'+ic(ic2)+'</span><span class="grow"><b style="font-weight:600">'+title+'</b><div class="muted">'+sub2+'</div></span>'+(badge?'<span class="badge warn">'+badge+'</span>':'')+'</button>';}
  el('stab').innerHTML=
    row('docs','doc','เอกสารประกอบการเรียน',((x3().docs)||[]).length?((x3().docs)||[]).length+' รายการ เปิดอ่านในเว็บได้':'สไลด์และเอกสารที่อาจารย์เปิดให้อ่าน','')+
    row('tasks','cal','งานและกำหนดส่ง','คลิป VDO งานมอบหมาย และกำหนดอื่น ๆ','')+
    row('group','users','กลุ่มทำงาน',g?esc(g.name):'ยังไม่มีกลุ่ม สร้างหรือเข้าร่วมได้ที่นี่','')+
    row('case','file','เคสศึกษา',cs.mine?'เคสที่ '+esc(cs.mine.no):'ดูรายละเอียดเมื่ออาจารย์ประกาศ','')+
    row('notif','bell','แจ้งเตือน','ข้อความจากอาจารย์',un?un+' ใหม่':'')+
    row('me','user','โปรไฟล์ของฉัน','รูป อีเมล รหัสผ่าน ติดตั้งเป็นแอป','');
  el('stab').querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){S.stab=b.getAttribute('data-go');renderStudent();if(S.stab!=='me')refreshExtra();};});
}
function dueItems(){
  var x=S.data.extra,cfg=x.cfg||{},t=((x3().tasks)||[]).map(function(k){return {title:k.title,due:k.due,detail:k.detail};});
  if(cfg.due&&/^\d{4}-\d{2}-\d{2}/.test(cfg.due))t.push({title:'สร้างหรือเข้าร่วมกลุ่มทำงาน',due:cfg.due.slice(0,10),detail:''});
  var ci=x.caseInfo||{};if(ci.due&&/^\d{4}-\d{2}-\d{2}/.test(ci.due))t.push({title:'กำหนดงานเคสศึกษา'+(ci.task?': '+ci.task:''),due:ci.due.slice(0,10),detail:''});
  return t.filter(function(k){return k.due;}).sort(function(a,b){return a.due<b.due?-1:1;});
}
function dueRow(k){
  var d=diffDays(k.due),cls=d<0?'over':d<=7?'soon':'';
  return '<div class="due '+cls+'"><div class="when"><b>'+thShort(k.due).split(' ')[0]+'</b>'+thShort(k.due).split(' ')[1]+'</div><div class="grow"><div style="font-weight:500">'+esc(k.title)+'</div>'+(k.detail?'<div class="muted">'+esc(k.detail)+'</div>':'')+'</div><div class="muted" style="white-space:nowrap">'+countdown(k.due)+'</div></div>';
}
function stuTasks(){
  var all=dueItems(),up=all.filter(function(k){return diffDays(k.due)>=0;}),past=all.filter(function(k){return diffDays(k.due)<0;});
  el('stab').innerHTML='<div class="card"><h3 style="font-size:16px;margin-bottom:6px">กำหนดส่งที่กำลังจะถึง</h3>'+(up.length?up.map(dueRow).join(''):'<div class="muted" style="padding:10px 0">ไม่มีกำหนดส่งค้างอยู่</div>')+'</div>'+
    (past.length?'<div class="card"><h3 style="font-size:15px;margin-bottom:6px" class="muted">ผ่านมาแล้ว</h3>'+past.map(dueRow).join('')+'</div>':'');
}
function nextSession(kind){
  var t=todayYmd(),L=S.data.labs.filter(function(l){return l.date&&l.date>=t&&(kind==='lec'?l.kind==='lec':l.kind!=='lec'&&l.kind!=='extra');});
  L.sort(function(a,b){return a.date<b.date?-1:1;});return L[0]||null;
}

function stuToday(){
  var d=S.data,x=d.extra,p=x.profile,c=computeFor(d.records,d.scores||{}),lim=absLimits(),ms=missCount(d.records),open=openCk(),nl2=nextSession('lab'),nlc=nextSession('lec');
  var todo=[];
  if(p.pwDefault)todo.push('รหัสผ่านยังเป็นค่าเริ่มต้น <a href="#" id="tdPw">เปลี่ยนรหัสผ่าน</a>');
  if(!p.email)todo.push('ยังไม่ได้กรอกอีเมล <a href="#" id="tdEm">กรอกอีเมล</a>');
  if(!p.hasPhoto)todo.push('ยังไม่มีรูปโปรไฟล์ <a href="#" id="tdPh">เพิ่มรูป</a>');
  if(!x.group&&!x.cfg.lock)todo.push('ยังไม่มีกลุ่มทำงาน <a href="#" id="tdGr">สร้างหรือเข้าร่วมกลุ่ม</a>');
  var due=dueItems().filter(function(k){var n=diffDays(k.due);return n>=0&&n<=21;}).slice(0,4),nt=(x.notifs.items||[]).slice(0,2);
  function lim2(n,mx,lab2){var cls=n>mx?'bad':n>=mx?'':'ok';return '<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><span>'+lab2+'</span><b>ขาด '+n+' / ไม่เกิน '+mx+' ครั้ง</b></div><div class="bar '+(n>mx?'bad':'ok')+'" style="margin-top:6px"><i style="width:'+Math.min(100,mx?n/mx*100:100)+'%"></i></div></div>';}
  el('stab').innerHTML=
  '<div style="margin:6px 2px 16px"><div class="sub">'+thFull(todayYmd())+'</div><h1 style="font-size:clamp(28px,6vw,40px);line-height:1.15;margin-top:2px">สวัสดี '+esc(d.student.nickname||d.student.name.split(' ')[0])+'</h1></div>'+
  (open.length?'<div class="ckcard" style="margin-bottom:14px"><div class="vv">'+virusSvg('corona',150)+'</div><div style="position:relative"><div class="sub" style="color:var(--ok-fg)">เปิดให้เช็คชื่ออยู่</div><div style="font-size:20px;font-weight:600;margin:4px 0 12px;max-width:66%">'+esc(labShort(labById(open[0].sid)||{name:open[0].sid}))+(labRest(labById(open[0].sid)||{name:''})?'<div class="muted" style="font-weight:400;font-size:14px">'+esc(labRest(labById(open[0].sid)))+'</div>':'')+'</div><button id="goCk" class="btn">เช็คชื่อตอนนี้</button></div></div>':'')+
  quizCards()+
  (todo.length?'<div class="callout warn" style="margin-bottom:14px"><div style="font-weight:600;margin-bottom:4px">สิ่งที่ควรทำ</div><ul style="margin:0;padding-left:18px;line-height:1.8">'+todo.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul></div>':'')+
  (calHomeCard()||('<div class="card"><h3 style="font-size:16px">คาบถัดไป</h3>'+
    [[nl2,'ปฏิบัติการ'],[nlc,'บรรยาย']].map(function(r){var l=r[0];return l?'<div class="due"><div class="when"><b>'+thShort(l.date).split(' ')[0]+'</b>'+thShort(l.date).split(' ')[1]+'</div><div class="grow"><div style="font-weight:500">'+esc(labShort(l))+'</div><div class="muted">'+(labRest(l)?esc(labRest(l)):r[1])+'</div></div><div class="muted" style="white-space:nowrap">'+countdown(l.date)+'</div></div>':'';}).join('')+'</div>'))+
  (due.length?'<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:16px">กำหนดส่งใกล้ถึง</h3><a href="#" id="allDue" class="muted">ดูทั้งหมด</a></div>'+due.map(dueRow).join('')+'</div>':'')+
  '<div class="card"><h3 style="font-size:16px">เวลาเรียน</h3><div class="muted">นับเฉพาะคาบที่เปิดเช็คชื่อแล้ว คาบที่สายเกินเวลานับเป็นขาด</div>'+lim2(ms.lab,lim.lab,'ปฏิบัติการ')+lim2(ms.lec,lim.lec,'บรรยาย')+'<div class="muted" style="margin-top:10px">ขาดเกินเกณฑ์ในวิชาใดวิชาหนึ่ง จะได้เกรด F ตามประมวลรายวิชา</div></div>'+
  (nt.length?'<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:16px">ข้อความล่าสุด</h3><a href="#" id="allNt" class="muted">ทั้งหมด</a></div>'+nt.map(function(n){return '<div class="listrow"><div class="grow"><div style="font-weight:500">'+esc(n.title)+'</div><div class="muted">'+esc(String(n.body).slice(0,90))+'</div></div><div class="muted">'+esc(tshort(n.at))+'</div></div>';}).join('')+'</div>':'');
  function go(id,f){var a=el(id);if(a)a.onclick=function(e){e.preventDefault();f();};}
  go('tdPw',function(){pwModal(false);});go('tdEm',emailModal);go('tdPh',function(){S.stab='me';renderStudent();});go('tdGr',function(){S.stab='group';renderStudent();refreshExtra();});
  go('goCk',function(){S.stab='checkin';renderStudent();});go('allDue',function(){S.stab='tasks';renderStudent();});go('allNt',function(){S.stab='notif';renderStudent();refreshExtra();});
}

function stuMe(){
  var d=S.data,st=d.student,x=d.extra,p=x.profile;
  el('stab').innerHTML=
  '<div class="card"><div class="row" style="gap:16px">'+av(st.name,p.photo,'lg')+'<div class="grow"><div style="font-weight:700">รูปโปรไฟล์</div><div class="muted" style="margin:4px 0 8px">ใช้รูปหน้าตรงชัดเจน เพื่อให้อาจารย์จำได้ (ระบบจะครอปเป็นจัตุรัสให้เอง)</div>'+
    '<div class="row"><button id="phPick" class="btn sm">เลือก/ถ่ายรูป</button>'+(p.photo?'<button id="phDel" class="btn ghost sm">ลบรูป</button>':'')+'</div></div></div></div>'+
  '<div class="card"><h3 style="font-size:15px;margin-bottom:8px">อีเมล</h3><div class="row"><input id="emIn" class="in grow" type="email" inputmode="email" placeholder="อีเมลสำหรับรับข้อมูลจากอาจารย์" value="'+esc(p.email||'')+'"><button id="emSave" class="btn sm">บันทึก</button></div>'+
    (p.email&&x.mailOn?'<div style="margin-top:8px"><button id="emTest" class="btn ghost sm">ส่งอีเมลทดสอบถึงฉัน</button></div>':'')+'</div>'+
  '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3 style="font-size:15px">ข้อมูลกลุ่มปฏิบัติการของฉัน</h3><span class="muted">กรอก/แก้ไขเองได้</span></div>'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="fld"><span class="l">ชื่อเล่น</span><input id="pf_nick" class="in" value="'+esc(st.nickname||'')+'"></label>'+
    '<label class="fld"><span class="l">กลุ่มปฏิบัติการที่</span><input id="pf_gno" class="in" inputmode="numeric" value="'+esc(st.labGroupNo||'')+'"></label>'+
    '<label class="fld"><span class="l">ชื่อกลุ่มปฏิบัติการ</span><input id="pf_gname" class="in" value="'+esc(st.labGroupName||'')+'"></label></div><button id="pf_save" class="btn sm" style="margin-top:12px">บันทึกข้อมูลของฉัน</button></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="font-size:15px">รหัสผ่าน</h3><div class="muted">'+(p.pwDefault?'ยังเป็นค่าเริ่มต้น — แนะนำให้เปลี่ยน':'ตั้งเองแล้ว')+'</div></div><button id="pwBtn" class="btn dark sm">เปลี่ยนรหัสผ่าน</button></div></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="font-size:15px">ติดตั้งเป็นแอป / QR Code</h3><div class="muted">เพิ่มทางลัดบนหน้าจอโฮม หรือแชร์ลิงก์ให้เพื่อน</div></div><button id="qrBtn" class="btn ghost sm">เปิด</button></div></div>';
  var bind=function(i,f){if(el(i))el(i).onclick=f;};
  bind('phPick',function(){pickPhoto(function(u){act(srun('stuSavePhoto',u),'บันทึกรูปแล้ว',function(){S.data.extra.profile.photo=u;S.data.extra.profile.hasPhoto=true;renderStudent();});});});
  bind('phDel',function(){act(srun('stuDelPhoto'),'ลบรูปแล้ว',function(){S.data.extra.profile.photo='';S.data.extra.profile.hasPhoto=false;renderStudent();});});
  bind('emSave',function(){act(srun('stuSaveEmail',el('emIn').value),'บันทึกอีเมลแล้ว',function(r){S.data.extra.profile.email=r;stuMe();});});
  bind('emTest',function(){act(srun('stuTestEmail'),'ส่งอีเมลทดสอบแล้ว ตรวจสอบกล่องจดหมาย (และ Junk)');});
  bind('pf_save',function(){act(srun('studentUpdateProfile',{nickname:el('pf_nick').value.trim(),labGroupNo:el('pf_gno').value.trim(),labGroupName:el('pf_gname').value.trim()}),'บันทึกข้อมูลของคุณแล้ว',function(u){S.data.student=u;});});
  bind('pwBtn',function(){pwModal(false);});bind('qrBtn',showAppQR);
}

/* ====================== นิสิต: กลุ่ม / เคส / แจ้งเตือน ====================== */
function needPh(ids){
  var miss=ids.filter(function(i){return !S.gph[i];});if(!miss.length||S.viewAs||S._phTry===miss.join())return;S._phTry=miss.join();
  srun('stuPhotos',miss).then(function(m){var k=Object.keys(m);if(!k.length)return;k.forEach(function(i){S.gph[i]=m[i];});if(S.stab==='group'&&!el('mdl'))drawStab();}).catch(function(){});
}
function stuGroup(){
  var x=S.data.extra,g=x.group,cfg=x.cfg,h='';
  var rule='กลุ่มละ '+cfg.size+(cfg.max>cfg.size?'–'+cfg.max:'')+' คน'+(cfg.due?' · กำหนดจัดกลุ่ม: '+esc(cfg.due):'');
  if(cfg.lock)h+='<div class="callout warn" style="margin-bottom:12px">อาจารย์ปิดการจัดกลุ่มแล้ว — ถ้าต้องการเปลี่ยนกลุ่มโปรดแจ้งอาจารย์</div>';
  if(!g){
    if(x.invites.length)h+='<div class="card" style="border-color:var(--line2)"><h3 style="font-size:15px">คำเชิญเข้ากลุ่ม ('+x.invites.length+')</h3>'+x.invites.map(function(v){
      return '<div class="listrow" style="align-items:flex-start"><div class="grow"><b>'+esc(v.group)+'</b><div class="muted">เชิญโดย '+esc(v.by)+' · สมาชิก: '+esc(v.members.join(', '))+'</div></div>'+
        '<button class="btn sm" data-ac="'+esc(v.id)+'"'+(v.full||cfg.lock?' disabled style="opacity:.5"':'')+'>ยอมรับ</button><button class="btn ghost sm" data-no="'+esc(v.id)+'">ปฏิเสธ</button></div>';}).join('')+'</div>';
    h+='<div class="card"><h3 style="font-size:15px">สร้างกลุ่มใหม่</h3><div class="muted" style="margin:4px 0 10px">'+rule+'<br>คุณจะเป็นหัวหน้ากลุ่ม ตั้งชื่อกลุ่ม แล้วชวนเพื่อนด้วยรหัสนิสิต/ชื่อ เพื่อนต้องกดยอมรับก่อนจึงจะเข้ากลุ่ม — หรือรอเพื่อนเชิญคุณก็ได้</div>'+
      '<div class="row"><input id="gName" class="in grow" maxlength="40" placeholder="ชื่อกลุ่ม เช่น Virus Hunters"'+(cfg.lock?' disabled':'')+'><button id="gMake" class="btn sm"'+(cfg.lock?' disabled style="opacity:.5"':'')+'>สร้างกลุ่ม</button></div></div>';
    el('stab').innerHTML=h;
    var ac=el('stab').querySelectorAll('[data-ac]');ac.forEach(function(b){b.onclick=function(){act(srun('grpRespond',b.getAttribute('data-ac'),true),'เข้าร่วมกลุ่มแล้ว',function(r){S.data.extra=keepPh(r);renderStudent();});};});
    el('stab').querySelectorAll('[data-no]').forEach(function(b){b.onclick=function(){act(srun('grpRespond',b.getAttribute('data-no'),false),'ปฏิเสธคำเชิญแล้ว',function(r){S.data.extra=keepPh(r);drawStab();});};});
    if(el('gMake'))el('gMake').onclick=function(){act(srun('grpCreate',el('gName').value),'สร้างกลุ่มแล้ว',function(r){S.data.extra=keepPh(r);drawStab();});};
    return;
  }
  needPh(g.members.filter(function(m){return m.photo&&m.id!==S.cred.id;}).map(function(m){return m.id;}));
  var me=S.data.student.id;
  h+='<div class="card"><div class="row" style="justify-content:space-between"><div><div class="muted">กลุ่มของฉัน</div><h2 style="font-size:19px" id="gTitle">'+esc(g.name)+'</h2></div>'+
    (g.caseNo&&x.caseInfo.released?'<span class="badge">Case No. '+esc(g.caseNo)+'</span>':'')+'</div>'+
    (g.isLeader?'<div class="row" style="margin-top:10px"><input id="gRn" class="in grow" maxlength="40" value="'+esc(g.name)+'"><button id="gRnB" class="btn ghost sm">เปลี่ยนชื่อกลุ่ม</button></div>':'')+
    '<div class="muted" style="margin:10px 0 4px">สมาชิก '+g.members.length+'/'+cfg.max+' คน · '+rule+'</div>'+
    g.members.map(function(m){return '<div class="listrow">'+av(m.name,m.id===me?x.profile.photo:S.gph[m.id],'')+'<div class="grow"><b>'+esc(m.name)+'</b>'+(m.id===me?' <span class="badge gray">คุณ</span>':'')+'<div class="muted">'+esc(m.id)+(m.nickname?' · '+esc(m.nickname):'')+'</div></div>'+(m.leader?'<span class="badge">หัวหน้ากลุ่ม</span>':'')+'</div>';}).join('')+'</div>';
  if(g.isLeader&&!cfg.lock){
    h+='<div class="card"><h3 style="font-size:15px">เชิญเพื่อนเข้ากลุ่ม</h3>'+
      (g.pending.length?'<div style="margin:8px 0"><div class="muted">รอเพื่อนยืนยัน:</div>'+g.pending.map(function(p){return '<div class="listrow"><div class="grow">'+esc(p.name)+' <span class="muted">'+esc(p.sid)+'</span></div><button class="btn ghost sm" data-cx="'+esc(p.id)+'">ยกเลิกคำเชิญ</button></div>';}).join('')+'</div>':'')+
      (g.open>0?'<div class="row" style="margin-top:8px"><input id="gQ" class="in grow" placeholder="พิมพ์รหัสนิสิตหรือชื่อ (เว้นว่าง = ดูรายชื่อคนที่ยังไม่มีกลุ่ม)"><button id="gSr" class="btn sm">ค้นหา</button></div><div id="gRes" style="margin-top:6px"></div>'
        :'<div class="muted" style="margin-top:8px">กลุ่มเต็มแล้ว (รวมคำเชิญที่รออยู่)</div>')+'</div>';
  }
  if(!g.isLeader&&!cfg.lock)h+='<div class="muted center" style="margin:8px 0">เฉพาะหัวหน้ากลุ่มเท่านั้นที่เชิญเพื่อนหรือเปลี่ยนชื่อกลุ่มได้</div>';
  h+='<div class="center" style="margin:14px 0"><button id="gLeave" class="btn ghost sm" style="color:var(--bad-fg)"'+(cfg.lock||g.caseNo?' disabled':'')+'>ออกจากกลุ่ม</button>'+(g.caseNo&&!cfg.lock?'<div class="muted" style="margin-top:4px">กลุ่มได้รับมอบหมายเคสแล้ว หากต้องการย้ายกลุ่มโปรดแจ้งอาจารย์</div>':'')+'</div>';
  el('stab').innerHTML=h;
  var b=function(i,f){if(el(i))el(i).onclick=f;},done=function(r){S.data.extra=keepPh(r);drawStab();};
  b('gRnB',function(){act(srun('grpRename',el('gRn').value),'เปลี่ยนชื่อกลุ่มแล้ว',done);});
  b('gLeave',function(){if(confirm('ออกจากกลุ่ม “'+g.name+'” ?'))act(srun('grpLeave'),'ออกจากกลุ่มแล้ว',done);});
  el('stab').querySelectorAll('[data-cx]').forEach(function(c){c.onclick=function(){act(srun('grpCancelInvite',c.getAttribute('data-cx')),'ยกเลิกคำเชิญแล้ว',done);};});
  b('gSr',function(){act(srun('grpSearch',el('gQ').value),'',function(list){
    el('gRes').innerHTML=list.length?list.map(function(s){return '<div class="listrow">'+av(s.name,'','sm')+'<div class="grow">'+esc(s.name)+'<div class="muted">'+esc(s.id)+(s.nickname?' · '+esc(s.nickname):'')+'</div></div>'+
      (s.invited?'<span class="badge gray">เชิญแล้ว</span>':'<button class="btn sm" data-iv="'+esc(s.id)+'">เชิญ</button>')+'</div>';}).join(''):'<div class="muted">ไม่พบนิสิตที่ยังไม่มีกลุ่มตามคำค้น</div>';
    el('gRes').querySelectorAll('[data-iv]').forEach(function(v){v.onclick=function(){act(srun('grpInvite',v.getAttribute('data-iv')),'ส่งคำเชิญแล้ว',done);};});});});
}

function keepPh(r){r.profile.photo=S.data.extra.profile.photo;return r;}
function stuCase(){
  var x=S.data.extra,ci=x.caseInfo,g=x.group,h='';
  h+='<div class="card"><h3 style="font-size:16px">งานมอบหมาย: Case study</h3>'+
    '<div style="margin-top:8px;line-height:1.75">'+(ci.task?nl(ci.task):'<span class="muted">อาจารย์ยังไม่ได้ระบุวิธีการส่งงาน จะแจ้งให้ทราบผ่านระบบนี้</span>')+'</div>'+
    (ci.due?'<div style="margin-top:8px"><span class="tag" style="background:var(--warn-bg);color:var(--warn-fg)">กำหนดส่ง: '+esc(ci.due)+'</span></div>':'')+
    (ci.link?'<div style="margin-top:10px"><a class="btn sm" style="display:inline-block;text-decoration:none" href="'+esc(ci.link)+'" target="_blank" rel="noopener">เปิดช่องทางส่งงาน</a></div>':'')+'</div>';
  if(!g)h+='<div class="callout warn">คุณยังไม่มีกลุ่ม — ไปที่แท็บ “กลุ่ม” เพื่อสร้างหรือเข้าร่วมกลุ่มก่อน อาจารย์จะมอบหมายเคสให้ตามกลุ่ม</div>';
  else if(!ci.released)h+='<div class="callout" style="background:var(--wash)">กลุ่ม “'+esc(g.name)+'” — อาจารย์ยังไม่เปิดเผยเคส จะมีแจ้งเตือนเมื่อเปิดให้ดู</div>';
  else if(!ci.mine)h+='<div class="callout warn">กลุ่ม “'+esc(g.name)+'” ยังไม่ได้รับมอบหมายเคส กรุณารอประกาศจากอาจารย์</div>';
  else h+='<div class="card" style="border-color:var(--line2)"><div class="row" style="justify-content:space-between"><h3 style="font-size:16px">Case study No. '+esc(ci.mine.no)+'</h3><span class="badge">กลุ่ม '+esc(g.name)+'</span></div>'+
    (ci.mine.title?'<div style="font-weight:600;margin-top:6px">'+esc(ci.mine.title)+'</div>':'')+'<div class="casebox">'+nl(ci.mine.text)+'</div>'+
    (ci.mine.note?'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">ปล. / ค่าอ้างอิงที่ใช้ประกอบ</summary><div class="casebox muted" style="margin-top:6px">'+nl(ci.mine.note)+'</div></details>':'')+
    (ci.refs?'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">เอกสารอ้างอิง</summary><div class="casebox muted" style="margin-top:6px">'+nl(ci.refs)+'</div></details>':'')+'</div>';
  h+='<div class="card"><div style="font-weight:700;margin-bottom:8px">เคสทั้งหมด ('+ci.nos.length+')</div><div class="nosgrid">'+ci.nos.map(function(n){return '<span class="no '+(n===ci.myNo?'me':'lock')+'">'+esc(n)+'</span>';}).join('')+'</div>'+
    '<div class="muted" style="margin-top:8px">'+(ci.myNo?'สีม่วง = เคสของกลุ่มคุณ · สีเทา = เคสของกลุ่มอื่น (ดูเนื้อหาไม่ได้)':'เนื้อหาเคสจะเห็นได้เฉพาะของกลุ่มตัวเองหลังอาจารย์เปิดเผย')+'</div></div>';
  el('stab').innerHTML=h;
}
function stuNotif(){
  var n=S.data.extra.notifs,h='';
  var ic={invite:'',group:'',case:'',teacher:'',info:''};
  h=n.items.length?n.items.map(function(m,i){return '<div class="card" style="padding:12px'+(i<n.unread?';border-color:var(--line2);background:var(--wash)':'')+'"><div class="row" style="justify-content:space-between"><b>'+(ic[m.kind]||ic.info)+' '+esc(m.title)+'</b><span class="muted">'+(i<n.unread?'<span class="badge">ใหม่</span> ':'')+esc(tshort(m.at))+'</span></div><div style="margin-top:6px;line-height:1.7">'+nl(m.body)+'</div></div>';}).join(''):'<div class="card muted center">ยังไม่มีการแจ้งเตือน</div>';
  el('stab').innerHTML=h;
  if(n.unread&&!S.viewAs){srun('stuSeen').then(function(){S._nu=n.unread;}).catch(function(){});S.data.extra.notifs.unread=0;var bd=document.querySelector('#snav .bd');if(bd)bd.remove();}
}

/* ===================== นิสิต: เช็คชื่อ + คะแนนรายคาบ ===================== */
S.ck=S.ck||{};
function ckState(sid){return S.ck[sid]=S.ck[sid]||{pos:null,probe:null,photo:'',code:'',ans:'',err:''};}
function ckReady(o){
  var s=ckState(o.sid);
  return (!o.gps||(s.probe&&s.probe.inside))&&(o.photo!=='req'||s.photo)&&(o.code==='none'||(o.code==='rot'?s.code.replace(/\D/g,'').length===6:String(s.ans).trim().length>0));
}
function ckStep(done,icn,title,msg,btn){
  return '<div class="step'+(done?' done':'')+'"><span class="ic">'+ic(icn)+'</span><div class="grow"><b style="font-weight:600">'+title+'</b><div class="muted">'+msg+'</div></div>'+(btn||'')+'</div>';
}
function ckBlock(o){
  var l=labById(o.sid)||{id:o.sid,name:o.sid},s=ckState(o.sid),close=clock(o.closeAt);
  var chips='<span class="chip on">ปิดรับ '+close+' น.</span>'+(o.gps?'<span class="chip">ในรัศมี '+o.radius+' ม.</span>':'')+(o.photo!=='none'?'<span class="chip">'+(o.photo==='req'?'ต้องถ่ายรูป':'ถ่ายรูปได้')+'</span>':'')+(o.code!=='none'?'<span class="chip">ต้องใส่'+(o.code==='rot'?'รหัส':'คำตอบ')+'</span>':'');
  var head='<div class="vv">'+virusSvg(virusAt(String(o.sid).length).k,150)+'</div><div style="position:relative"><div class="sub" style="color:var(--ok-fg)">เปิดให้เช็คชื่อ</div><div style="font-size:20px;font-weight:600;margin:4px 0 8px;max-width:68%">'+esc(labShort(l))+'</div><div class="row" style="gap:6px;max-width:92%">'+chips+'</div></div>';
  if(o.done){
    return '<div class="ckcard" style="margin-bottom:14px">'+head+'<div class="callout ok" style="margin-top:16px;position:relative"><b>เช็คชื่อแล้ว</b> เวลา '+clock(o.done.at)+' น. ('+(o.done.status==='late'?'สาย นับเป็นขาด':'มาเรียน')+')</div></div>';
  }
  var steps='';
  if(o.gps)steps+=ckStep(s.probe&&s.probe.inside,'pin','ตำแหน่งของคุณ',s.probe?(s.probe.inside?'อยู่ในพื้นที่ (ห่างจากจุด '+meters(s.probe.dist)+')':'อยู่นอกพื้นที่ ห่างจากจุด '+meters(s.probe.dist)+' ต้องอยู่ในรัศมี '+meters(s.probe.radius)):(s.pos?'อ่านตำแหน่งแล้ว กำลังตรวจ…':'อนุญาตให้เว็บอ่านตำแหน่ง แล้วกดตรวจตำแหน่ง'),'<button class="btn sm ghost" data-gps="'+esc(o.sid)+'">'+(s.probe?'ตรวจอีกครั้ง':'ตรวจตำแหน่ง')+'</button>');
  if(o.photo!=='none')steps+=ckStep(!!s.photo,'cam','รูปถ่าย',s.photo?'ถ่ายรูปแล้ว':(o.photo==='req'?'ต้องถ่ายรูปเซลฟี่หรือรูปหน้าห้อง':'ถ่ายหรือข้ามก็ได้'),(s.photo?'<img alt="" src="'+esc(s.photo)+'" style="width:44px;height:44px;border-radius:8px;object-fit:cover;margin-right:6px">':'')+'<button class="btn sm ghost" data-ph="'+esc(o.sid)+'">'+(s.photo?'ถ่ายใหม่':'ถ่ายรูป')+'</button>');
  if(o.code==='rot')steps+='<div class="step"><span class="ic">'+ic('key')+'</span><div class="grow"><b style="font-weight:600">รหัส 6 หลัก</b><div class="muted">ดูจากหน้าจอหน้าห้อง รหัสเปลี่ยนทุกไม่กี่นาที</div></div><input class="in" data-code="'+esc(o.sid)+'" inputmode="numeric" maxlength="6" placeholder="000000" style="width:112px;text-align:center;letter-spacing:.2em;font-weight:600" value="'+esc(s.code)+'"></div>';
  if(o.code==='ans')steps+='<div class="step" style="display:block"><div class="row" style="flex-wrap:nowrap"><span class="ic">'+ic('key')+'</span><div class="grow"><b style="font-weight:600">'+esc(o.question)+'</b></div></div><input class="in" data-ans="'+esc(o.sid)+'" placeholder="พิมพ์คำตอบ" style="margin-top:8px" value="'+esc(s.ans)+'"></div>';
  return '<div class="ckcard" style="margin-bottom:14px">'+head+'<div class="steps" style="position:relative">'+steps+'</div>'+(s.err?'<div class="err" style="position:relative">'+esc(s.err)+'</div>':'')+
    '<div style="position:relative;padding:8px 0 4px"><button class="ring" data-ck="'+esc(o.sid)+'"'+(ckReady(o)?'':' disabled')+'>เช็คชื่อ</button></div></div>';
}
function stuCheckin(){
  var open=((x3().att||{}).open)||[],h='';
  open.forEach(function(o){h+=ckBlock(o);});
  h+=quizCards();
  if(!open.length){
    var n=nextSession('lab'),m=nextSession('lec');
    h+='<div class="card center" style="padding:28px 18px"><div style="display:inline-block;opacity:.9">'+virusSvg('phage',130)+'</div><h3 style="font-size:18px;margin-top:6px">ยังไม่มีคาบที่เปิดเช็คชื่อ</h3><div class="muted" style="margin-top:4px">อาจารย์จะเปิดให้เช็คชื่อในคาบเรียน หน้านี้จะแสดงปุ่มอัตโนมัติ</div>'+
      '<button id="ckRe" class="btn ghost sm" style="margin-top:12px">ตรวจสอบอีกครั้ง</button>'+
      '<div style="margin-top:14px" class="muted">'+(n?'คาบปฏิบัติการถัดไป '+thFull(n.date):'')+(m?'<br>คาบบรรยายถัดไป '+thFull(m.date):'')+'</div></div>';
  }
  var hist=S.data.labs.filter(function(l){var r=S.data.records[l.id];return r&&r.attend&&l.kind!=='extra';}).sort(function(a,b){return a.date<b.date?1:-1;}).slice(0,8);
  if(hist.length)h+='<div class="card" style="margin-top:14px"><h3 style="font-size:15px;margin-bottom:4px">ประวัติการเข้าเรียน</h3>'+hist.map(function(l){var a=S.data.records[l.id].attend,mk=((x3().att||{}).mine||{})[l.id];
    return '<div class="listrow"><div class="grow"><div style="font-weight:500">'+esc(labShort(l))+'</div><div class="muted">'+thShort(l.date)+(mk?' เช็คชื่อ '+clock(mk.at)+' น.':'')+'</div></div>'+pill(ATT,a)+'</div>';}).join('')+'</div>';
  el('stab').innerHTML=h;
  var t=el('stab');
  if(el('ckRe'))el('ckRe').onclick=function(){refreshExtra(function(){stuCheckin();});};
  t.querySelectorAll('[data-code]').forEach(function(i){i.oninput=function(){var s=ckState(i.getAttribute('data-code'));s.code=i.value.replace(/\D/g,'').slice(0,6);i.value=s.code;ckSync();};});
  t.querySelectorAll('[data-ans]').forEach(function(i){i.oninput=function(){ckState(i.getAttribute('data-ans')).ans=i.value;ckSync();};});
  t.querySelectorAll('[data-gps]').forEach(function(b){b.onclick=function(){ckGps(b.getAttribute('data-gps'));};});
  t.querySelectorAll('[data-ph]').forEach(function(b){b.onclick=function(){capturePhoto(function(d){ckState(b.getAttribute('data-ph')).photo=d;stuCheckin();});};});
  t.querySelectorAll('[data-ck]').forEach(function(b){b.onclick=function(){ckGo(b.getAttribute('data-ck'));};});
}
function ckSync(){var o=((x3().att||{}).open)||[];o.forEach(function(k){var b=document.querySelector('[data-ck="'+k.sid+'"]');if(b)b.disabled=!ckReady(k);});}
function ckGps(sid){
  var s=ckState(sid);s.err='';busy(true);
  getPos(function(p){
    s.pos=p;srun('stuAttProbe',sid,p.lat,p.lng,p.acc).then(function(r){busy(false);s.probe=r.need===false?{inside:true,dist:0,radius:0}:r;if(r.note)toast(r.note);stuCheckin();}).catch(function(e){busy(false);s.err=e.message;stuCheckin();});
  },function(m){busy(false);s.err=m;stuCheckin();});
}
function ckGo(sid){
  var s=ckState(sid),o=(((x3().att||{}).open)||[]).filter(function(k){return k.sid===sid;})[0];if(!o)return;
  S.ckBusy=true;s.err='';
  srun('stuCheckIn',sid,{lat:s.pos&&s.pos.lat,lng:s.pos&&s.pos.lng,acc:s.pos&&s.pos.acc,photo:s.photo,code:s.code,answer:s.ans,dev:devId()}).then(function(r){
    S.ckBusy=false;S.data.records[sid]=S.data.records[sid]||{};S.data.records[sid].attend=r.status;
    o.done={at:r.at,status:r.status};delete S.ck[sid];toast(r.status==='late'?'เช็คชื่อแล้ว (สาย)':'เช็คชื่อสำเร็จ');renderStudent();
  }).catch(function(e){S.ckBusy=false;s.err=e.message;s.probe=null;stuCheckin();});
}


/* ---- คะแนนรายคาบ ---- */
var SCF=[['lab','ปฏิบัติการ'],['lec','บรรยาย'],['exam','สอบและคะแนนอื่น']];
function scKind(l){return l.kind==='lec'?'lec':(l.kind==='mid'||l.kind==='fin'||l.kind==='extra')?'exam':'lab';}
function stuScores(){
  var d=S.data,c=computeFor(d.records,d.scores||{}),cs=cats(c),f=S.sf||'lab',td=todayYmd(),tr=trackNames();
  var list=d.labs.filter(function(l){return scKind(l)===f&&onItems(l).length;});
  el('stab').innerHTML=
  '<div class="card"><div class="sub">คะแนนสะสมถึงตอนนี้</div><div class="row" style="align-items:baseline;gap:10px;margin:2px 0 12px"><span style="font-size:clamp(44px,10vw,60px);font-weight:600;letter-spacing:-.03em;line-height:1">'+fmt(c.final,2)+'</span><span class="sub" style="font-size:22px">จาก '+fmt(c.max,2)+'</span></div>'+
    cs.map(function(x){var pc=x.m?Math.min(100,x.p/x.m*100):0;return '<div style="margin-top:9px"><div class="row" style="justify-content:space-between;font-size:13.5px"><span>'+esc(x.k)+'</span><span class="muted">'+fmt(x.p,2)+' / '+fmt(x.m,2)+'</span></div><div class="bar" style="margin-top:4px"><i style="width:'+pc+'%"></i></div></div>';}).join('')+
    (tr.length?'<div class="muted" style="margin-top:12px">'+tr.map(function(n){return esc(n)+' ส่งแล้ว '+(c.track[n]?c.track[n].got:0)+'/'+(c.track[n]?c.track[n].den:0);}).join('  ')+'</div>':'')+'</div>'+
  '<div class="seg" id="scf" style="margin:14px 0;grid-template-columns:repeat(3,1fr)">'+SCF.map(function(t){return '<button data-f="'+t[0]+'" class="'+(f===t[0]?'active':'')+'">'+t[1]+'</button>';}).join('')+'</div>'+
  (list.map(function(l){
    var r=d.records[l.id]||{},x=(d.scores||{})[l.id]||{},items=onItems(l),fut=l.date&&l.date>td;
    return '<div class="lab" style="'+(fut?'opacity:.6':'')+(l.date===td?';border-color:rgba(10,114,232,.55)':'')+'"><div class="row" style="flex-wrap:nowrap;margin-bottom:8px;align-items:flex-start"><span class="idx">'+(l.date?thShort(l.date):'-')+'</span><div class="grow"><div style="font-weight:500;line-height:1.35">'+esc(labShort(l))+'</div>'+(labRest(l)?'<div class="muted">'+esc(labRest(l))+'</div>':'')+(l.note?'<div class="muted" style="margin-top:2px">'+esc(l.note)+'</div>':'')+'</div>'+(fut?'<span class="muted" style="white-space:nowrap">'+countdown(l.date)+'</span>':'')+'</div>'+
      '<div class="cells">'+items.map(function(it){return '<div class="cell"><div class="k">'+esc(it.name)+'</div>'+cellHtml(it,itemVal(it,r,x))+noteHtml(it)+'</div>';}).join('')+'</div></div>';
  }).join('')||'<div class="card muted center">ยังไม่มีรายการ</div>')+
  '<div class="muted center" style="margin:16px 0">หากพบข้อมูลไม่ถูกต้อง กรุณาแจ้งอาจารย์ผู้สอน</div>';
  el('scf').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.sf=b.getAttribute('data-f');stuScores();};
}

/* ===================== นิสิต: เกมทบทวนความรู้ (ไม่มีคะแนนเก็บ) ===================== */
S.rv=S.rv||{home:null,play:null};
function nrm(s){return String(s==null?'':s).toLowerCase().replace(/[\s​]+/g,' ').trim();}
function stuReview(){
  if(S.rv.play){rvDraw();return;}
  if(S.rv.home){rvHomeDraw();}
  else el('stab').innerHTML='<div class="card center muted">กำลังโหลด…</div>';
  srun('rvHome').then(function(h){S.rv.home=h;if(S.stab==='review'&&!S.rv.play)rvHomeDraw();}).catch(function(e){if(!S.rv.home)el('stab').innerHTML='<div class="err">'+esc(e.message)+'</div>';});
}
function rvHomeDraw(){
  var h=S.rv.home,tp=h.topics,lv=h.level,lo=Math.pow(lv-1,2)*40,pc=Math.max(0,Math.min(100,(h.xp-lo)/(h.nextXp-lo)*100)),got=tp.filter(function(t){return t.mastery>=0.8;}).length;
  el('stab').innerHTML=
  '<div style="margin:4px 2px 14px"><h1 style="font-size:clamp(26px,6vw,36px);line-height:1.15">ทบทวนก่อนสอบ</h1><div class="sub" style="margin-top:2px">เล่นกี่รอบก็ได้ ไม่มีคะแนนเก็บ</div></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><span class="xp">ระดับ '+lv+'</span><span class="muted">'+h.xp+' / '+h.nextXp+' XP</span></div><div class="bar" style="margin:8px 0 10px"><i style="width:'+pc+'%"></i></div>'+
    '<div class="row"><span class="chip'+(h.streak?' on':'')+'">เล่นต่อเนื่อง '+h.streak+' วัน</span><span class="chip">เล่นแล้ว '+h.rounds+' รอบ</span><span class="chip">สะสมไวรัส '+got+'/'+tp.length+'</span></div></div>'+
  (tp.length?'<div class="muted" style="margin:14px 2px 8px">เลือกบทที่อยากทบทวน ตอบถูกครบ 80% ของบทจะปลดล็อกไวรัสประจำบท</div><div class="rvgrid">'+
    tp.map(function(t,i){var v=virusAt(t.idx),ok=t.mastery>=0.8;return '<button class="rvtile'+(ok?'':' lock')+'" data-t="'+i+'"><div class="vv">'+virusSvg(v.k,120)+'</div><div style="font-weight:600;line-height:1.3;max-width:88%">'+esc(t.topic)+'</div><div class="muted" style="margin:3px 0 8px">'+(ok?v.n:'ตอบถูก '+t.done+' จาก '+t.n+' ข้อ')+'</div><div class="bar'+(ok?' ok':'')+'"><i style="width:'+Math.round(t.mastery*100)+'%"></i></div></button>';}).join('')+
    (tp.length>1?'<button class="rvtile" data-t="all" style="justify-content:center;align-items:center"><div style="font-weight:600;font-size:17px">สุ่มทุกบท</div><div class="muted">ผสมคำถามทุกหัวข้อ</div></button>':'')+'</div>':
    '<div class="card center" style="margin-top:14px;padding:26px">'+virusSvg('icosa',110)+'<div style="margin-top:6px;font-weight:600">ยังไม่มีคำถามให้เล่น</div><div class="muted">อาจารย์กำลังเตรียมคำถามของแต่ละบท</div></div>')+
  (h.board?'<div class="card" style="margin-top:14px"><h3 style="font-size:15px;margin-bottom:6px">อันดับ XP</h3>'+h.board.map(function(b,i){return '<div class="listrow"'+(b.me?' style="color:var(--blue-l)"':'')+'><span style="width:24px" class="muted">'+(i+1)+'</span><span class="grow">'+esc(b.name)+(b.me?' (คุณ)':'')+'</span><b>'+b.xp+'</b></div>';}).join('')+'</div>':'');
  el('stab').querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-t');rvStart(k==='all'?'':tp[+k].topic,k==='all'?'ทุกบท':tp[+k].topic);};});
}
function rvStart(topic,label){
  busy(true);
  srun('rvPlay',topic,10).then(function(qs){busy(false);S.rv.play={topic:topic,label:label,qs:qs,i:0,res:[],st:'ask',pick:null,txt:''};rvDraw();}).catch(function(e){busy(false);toast(e.message,true);});
}
function rvDraw(){
  var p=S.rv.play,q=p.qs[p.i];
  if(p.st==='done'){rvDone();return;}
  var pc=Math.round(p.i/p.qs.length*100),h='<div class="row" style="justify-content:space-between;margin-bottom:8px"><button id="rvX" class="back" style="margin:0">ออกจากเกม</button><span class="muted">'+(p.i+1)+' / '+p.qs.length+'</span></div><div class="bar"><i style="width:'+pc+'%"></i></div>'+
    '<div class="card" style="margin-top:14px"><div class="muted" style="margin-bottom:8px">'+esc(p.label)+'</div><div class="qtext">'+esc(q.text)+'</div>';
  if(q.type==='mcq'){
    h+=q.options.map(function(o,i){var c='opt';if(p.st==='shown'){if(i===q.ans)c+=' right';else if(i===p.pick)c+=' wrong';else c+=' dim';}return '<button class="'+c+'" data-o="'+i+'"'+(p.st==='shown'?' disabled':'')+'>'+esc(o)+'</button>';}).join('');
  }else{
    h+='<input id="rvTx" class="in" style="margin-top:12px" placeholder="พิมพ์คำตอบ" value="'+esc(p.txt)+'"'+(p.st==='shown'?' disabled':'')+'>'+(p.st==='ask'?'<button id="rvChk" class="btn" style="margin-top:10px">ตรวจคำตอบ</button>':'');
  }
  if(p.st==='shown'){
    var ok=p.last;
    h+='<div class="callout '+(ok?'ok':'warn')+'" style="margin-top:14px"><b>'+(ok?'ถูกต้อง':'ยังไม่ถูก')+'</b>'+(q.type==='written'&&!ok?' เฉลย: '+esc(q.ans.join(' / ')):'')+(q.why?'<div style="margin-top:6px">'+esc(q.why).replace(/\n/g,'<br>')+'</div>':'')+'</div>'+
      '<div class="row" style="margin-top:12px">'+(q.type==='written'&&!ok?'<button id="rvOk" class="btn ghost sm">คำตอบของฉันก็ถูก</button>':'')+'<button id="rvNx" class="btn">'+(p.i+1<p.qs.length?'ข้อต่อไป':'ดูผล')+'</button></div>';
  }
  el('stab').innerHTML=h+'</div>';
  el('rvX').onclick=function(){if(confirm('ออกจากเกม? ผลรอบนี้จะไม่ถูกบันทึก')){S.rv.play=null;stuReview();}};
  el('stab').querySelectorAll('[data-o]').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-o');p.pick=i;p.last=(i===q.ans);p.st='shown';rvDraw();};});
  if(el('rvChk')){var go=function(){var v=el('rvTx').value;p.txt=v;p.last=q.ans.some(function(a){return nrm(a)===nrm(v);});p.st='shown';rvDraw();};el('rvChk').onclick=go;el('rvTx').onkeydown=function(e){if(e.key==='Enter')go();};}
  if(el('rvOk'))el('rvOk').onclick=function(){p.last=true;rvDraw();};
  if(el('rvNx'))el('rvNx').onclick=function(){p.res.push({id:q.id,ok:p.last?1:0});p.i++;p.st='ask';p.pick=null;p.txt='';if(p.i>=p.qs.length){p.st='done';rvFinishRound();}else rvDraw();};
}
function rvFinishRound(){
  var p=S.rv.play;busy(true);var before=(S.rv.home&&S.rv.home.topics.filter(function(t){return t.mastery>=0.8;}).map(function(t){return t.topic;}))||[];
  srun('rvFinish',p.topic||'',p.res).then(function(r){p.out=r;return srun('rvHome');}).then(function(h){busy(false);S.rv.home=h;p.unlocked=h.topics.filter(function(t){return t.mastery>=0.8&&before.indexOf(t.topic)<0;});rvDone();}).catch(function(e){busy(false);p.out={err:e.message};rvDone();});
}
function rvDone(){
  var p=S.rv.play,o=p.out||{},right=p.res.filter(function(r){return r.ok;}).length;
  if(!p.out){el('stab').innerHTML='<div class="card center muted">กำลังสรุปผล…</div>';return;}
  el('stab').innerHTML='<div class="card center" style="padding:28px 18px"><div class="sub">จบรอบแล้ว</div><div style="font-size:54px;font-weight:600;letter-spacing:-.03em;line-height:1.1;margin:4px 0">'+right+' / '+p.res.length+'</div>'+
    (o.err?'<div class="err">บันทึกผลไม่สำเร็จ: '+esc(o.err)+'</div>':'<div class="xp" style="justify-content:center">+'+o.gain+' XP</div>'+(o.levelUp?'<div class="callout ok" style="margin-top:12px">เลเวลอัป! ตอนนี้ระดับ '+o.level+'</div>':'')+(o.streak>1?'<div class="muted" style="margin-top:8px">เล่นต่อเนื่อง '+o.streak+' วันแล้ว</div>':''))+
    ((p.unlocked||[]).length?'<div style="margin-top:14px">'+p.unlocked.map(function(t){var v=virusAt(t.idx);return '<div class="callout ok" style="display:flex;gap:12px;align-items:center;text-align:left">'+virusSvg(v.k,64)+'<div><b>ปลดล็อก '+esc(v.n)+'</b><div>'+esc(t.topic)+'</div></div></div>';}).join('')+'</div>':'')+
    '<div class="row" style="justify-content:center;margin-top:18px"><button id="rvAg" class="btn">เล่นอีกรอบ</button><button id="rvBk" class="btn ghost">กลับหน้าเลือกบท</button></div></div>';
  el('rvAg').onclick=function(){var t=p.topic,l=p.label;S.rv.play=null;rvStart(t,l);};
  el('rvBk').onclick=function(){S.rv.play=null;stuReview();};
}

/* ===================== Quiz ประจำคาบ (ลิงก์เปิดเฉพาะคนที่เช็คชื่อแล้ว) ===================== */
// นิสิต: การ์ด Quiz ในหน้าแรกและหน้าเช็คชื่อ
function quizCards(){
  if(S.viewAs||S.role!=='student')return '';
  var q=(x3().quiz)||{},h='';
  Object.keys(q).forEach(function(sid){
    var l=labById(sid);if(!l)return;
    var r=(S.data.records||{})[sid]||{},ok=r.attend==='present'||r.attend==='late';
    h+='<div class="qzcard'+(ok?'':' lock')+'"><span class="qi">'+ic('quiz')+'</span><div class="grow"><div style="font-weight:600">'+esc(q[sid].title)+'</div>'+
      '<div class="muted">'+esc(labShort(l))+(q[sid].until?' • ปิดรับ '+clock(q[sid].until)+' น.':'')+'</div>'+
      (ok?'':'<div class="muted" style="margin-top:2px">เช็คชื่อในห้องก่อน จึงจะเปิด Quiz ได้</div>')+'</div>'+
      (ok?'<button class="btn sm" data-qz="'+esc(sid)+'">เปิด Quiz</button>':'')+'</div>';
  });
  return h;
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-qz]');if(!b)return;
  var sid=b.getAttribute('data-qz');busy(true);
  srun('stuQuizLink',sid).then(function(r){
    busy(false);
    openModal('<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3 style="font-size:17px">'+esc(r.title)+'</h3><button id="qzX" class="btn ghost sm">ปิด</button></div>'+
      '<div class="muted" style="margin:8px 0 18px;line-height:1.7">ลิงก์นี้เปิดให้เฉพาะนิสิตที่เช็คชื่อในคาบแล้ว กรุณาอย่าส่งต่อให้ผู้อื่น</div>'+
      '<a class="btn" style="display:block;text-align:center;text-decoration:none;padding:13px" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">เปิด Quiz</a>');
    el('qzX').onclick=closeModal;
  }).catch(function(er){busy(false);toast(er.message,true);});
});

// อาจารย์: ตั้งลิงก์ Quiz ของคาบที่เลือกในหน้าเช็คชื่อ
function quizPanel(sid){
  var box=el('qzBox');if(!box)return;
  box.innerHTML='<div class="card" style="margin-top:14px"><div class="muted">กำลังโหลดการตั้งค่า Quiz</div></div>';
  trun('quizGet',sid).then(function(q){
    if(!el('qzBox')||sid!==ckSel())return;
    var mins=[0,15,30,45,60,90,120];
    box.innerHTML='<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><h3 style="font-size:15px">Quiz ประจำคาบ</h3>'+
      '<div class="muted">นิสิตที่เช็คชื่อในห้องแล้ว จะเห็นปุ่มเปิด Quiz ตามลิงก์นี้ (เช่น Google Form)</div></div><span class="badge '+(q.openNow?'ok':'gray')+'">'+(q.openNow?'เปิดให้ทำอยู่':'ปิดอยู่')+'</span></div>'+
      '<label class="fld" style="margin-top:12px"><span class="l">ลิงก์ Quiz (ขึ้นต้นด้วย https://)</span><input id="qzUrl" class="in" placeholder="https://forms.gle/…" value="'+esc(q.url)+'"></label>'+
      '<div class="row" style="margin-top:10px;flex-wrap:nowrap;align-items:flex-end"><label class="fld grow"><span class="l">ชื่อที่นิสิตเห็น</span><input id="qzTitle" class="in" placeholder="เช่น Quiz บทที่ 2" value="'+esc(q.title)+'"></label>'+
      '<label class="fld" style="width:138px"><span class="l">ปิดเองหลัง</span><select id="qzMin" class="in">'+mins.map(function(m){return '<option value="'+m+'">'+(m?m+' นาที':'ไม่จำกัด')+'</option>';}).join('')+'</select></label></div>'+
      '<div class="row" style="margin-top:14px"><button id="qzOn" class="btn sm">'+(q.openNow?'บันทึกและเปิดต่อ':'บันทึกและเปิดให้ทำ')+'</button>'+(q.openNow?'<button id="qzOff" class="btn dark sm">ปิด Quiz</button>':'')+'<button id="qzSv" class="btn ghost sm">บันทึกโดยยังไม่เปิด</button></div>'+
      '<div class="muted" style="margin-top:12px;line-height:1.7;font-size:12.5px">ข้อควรรู้: ระบบเปิดลิงก์ให้เฉพาะคนที่เช็คชื่อแล้ว แต่ผู้ที่ได้ลิงก์ไปแล้วสามารถส่งต่อได้ หากต้องการป้องกันเพิ่ม ให้ตั้งค่าใน Google Form (เช่น เก็บอีเมล และจำกัด 1 คำตอบต่อคน)</div></div>';
    function save(on){
      var u=el('qzUrl').value.trim();
      if(on&&!u){toast('ใส่ลิงก์ Quiz ก่อนเปิดให้ทำ',true);return;}
      act(trun('quizSave',sid,{url:u,title:el('qzTitle').value,on:on,minutes:Number(el('qzMin').value)||0}),on?'เปิด Quiz ให้นิสิตแล้ว':'บันทึกแล้ว',function(){quizPanel(sid);});
    }
    el('qzOn').onclick=function(){save(true);};el('qzSv').onclick=function(){save(false);};
    if(el('qzOff'))el('qzOff').onclick=function(){save(false);};
  }).catch(function(e){if(el('qzBox'))box.innerHTML='<div class="card" style="margin-top:14px"><div class="err">'+esc(e.message)+'</div></div>';});
}

/* ===================== ปฏิทินนัดหมาย ===================== */
function calItems(){
  var c=((x3().cal)||[]).slice(),T=(x3().tasks)||[];
  T.forEach(function(t){if(t.due)c.push({id:'t:'+t.id,sid:'',date:t.due,start:'',end:'',room:'',title:t.title,detail:t.detail||'',kind:'due'});});
  c.sort(function(a,b){var x=a.date+(a.start||'99'),y=b.date+(b.start||'99');return x<y?-1:x>y?1:0;});
  return c;
}
function calTitle(e){var l=e.sid&&labById(e.sid);return l?labShort(l):e.title;}
function calSub(e){var l=e.sid&&labById(e.sid);return l?(labRest(l)||KIND_TH[l.kind]||''):'';}
function calTime(e){return e.kind==='due'?'กำหนดส่ง':e.start?e.start+(e.end?'–'+e.end:'')+' น.':'ทั้งวัน';}
function calDay(ymd){var d=diffDays(ymd);return d===0?'วันนี้':d===1?'พรุ่งนี้':thWd(ymd)+' '+thShort(ymd);}
function nowHM(){var d=bkk();return p2(d.getHours())+':'+p2(d.getMinutes());}
function calUpcoming(){var td=todayYmd(),hm=nowHM();return calItems().filter(function(e){return e.date>td||(e.date===td&&(!e.end||e.end>=hm));});}
function docsOf(sid){return ((x3().docs)||[]).filter(function(d){return sid&&d.sid===sid;});}
function calRow(e,opt){
  opt=opt||{};var docs=docsOf(e.sid);
  return '<div class="evt'+(e.cancel?' cancel':'')+(e.kind==='due'?' due2':'')+'"><div class="t">'+esc(calTime(e))+'</div><div class="grow">'+
    '<div class="tt">'+esc(calTitle(e))+(e.cancel?' <span class="badge gray">งดนัด</span>':'')+'</div>'+
    (calSub(e)?'<div class="muted">'+esc(calSub(e))+'</div>':'')+
    (e.room&&!e.cancel?'<div class="meta">'+ic('pin')+'<span>'+esc(e.room)+'</span></div>':'')+
    (e.detail&&!e.cancel?'<div class="meta prep">'+ic('list')+'<span>'+esc(e.detail)+'</span></div>':'')+
    (e.note&&!e.cancel?'<div class="muted" style="margin-top:2px">'+esc(e.note)+'</div>':'')+
    (docs.length?'<div class="row" style="margin-top:8px;gap:6px">'+docs.map(function(d){return '<button class="chip on" data-doc="'+esc(d.id)+'">'+ic('doc')+esc(d.title)+'</button>';}).join('')+'</div>':'')+
    '</div>'+(opt.gcal&&!e.cancel?'<a class="btn ghost sm gc" href="'+esc(gcalUrl(e))+'" target="_blank" rel="noopener" title="เพิ่มลง Google Calendar">'+ic('plus')+'</a>':'')+'</div>';
}
// นิสิต: แท็บปฏิทิน
function stuCal(){
  var all=calItems(),td=todayYmd(),past=!!S.calPast,L=past?all.filter(function(e){return e.date<td;}).reverse():calUpcoming(),days={},order=[];
  L.forEach(function(e){if(!days[e.date]){days[e.date]=[];order.push(e.date);}days[e.date].push(e);});
  el('stab').innerHTML='<div style="margin:6px 2px 14px"><h1 style="font-size:clamp(26px,5.6vw,36px);line-height:1.15">ปฏิทินนัดหมาย</h1><div class="muted" style="margin-top:4px">วัน เวลา ห้อง และสิ่งที่ต้องเตรียมในแต่ละนัด</div></div>'+
    '<div class="row" style="margin-bottom:14px"><button id="icsAll" class="btn sm">'+ic('cal')+' เพิ่มทั้งหมดลงปฏิทินในเครื่อง</button><button id="calPast" class="btn ghost sm">'+(past?'ดูนัดที่จะถึง':'ดูนัดที่ผ่านมา')+'</button></div>'+
    (order.length?order.map(function(d){var n=diffDays(d);return '<div class="dayh'+(n===0?' today':n===1?' tom':'')+'"><b>'+calDay(d)+'</b>'+(n>1?'<span class="muted">'+countdown(d)+'</span>':'')+(n===0||n===1?'<span class="muted">'+thShort(d)+'</span>':'')+'</div><div class="card evlist">'+days[d].map(function(e){return calRow(e,{gcal:true});}).join('')+'</div>';}).join('')
      :'<div class="card"><div class="muted">'+(past?'ยังไม่มีนัดที่ผ่านมา':'ยังไม่มีนัดหมายที่จะถึง')+'</div></div>')+
    '<div class="muted" style="margin:14px 2px;line-height:1.7;font-size:12.5px">ปุ่ม "เพิ่มทั้งหมด" ให้ไฟล์ปฏิทิน (.ics) ที่มีการเตือนล่วงหน้า 1 วันและ 1 ชั่วโมง เปิดไฟล์แล้วเลือกเพิ่มลงปฏิทิน ถ้าอาจารย์เปลี่ยนเวลาภายหลัง ต้องเพิ่มใหม่ ส่วนปุ่ม + ข้างแต่ละนัดใช้เพิ่มทีละรายการลง Google Calendar ถ้าใช้ iPhone ให้เปิดเว็บใน Safari ตอนกดเพิ่ม</div>';
  el('icsAll').onclick=function(){var u=calUpcoming().filter(function(e){return !e.cancel;});if(!u.length){toast('ยังไม่มีนัดหมายที่จะถึง',true);return;}dlIcs(u,'virology-g3.ics');toast('สร้างไฟล์ปฏิทินแล้ว '+u.length+' รายการ');};
  el('calPast').onclick=function(){S.calPast=!past;stuCal();};
}
// การ์ดหน้าแรก
function calHomeCard(){
  var u=calUpcoming().filter(function(e){return e.kind!=='due';}).slice(0,3);
  if(!u.length)return '';
  var first=u[0],n=diffDays(first.date);
  return '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:16px">นัดหมายถัดไป</h3><a href="#" id="allCal" class="muted">ดูปฏิทิน</a></div>'+
    (n<=1&&!first.cancel?'<div class="callout info" style="margin:10px 0 2px"><b>'+(n===0?'วันนี้':'พรุ่งนี้')+' '+esc(calTime(first))+'</b> '+esc(calTitle(first))+(first.room?' ที่ '+esc(first.room):'')+(first.detail?'<div style="margin-top:4px">เตรียม: '+esc(first.detail)+'</div>':'')+'</div>':'')+
    u.map(function(e){return '<div class="due"><div class="when"><b>'+thShort(e.date).split(' ')[0]+'</b>'+thShort(e.date).split(' ')[1]+'</div><div class="grow"><div style="font-weight:500">'+esc(calTitle(e))+(e.cancel?' <span class="badge gray">งดนัด</span>':'')+'</div><div class="muted">'+esc(calTime(e))+(e.room?' \u2022 '+esc(e.room):'')+'</div></div><div class="muted" style="white-space:nowrap">'+countdown(e.date)+'</div></div>';}).join('')+'</div>';
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#allCal');if(b){e.preventDefault();S.stab='cal';renderStudent();window.scrollTo(0,0);}
});
/* ---- ไฟล์ปฏิทิน (.ics) และลิงก์ Google Calendar ---- */
function icsEsc(s){return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');}
function icsDT(ymd,hm){return ymd.replace(/-/g,'')+'T'+hm.replace(':','')+'00';}
function icsNext(ymd){var p=ymdParts(ymd),d=new Date(Date.UTC(p.y,p.m-1,p.d+1));return d.getUTCFullYear()+p2(d.getUTCMonth()+1)+p2(d.getUTCDate());}
function icsFold(l){var o='';while(l.length>72){o+=l.slice(0,72)+'\r\n ';l=l.slice(72);}return o+l;}
function calDesc(e){return [calSub(e),e.detail?'สิ่งที่ต้องเตรียม: '+e.detail:'',e.note].filter(Boolean).join('\n');}
function icsText(L){
  var c=S.data.course||{},stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Virology G3//TH','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsEsc('ไวรัสวิทยา'),
    'BEGIN:VTIMEZONE','TZID:Asia/Bangkok','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0700','TZOFFSETTO:+0700','TZNAME:ICT','END:STANDARD','END:VTIMEZONE'];
  L.forEach(function(e){
    o.push('BEGIN:VEVENT','UID:'+String(e.id).replace(/[^\w-]/g,'')+'-'+e.date+'@virology-g3','DTSTAMP:'+stamp);
    if(e.start){o.push('DTSTART;TZID=Asia/Bangkok:'+icsDT(e.date,e.start),'DTEND;TZID=Asia/Bangkok:'+icsDT(e.date,e.end||e.start));}
    else o.push('DTSTART;VALUE=DATE:'+e.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+icsNext(e.date));
    o.push('SUMMARY:'+icsEsc((e.kind==='due'?'กำหนดส่ง: ':'')+calTitle(e)));
    if(e.room)o.push('LOCATION:'+icsEsc(e.room));
    if(calDesc(e))o.push('DESCRIPTION:'+icsEsc(calDesc(e)));
    o.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(calTitle(e)),'TRIGGER:-P1D','END:VALARM');
    if(e.start)o.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(calTitle(e)),'TRIGGER:-PT1H','END:VALARM');
    o.push('END:VEVENT');
  });
  o.push('END:VCALENDAR');
  return o.map(icsFold).join('\r\n')+'\r\n';
}
function dlIcs(L,name){
  var b=new Blob([icsText(L)],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u);},1500);
}
function gcalUrl(e){
  var d=e.start?icsDT(e.date,e.start)+'/'+icsDT(e.date,e.end||e.start):e.date.replace(/-/g,'')+'/'+icsNext(e.date);
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(calTitle(e))+'&dates='+d+'&ctz=Asia%2FBangkok'+
    (e.room?'&location='+encodeURIComponent(e.room):'')+(calDesc(e)?'&details='+encodeURIComponent(calDesc(e)):'');
}

/* ===================== อาจารย์: ปฏิทิน (ในเมนู ตารางและงาน) ===================== */
function drawCal(){
  var b=el('schBody');b.innerHTML='<div class="card"><div class="muted">กำลังโหลดปฏิทิน</div></div>';
  trun('calGet').then(function(c){S.cal=c;if(S.sch==='cal'&&el('schBody'))calDraw();}).catch(function(e){b.innerHTML='<div class="card"><div class="err">'+esc(e.message)+'</div></div>';});
}
function calDraw(){
  var c=S.cal,d=c.def,td=todayYmd(),past=!!S.tcalPast,L=c.items.filter(function(e){return past?e.date<td:e.date>=td;});if(past)L.reverse();
  function defRow(k,lab2){var x=d[k];return '<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><div style="width:90px;font-weight:500">'+lab2+'</div>'+
    '<input type="time" class="sm-in" id="d_'+k+'_s" value="'+esc(x.start)+'"><span class="muted">ถึง</span><input type="time" class="sm-in" id="d_'+k+'_e" value="'+esc(x.end)+'">'+
    '<input class="sm-in grow" style="min-width:160px" id="d_'+k+'_r" placeholder="ห้อง เช่น SC1-301" value="'+esc(x.room)+'"></div>';}
  var r=c.remind;
  el('schBody').innerHTML=
  '<div class="card"><h3 style="font-size:16px">เวลาและห้องเริ่มต้น</h3><div class="muted">ใช้กับทุกคาบที่ยังไม่ได้ตั้งเฉพาะ ถ้าคาบไหนต่างไป กดแก้ที่คาบนั้นในรายการด้านล่าง</div>'+defRow('lab','ปฏิบัติการ')+defRow('lec','บรรยาย')+
    '<button id="dSave" class="btn sm" style="margin-top:12px">บันทึกค่าเริ่มต้น</button></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><div class="grow" style="min-width:220px"><h3 style="font-size:16px">เตือนนิสิตทางอีเมล</h3><div class="muted">ส่งอีเมลตอนเย็นก่อนวันนัด บอกเวลา ห้อง และสิ่งที่ต้องเตรียม ถึงนิสิตที่กรอกอีเมลไว้</div></div>'+
    '<span class="badge '+(r.on?'ok':'gray')+'">'+(r.on?'เปิดอยู่ ส่งเวลา '+r.hour+':00 น.':'ปิดอยู่')+'</span></div>'+
    '<div class="row" style="margin-top:12px"><select id="rH" class="sm-in">'+[16,17,18,19,20,21].map(function(h){return '<option value="'+h+'"'+(h===Number(r.hour)?' selected':'')+'>ส่งเวลา '+h+':00 น.</option>';}).join('')+'</select>'+
    '<button id="rOn" class="btn sm '+(r.on?'ghost':'green')+'">'+(r.on?'ปิดการเตือน':'เปิดการเตือน')+'</button>'+(r.on?'<button id="rUpd" class="btn ghost sm">เปลี่ยนเวลา</button>':'')+'<button id="rPrev" class="btn ghost sm">ดูตัวอย่างอีเมลของพรุ่งนี้</button></div>'+
    (r.last?'<div class="muted" style="margin-top:8px">ส่งล่าสุดสำหรับนัดวันที่ '+esc(thShort(r.last))+'</div>':'')+'</div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:16px">นัดหมาย'+(past?'ที่ผ่านมา':'ที่จะถึง')+'</h3><div class="row"><button id="cPast" class="btn ghost sm">'+(past?'ดูที่จะถึง':'ดูที่ผ่านมา')+'</button><button id="cAdd" class="btn sm">เพิ่มนัดหมาย</button></div></div>'+
    '<div class="muted" style="margin:4px 0 6px">คาบเรียนมาจากตารางเรียน (วันที่แก้ได้ในแท็บ ปฏิบัติการ / บรรยาย) นัดหมายอื่น เช่น นัดสอบหรือนัดส่งงาน เพิ่มได้ที่ปุ่ม เพิ่มนัดหมาย</div>'+
    (L.length?L.map(function(e){var l=e.sid&&labById(e.sid);return '<div class="due"><div class="when"><b>'+thShort(e.date).split(' ')[0]+'</b>'+thShort(e.date).split(' ')[1]+'</div><div class="grow"><div style="font-weight:500">'+esc(l?labShort(l)+(labRest(l)?' - '+labRest(l):''):e.title)+
      (e.cancel?' <span class="badge gray">งดนัด</span>':'')+(e.kind==='event'?(e.show===false?' <span class="badge gray">ซ่อน</span>':' <span class="badge">นัดหมายอื่น</span>'):'')+'</div>'+
      '<div class="muted">'+thWd(e.date)+' '+esc(calTime(e))+(e.room?' \u2022 '+esc(e.room):' \u2022 ยังไม่ระบุห้อง')+'</div>'+(e.detail?'<div class="muted">เตรียม: '+esc(e.detail)+'</div>':'')+'</div>'+
      '<button class="btn ghost sm" data-ce="'+esc(e.id)+'">แก้ไข</button></div>';}).join(''):'<div class="muted" style="padding:10px 0">ไม่มีรายการ</div>')+'</div>';
  function saveD(){var o={};['lab','lec'].forEach(function(k){o[k]={start:el('d_'+k+'_s').value,end:el('d_'+k+'_e').value,room:el('d_'+k+'_r').value};});
    act(trun('calSaveDefaults',o),'บันทึกค่าเริ่มต้นแล้ว',function(c2){S.cal=c2;calDraw();calPush();});}
  el('dSave').onclick=saveD;
  el('rOn').onclick=function(){act(trun('calRemind',!r.on,Number(el('rH').value)),r.on?'ปิดการเตือนแล้ว':'เปิดการเตือนแล้ว',function(c2){S.cal=c2;calDraw();});};
  if(el('rUpd'))el('rUpd').onclick=function(){act(trun('calRemind',true,Number(el('rH').value)),'เปลี่ยนเวลาแล้ว',function(c2){S.cal=c2;calDraw();});};
  el('rPrev').onclick=function(){act(trun('calRemindPreview',''),'',function(p){
    openModal('<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3 style="font-size:16px">ตัวอย่างอีเมลเตือนของ '+esc(thFull(p.day))+'</h3><button id="pX" class="btn ghost sm">ปิด</button></div>'+
      '<div class="muted" style="margin:6px 0 10px">ผู้รับ '+p.recipients+' จาก '+p.total+' คน (เฉพาะคนที่กรอกอีเมล)</div>'+
      (p.count?'<div class="ibox" style="white-space:pre-wrap;line-height:1.7;font-size:14px">'+esc(p.text)+'</div>':'<div class="callout">วันนั้นไม่มีนัดหมาย ระบบจะไม่ส่งอีเมล</div>'));el('pX').onclick=closeModal;});};
  el('cPast').onclick=function(){S.tcalPast=!past;calDraw();};
  el('cAdd').onclick=function(){evModal(null);};
  el('schBody').querySelectorAll('[data-ce]').forEach(function(b){b.onclick=function(){evModal(c.items.filter(function(x){return x.id===b.getAttribute('data-ce');})[0]);};});
}
// ให้หน้านิสิต (โหมดดูแทน) และข้อมูลอาจารย์ใช้ข้อมูลล่าสุด
function calPush(){if(S.data.x3)S.data.x3.cal=S.cal.items;}
function evModal(e){
  var ses=e&&e.sid,l=ses&&labById(e.sid);e=e||{id:'',date:todayYmd(),start:'',end:'',room:'',title:'',detail:'',show:true};
  var def=ses?S.cal.def[l&&l.kind==='lec'?'lec':'lab']:null;
  openModal('<h3 style="font-size:16px">'+(ses?'ตั้งเฉพาะคาบ: '+esc(labShort(l||{name:e.title})):e.id?'แก้ไขนัดหมาย':'เพิ่มนัดหมาย')+'</h3>'+
    (ses?'<div class="muted" style="margin-top:4px">'+esc(thFull(e.date))+' (เปลี่ยนวันที่ได้ในแท็บ '+(l&&l.kind==='lec'?'บรรยาย':'ปฏิบัติการ')+') ช่องที่เว้นว่างใช้ค่าเริ่มต้น '+esc(def.start+'–'+def.end+(def.room?' '+def.room:''))+'</div>':
      '<label class="fld" style="margin-top:10px"><span class="l">ชื่อนัดหมาย</span><input id="eT" class="in" placeholder="เช่น นัดสอบปฏิบัติการย่อย" value="'+esc(e.title)+'"></label>'+
      '<label class="fld" style="margin-top:10px"><span class="l">วันที่</span><input id="eD" type="date" class="in" value="'+esc(e.date)+'"></label>')+
    '<div class="row" style="margin-top:10px;flex-wrap:nowrap"><label class="fld grow"><span class="l">เวลาเริ่ม</span><input id="eS" type="time" class="in" value="'+esc(ses&&e.start===def.start?'':e.start)+'"></label><label class="fld grow"><span class="l">เวลาเลิก</span><input id="eE" type="time" class="in" value="'+esc(ses&&e.end===def.end?'':e.end)+'"></label></div>'+
    '<label class="fld" style="margin-top:10px"><span class="l">ห้อง / สถานที่</span><input id="eR" class="in" value="'+esc(ses&&e.room===def.room?'':e.room)+'"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">สิ่งที่ต้องเตรียม / ทำ</span><textarea id="eX" class="in" rows="3" placeholder="เช่น ใส่เสื้อกาวน์ อ่านคู่มือปฏิบัติการบทที่ 2 มาก่อน">'+esc(e.detail)+'</textarea></label>'+
    '<label class="row" style="margin-top:10px"><input type="checkbox" id="eShow" class="chk"'+((ses?!e.cancel:e.show!==false)?' checked':'')+'> '+(ses?'มีนัดคาบนี้ (เอาเครื่องหมายออก = งดนัด นิสิตจะเห็นว่างดนัด)':'แสดงให้นิสิตเห็น')+'</label>'+
    '<div class="row" style="margin-top:14px;justify-content:space-between"><div>'+(ses?'<button id="eReset" class="btn ghost sm">ใช้ค่าเริ่มต้นทั้งหมด</button>':e.id?'<button id="eDel" class="btn ghost sm">ลบนัดหมาย</button>':'')+'</div><div class="row"><button id="eNo" class="btn ghost sm">ยกเลิก</button><button id="eOk" class="btn sm">บันทึก</button></div></div>');
  function done(c2){S.cal=c2;closeModal();calDraw();calPush();}
  el('eNo').onclick=closeModal;
  el('eOk').onclick=function(){
    var o={start:el('eS').value,end:el('eE').value,room:el('eR').value,detail:el('eX').value,show:el('eShow').checked};
    if(ses)act(trun('calSaveSession',e.sid,o),'บันทึกแล้ว',done);
    else{o.id=e.id;o.title=el('eT').value;o.date=el('eD').value;act(trun('calSaveEvent',o),'บันทึกแล้ว',done);}
  };
  if(el('eDel'))el('eDel').onclick=function(){if(confirm('ลบนัดหมายนี้?'))act(trun('calDeleteEvent',e.id),'ลบแล้ว',done);};
  if(el('eReset'))el('eReset').onclick=function(){act(trun('calDeleteEvent','ses-'+e.sid),'ใช้ค่าเริ่มต้นแล้ว',done);};
}

/* ===================== เอกสารประกอบการเรียน (ดูได้อย่างเดียว มีลายน้ำ) ===================== */
// นิสิต: รายการเอกสาร
function stuDocs(){
  var D=(x3().docs)||[];
  el('stab').innerHTML='<div class="muted" style="margin:0 2px 12px;line-height:1.7">เปิดอ่านได้ในเว็บนี้เท่านั้น ทุกหน้ามีชื่อและรหัสนิสิตของคุณกำกับ กรุณาอย่าเผยแพร่ต่อ</div>'+
    (D.length?'<div class="card">'+D.map(function(d){var l=d.sid&&labById(d.sid);return '<button class="listrow docrow" data-doc="'+esc(d.id)+'"><span class="dicon">'+ic('doc')+'</span><span class="grow"><b style="font-weight:600;display:block">'+esc(d.title)+'</b><span class="muted">'+d.pages+' หน้า'+(l?' • '+esc(labShort(l)):'')+'</span></span>'+(diffDays(String(d.at).slice(0,10))>-7?'<span class="badge">ใหม่</span>':'')+'</button>';}).join('')+'</div>'
      :'<div class="card"><div class="muted">ยังไม่มีเอกสาร อาจารย์จะเปิดให้อ่านเมื่อถึงเวลา</div></div>');
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-doc]');if(!b)return;
  var id=b.getAttribute('data-doc'),d=((x3().docs)||[]).filter(function(x){return x.id===id;})[0];
  if(d)openViewer(d,false);
});
/* ---- ตัวแสดงเอกสาร ---- */
function wmText(teacher){
  if(teacher)return {a:'ตัวอย่างสำหรับอาจารย์',b:'นิสิตจะเห็นชื่อและรหัสของตนเองตรงนี้'};
  var s=S.data.student;return {a:s.name+'  '+s.id,b:'ไวรัสวิทยา กลุ่ม 3 • เปิดดู '+thShort(todayYmd())+' '+nowHM()+' น. • ห้ามเผยแพร่'};
}
function drawWm(cv,img,w){
  var W=cv.width=img.naturalWidth||img.width,H=cv.height=img.naturalHeight||img.height,x=cv.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);
  var fs=Math.max(16,Math.round(W/30));
  x.save();x.globalAlpha=.13;x.fillStyle='#163a70';x.font='600 '+fs+'px "Noto Sans Thai","Inter",sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.translate(W/2,H/2);x.rotate(-Math.PI/7);
  var stepY=fs*5.2,stepX=Math.max(x.measureText(w.a).width,fs*10)+fs*4,R=Math.hypot(W,H)/2+stepX;
  for(var yy=-R,row=0;yy<R;yy+=stepY,row++)for(var xx=-R+(row%2?stepX/2:0);xx<R;xx+=stepX){x.fillText(w.a,xx,yy);x.font='500 '+Math.round(fs*.55)+'px "Noto Sans Thai","Inter",sans-serif';x.fillText(w.b,xx,yy+fs*.95);x.font='600 '+fs+'px "Noto Sans Thai","Inter",sans-serif';}
  x.restore();
  x.save();x.globalAlpha=.55;x.fillStyle='#163a70';x.font='500 '+Math.round(fs*.5)+'px "Noto Sans Thai","Inter",sans-serif';x.textAlign='right';x.fillText(w.a+' • '+w.b,W-fs*.6,H-fs*.5);x.restore();
}
function openViewer(d,teacher){
  closeViewer();
  var v=document.createElement('div');v.id='viewer';v.className='viewer';v.setAttribute('role','dialog');v.setAttribute('aria-label',d.title);
  var h='';for(var i=1;i<=d.pages;i++)h+='<div class="vpage" data-p="'+i+'"><div class="vload"><div class="spin"></div><span class="muted">หน้า '+i+'</span></div></div>';
  v.innerHTML='<div class="vbar"><button id="vX" class="btn ghost sm">ปิด</button><div class="grow" style="min-width:0"><div class="vt">'+esc(d.title)+'</div><div class="muted" id="vPg">'+d.pages+' หน้า</div></div></div>'+
    '<div class="vbody" id="vBody">'+h+'<div class="muted vnote">เอกสารนี้สำหรับนิสิตในรายวิชาเท่านั้น ทุกหน้ามีชื่อและรหัสของผู้เปิดดูกำกับไว้</div></div>';
  document.body.appendChild(v);document.body.classList.add('noscroll');
  ['contextmenu','dragstart','selectstart','copy'].forEach(function(t){v.addEventListener(t,function(e){e.preventDefault();});});
  el('vX').onclick=closeViewer;
  var wm=wmText(teacher),q=[],act2=0,dead=false;for(i=1;i<=d.pages;i++)q.push(i);
  S.viewerStop=function(){dead=true;};
  function one(){
    if(dead||!q.length)return;var n=q.shift();act2++;
    var p=teacher?trun('docPage',d.id,n):srun('stuDocPage',d.id,n);
    p.then(function(r){
      if(dead)return;var img=new Image();
      img.onload=function(){img.onload=img.onerror=null;if(dead)return;var box=v.querySelector('.vpage[data-p="'+n+'"]');if(!box)return;var cv=document.createElement('canvas');drawWm(cv,img,wm);box.innerHTML='';box.appendChild(cv);box.classList.add('ok');act2--;one();};
      img.onerror=function(){img.onload=img.onerror=null;fail('แสดงภาพไม่ได้');};
      img.src='data:image/jpeg;base64,'+r.img;r.img=null;
    }).catch(function(e){fail(e.message);});
    function fail(m){var box=v.querySelector('.vpage[data-p="'+n+'"]');if(box)box.innerHTML='<div class="vload"><span class="err">หน้า '+n+': '+esc(m)+'</span></div>';act2--;one();}
  }
  one();one();
  var bd=el('vBody');bd.addEventListener('scroll',function(){var P=bd.querySelectorAll('.vpage'),top=bd.scrollTop+bd.clientHeight/3,c=1;
    for(var k=0;k<P.length;k++)if(P[k].offsetTop<=top)c=k+1;el('vPg').textContent='หน้า '+c+' / '+d.pages;},{passive:true});
}
function closeViewer(){var v=el('viewer');if(S.viewerStop)S.viewerStop();if(v){v.querySelectorAll('canvas').forEach(function(c){c.width=c.height=0;});v.remove();}document.body.classList.remove('noscroll');}
document.addEventListener('keydown',function(e){
  if(!el('viewer'))return;
  if(e.key==='Escape'){closeViewer();return;}
  if((e.ctrlKey||e.metaKey)&&/^[spc]$/i.test(e.key)){e.preventDefault();toast('เอกสารนี้ดูได้ในเว็บเท่านั้น',true);}
});

/* ===================== อาจารย์: เมนู เอกสาร ===================== */
function tabDocs(){
  var v=el('tabview');
  v.innerHTML='<div class="card"><h3 style="font-size:16px">เพิ่มเอกสาร (PDF)</h3><div class="muted" style="margin-top:4px;line-height:1.7">ระบบแปลงแต่ละหน้าเป็นภาพในเครื่องของอาจารย์ก่อนอัปโหลด นิสิตจึงไม่ได้รับไฟล์ PDF ต้นฉบับ และทุกหน้าที่นิสิตเปิดจะมีชื่อและรหัสของนิสิตคนนั้นเป็นลายน้ำ</div>'+
    '<label class="fld" style="margin-top:12px"><span class="l">ไฟล์ PDF (ไม่เกิน 150 หน้า)</span><input id="dF" type="file" accept="application/pdf,.pdf" class="in"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">ชื่อที่นิสิตเห็น</span><input id="dT" class="in" placeholder="เช่น สไลด์บรรยาย บทที่ 2"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">ผูกกับคาบเรียน (ไม่บังคับ แสดงในปฏิทินของคาบนั้นด้วย)</span><select id="dS" class="in"><option value="">ไม่ผูกกับคาบ</option>'+labOptions('',['lab','lec'])+'</select></label>'+
    '<div class="row" style="margin-top:12px"><button id="dUp" class="btn sm">อัปโหลด</button><span class="muted">อัปโหลดแล้วยังซ่อนไว้ กดเปิดให้นิสิตดูเมื่อพร้อม</span></div><div id="dProg"></div></div>'+
    '<div class="card"><h3 style="font-size:16px">เอกสารทั้งหมด</h3><div id="dList"><div class="muted" style="padding:8px 0">กำลังโหลด</div></div></div>'+
    '<div class="muted" style="margin:8px 2px;line-height:1.7;font-size:12.5px">ข้อจำกัด: ระบบปิดการดาวน์โหลด การคลิกขวา และการพิมพ์ในหน้าเว็บ แต่ไม่สามารถกันการแคปหน้าจอหรือถ่ายรูปหน้าจอได้ ลายน้ำจึงช่วยให้รู้ว่าภาพที่หลุดออกไปมาจากใคร</div>';
  el('dF').onchange=function(){var f=el('dF').files[0];if(f&&!el('dT').value)el('dT').value=f.name.replace(/\.pdf$/i,'');};
  el('dUp').onclick=docUpload;
  docLoad();
}
function docLoad(){trun('docList').then(docDrawList).catch(function(e){if(el('dList'))el('dList').innerHTML='<div class="err">'+esc(e.message)+'</div>';});}
function docDrawList(L){
  S.docs=L;var b=el('dList');if(!b)return;
  b.innerHTML=L.length?L.map(function(d){var l=d.sid&&labById(d.sid),up=d.status!=='ready';
    return '<div class="listrow" style="align-items:flex-start;flex-wrap:wrap"><span class="dicon">'+ic('doc')+'</span><div class="grow" style="min-width:200px"><div style="font-weight:600">'+esc(d.title)+'</div>'+
      '<div class="muted">'+d.pages+' หน้า'+(d.bytes?' • '+(d.bytes/1048576).toFixed(1)+' MB':'')+(l?' • '+esc(labShort(l)):'')+' • เพิ่มเมื่อ '+esc(tshort(d.at))+'</div>'+
      (up?'<div class="muted" style="color:var(--bad-fg)">อัปโหลดไม่เสร็จ ลบแล้วอัปโหลดใหม่</div>':'')+'</div>'+
      '<div class="row" style="gap:6px">'+(up?'':'<span class="badge '+(d.show?'ok':'gray')+'">'+(d.show?'นิสิตเห็นแล้ว':'ซ่อนอยู่')+'</span><button class="btn sm '+(d.show?'ghost':'green')+'" data-ds="'+esc(d.id)+'">'+(d.show?'ซ่อน':'เปิดให้นิสิตดู')+'</button><button class="btn ghost sm" data-dv="'+esc(d.id)+'">ดูตัวอย่าง</button><button class="btn ghost sm" data-de="'+esc(d.id)+'">แก้ไข</button>')+
      '<button class="btn ghost sm" data-dd="'+esc(d.id)+'">ลบ</button></div></div>';}).join(''):'<div class="muted" style="padding:8px 0">ยังไม่มีเอกสาร</div>';
  b.onclick=function(e){var x=e.target.closest('button');if(!x)return;var g=function(a){return x.getAttribute(a);},id=g('data-ds')||g('data-dv')||g('data-de')||g('data-dd'),d=L.filter(function(q){return q.id===id;})[0];if(!d)return;
    if(g('data-ds'))act(trun('docSet',id,{show:!d.show}),d.show?'ซ่อนเอกสารแล้ว':'เปิดให้นิสิตดูแล้ว',docDrawList);
    else if(g('data-dv'))openViewer(d,true);
    else if(g('data-dd')){if(confirm('ลบเอกสาร "'+d.title+'"? นิสิตจะเปิดดูไม่ได้อีก (ไฟล์ภาพถูกย้ายไปถังขยะใน Google Drive)'))act(trun('docDelete',id),'ลบแล้ว',docDrawList);}
    else docEdit(d);};
}
function docEdit(d){
  openModal('<h3 style="font-size:16px">แก้ไขเอกสาร</h3><label class="fld" style="margin-top:10px"><span class="l">ชื่อที่นิสิตเห็น</span><input id="deT" class="in" value="'+esc(d.title)+'"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">ผูกกับคาบเรียน</span><select id="deS" class="in"><option value="">ไม่ผูกกับคาบ</option>'+labOptions(d.sid,['lab','lec'])+'</select></label>'+
    '<div class="row" style="margin-top:14px;justify-content:flex-end"><button id="deNo" class="btn ghost sm">ยกเลิก</button><button id="deOk" class="btn sm">บันทึก</button></div>');
  el('deNo').onclick=closeModal;
  el('deOk').onclick=function(){act(trun('docSet',d.id,{title:el('deT').value,sid:el('deS').value}),'บันทึกแล้ว',function(L){closeModal();docDrawList(L);});};
}
// โหลด pdf.js เฉพาะตอนอาจารย์อัปโหลด
function pdfOpen(file){
  if(window.__pdfOpen)return window.__pdfOpen(file);
  var base=new URL('assets/pdfjs/',location.href).href;
  return import(base+'pdf.min.js').then(function(lib){
    lib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';
    return file.arrayBuffer().then(function(buf){return lib.getDocument({data:buf}).promise;});
  }).then(function(pdf){
    return {numPages:pdf.numPages,render:function(n){return pdf.getPage(n).then(function(pg){
      var v1=pg.getViewport({scale:1}),sc=Math.min(2.6,1500/Math.max(v1.width,1)),vp=pg.getViewport({scale:sc}),cv=document.createElement('canvas');
      cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);var x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);
      return pg.render({canvasContext:x,viewport:vp}).promise.then(function(){var u=cv.toDataURL('image/jpeg',.82);cv.width=cv.height=0;pg.cleanup();return u;});});},
      close:function(){try{pdf.destroy();}catch(e){}}};
  });
}
function docUpload(){
  var f=el('dF').files[0],title=el('dT').value.trim(),sid=el('dS').value,pr=el('dProg');
  if(!f){toast('เลือกไฟล์ PDF ก่อน',true);return;}
  if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){toast('รองรับเฉพาะไฟล์ PDF',true);return;}
  if(!title){toast('ใส่ชื่อเอกสารก่อน',true);return;}
  var btn=el('dUp');btn.disabled=true;var P,id,files=[],bytes=0,done=0,stop=false;
  function show(m,k){if(el('dProg'))el('dProg').innerHTML='<div style="margin-top:12px"><div class="row" style="justify-content:space-between"><span>'+m+'</span><span class="muted">'+(k==null?'':Math.round(k*100)+'%')+'</span></div><div class="bar" style="margin-top:6px"><i style="width:'+Math.round((k||0)*100)+'%"></i></div></div>';}
  function end(err){btn.disabled=false;if(P&&P.close)P.close();window.onbeforeunload=null;
    if(err){if(el('dProg'))el('dProg').innerHTML='<div class="err">'+esc(err)+'</div>';toast(err,true);if(id)docLoad();}}
  show('กำลังเปิดไฟล์',0);window.onbeforeunload=function(){return 'กำลังอัปโหลด';};
  pdfOpen(f).then(function(p){P=p;if(P.numPages>150)throw new Error('เอกสารมี '+P.numPages+' หน้า เกิน 150 หน้า กรุณาแบ่งไฟล์');
    return trun('docBegin',{title:title,sid:sid,pages:P.numPages});})
  .then(function(r){id=r.id;
    var next=1;
    function worker(){if(stop||next>P.numPages)return Promise.resolve();var n=next++;
      return P.render(n).then(function(u){return trun('docPutPage',id,n,u);}).then(function(x){files[x.n-1]=x.file;bytes+=x.bytes;done++;show('อัปโหลดหน้า '+done+' / '+P.numPages,done/P.numPages);return worker();})
        .catch(function(e){stop=true;throw e;});}
    return Promise.all([worker(),worker()]);})
  .then(function(){show('กำลังบันทึก',1);return trun('docFinish',id,files,bytes);})
  .then(function(L){end();el('dF').value='';el('dT').value='';if(el('dProg'))el('dProg').innerHTML='<div class="callout ok" style="margin-top:12px">อัปโหลดแล้ว '+files.length+' หน้า กด เปิดให้นิสิตดู เมื่อพร้อม</div>';docDrawList(L);})
  .catch(function(e){end((e&&e.message)||'อัปโหลดไม่สำเร็จ');});
}

/* ====================== อาจารย์: รายชื่อนิสิต + รูป + ช่วยเหลือ ====================== */
function loadPhotos(cb){if(S.phLoaded){cb();return;}trun('admPhotos').then(function(m){S.ph=m;S.phLoaded=true;cb();}).catch(function(){cb();});}
function profOf(id){return (S.data.profiles||{})[id]||{};}
function tabRoster(){
  var v=el('tabview');S.rf=S.rf||{q:'',f:'all'};
  v.innerHTML=
  '<div class="card"><h3 style="font-size:15px">เพิ่ม / นำเข้ารายชื่อ</h3>'+
    '<div class="row" style="margin-top:10px"><button id="imp" class="btn green sm">ดึงรายชื่อจาก Sheet “'+esc(S.data.rosterSheet)+'”</button><span class="muted">ดึงรหัส/ชื่อ/ชื่อเล่นเข้าระบบ (รหัสผ่านเริ่มต้น = เลข 4 ตัวท้าย)</span></div>'+
    '<div style="margin-top:14px"><div class="muted" style="margin-bottom:6px">หรือวางเพิ่มเอง ทีละบรรทัด: <span class="mono">รหัส, ชื่อ-สกุล, รหัสผ่าน(ถ้ามี)</span></div>'+
    '<textarea id="ros" class="in" rows="3" placeholder="67030099, นายทดสอบ ระบบ&#10;67030100, นางสาวตัวอย่าง ดี, 1234"></textarea><button id="rosAdd" class="btn sm" style="margin-top:8px">เพิ่มรายชื่อ</button></div></div>'+
  '<div class="card" style="padding:0"><div style="padding:14px 16px"><div class="row" style="justify-content:space-between"><h3 style="font-size:15px">รายชื่อนิสิต ('+S.data.students.length+' คน)</h3>'+
    '<div class="row"><input id="rq" class="in" style="width:170px;padding:6px 10px" placeholder="ค้นหา รหัส/ชื่อ" value="'+esc(S.rf.q)+'"><select id="rfl" class="in" style="width:auto;padding:6px 10px">'+
    [['all','ทั้งหมด'],['nophoto','ยังไม่มีรูป'],['noemail','ยังไม่มีอีเมล'],['nogroup','ยังไม่มีกลุ่ม'],['nologin','ยังไม่เคยเข้าระบบ'],['must','รอเปลี่ยนรหัส']].map(function(o){return '<option value="'+o[0]+'"'+(S.rf.f===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div></div>'+
    '<div id="rosStat" class="muted" style="margin-top:6px"></div></div><div id="rosTable" style="overflow-x:auto"></div></div>';
  el('imp').onclick=function(){act(trun('importRoster'),'ดึงรายชื่อสำเร็จ',function(d){S.data=d;renderTeacher();});};
  el('rosAdd').onclick=function(){var t=el('ros').value;if(!t.trim())return;act(trun('addStudents',t),'เพิ่มแล้ว',function(d){S.data=d;renderTeacher();});};
  el('rq').oninput=function(){S.rf.q=this.value;drawRoster();};el('rfl').onchange=function(){S.rf.f=this.value;drawRoster();};
  loadPhotos(drawRoster);
}
function rosFilter(s){
  var p=profOf(s.id),q=(S.rf.q||'').toLowerCase(),f=S.rf.f;
  if(q&&(s.id+' '+s.name+' '+(s.nickname||'')).toLowerCase().indexOf(q)<0)return false;
  return f==='all'||(f==='nophoto'&&!p.photo)||(f==='noemail'&&!p.email)||(f==='nogroup'&&!p.gid)||(f==='nologin'&&!p.logins)||(f==='must'&&p.must);
}
function drawRoster(){
  if(!el('rosTable'))return;var all=S.data.students,list=all.filter(rosFilter);
  if(!all.length){el('rosTable').innerHTML='<div class="muted center" style="padding:24px">ยังไม่มีนิสิต — กดปุ่มดึงรายชื่อด้านบน</div>';return;}
  var P=all.map(function(s){return profOf(s.id);});
  el('rosStat').innerHTML='มีรูป '+P.filter(function(p){return p.photo;}).length+' · มีอีเมล '+P.filter(function(p){return p.email;}).length+' · มีกลุ่ม '+P.filter(function(p){return p.gid;}).length+' · เคยเข้าระบบ '+P.filter(function(p){return p.logins;}).length+' / '+all.length+(list.length!==all.length?' · แสดง '+list.length+' คน':'');
  el('rosTable').innerHTML='<table><thead><tr><th>รูป / รหัส</th><th>ชื่อ-สกุล</th><th>ชื่อเล่น</th><th>กลุ่ม</th><th>สถานะ</th><th>รหัสผ่าน</th><th></th></tr></thead><tbody>'+
    (list.map(function(s){var p=profOf(s.id);return '<tr><td><button class="btn icon" style="padding:0;color:inherit" data-m="'+esc(s.id)+'"><span class="row" style="flex-wrap:nowrap">'+av(s.name,S.ph[s.id],'sm')+'<span class="mono">'+esc(s.id)+'</span></span></button></td>'+
      '<td><input class="in" style="padding:5px 8px;min-width:150px" data-f="name" data-s="'+esc(s.id)+'" value="'+esc(s.name)+'"></td>'+
      '<td><input class="in" style="padding:5px 8px;width:90px" data-f="nickname" data-s="'+esc(s.id)+'" value="'+esc(s.nickname||'')+'"></td>'+
      '<td>'+(p.group?'<span class="badge">'+esc(p.group)+'</span>'+(p.caseNo?' <span class="badge gray">เคส '+esc(p.caseNo)+'</span>':''):'<span class="muted">—</span>')+'</td>'+
      '<td class="muted" style="white-space:nowrap">'+(p.photo?'':'<s></s>')+' '+(p.email?'':'<s></s>')+(p.logins?' · '+esc(tshort(p.lastLogin)):' · ยังไม่เข้า')+(p.must?' <span class="badge warn">รอเปลี่ยนรหัส</span>':'')+'</td>'+
      '<td>'+(s.pwSet?'<span class="badge gray">นิสิตตั้งเอง</span>':'<input class="in mono" style="padding:5px 8px;width:90px" data-f="password" data-s="'+esc(s.id)+'" value="'+esc(s.password)+'">')+'</td>'+
      '<td style="white-space:nowrap"><button class="btn ghost sm" data-m="'+esc(s.id)+'">จัดการ</button> <button class="btn icon" data-del="'+esc(s.id)+'">ลบ</button></td></tr>';}).join('')||'<tr><td colspan="7" class="muted center" style="padding:20px">ไม่พบนิสิตตามเงื่อนไข</td></tr>')+'</tbody></table>';
  var t=el('rosTable');
  t.querySelectorAll('input[data-f]').forEach(function(inp){inp.onchange=function(){var sid=inp.getAttribute('data-s'),f=inp.getAttribute('data-f');trun('updateStudent',sid,f,inp.value).then(function(){toast('บันทึกแล้ว');}).catch(function(e){toast(e.message,true);});
    var s=S.data.students.filter(function(x){return x.id===sid;})[0];if(s)s[f]=inp.value;};});
  t.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){stuModal(b.getAttribute('data-m'));};});
  t.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(!confirm('ลบนิสิตคนนี้และข้อมูลทั้งหมด?'))return;act(trun('deleteStudent',b.getAttribute('data-del')),'',function(d){S.data=d;renderTeacher();});};});
}
function stuModal(id){
  if(!S.tg){trun('admGroups').then(function(r){S.tg=r;stuModal(id);}).catch(function(){S.tg={groups:[],ungrouped:[]};stuModal(id);});return;}
  var s=S.data.students.filter(function(x){return x.id===id;})[0];if(!s)return;var p=profOf(id),ph=S.ph[id];
  var gs=(S.tg&&S.tg.groups)||[];
  openModal('<div class="row" style="justify-content:space-between;align-items:flex-start"><div class="row" style="gap:14px">'+av(s.name,ph,'lg')+'<div><h3 style="font-size:17px">'+esc(s.name)+'</h3><div class="muted">'+esc(s.id)+(s.nickname?' · '+esc(s.nickname):'')+'</div>'+
    (p.group?'<div style="margin-top:4px"><span class="badge">'+esc(p.group)+'</span>'+(p.caseNo?' <span class="badge gray">เคส '+esc(p.caseNo)+'</span>':'')+'</div>':'<div class="muted" style="margin-top:4px">ยังไม่มีกลุ่ม</div>')+'</div></div><button id="mX" class="btn ghost sm">ปิด</button></div>'+
    '<div class="ibox" style="margin-top:12px;line-height:1.9">เข้าระบบ: '+(p.logins?p.logins+' ครั้ง · ล่าสุด '+esc(tshort(p.lastLogin)):'ยังไม่เคยเข้า')+'<br>รหัสผ่าน: '+(s.pwSet?'นิสิตตั้งเอง':'ค่าที่อาจารย์ตั้ง ('+esc(s.password)+')')+(p.must?' · <b>รอนิสิตตั้งรหัสใหม่</b>':'')+'</div>'+
    '<label class="fld" style="margin-top:12px"><span class="l">อีเมล (อาจารย์แก้ให้ได้)</span></label><div class="row"><input id="mEm" class="in grow" value="'+esc(p.email||'')+'" placeholder="ยังไม่ได้กรอก"><button id="mEmS" class="btn sm">บันทึก</button></div>'+
    '<div class="row" style="margin-top:14px"><button id="mRst" class="btn dark sm">รีเซ็ตรหัสผ่าน</button><button id="mView" class="btn ghost sm">ดูในมุมมองนิสิต</button><button id="mMsg" class="btn ghost sm">ส่งแจ้งเตือน</button>'+(ph?'<button id="mPh" class="btn ghost sm">ลบรูป</button>':'')+'</div>'+
    '<div class="muted" style="margin-top:8px">รีเซ็ตแล้วรหัสผ่านจะเป็น “รหัสนิสิต” และระบบบังคับให้นิสิตตั้งรหัสใหม่เมื่อเข้าครั้งถัดไป</div>'+
    (gs.length?'<div class="row" style="margin-top:12px"><span class="muted">ย้ายกลุ่ม:</span><select id="mMv" class="in" style="width:auto"><option value="">— ไม่มีกลุ่ม —</option>'+gs.map(function(g){return '<option value="'+esc(g.id)+'"'+(g.id===p.gid?' selected':'')+'>'+esc(g.name)+'</option>';}).join('')+'</select><button id="mMvB" class="btn ghost sm">ย้าย</button></div>':''));
  el('mX').onclick=closeModal;
  el('mEmS').onclick=function(){act(trun('admSetEmail',id,el('mEm').value),'บันทึกอีเมลแล้ว',function(r){p.email=r;S.data.profiles[id]=p;drawRoster();});};
  el('mRst').onclick=function(){if(!confirm('รีเซ็ตรหัสผ่านของ '+s.name+' ?'))return;act(trun('admResetPassword',id),'',function(r){p.must=true;s.password=r.password;s.pwSet=false;closeModal();drawRoster();alert('รีเซ็ตแล้ว: รหัสผ่านชั่วคราวคือรหัสนิสิต ('+r.password+')'+(r.mailed?'\nส่งอีเมลแจ้งนิสิตแล้ว':''));});};
  el('mView').onclick=function(){act(trun('admViewAs',id),'',function(d){S._t={data:S.data,tab:S.tab};S.viewAs=true;S.role='student';S.cred={id:id,pw:''};S.data=d;S.stab='home';closeModal();renderStudent();});};
  el('mMsg').onclick=function(){S.nTo='IDS:'+id;S.tab='notify';renderTeacher();};
  if(el('mPh'))el('mPh').onclick=function(){act(trun('admClearPhoto',id),'ลบรูปแล้ว',function(){delete S.ph[id];p.photo=false;closeModal();drawRoster();});};
  if(el('mMvB'))el('mMvB').onclick=function(){act(trun('admMove',id,el('mMv').value),'ย้ายแล้ว',function(r){S.tg=r;refreshProfiles(function(){closeModal();drawRoster();});});};
}
function refreshProfiles(cb){run('teacherLogin',S.pin).then(function(d){S.data=d;cb();}).catch(function(){cb();});}

/* ====================== อาจารย์: จัดการกลุ่ม ====================== */
function stN(id){var s=S.data.students.filter(function(x){return x.id===id;})[0];return s?s.name:id;}
function tabGroups(){
  el('tabview').innerHTML='<div class="card muted center">กำลังโหลดข้อมูลกลุ่ม…</div>';
  loadPhotos(function(){trun('admGroups').then(function(r){S.tg=r;drawGroups();}).catch(function(e){el('tabview').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});});
}
function gDone(r){S.tg=r;drawGroups();refreshProfiles(function(){});}
function drawGroups(){
  if(S.tab!=='groups'||!el('tabview'))return;
  var r=S.tg,c=r.cfg,gs=r.groups,ung=r.ungrouped,tot=S.data.students.length;
  var gopt=function(sel,skip){return gs.filter(function(g){return g.id!==skip;}).map(function(g){return '<option value="'+esc(g.id)+'"'+(g.id===sel?' selected':'')+'>'+esc(g.name)+' ('+g.members.length+')</option>';}).join('');};
  el('tabview').innerHTML=
  '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:15px">ตั้งค่าการจัดกลุ่ม</h3><span class="muted">นิสิต '+tot+' คน · '+gs.length+' กลุ่ม · ยังไม่มีกลุ่ม '+ung.length+' คน</span></div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:10px">'+
      '<label class="fld"><span class="l">ขนาดกลุ่มมาตรฐาน (คน)</span><input id="gcS" class="in" type="number" min="1" max="8" value="'+c.size+'"></label>'+
      '<label class="fld"><span class="l">รับได้สูงสุด (คน)</span><input id="gcM" class="in" type="number" min="1" max="10" value="'+c.max+'"></label>'+
      '<label class="fld"><span class="l">กำหนดจัดกลุ่ม (ข้อความ)</span><input id="gcD" class="in" placeholder="เช่น 30 พ.ย. 69" value="'+esc(c.due)+'"></label></div>'+
    '<label class="row" style="margin-top:10px;cursor:pointer"><input id="gcL" class="chk" type="checkbox"'+(c.lock?' checked':'')+'><span>ปิดการจัดกลุ่ม (นิสิตสร้าง/เข้า/ออกกลุ่มเองไม่ได้ อาจารย์ยังแก้ไขได้)</span></label>'+
    '<div class="row" style="margin-top:10px"><button id="gcSave" class="btn sm">บันทึกการตั้งค่า</button><span class="muted">'+(tot%c.size?'หมายเหตุ: '+tot+' คนหาร '+c.size+' ไม่ลงตัว จะมี 1 กลุ่มที่มีสมาชิก '+Math.min(c.max,c.size+1)+' คน':'')+'</span></div></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:15px">ยังไม่มีกลุ่ม ('+ung.length+')</h3>'+
    '<div class="row"><button id="gAuto" class="btn green sm"'+(ung.length?'':' disabled style="opacity:.5"')+'>จัดกลุ่มอัตโนมัติให้คนที่เหลือ</button><button id="gExp" class="btn ghost sm">ส่งออกเป็นชีต</button><button id="gClr" class="btn ghost sm" style="color:var(--bad-fg)">ล้างกลุ่มทั้งหมด</button></div></div>'+
    (ung.length?'<div style="margin-top:8px">'+ung.map(function(i){return '<div class="listrow">'+av(stN(i),S.ph[i],'sm')+'<div class="grow">'+esc(stN(i))+' <span class="muted">'+esc(i)+'</span></div>'+(gs.length?'<select class="in" style="width:auto;padding:5px 8px" data-ug="'+esc(i)+'"><option value="">ใส่เข้ากลุ่ม…</option>'+gopt('')+'</select>':'')+'</div>';}).join('')+'</div>':'<div class="muted" style="margin-top:6px">ทุกคนมีกลุ่มแล้ว </div>')+'</div>'+
  '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;margin-top:14px">'+gs.map(function(g){
    return '<div class="card" style="margin:0;padding:12px"><div class="row" style="justify-content:space-between"><b>'+esc(g.name)+'</b><span>'+(g.caseNo?'<span class="badge gray">เคส '+esc(g.caseNo)+'</span> ':'')+'<span class="badge'+(g.members.length>c.max?' warn':'')+'">'+g.members.length+' คน</span></span></div>'+
      g.members.map(function(i){return '<div class="listrow" style="padding:6px 0">'+av(stN(i),S.ph[i],'sm')+'<div class="grow">'+esc(stN(i))+(i===g.leader?' <span title="หัวหน้ากลุ่ม"></span>':'')+'<div class="muted">'+esc(i)+'</div></div>'+
        '<select class="in" style="width:96px;padding:4px 6px;font-size:12px" data-mv="'+esc(i)+'"><option value="'+esc(g.id)+'">ย้าย…</option><option value="">ออกจากกลุ่ม</option>'+gopt('',g.id)+'</select></div>';}).join('')+
      (g.pending&&g.pending.length?'<div class="muted" style="margin-top:6px">รอยืนยัน: '+g.pending.map(function(i){return esc(stN(i));}).join(', ')+'</div>':'')+
      '<div class="row" style="margin-top:8px"><button class="btn ghost sm" data-ed="'+esc(g.id)+'">แก้ไข</button><button class="btn icon" data-gd="'+esc(g.id)+'">ลบ</button></div></div>';}).join('')+'</div>';
  var t=el('tabview');
  el('gcSave').onclick=function(){act(trun('admGroupCfg',{size:+el('gcS').value,max:+el('gcM').value,due:el('gcD').value,lock:el('gcL').checked}),'บันทึกแล้ว',gDone);};
  el('gAuto').onclick=function(){var n=prompt('จัดกลุ่มอัตโนมัติ กลุ่มละกี่คน?',String(c.size));if(!n)return;act(trun('admAutoGroup',+n),'จัดกลุ่มให้แล้ว (นิสิตได้รับแจ้งเตือน)',gDone);};
  el('gExp').onclick=function(){act(trun('admExportGroups'),'',function(r){toast('สร้างชีต “'+r.sheet+'” แล้ว ('+r.rows+' แถว) — เปิดดูใน Google Sheet');});};
  el('gClr').onclick=function(){if(prompt('การล้างกลุ่มจะลบทุกกลุ่มและคำเชิญ (คะแนนไม่หาย) พิมพ์ “ยืนยัน” เพื่อดำเนินการ')==='ยืนยัน')act(trun('admClearGroups'),'ล้างกลุ่มแล้ว',gDone);};
  t.querySelectorAll('[data-ug]').forEach(function(s){s.onchange=function(){if(s.value)act(trun('admMove',s.getAttribute('data-ug'),s.value),'ใส่เข้ากลุ่มแล้ว',gDone);};});
  t.querySelectorAll('[data-mv]').forEach(function(s){s.onchange=function(){var from=s.options[0].value;if(s.value===from)return;act(trun('admMove',s.getAttribute('data-mv'),s.value),'ย้ายแล้ว',gDone);};});
  t.querySelectorAll('[data-gd]').forEach(function(b){b.onclick=function(){var g=gs.filter(function(x){return x.id===b.getAttribute('data-gd');})[0];if(confirm('ลบกลุ่ม “'+g.name+'” ? สมาชิกจะกลับไปเป็นยังไม่มีกลุ่ม'))act(trun('admGroupDelete',g.id),'ลบกลุ่มแล้ว',gDone);};});
  t.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){editGroup(gs.filter(function(x){return x.id===b.getAttribute('data-ed');})[0]);};});
}
function editGroup(g){
  openModal('<h3 style="font-size:16px">แก้ไขกลุ่ม</h3><label class="fld" style="margin-top:10px"><span class="l">ชื่อกลุ่ม</span><input id="egN" class="in" maxlength="40" value="'+esc(g.name)+'"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">หัวหน้ากลุ่ม</span><select id="egL" class="in">'+g.members.map(function(i){return '<option value="'+esc(i)+'"'+(i===g.leader?' selected':'')+'>'+esc(stN(i))+'</option>';}).join('')+'</select></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">บันทึกของอาจารย์ (นิสิตไม่เห็น)</span><input id="egO" class="in" maxlength="200" value="'+esc(g.note||'')+'"></label>'+
    '<div class="row" style="margin-top:14px;justify-content:flex-end"><button id="egX" class="btn ghost sm">ยกเลิก</button><button id="egS" class="btn sm">บันทึก</button></div>');
  el('egX').onclick=closeModal;
  el('egS').onclick=function(){act(trun('admGroupSave',{id:g.id,name:el('egN').value,members:g.members,leader:el('egL').value,note:el('egO').value}),'บันทึกกลุ่มแล้ว',function(r){closeModal();gDone(r);});};
}

/* ====================== อาจารย์: Case study ====================== */
function tabCases(){
  el('tabview').innerHTML='<div class="card muted center">กำลังโหลดข้อมูลเคส…</div>';
  Promise.all([trun('admCases'),trun('admGroups')]).then(function(r){S.tc=r[0];S.tg=r[1];drawCases();}).catch(function(e){el('tabview').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});
}
function cDone(r){if(r.cases)S.tc=r;else{S.tg=r;}drawCases();}
function drawCases(){
  if(S.tab!=='cases'||!el('tabview'))return;
  var c=S.tc,gs=S.tg.groups,used={};gs.forEach(function(g){if(g.caseNo)used[g.caseNo]=(used[g.caseNo]||0)+1;});
  var asg=gs.filter(function(g){return g.caseNo;}).length;
  el('tabview').innerHTML=
  '<div class="card"><h3 style="font-size:15px">คำชี้แจงการส่งงาน (นิสิตเห็นในแท็บ “เคส”)</h3><div class="muted" style="margin:4px 0 10px">ระบบแค่แจ้งนิสิตว่าส่งงานอย่างไร/เมื่อไร ไม่เก็บไฟล์งานในระบบ</div>'+
    '<label class="fld"><span class="l">วิธีส่งงาน / คำแนะนำ</span><textarea id="ctT" class="in" rows="4" placeholder="เช่น ให้แต่ละกลุ่มสรุปเคสเป็นสไลด์ 5 หน้า ส่งทางลิงก์ด้านล่างภายในกำหนด">'+esc(c.task)+'</textarea></label>'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><label class="fld"><span class="l">กำหนดส่ง</span><input id="ctD" class="in" placeholder="เช่น 15 ธ.ค. 69 เวลา 23.59 น." value="'+esc(c.due)+'"></label>'+
    '<label class="fld"><span class="l">ลิงก์ช่องทางส่งงาน (ถ้ามี)</span><input id="ctL" class="in" placeholder="https://…" value="'+esc(c.link)+'"></label></div>'+
    '<label class="fld" style="margin-top:10px"><span class="l">เอกสารอ้างอิง (แสดงใต้เคสของนิสิต)</span><textarea id="ctR" class="in" rows="3">'+esc(c.refs)+'</textarea></label><button id="ctS" class="btn sm" style="margin-top:10px">บันทึกคำชี้แจง</button></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:15px">มอบหมายเคสให้แต่ละกลุ่ม ('+asg+'/'+gs.length+' กลุ่ม · มี '+c.cases.length+' เคส)</h3>'+
    '<div class="row"><button id="cAu" class="btn green sm">สุ่มให้กลุ่มที่ยังไม่มีเคส</button><button id="cRe" class="btn ghost sm">สุ่มใหม่ทั้งหมด</button></div></div>'+
    (gs.length?'<div style="overflow-x:auto;margin-top:8px"><table><thead><tr><th>กลุ่ม</th><th>สมาชิก</th><th>เคส</th></tr></thead><tbody>'+gs.map(function(g){
      return '<tr><td><b>'+esc(g.name)+'</b></td><td class="muted">'+g.members.map(stN).map(esc).join(', ')+'</td><td><select class="in" style="width:auto;padding:5px 8px" data-ca="'+esc(g.id)+'"><option value="">— ยังไม่ระบุ —</option>'+
        c.cases.map(function(k){return '<option value="'+esc(k.no)+'"'+(k.no===g.caseNo?' selected':'')+'>No.'+esc(k.no)+(used[k.no]>1?' (ซ้ำ)':(used[k.no]&&k.no!==g.caseNo?' (ถูกใช้แล้ว)':''))+'</option>';}).join('')+'</select></td></tr>';}).join('')+'</tbody></table></div>':'<div class="muted" style="margin-top:8px">ยังไม่มีกลุ่ม — จัดกลุ่มที่แท็บ “กลุ่ม” ก่อน</div>')+
    '<div class="ibox" style="margin-top:12px"><div class="row" style="justify-content:space-between"><div><b>เปิดเผยเคสให้นิสิต: '+(c.released?'<span style="color:var(--ok)">เปิดอยู่</span>':'<span style="color:var(--bad-fg)">ยังซ่อนอยู่</span>')+'</b><div class="muted">นิสิตเห็นเนื้อหาเฉพาะเคสของกลุ่มตนเอง เมื่อเปิดเผย ระบบแจ้งเตือนสมาชิกที่ได้รับเคสแล้วทุกคน</div></div>'+
    '<div class="row">'+(c.released?'':'<label class="muted"><input id="cEm" type="checkbox" class="chk"> ส่งอีเมลด้วย</label>')+'<button id="cRel" class="btn '+(c.released?'ghost':'')+' sm">'+(c.released?'ซ่อนเคสอีกครั้ง':'เปิดเผยเคส')+'</button></div></div></div></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:15px">คลังเคส ('+c.cases.length+')</h3><button id="cNew" class="btn sm">+ เพิ่มเคส</button></div>'+
    '<div class="muted" style="margin:4px 0 8px">นำเข้า 16 เคสจากไฟล์ PDF แล้ว (ในไฟล์ระบุ “17 กรณีศึกษา” แต่มีเคสหมายเลข 1–8 และ 10–17 ไม่มีหมายเลข 9 — เพิ่มได้ที่ปุ่มด้านบน)</div>'+
    c.cases.map(function(k){return '<div class="listrow"><span class="idx">'+esc(k.no)+'</span><div class="grow"><b>'+esc(k.title||'Case study No. '+k.no)+'</b><div class="muted">'+esc(k.text.slice(0,110))+'…</div></div>'+(used[k.no]?'<span class="badge">'+used[k.no]+' กลุ่ม</span>':'')+'<button class="btn ghost sm" data-ce="'+esc(k.no)+'">แก้ไข</button><button class="btn icon" data-cd="'+esc(k.no)+'">ลบ</button></div>';}).join('')+'</div>';
  var t=el('tabview');
  el('ctS').onclick=function(){act(trun('admCaseCfg',{task:el('ctT').value,due:el('ctD').value,link:el('ctL').value,refs:el('ctR').value}),'บันทึกคำชี้แจงแล้ว',cDone);};
  el('cAu').onclick=function(){act(trun('admCaseAuto',false),'',function(r){toast('สุ่มให้ '+r.assigned+' กลุ่ม'+(r.short?' (ยังขาดเคสอีก '+r.short+' กลุ่ม — เพิ่มเคสได้)':''),!!r.short);cDone(r);});};
  el('cRe').onclick=function(){if(confirm('สุ่มใหม่ทั้งหมด? การมอบหมายเดิมจะถูกแทนที่'))act(trun('admCaseAuto',true),'สุ่มใหม่แล้ว',cDone);};
  el('cRel').onclick=function(){var on=!c.released;if(!confirm(on?'เปิดเผยเคสให้นิสิตตอนนี้? ทุกคนที่กลุ่มได้รับเคสจะได้รับแจ้งเตือน':'ซ่อนเคสจากนิสิต?'))return;
    act(trun('admCaseRelease',on,on&&el('cEm')&&el('cEm').checked),'',function(r){toast(on?'เปิดเผยแล้ว แจ้งเตือน '+r.notified+' คน'+(r.mailed?' · อีเมล '+r.mailed:'')+(r.mailError?' · ส่งอีเมลไม่สำเร็จ':''):'ซ่อนเคสแล้ว',!!r.mailError);cDone(r);});};
  t.querySelectorAll('[data-ca]').forEach(function(s){s.onchange=function(){act(trun('admCaseAssign',s.getAttribute('data-ca'),s.value),'มอบหมายแล้ว',cDone);};});
  t.querySelectorAll('[data-ce]').forEach(function(b){b.onclick=function(){caseModal(c.cases.filter(function(k){return k.no===b.getAttribute('data-ce');})[0]);};});
  t.querySelectorAll('[data-cd]').forEach(function(b){b.onclick=function(){if(confirm('ลบเคส No.'+b.getAttribute('data-cd')+' ? กลุ่มที่ได้เคสนี้จะกลับเป็นยังไม่ระบุ'))act(trun('admCaseDelete',b.getAttribute('data-cd')),'ลบเคสแล้ว',function(r){cDone(r);tabCases();});};});
  el('cNew').onclick=function(){var mx=Math.max.apply(null,[0].concat(c.cases.map(function(k){return +k.no;})));caseModal({no:'',title:'',text:'',note:'',isNew:true,hint:mx+1});};
}
function caseModal(k){
  openModal('<h3 style="font-size:16px">'+(k.isNew?'เพิ่มเคสใหม่':'แก้ไขเคส No.'+esc(k.no))+'</h3>'+
    '<div style="display:grid;grid-template-columns:90px 1fr;gap:10px;margin-top:10px"><label class="fld"><span class="l">หมายเลข</span><input id="kNo" class="in" type="number" min="1" max="99" value="'+esc(k.no||k.hint||'')+'"></label>'+
    '<label class="fld"><span class="l">ชื่อเรื่อง (ไม่บังคับ — อย่าใส่ชื่อโรค)</span><input id="kTi" class="in" maxlength="120" value="'+esc(k.title)+'"></label></div>'+
    '<label class="fld" style="margin-top:10px"><span class="l">เนื้อหาเคส</span><textarea id="kTx" class="in" rows="9">'+esc(k.text)+'</textarea></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">ปล. / ค่าอ้างอิง (ไม่บังคับ)</span><textarea id="kNt" class="in" rows="3">'+esc(k.note)+'</textarea></label><div id="kErr"></div>'+
    '<div class="row" style="margin-top:14px;justify-content:flex-end"><button id="kX" class="btn ghost sm">ยกเลิก</button><button id="kS" class="btn sm">บันทึกเคส</button></div>');
  el('kX').onclick=closeModal;
  el('kS').onclick=function(){busy(true);trun('admCaseSave',{oldNo:k.isNew?'':k.no,no:el('kNo').value,title:el('kTi').value,text:el('kTx').value,note:el('kNt').value}).then(function(r){busy(false);closeModal();toast('บันทึกเคสแล้ว');S.tc=r;trun('admGroups').then(function(g){S.tg=g;drawCases();});}).catch(function(e){busy(false);el('kErr').innerHTML='<div class="err">'+esc(e.message)+'</div>';});};
}

/* ====================== อาจารย์: ประกาศ / แจ้งเตือน ====================== */
function tabNotify(){
  el('tabview').innerHTML='<div class="card muted center">กำลังโหลด…</div>';
  Promise.all([trun('admNotifs'),trun('admGroups')]).then(function(r){S.nh=r[0];S.tg=r[1];drawNotify();}).catch(function(e){el('tabview').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});
}
function drawNotify(){
  if(S.tab!=='notify'||!el('tabview'))return;
  var gs=S.tg.groups,to=S.nTo||'ALL',ids=to.indexOf('IDS:')===0?to.slice(4).split(','):[];
  var P=S.data.profiles||{},withMail=Object.keys(P).filter(function(i){return P[i].email;}).length;
  var opts=[['ALL','ทุกคน ('+S.data.students.length+' คน)'],['GROUPS','ทุกคนที่มีกลุ่มแล้ว'],['NOGROUP','คนที่ยังไม่มีกลุ่ม ('+S.tg.ungrouped.length+' คน)']];
  if(ids.length)opts.push([to,'นิสิตที่เลือก: '+ids.map(stN).join(', ')]);
  gs.forEach(function(g){opts.push(['G:'+g.id,'เฉพาะกลุ่ม “'+g.name+'”']);});
  el('tabview').innerHTML=
  '<div class="card"><h3 style="font-size:15px">ส่งประกาศ / แจ้งเตือน</h3><div class="muted" style="margin:4px 0 10px">ข้อความจะขึ้นในแท็บ “แจ้งเตือน” ของนิสิต พร้อมจุดแดงที่เมนู (ส่งอีเมลเพิ่มได้ ถ้าเปิดใช้และนิสิตกรอกอีเมลไว้)</div>'+
    '<label class="fld"><span class="l">ส่งถึง</span><select id="nTo" class="in">'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===to?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">หัวข้อ</span><input id="nTi" class="in" maxlength="100"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">ข้อความ</span><textarea id="nBo" class="in" rows="4" maxlength="1500"></textarea></label>'+
    '<label class="row" style="margin-top:10px;cursor:pointer"><input id="nEm" type="checkbox" class="chk"><span>ส่งอีเมลด้วย <span class="muted">(มีอีเมลในระบบ '+withMail+'/'+S.data.students.length+' คน)</span></span></label>'+
    '<div class="row" style="margin-top:12px"><button id="nGo" class="btn sm">ส่งประกาศ</button><span class="muted">ถ้ายังไม่ได้เปิดสิทธิ์ส่งอีเมล ระบบจะส่งเฉพาะในระบบ (ดูวิธีเปิดที่แท็บ “ดูแลระบบ”)</span></div></div>'+
  '<div class="card"><h3 style="font-size:15px">ประกาศที่ส่งไปแล้ว</h3>'+(S.nh.length?S.nh.map(function(m){return '<div class="listrow" style="align-items:flex-start"><div class="grow"><b>'+esc(m.title)+'</b><div class="muted">'+nl(m.body)+'</div></div><span class="muted" style="white-space:nowrap">'+esc(tshort(m.at))+'<br>'+(m.to==='ALL'?'ทุกคน':m.n+' คน')+'</span></div>';}).join(''):'<div class="muted" style="margin-top:6px">ยังไม่มี</div>')+'</div>';
  el('nTo').onchange=function(){S.nTo=this.value;};
  el('nGo').onclick=function(){
    var t=el('nTo'),lbl=t.options[t.selectedIndex].text;if(!el('nTi').value.trim()||!el('nBo').value.trim()){toast('กรุณากรอกหัวข้อและข้อความ',true);return;}
    if(!confirm('ส่งถึง: '+lbl+(el('nEm').checked?'\n(และส่งอีเมล)':'')+' ?'))return;
    act(trun('admNotify',{to:t.value,title:el('nTi').value,body:el('nBo').value,email:el('nEm').checked}),'',function(r){
      toast('ส่งถึง '+r.recipients+' คนในระบบแล้ว'+(el('nEm')&&r.mailed?' · อีเมล '+r.mailed+' ฉบับ':'')+(r.noEmail?' · ไม่มีอีเมล '+r.noEmail+' คน':'')+(r.failed?' · อีเมลไม่สำเร็จ ('+r.error.slice(0,60)+')':''),!!r.failed);
      S.nTo='ALL';tabNotify();});
  };
}

/* ====================== อาจารย์: ดูแลระบบ ====================== */
function tabAdmin(){
  el('tabview').innerHTML='<div class="card muted center">กำลังตรวจสอบระบบ…</div>';
  Promise.all([trun('admHealth'),trun('admLog')]).then(function(r){S.th=r[0];S.tl=r[1];drawAdmin();}).catch(function(e){el('tabview').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});
}
function drawAdmin(){
  if(S.tab!=='admin'||!el('tabview'))return;
  var h=S.th,n=h.students;
  el('tabview').innerHTML=
  '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:15px">สุขภาพระบบ</h3><button id="aRf" class="btn ghost sm">รีเฟรช</button></div>'+
    '<div class="cells" style="margin-top:10px">'+statCell('นิสิตทั้งหมด',n)+statCell('เคยเข้าระบบ',(n-h.neverLogin)+'/'+n,h.neverLogin>0)+statCell('มีรูปโปรไฟล์',h.withPhoto+'/'+n,h.withPhoto<n)+statCell('มีอีเมล',h.withEmail+'/'+n,h.withEmail<n)+
      statCell('ยังใช้รหัสเริ่มต้น',h.defaultPw,h.defaultPw>0)+statCell('รอเปลี่ยนรหัส',h.mustChange)+statCell('กลุ่ม / อยู่ในกลุ่ม',h.groups+' / '+h.grouped,h.grouped<n)+statCell('คำเชิญค้าง',h.pendingInvites)+
      statCell('เคสที่มอบหมายแล้ว',h.casesAssigned+'/'+h.groups)+statCell('คลังเคส',h.casesTotal)+statCell('เคสถูกเปิดเผย',h.released?'ใช่':'ยังไม่')+statCell('การจัดกลุ่ม',h.locked?'ปิด':'เปิด')+'</div>'+
    '<div style="margin-top:12px">'+(h.issues.length?'<div class="callout warn"><b>พบ '+h.issues.length+' ปัญหา</b><ul style="margin:6px 0 0;padding-left:18px">'+h.issues.map(function(i){return '<li>'+esc(i)+'</li>';}).join('')+'</ul><button id="aFix" class="btn sm" style="margin-top:8px">ซ่อมอัตโนมัติ</button></div>':'<div class="callout" style="background:var(--ok-bg);color:var(--ok-fg)">ไม่พบความผิดปกติของข้อมูลกลุ่ม/เคส</div>')+
    (h.isDefaultPin?'<div class="callout warn" style="margin-top:8px">ยังใช้รหัสอาจารย์เริ่มต้น — เปลี่ยนที่เมนู “ตั้งค่า”</div>':'')+'</div></div>'+
  '<div class="card"><h3 style="font-size:15px">อีเมล</h3><div style="margin:6px 0">สถานะ: '+(h.mailOn?'<b style="color:var(--ok)">พร้อมส่ง</b>'+(h.mailQuota!=null?' · โควตาคงเหลือวันนี้ '+h.mailQuota+' ฉบับ':''):'<b style="color:var(--warn-fg)">ยังไม่เปิดสิทธิ์ส่งอีเมล</b> (การแจ้งเตือนในระบบใช้ได้ตามปกติ)')+'</div>'+
    '<div class="row"><input id="aTo" class="in grow" type="email" placeholder="อีเมลสำหรับทดสอบ"><button id="aTm" class="btn sm">ส่งอีเมลทดสอบ</button></div><div id="aTr"></div>'+
    '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">วิธีเปิดการส่งอีเมล (ทำครั้งเดียว)</summary><div class="muted" style="line-height:1.8;margin-top:6px">1) Apps Script &rarr; <b>Project Settings</b> (รูปเฟือง) &rarr; ติ๊ก <b>Show “appsscript.json” manifest file in editor</b><br>2) เปิดไฟล์ <span class="mono">appsscript.json</span> เพิ่มบรรทัดนี้ (ภายใน { } ตัวนอกสุด):'+
    '<pre class="mono" style="white-space:pre-wrap;background:var(--wash);padding:8px;border-radius:8px;user-select:all">"oauthScopes": ["https://www.googleapis.com/auth/spreadsheets", "https://www.googleapis.com/auth/script.send_mail"]</pre>'+
    '3) Deploy &rarr; Manage deployments &rarr; แก้ไข &rarr; Version: <b>New version</b> &rarr; Deploy แล้วเปิดเว็บแอปอีกครั้งเพื่อกดอนุญาตสิทธิ์ส่งอีเมล<br>ถ้าโดเมนของมหาวิทยาลัยบล็อกสิทธิ์นี้ ให้ใช้การแจ้งเตือนในระบบแทน (ไม่กระทบการทำงานอื่น)</div></details></div>'+
  '<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="font-size:15px">ลิงก์ / QR Code / ติดตั้งแอป</h3><div class="mono" style="word-break:break-all;margin-top:4px">'+esc(appUrl())+'</div></div><button id="aQr" class="btn sm">เปิด QR / วิธีติดตั้ง</button></div></div>'+
  '<div class="card"><h3 style="font-size:15px">บันทึกกิจกรรมล่าสุด</h3><div style="overflow-x:auto;max-height:340px;margin-top:8px"><table><thead><tr><th>เวลา</th><th>ใคร</th><th>ทำอะไร</th><th>รายละเอียด</th></tr></thead><tbody>'+
    (S.tl.slice(0,80).map(function(l){return '<tr><td class="mono" style="white-space:nowrap">'+esc(tshort(l.at))+'</td><td>'+esc(l.who)+'</td><td>'+esc(l.act)+'</td><td class="muted">'+esc(l.detail)+'</td></tr>';}).join('')||'<tr><td colspan="4" class="muted center">ยังไม่มีบันทึก</td></tr>')+'</tbody></table></div></div>';
  el('aRf').onclick=tabAdmin;el('aQr').onclick=function(){S.boot.appUrl=h.appUrl;showAppQR();};
  if(el('aFix'))el('aFix').onclick=function(){act(trun('admRepair'),'',function(r){toast('ซ่อมแล้ว '+r.fixed.length+' รายการ');tabAdmin();});};
  el('aTm').onclick=function(){busy(true);trun('admTestMail',el('aTo').value).then(function(r){busy(false);el('aTr').innerHTML=r.ok?'<div class="callout" style="background:var(--ok-bg);color:var(--ok-fg);margin-top:8px">ส่งแล้ว ตรวจสอบกล่องจดหมาย (และ Junk)</div>':'<div class="err" style="margin-top:8px">ส่งไม่สำเร็จ: '+esc(r.error||'')+'<br>ดูวิธีเปิดสิทธิ์ด้านล่าง</div>';}).catch(function(e){busy(false);el('aTr').innerHTML='<div class="err">'+esc(e.message)+'</div>';});};
}

/* ===================== อาจารย์: โครงหน้าใหม่ (แถบข้างซ้าย) ===================== */
var TGROUPS=[
  ['สอนวันนี้',[['checkin','เช็คชื่อ','check'],['entry','กรอกคะแนน','edit'],['review','เกมทบทวน','game']]],
  ['รายวิชา',[['schedule','ตารางและงาน','cal'],['docs','เอกสาร','doc'],['summary','สรุปและส่งออก','sum'],['labs','รายการประเมิน','tool']]],
  ['นิสิต',[['roster','นิสิต','user'],['groups','กลุ่ม','users'],['cases','เคส','file'],['notify','แจ้งเตือน','send']]],
  ['ระบบ',[['admin','ดูแลระบบ','gear'],['settings','ตั้งค่า','key']]]
];
function stopTimers(){if(S.tmr){clearInterval(S.tmr);S.tmr=null;}if(S.ptmr){clearInterval(S.ptmr);S.ptmr=null;}}
function renderTeacher(){
  document.body.classList.add('dense');
  if(!S._urlSync&&!S.viewAs&&/^https:/.test(location.href)&&S.boot&&S.boot.appUrl!==siteUrl()){S._urlSync=1;trun('admSetAppUrl',siteUrl()).then(function(u){S.boot.appUrl=u;}).catch(function(){});}
  var c=S.data.course,open=(S.data.x3&&S.data.x3.open)||[];closeModal();stopTimers();
  el('view').innerHTML=virusBg()+
  '<div class="shell"><aside class="rail" id="nav"><div class="who"><span class="logo">'+virusSvg('corona',34)+'</span><div><b>'+esc(c.name)+'</b><span class="muted">'+esc(c.group)+' ปี '+esc(c.year)+'</span></div></div>'+
    TGROUPS.map(function(g){return '<div class="g">'+g[0]+'</div>'+g[1].map(function(t){return '<button class="it'+(S.tab===t[0]?' on':'')+'" data-t="'+t[0]+'">'+ic(t[2]).replace('<svg','<svg width="18" height="18"')+'<span>'+t[1]+'</span>'+(t[0]==='checkin'&&open.length?'<i class="dot"></i>':'')+'</button>';}).join('');}).join('')+
    '<div class="foot"><button id="tq" class="btn ghost sm grow">QR / ติดตั้ง</button><button id="lo" class="btn ghost sm grow">ออก</button></div></aside>'+
  '<main class="main">'+(S.data.isDefaultPin?'<div class="callout warn" style="margin-bottom:12px">อาจารย์ยังใช้รหัสเริ่มต้นอยู่ แนะนำให้เปลี่ยนที่เมนู ตั้งค่า</div>':'')+(x3Notice())+'<div id="tabview"></div></main></div>';
  el('lo').onclick=logout;el('tq').onclick=showAppQR;
  el('nav').addEventListener('click',function(e){var b=e.target.closest('button.it');if(!b)return;S.tab=b.getAttribute('data-t');renderTeacher();window.scrollTo(0,0);});
  var F={checkin:tabCheckin,entry:tabEntry,review:tabReview,schedule:tabSchedule,summary:tabSummary,labs:tabLabs,roster:tabRoster,groups:tabGroups,cases:tabCases,notify:tabNotify,admin:tabAdmin,settings:tabSettings,docs:tabDocs};
  (F[S.tab]||tabCheckin)();
}
function x3Notice(){
  var x=S.data.x3||{};
  if(x.syllabus==='skip')return '<div class="callout info" style="margin-bottom:12px">ระบบนี้มีข้อมูลเดิมอยู่ จึงยังไม่ได้ปรับตารางเรียนตามประมวลรายวิชา ไปที่ ตารางและงาน แล้วกด ใช้ตารางตามประมวลรายวิชา (ระบบสำรองข้อมูลเดิมให้อัตโนมัติ)</div>';
  return '';
}
function labOptions(sel,kinds){
  var G=[['lab','ปฏิบัติการ',['intro','lab','mid','fin']],['lec','บรรยาย',['lec']],['x','คะแนนอื่น',['extra']]],h='';
  G.forEach(function(g){
    if(kinds&&kinds.indexOf(g[0])<0)return;
    var L=S.data.labs.filter(function(l){return g[2].indexOf(l.kind||'lab')>=0;});
    if(!L.length)return;
    h+='<optgroup label="'+g[1]+'">'+L.map(function(l){return '<option value="'+esc(l.id)+'"'+(l.id===sel?' selected':'')+'>'+(l.date?thShort(l.date)+'  ':'')+esc(labShort(l))+(labRest(l)?' - '+esc(labRest(l).slice(0,34)):'')+'</option>';}).join('')+'</optgroup>';
  });
  return h;
}
function x3Refresh(cb){
  run('teacherLogin',S.pin).then(function(d){S.data=d;if(cb)cb();}).catch(function(e){toast(e.message,true);});
}

/* ===================== อาจารย์: เช็คชื่อ ===================== */
function ckSel(){return S.ckSid||(S.ckSid=S.curLab);}
function tabCheckin(){
  var v=el('tabview'),sid=ckSel();
  v.innerHTML='<div class="card"><div class="row" style="justify-content:space-between"><div class="grow"><label class="fld"><span class="l">เลือกคาบ</span><select id="ckS" class="in">'+labOptions(sid,['lab','lec'])+'</select></label></div>'+
    '<div id="ckBtns" class="row"></div></div></div><div id="ckBody"></div>';
  el('ckS').onchange=function(){S.ckSid=this.value;S.curLab=S.curLab&&labById(this.value)&&labById(this.value).kind!=='lec'?this.value:S.curLab;S.ck3=null;stopTimers();tabCheckin();};
  ckLoad();
}
function ckLoad(quiet){
  var sid=ckSel();
  trun('attLive',sid).then(function(r){S.ck3=r;if(S.tab!=='checkin'||sid!==ckSel())return;ckDraw();if(r.openNow&&!S.tmr)S.tmr=setInterval(function(){if(S.tab!=='checkin'||document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)&&el('ckBody').contains(document.activeElement)){return;}ckLoad(true);},7000);
    if(!r.openNow&&S.tmr){clearInterval(S.tmr);S.tmr=null;}}).catch(function(e){if(!quiet)el('ckBody').innerHTML='<div class="err">'+esc(e.message)+'</div>';});
}
function ckCounts(rows){var c={present:0,late:0,absent:0,none:0};rows.forEach(function(r){if(r.status==='present')c.present++;else if(r.status==='late')c.late++;else if(r.status==='absent')c.absent++;else c.none++;});return c;}
function ckDraw(){
  var r=S.ck3,c=r.cfg,rows=r.rows,k=ckCounts(rows),lab=labById(c.sid)||{name:c.sid},sid=c.sid,f=S.ckf||'';
  var openNow=r.openNow;
  el('ckBtns').innerHTML=openNow?'<button id="bProj" class="btn">แสดงบนโปรเจกเตอร์</button><button id="bExt" class="btn ghost">+15 นาที</button><button id="bCls" class="btn dark">ปิดเช็คชื่อ</button>':'<button id="bOpen" class="btn">เปิดเช็คชื่อ</button><input id="dur" class="in" type="number" min="5" max="600" value="90" style="width:84px" title="เปิดกี่นาที"><span class="muted">นาที</span>';
  var form='<details class="card" style="margin-top:14px"'+(openNow?'':' open')+'><summary style="font-weight:600">ตั้งค่าการเช็คชื่อของคาบนี้</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin-top:14px">'+
    '<div class="ibox" style="margin:0"><label class="row" style="flex-wrap:nowrap"><input type="checkbox" id="fGps" class="chk"'+(c.gps?' checked':'')+'><b>ใช้ตำแหน่ง (GPS)</b></label><div class="muted" style="margin:4px 0 8px">นิสิตต้องอยู่ในรัศมีที่กำหนด</div>'+
      '<div class="row" style="flex-wrap:nowrap"><input id="fLat" class="in" placeholder="ละติจูด" value="'+esc(c.lat)+'"><input id="fLng" class="in" placeholder="ลองจิจูด" value="'+esc(c.lng)+'"></div>'+
      '<div class="row" style="margin-top:8px"><button id="fHere" class="btn ghost sm">ใช้ตำแหน่งปัจจุบันของฉัน</button><span class="muted">รัศมี</span><input id="fRad" class="in" type="number" min="10" max="5000" style="width:86px" value="'+esc(c.radius)+'"><span class="muted">เมตร</span></div><div id="fPosMsg" class="muted" style="margin-top:6px"></div></div>'+
    '<div class="ibox" style="margin:0"><b>รูปถ่าย</b><div class="muted" style="margin:4px 0 8px">นิสิตถ่ายรูปประกอบการเช็คชื่อ</div><select id="fPh" class="in"><option value="none">ไม่ใช้</option><option value="opt">ถ่ายหรือไม่ถ่ายก็ได้</option><option value="req">ต้องถ่ายรูป</option></select></div>'+
    '<div class="ibox" style="margin:0"><b>รหัส / คำถาม</b><div class="muted" style="margin:4px 0 8px">กันการเช็คชื่อแทนกัน</div><select id="fCode" class="in"><option value="none">ไม่ใช้</option><option value="rot">รหัส 6 หลักที่เปลี่ยนเรื่อย ๆ (โชว์บนจอ)</option><option value="ans">คำถามและคำตอบที่ตั้งไว้</option></select>'+
      '<div id="fRot" style="margin-top:8px"><span class="muted">เปลี่ยนรหัสทุก</span> <input id="fRotM" class="in" type="number" min="1" max="10" style="width:70px;display:inline-block" value="'+esc(c.rotMin)+'"> <span class="muted">นาที</span></div>'+
      '<div id="fAns" style="margin-top:8px"><input id="fQ" class="in" placeholder="คำถาม" value="'+esc(c.question)+'"><input id="fA" class="in" style="margin-top:6px" placeholder="คำตอบที่ถูก (หลายแบบคั่นด้วย |)" value="'+esc(c.answer)+'"></div></div>'+
    '<div class="ibox" style="margin:0"><b>นับว่าสาย</b><div class="muted" style="margin:4px 0 8px">เช็คชื่อหลังเปิดเกินเวลานี้ นับเป็นสาย (ตามประมวล สายเกิน 30 นาทีนับเป็นขาด)</div><div class="row"><input id="fLate" class="in" type="number" min="1" max="180" style="width:86px" value="'+esc(c.lateMin)+'"><span class="muted">นาที</span></div></div></div>'+
    '<div class="row" style="margin-top:14px"><button id="fSave" class="btn sm">บันทึกการตั้งค่า</button><button id="bClr" class="btn ghost sm">ล้างข้อมูลเช็คชื่อของคาบนี้</button></div></details>';
  var list=rows;
  el('ckBody').innerHTML=
  '<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><div><div style="font-weight:600">'+esc(labShort(lab))+'</div><div class="muted">'+(lab.date?thFull(lab.date):'')+(openNow?' &nbsp; เปิดอยู่ ปิดรับ '+clock(c.closeAt)+' น.':'')+'</div></div>'+
    '<div class="row"><span class="badge ok">มา '+k.present+'</span><span class="badge warn">สาย '+k.late+'</span><span class="badge gray">ขาด '+k.absent+'</span><span class="badge gray">ยังไม่มีข้อมูล '+k.none+'</span></div></div></div>'+form+
  '<div id="qzBox"></div>'+
  '<div class="card" style="margin-top:14px;padding:0"><div class="row" style="padding:12px 16px;justify-content:space-between"><h3 style="font-size:15px">รายชื่อ ('+rows.length+' คน)</h3><div class="row" style="gap:6px"><button id="bAllP" class="btn green sm">มาทั้งหมด</button><button id="bAllN" class="btn ghost sm">ล้างเป็น – ทั้งหมด</button></div><div class="row"><input id="ckQ" class="in" style="width:180px;padding:6px 10px" placeholder="ค้นหา" value="'+esc(f)+'"><button id="ckRf" class="btn ghost sm">รีเฟรช</button></div></div><div style="overflow-x:auto"><table><thead><tr><th>นิสิต</th><th class="center">สถานะ</th><th>เวลา</th><th>ระยะ</th><th>วิธี</th><th></th></tr></thead><tbody>'+
    list.map(function(x){var o=opt(ATT,x.status);return '<tr data-q="'+esc((x.id+' '+x.name+' '+(x.nick||'')).toLowerCase())+'"><td><div style="font-weight:500">'+esc(x.name)+'</div><div class="mono">'+esc(x.id)+(x.nick?' '+esc(x.nick):'')+'</div></td><td class="center"><button class="pill '+o.c+'" data-st="'+esc(x.id)+'">'+o.l+'</button></td><td class="muted">'+clock(x.at)+'</td><td class="muted">'+(x.dist!==''&&x.dist!=null?meters(x.dist):'')+'</td><td class="muted">'+(x.via==='self'?'นิสิตเช็คเอง':x.via==='teacher'?'อาจารย์':'')+'</td><td>'+(x.photo?'<button class="btn ghost sm" data-ph="'+esc(x.id)+'">ดูรูป</button>':'')+'</td></tr>';}).join('')+'</tbody></table></div></div>';
  ckBind();
}


function ckReadCfg(){
  return {gps:el('fGps').checked,lat:el('fLat').value.trim(),lng:el('fLng').value.trim(),radius:el('fRad').value,photo:el('fPh').value,code:el('fCode').value,rotMin:el('fRotM').value,question:el('fQ').value,answer:el('fA').value,lateMin:el('fLate').value};
}
function ckBind(){
  var r=S.ck3,c=r.cfg,sid=c.sid,B=function(i,f){if(el(i))el(i).onclick=f;};
  quizPanel(sid);
  el('fPh').value=c.photo;el('fCode').value=c.code;
  var sh=function(){var v=el('fCode').value;el('fRot').style.display=v==='rot'?'':'none';el('fAns').style.display=v==='ans'?'':'none';};el('fCode').onchange=sh;sh();
  B('fHere',function(){el('fPosMsg').textContent='กำลังอ่านตำแหน่ง…';getPos(function(p){el('fLat').value=p.lat.toFixed(6);el('fLng').value=p.lng.toFixed(6);el('fGps').checked=true;el('fPosMsg').textContent='ได้ตำแหน่งแล้ว (คลาดเคลื่อนประมาณ '+Math.round(p.acc)+' ม.) อย่าลืมกดบันทึก';},function(m){el('fPosMsg').textContent=m;});});
  B('fSave',function(){act(trun('attSave',sid,ckReadCfg()),'บันทึกการตั้งค่าแล้ว',function(){ckLoad();});});
  B('bOpen',function(){var d=el('dur').value;busy(true);trun('attSave',sid,ckReadCfg()).then(function(){return trun('attOpen',sid,d,true);}).then(function(){busy(false);toast('เปิดเช็คชื่อแล้ว');S.data.x3=S.data.x3||{};S.data.x3.open=(S.data.x3.open||[]).concat([sid]);ckLoad();}).catch(function(e){busy(false);toast(e.message,true);});});
  B('bExt',function(){var left=Math.max(0,Math.ceil((Date.parse(c.closeAt.replace(' ','T')+'+07:00')-Date.now())/60000));act(trun('attOpen',sid,left+15,false),'ต่อเวลาอีก 15 นาที',function(){ckLoad();});});
  B('bCls',function(){act(trun('attClose',sid),'ปิดเช็คชื่อแล้ว',function(){S.data.x3.open=(S.data.x3.open||[]).filter(function(k){return k!==sid;});stopTimers();ckLoad();});});
  B('bClr',function(){if(!confirm('ล้างข้อมูลเช็คชื่อทั้งหมดของคาบนี้ (รวมสถานะที่อาจารย์กรอกเอง) และรูปที่เก็บไว้?\nใช้เมื่อทดลองระบบก่อนสอนจริง'))return;act(trun('attClear',sid),'ล้างแล้ว',function(){stopTimers();x3Refresh(function(){renderTeacher();});});});
  B('bAllP',function(){ckAll('present');});B('bAllN',function(){ckAll('');});
  B('bProj',ckProj);B('ckRf',function(){ckLoad();});
  if(el('ckQ'))el('ckQ').oninput=function(){var q=this.value.toLowerCase();S.ckf=this.value;el('ckBody').querySelectorAll('tbody tr').forEach(function(tr){tr.style.display=!q||tr.getAttribute('data-q').indexOf(q)>=0?'':'none';});};
  el('ckBody').onclick=function(e){
    var b=e.target.closest('[data-st],[data-ph]');if(!b)return;
    if(b.hasAttribute('data-st')){var id=b.getAttribute('data-st'),row=r.rows.filter(function(x){return x.id===id;})[0],ord=['present','late','absent',''],nx=ord[(ord.indexOf(row.status||'')+1)%4];
      act(trun('attSet',sid,id,nx),'',function(){row.status=nx;if(!S.data.records[id])S.data.records[id]={};S.data.records[id][sid]=S.data.records[id][sid]||{};S.data.records[id][sid].attend=nx;ckLoad(true);});}
    else{var sd=b.getAttribute('data-ph'),nm=(r.rows.filter(function(x){return x.id===sd;})[0]||{}).name;act(trun('attPhoto',sid,sd),'',function(u){openModal('<div class="row" style="justify-content:space-between"><h3 style="font-size:16px">'+esc(nm)+'</h3><button id="phX" class="btn ghost sm">ปิด</button></div><img alt="" src="'+esc(u)+'" style="width:100%;border-radius:12px;margin-top:10px">');el('phX').onclick=closeModal;});}
  };
}
function ckProj(){
  var r=S.ck3,c=r.cfg,lab=labById(c.sid)||{name:c.sid},u=appUrl(),d=document.createElement('div');d.className='proj';d.id='proj';
  d.innerHTML=virusBg()+'<button id="pjX" class="btn ghost" style="position:absolute;top:16px;right:16px;z-index:2">ปิด (Esc)</button><div class="sub" style="font-size:20px">เช็คชื่อเข้าเรียน</div><h1 style="font-size:clamp(26px,4.4vw,52px);line-height:1.15;max-width:22ch">'+esc(labShort(lab))+'</h1>'+
    '<div class="row" style="gap:48px;justify-content:center;align-items:center;position:relative"><div id="pjQr" style="background:var(--panel);padding:12px;border-radius:18px"></div><div id="pjCode" style="text-align:center"></div></div><div id="pjCnt" style="font-size:22px"></div>';
  document.body.appendChild(d);
  if(u){try{var im=new Image();im.src=QR.draw(u+'?ck='+encodeURIComponent(c.sid),320).toDataURL('image/png');im.style.cssText='width:min(34vw,300px);display:block';el('pjQr').appendChild(im);}catch(e){el('pjQr').style.display='none';}}else el('pjQr').style.display='none';
  function codeNow(){
    if(c.code==='rot'){trun('attCode',c.sid).then(function(k){var m=Math.floor(k.left/60),s=k.left%60;el('pjCode').innerHTML='<div class="sub">รหัสเช็คชื่อ</div><div class="bigcode">'+esc(k.code)+'</div><div class="muted" style="font-size:18px;margin-top:8px">เปลี่ยนใน '+m+':'+(s<10?'0':'')+s+'</div>';}).catch(function(){});}
    else if(c.code==='ans')el('pjCode').innerHTML='<div class="sub">ตอบคำถามเพื่อเช็คชื่อ</div><div style="font-size:clamp(24px,4vw,44px);font-weight:600;max-width:18ch">'+esc(c.question)+'</div>';
    else el('pjCode').innerHTML='<div style="font-size:clamp(22px,3.4vw,40px);max-width:14ch;line-height:1.3">สแกน QR แล้วเข้าสู่ระบบเพื่อเช็คชื่อ</div>';
  }
  function cnt(){trun('attLive',c.sid).then(function(x){var k=ckCounts(x.rows);el('pjCnt').textContent='เช็คชื่อแล้ว '+(k.present+k.late)+' จาก '+x.rows.length+' คน';S.ck3=x;}).catch(function(){});}
  codeNow();cnt();S.ptmr=setInterval(function(){codeNow();},3000);var t2=setInterval(cnt,8000);
  function close(){clearInterval(S.ptmr);S.ptmr=null;clearInterval(t2);document.removeEventListener('keydown',esc2);d.remove();ckLoad(true);}
  function esc2(e){if(e.key==='Escape')close();}
  document.addEventListener('keydown',esc2);el('pjX').onclick=close;
}

// ตั้งสถานะทั้งห้อง: มาทั้งหมด / ล้างเป็น –
function ckAll(st){
  var r=S.ck3,sid=r.cfg.sid,k=ckCounts(r.rows),has=k.present+k.late+k.absent,lab=labById(sid)||{name:sid};
  function go(only){closeModal();act(trun('attSetAll',sid,st,only),'',function(x){
    r.rows.forEach(function(row){if(only&&row.status)return;row.status=st;S.data.records[row.id]=S.data.records[row.id]||{};S.data.records[row.id][sid]=S.data.records[row.id][sid]||{};S.data.records[row.id][sid].attend=st;});
    toast(x.changed?(st?'บันทึกว่ามา '+x.changed+' คน':'ล้างเป็น – แล้ว '+x.changed+' คน'):'ไม่มีรายการที่ต้องเปลี่ยน');ckLoad(true);});}
  var h='<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3 style="font-size:17px">'+(st?'บันทึกว่ามาทั้งหมด':'ล้างเป็น – ทั้งหมด')+'</h3><button id="aaX" class="btn ghost sm">ยกเลิก</button></div>'+
    '<div class="muted" style="margin:8px 0 14px;line-height:1.7">'+esc(labShort(lab))+' ตอนนี้: มา '+k.present+' สาย '+k.late+' ขาด '+k.absent+' ยังไม่มีข้อมูล '+k.none+' คน</div>';
  if(st){
    h+=(k.none?'<button id="aa1" class="btn green" style="display:block;width:100%;margin-bottom:8px">เฉพาะคนที่ยังไม่มีข้อมูล ('+k.none+' คน)</button>':'')+
      '<button id="aa2" class="btn '+(k.none?'ghost':'green')+'" style="display:block;width:100%">ทุกคน ('+r.rows.length+' คน)'+(has?' เขียนทับสาย/ขาดเดิม':'')+'</button>'+
      '<div class="muted" style="margin-top:12px;font-size:12.5px">บันทึกแล้วกดที่สถานะของแต่ละคนเพื่อเปลี่ยนเป็นสายหรือขาดได้</div>';
  }else{
    h+='<div class="callout warn" style="margin-bottom:12px">สถานะของทุกคนในคาบนี้จะกลับเป็น – รวมเวลาเช็คชื่อและรูปที่นิสิตส่งมา (การตั้งค่าและการเปิดเช็คชื่อยังคงเดิม)</div>'+
      '<button id="aa2" class="btn dark" style="display:block;width:100%">ล้างเป็น – ทั้ง '+has+' คนที่มีข้อมูล</button>';
  }
  openModal(h);el('aaX').onclick=closeModal;
  if(el('aa1'))el('aa1').onclick=function(){go(true);};
  el('aa2').onclick=function(){go(false);};
}

/* ===================== อาจารย์: ตารางเรียนและงาน/กำหนดส่ง ===================== */
function tabSchedule(){
  var v=el('tabview'),x=S.data.x3||{},f=S.sch||(S.sch='cal');
  v.innerHTML=
  '<div class="card"><div class="row" style="justify-content:space-between"><div class="grow" style="min-width:240px"><h3 style="font-size:16px">ตารางเรียนตามประมวลรายวิชา</h3><div class="muted" style="margin-top:4px">ปฏิบัติการ 16 คาบ (รวมปฐมนิเทศ สอบกลางภาคและปลายภาค) บรรยาย 14 คาบ แก้วันที่และหมายเหตุได้ นิสิตเห็นทันที</div></div>'+
    '<button id="sylBtn" class="btn dark sm">ใช้ตารางตามประมวลรายวิชา</button></div>'+(x.hasOld?'<div class="muted" style="margin-top:8px">มีข้อมูลสำรองก่อนปรับตาราง อยู่ในชีตซ่อน _Labs_old _Records_old _Scores_old</div>':'')+'</div>'+
  '<div class="seg" id="schF" style="margin:14px 0;grid-template-columns:repeat(5,1fr)">'+[['cal','ปฏิทินและห้อง'],['lab','ปฏิบัติการ'],['lec','บรรยาย'],['extra','คะแนนอื่น'],['task','งานมอบหมาย']].map(function(t){return '<button data-f="'+t[0]+'" class="'+(f===t[0]?'active':'')+'">'+t[1]+'</button>';}).join('')+'</div><div id="schBody"></div>';
  el('schF').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.sch=b.getAttribute('data-f');tabSchedule();};
  el('sylBtn').onclick=function(){
    if(!confirm('ปรับตารางเรียน รายการประเมิน และสัดส่วนคะแนนตามประมวลรายวิชา?\n- ระบบสำรองข้อมูลเดิมไว้ในชีตซ่อนก่อน\n- คะแนนของคาบที่รหัสตรงกัน (lab1-lab12) จะยังอยู่\n- ตั้งสาย = 0 คะแนน (สายเกิน 30 นาทีนับเป็นขาด)'))return;
    act(trun('applySyllabus'),'ปรับตารางตามประมวลแล้ว',function(d){S.data=d;S.curLab=pickLabId(d.labs);S.ckSid=null;renderTeacher();});
  };
  if(f==='task')drawTasks();else if(f==='cal')drawCal();else drawSessions(f);
}
function drawSessions(f){
  var K=f==='lab'?['intro','lab','mid','fin']:f==='lec'?['lec']:['extra'],L=S.data.labs.filter(function(l){return K.indexOf(l.kind||'lab')>=0;}),td=todayYmd();
  el('schBody').innerHTML='<div class="card" style="padding:0;overflow-x:auto"><table><thead><tr><th>วันที่</th><th>ชนิด</th><th>ชื่อคาบ</th><th>หมายเหตุ / ผู้สอน</th></tr></thead><tbody>'+
    L.map(function(l){var d=diffDays(l.date);return '<tr'+(l.date===td?' style="background:var(--accent-soft)"':'')+'><td style="white-space:nowrap"><input type="date" class="sm-in" data-f="date" data-i="'+esc(l.id)+'" value="'+esc(l.date)+'"><div class="muted">'+(l.date?thWd(l.date)+' '+(d===0?'วันนี้':d>0?'อีก '+d+' วัน':''):'ยังไม่ระบุ')+'</div></td>'+
      '<td><select class="sm-in" data-f="kind" data-i="'+esc(l.id)+'">'+Object.keys(KIND_TH).map(function(k){return '<option value="'+k+'"'+(k===l.kind?' selected':'')+'>'+KIND_TH[k]+'</option>';}).join('')+'</select></td>'+
      '<td><input class="sm-in" style="width:100%;min-width:260px" data-f="name" data-i="'+esc(l.id)+'" value="'+esc(l.name)+'"></td><td><input class="sm-in" style="width:100%;min-width:200px" data-f="note" data-i="'+esc(l.id)+'" value="'+esc(l.note||'')+'"></td></tr>';}).join('')+'</tbody></table></div>'+
    '<div class="muted" style="margin:8px 2px">เปลี่ยนวันที่หรือชนิดแล้วบันทึกอัตโนมัติ ชนิด บรรยาย จะนับเข้าคะแนนเข้าเรียนบรรยายแยกจากปฏิบัติการ</div>';
  el('schBody').onchange=function(e){var i=e.target;if(!i.hasAttribute('data-f'))return;var id=i.getAttribute('data-i'),fl=i.getAttribute('data-f');
    trun('updateLab',id,fl,i.value).then(function(){var l=labById(id);if(l)l[fl]=i.value;toast('บันทึกแล้ว');if(fl!=='name'&&fl!=='note')drawSessions(f);}).catch(function(er){toast(er.message,true);});};
}
function drawTasks(){
  var T=(S.data.x3&&S.data.x3.tasks)||[];T=T.slice().sort(function(a,b){return a.due<b.due?-1:1;});
  el('schBody').innerHTML='<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:16px">งานและกำหนดส่ง</h3><button id="tkAdd" class="btn sm">เพิ่มงาน</button></div><div class="muted" style="margin:4px 0 8px">แสดงในหน้า วันนี้ และ งานและกำหนดส่ง ของนิสิต พร้อมนับถอยหลัง กำหนดของกลุ่มและเคสแสดงเพิ่มให้อัตโนมัติจากเมนู กลุ่ม และ เคส</div>'+
    (T.map(function(t){var d=diffDays(t.due);return '<div class="due '+(d<0?'over':d<=7?'soon':'')+'"><div class="when"><b>'+(t.due?thShort(t.due).split(' ')[0]:'-')+'</b>'+(t.due?thShort(t.due).split(' ')[1]:'')+'</div><div class="grow"><div style="font-weight:500">'+esc(t.title)+(t.show?'':' <span class="badge gray">ซ่อน</span>')+'</div><div class="muted">'+esc(t.detail)+(t.due?'  '+countdown(t.due):'')+'</div></div><div class="row"><button class="btn ghost sm" data-n="'+esc(t.id)+'">แจ้งนิสิต</button><button class="btn ghost sm" data-e="'+esc(t.id)+'">แก้ไข</button></div></div>';}).join('')||'<div class="muted center" style="padding:16px">ยังไม่มีงาน</div>')+'</div>';
  el('tkAdd').onclick=function(){tkModal(null);};
  el('schBody').onclick=function(e){var b=e.target.closest('[data-e],[data-n]');if(!b)return;
    if(b.hasAttribute('data-e'))tkModal(T.filter(function(t){return t.id===b.getAttribute('data-e');})[0]);
    else if(confirm('ส่งข้อความแจ้งเตือนงานนี้ไปยังนิสิตทุกคน?'))act(trun('taskNotify',b.getAttribute('data-n')),'ส่งแจ้งเตือนแล้ว');};
}
function tkModal(t){
  t=t||{title:'',due:'',detail:'',show:true};
  openModal('<h3 style="font-size:16px">'+(t.id?'แก้ไขงาน':'เพิ่มงาน')+'</h3><label class="fld" style="margin-top:10px"><span class="l">ชื่องาน</span><input id="tkT" class="in" value="'+esc(t.title)+'"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">กำหนดส่ง</span><input id="tkD" type="date" class="in" value="'+esc(t.due)+'"></label>'+
    '<label class="fld" style="margin-top:10px"><span class="l">รายละเอียด</span><textarea id="tkX" class="in" rows="3">'+esc(t.detail)+'</textarea></label>'+
    '<label class="row" style="margin-top:10px"><input type="checkbox" id="tkS" class="chk"'+(t.show?' checked':'')+'> แสดงให้นิสิตเห็น</label><div class="row" style="margin-top:14px;justify-content:space-between"><div>'+(t.id?'<button id="tkDel" class="btn ghost sm">ลบงาน</button>':'')+'</div><div class="row"><button id="tkX2" class="btn ghost sm">ยกเลิก</button><button id="tkOk" class="btn sm">บันทึก</button></div></div>');
  el('tkX2').onclick=closeModal;
  el('tkOk').onclick=function(){act(trun('taskSave',{id:t.id||'',title:el('tkT').value,due:el('tkD').value,detail:el('tkX').value,show:el('tkS').checked,kind:t.kind||''}),'บันทึกแล้ว',function(r){S.data.x3.tasks=r;closeModal();drawTasks();});};
  if(el('tkDel'))el('tkDel').onclick=function(){if(confirm('ลบงานนี้?'))act(trun('taskDelete',t.id),'ลบแล้ว',function(r){S.data.x3.tasks=r;closeModal();drawTasks();});};
}

/* ===================== อาจารย์: เกมทบทวน (เขียนข้อสอบเอง) ===================== */
function tabReview(){
  el('tabview').innerHTML='<div class="card muted center">กำลังโหลดคลังคำถาม…</div>';
  trun('rvList').then(function(r){S.rvL=r;drawReview();}).catch(function(e){el('tabview').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});
}
function rvTopics(){
  var m={},o=[];(S.rvL.qs||[]).forEach(function(q){if(!m[q.topic]){m[q.topic]={n:0,pub:0};o.push(q.topic);}m[q.topic].n++;if(q.status==='published')m[q.topic].pub++;});
  return o.map(function(t){return {t:t,n:m[t].n,pub:m[t].pub};});
}
function drawReview(){
  if(S.tab!=='review')return;
  var R=S.rvL,T=rvTopics(),cur=S.rvT,qs=R.qs.filter(function(q){return !cur||q.topic===cur;}),board=!!(S.data.x3&&S.data.x3.rvBoard);
  el('tabview').innerHTML=
  '<div class="card"><div class="row" style="justify-content:space-between"><div class="grow" style="min-width:240px"><h3 style="font-size:16px">เกมทบทวนก่อนสอบ</h3><div class="muted" style="margin-top:4px">อาจารย์เขียนคำถามเอง แยกตามบทเรียน นิสิตเล่นเพื่อทบทวน ไม่มีคะแนนเข้าเกรด คำถามที่เป็นฉบับร่างนิสิตจะไม่เห็น มีนิสิตเล่นแล้ว '+R.players+' คน</div></div>'+
    '<div class="row"><button id="rvNew" class="btn sm">เพิ่มคำถาม</button><button id="rvImp" class="btn ghost sm">นำเข้าหลายข้อ</button></div></div></div>'+
  '<div class="row" style="margin:14px 0;flex-wrap:wrap"><button class="pill '+(cur?'':'ok')+'" data-tp="">ทุกบท ('+R.qs.length+')</button>'+T.map(function(x){return '<button class="pill '+(cur===x.t?'ok':'')+'" data-tp="'+esc(x.t)+'">'+esc(x.t)+' ('+x.pub+'/'+x.n+')</button>';}).join('')+'</div>'+
  (cur?'<div class="row" style="margin-bottom:12px"><button id="tpPub" class="btn ghost sm">เผยแพร่ทั้งบท</button><button id="tpHide" class="btn ghost sm">ซ่อนทั้งบท (ฉบับร่าง)</button><button id="tpRen" class="btn ghost sm">เปลี่ยนชื่อบท</button></div>':'')+
  '<div class="card" style="padding:0;overflow-x:auto"><table><thead><tr><th>คำถาม</th><th>ชนิด</th><th class="center">สถานะ</th><th class="right">ตอบถูก</th><th></th></tr></thead><tbody>'+
  (qs.map(function(q){var s=R.stats[q.id],tot=s?s.right+s.wrong:0;return '<tr><td style="max-width:420px"><div>'+esc(q.text.length>110?q.text.slice(0,110)+'…':q.text)+'</div><div class="muted">'+esc(q.topic)+'</div></td><td class="muted">'+(q.type==='mcq'?'เลือกตอบ '+q.options.length+' ข้อ':'เขียนตอบ')+'</td>'+
    '<td class="center"><button class="pill '+(q.status==='published'?'ok':'na')+'" data-pb="'+esc(q.id)+'">'+(q.status==='published'?'เผยแพร่':'ฉบับร่าง')+'</button></td><td class="right">'+(tot?Math.round(100*s.right/tot)+'% ('+tot+')':'-')+'</td><td class="right"><button class="btn ghost sm" data-ed="'+esc(q.id)+'">แก้ไข</button></td></tr>';}).join('')||'<tr><td colspan="5" class="muted center" style="padding:24px">ยังไม่มีคำถาม กด เพิ่มคำถาม หรือ นำเข้าหลายข้อ</td></tr>')+'</tbody></table></div>'+
  '<div class="card" style="margin-top:14px"><label class="row" style="flex-wrap:nowrap"><input type="checkbox" id="rvBd" class="chk"'+(board?' checked':'')+'><div><b>แสดงอันดับ XP ให้นิสิตเห็น</b><div class="muted">แสดงเฉพาะชื่อเล่นและระดับ ปิดไว้ก็ได้หากไม่อยากให้แข่งกัน</div></div></label></div>';
  el('rvNew').onclick=function(){rvModal(null);};el('rvImp').onclick=rvImpModal;
  el('rvBd').onchange=function(){var on=this.checked;act(trun('admX3Settings',{rvBoard:on}),'บันทึกแล้ว',function(d){S.data=d;});};
  el('tabview').onclick=function(e){
    var b=e.target.closest('[data-tp],[data-pb],[data-ed],#tpPub,#tpHide,#tpRen');if(!b)return;
    if(b.hasAttribute('data-tp')){S.rvT=b.getAttribute('data-tp');drawReview();}
    else if(b.hasAttribute('data-pb')){var q=R.qs.filter(function(x){return x.id===b.getAttribute('data-pb');})[0];rvStatus([q.id],q.status==='published'?'draft':'published');}
    else if(b.hasAttribute('data-ed'))rvModal(R.qs.filter(function(x){return x.id===b.getAttribute('data-ed');})[0]);
    else if(b.id==='tpPub')rvStatus(['topic:'+cur],'published');
    else if(b.id==='tpHide')rvStatus(['topic:'+cur],'draft');
    else if(b.id==='tpRen'){var n=prompt('ชื่อบทใหม่',cur);if(n&&n.trim()&&n.trim()!==cur)act(trun('rvRenameTopic',cur,n.trim()),'เปลี่ยนชื่อแล้ว',function(r){S.rvL=r;S.rvT=n.trim();drawReview();});}
  };
}
function rvStatus(ids,st){act(trun('rvSetStatus',ids,st),'',function(r){S.rvL=r;drawReview();});}

function rvModal(q){
  var isNew=!q;q=q||{topic:S.rvT||'',type:'mcq',text:'',options:['','','',''],answer:'0',why:'',status:'draft'};
  var opts=q.options.slice();while(opts.length<4)opts.push('');
  var written=q.type==='written',ans=written?(Array.isArray(q.answer)?q.answer.join(' | '):String(q.answer||'').split('|').join(' | ')):'';
  openModal('<h3 style="font-size:16px">'+(isNew?'เพิ่มคำถาม':'แก้ไขคำถาม')+'</h3>'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><label class="fld"><span class="l">บท / หัวข้อ</span><input id="qT" class="in" list="qTl" value="'+esc(q.topic)+'" placeholder="เช่น บทที่ 3 โครงสร้างไวรัส"><datalist id="qTl">'+rvTopics().map(function(x){return '<option value="'+esc(x.t)+'">';}).join('')+'</datalist></label>'+
    '<label class="fld"><span class="l">ชนิดคำถาม</span><select id="qK" class="in"><option value="mcq">เลือกตอบ</option><option value="written">เขียนตอบสั้น ๆ</option></select></label></div>'+
    '<label class="fld" style="margin-top:10px"><span class="l">คำถาม</span><textarea id="qX" class="in" rows="3">'+esc(q.text)+'</textarea></label>'+
    '<div id="qM" style="margin-top:10px"><div class="muted" style="margin-bottom:6px">ตัวเลือก 2-6 ข้อ เลือกวงกลมหน้าข้อที่ถูก (เว้นช่องว่างได้)</div>'+
      [0,1,2,3,4,5].map(function(i){return '<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><input type="radio" name="qa" value="'+i+'" class="chk"'+(String(q.answer)===String(i)?' checked':'')+'><input class="in qo" value="'+esc(opts[i]||'')+'" placeholder="ตัวเลือกที่ '+(i+1)+(i>=4?' (ไม่บังคับ)':'')+'"></div>';}).join('')+'</div>'+
    '<div id="qW" style="margin-top:10px"><label class="fld"><span class="l">คำตอบที่ถูก (ตอบได้หลายแบบ คั่นด้วย | เช่น capsid | แคปซิด)</span><input id="qA" class="in" value="'+esc(ans)+'"></label></div>'+
    '<label class="fld" style="margin-top:10px"><span class="l">คำอธิบายหลังตอบ (ไม่บังคับ)</span><textarea id="qY" class="in" rows="2">'+esc(q.why)+'</textarea></label>'+
    '<label class="row" style="margin-top:10px"><input type="checkbox" id="qP" class="chk"'+(q.status==='published'?' checked':'')+'> เผยแพร่ให้นิสิตเล่นได้</label>'+
    '<div class="row" style="margin-top:14px;justify-content:space-between"><div>'+(isNew?'':'<button id="qDel" class="btn ghost sm">ลบคำถาม</button>')+'</div><div class="row"><button id="qC" class="btn ghost sm">ยกเลิก</button><button id="qOk" class="btn sm">บันทึก</button></div></div>');
  el('qK').value=q.type;
  var sh=function(){var w=el('qK').value==='written';el('qM').style.display=w?'none':'';el('qW').style.display=w?'':'none';};el('qK').onchange=sh;sh();
  el('qC').onclick=closeModal;
  el('qOk').onclick=function(){
    var w=el('qK').value==='written',o=[].slice.call(document.querySelectorAll('.qo')).map(function(x){return x.value;}),ck=document.querySelector('input[name=qa]:checked'),ai=ck?+ck.value:0;
    var keep=[],map={};o.forEach(function(x,i){if(x.trim()){map[i]=keep.length;keep.push(x);}});
    if(!w&&(ck===null||map[ai]===undefined)){toast('เลือกข้อที่ถูกต้องในตัวเลือกที่มีข้อความ',true);return;}
    act(trun('rvSave',{id:q.id||'',topic:el('qT').value,type:w?'written':'mcq',text:el('qX').value,options:w?[]:keep,answer:w?el('qA').value:map[ai],why:el('qY').value,status:el('qP').checked?'published':'draft'}),'บันทึกแล้ว',function(r){S.rvL=r;if(!S.rvT||S.rvT!==el('qT').value)S.rvT=el('qT').value.trim();closeModal();drawReview();});
  };
  if(el('qDel'))el('qDel').onclick=function(){if(confirm('ลบคำถามนี้และสถิติของข้อนี้?'))act(trun('rvDelete',q.id),'ลบแล้ว',function(r){S.rvL=r;closeModal();drawReview();});};
}
function rvImpModal(){
  openModal('<h3 style="font-size:16px">นำเข้าหลายข้อ</h3><div class="muted" style="margin:6px 0 10px">วางข้อความตามรูปแบบนี้ คั่นแต่ละข้อด้วยบรรทัด ---</div>'+
    '<pre class="mono" style="white-space:pre-wrap;background:var(--wash);padding:10px;border-radius:10px;font-size:12px">Q: ไวรัสที่มีเปลือกหุ้ม (envelope) ไวต่อสิ่งใดมากที่สุด\nA) แอลกอฮอล์\nB) ความเย็น\nC) แสงสลัว\nANS: A\nWHY: เปลือกไขมันถูกทำลายง่าย\nTOPIC: บทที่ 2\n---\nQ: โปรตีนที่ห่อหุ้มจีโนมไวรัสเรียกว่าอะไร\nANS: capsid | แคปซิด</pre>'+
    '<div class="muted" style="margin:8px 0">ข้อที่มีตัวเลือก A) B) C) จะเป็นเลือกตอบ ข้อที่ไม่มีตัวเลือกจะเป็นเขียนตอบ ใช้ ANS: เป็นตัวอักษร A-F หรือคำตอบ</div>'+
    '<label class="fld"><span class="l">หัวข้อ/บท (ใช้กับข้อที่ไม่ระบุ TOPIC:)</span><input id="iT" class="in" value="'+esc(S.rvT||'')+'"></label>'+
    '<textarea id="iX" class="in" rows="9" style="margin-top:10px;font-family:inherit" placeholder="วางข้อความที่นี่"></textarea>'+
    '<label class="row" style="margin-top:10px"><input type="checkbox" id="iP" class="chk"> เผยแพร่ทันทีหลังนำเข้า</label><div class="row" style="margin-top:14px;justify-content:flex-end"><button id="iC" class="btn ghost sm">ยกเลิก</button><button id="iOk" class="btn sm">นำเข้า</button></div>');
  el('iC').onclick=closeModal;
  el('iOk').onclick=function(){act(trun('rvImport',el('iX').value,el('iT').value,el('iP').checked),'',function(r){toast('นำเข้า '+r.added+' ข้อ'+((r.errs&&r.errs.length)?' ข้ามที่ผิดรูปแบบ '+r.errs.length+' ข้อ':''),!!(r.errs&&r.errs.length&&!r.added));S.rvL=r;closeModal();drawReview();});};
}

/* ===================== อาจารย์: สรุปและส่งออก ===================== */
function csvCell(v){v=v==null?'':String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function downloadCsv(name,head,rows){
  var t='﻿'+[head].concat(rows).map(function(r){return r.map(csvCell).join(',');}).join('\r\n');
  var b=new Blob([t],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
}
function tabSummary(){
  var v=el('tabview'),sid=S.sumSid||S.curLab||(S.data.labs[0]||{}).id;S.sumSid=sid;
  v.innerHTML=
  '<div class="card"><h3 style="font-size:16px">ข้อมูลรายคาบ</h3><div class="muted" style="margin:4px 0 12px">เลือกคาบ ดูสัดส่วนของนิสิต แล้วดาวน์โหลดเป็นไฟล์ CSV (เปิดด้วย Excel ได้ ภาษาไทยไม่เพี้ยน) หรือสร้างเป็นชีตใน Google Sheet</div>'+
    '<div class="row"><select id="sS" class="in" style="width:auto;max-width:100%">'+labOptions(sid)+'</select><button id="sCsv" class="btn sm">ดาวน์โหลด CSV ของคาบนี้</button><button id="sSh" class="btn ghost sm">สร้างชีตของคาบนี้</button></div><div id="sProp" style="margin-top:14px"></div></div>'+
  '<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><div class="grow" style="min-width:220px"><h3 style="font-size:16px">สรุปทั้งเทอม</h3><div class="muted" style="margin-top:4px">เรียงตามคะแนน มีเกรดตามคะแนนสะสมและธงเตือนเมื่อขาดเกินเกณฑ์ในประมวล</div></div>'+
    '<div class="row"><button id="tCsv" class="btn sm">ดาวน์โหลด CSV</button><button id="tSh" class="btn ghost sm">สร้างชีต สรุปคะแนน</button><button id="tMx" class="btn ghost sm">สร้างชีต ข้อมูลรายคาบ</button></div></div></div>'+
  '<div class="card" style="padding:0;overflow-x:auto;margin-top:14px" id="sumBox"><div class="muted center" style="padding:24px">กำลังคำนวณ…</div></div>';
  el('sS').onchange=function(){S.sumSid=this.value;drawProp();};
  el('sCsv').onclick=function(){act(trun('exportSession',S.sumSid),'',function(d){downloadCsv(d.id+'.csv',d.head,d.rows);toast('ดาวน์โหลดแล้ว');});};
  el('sSh').onclick=function(){act(trun('exportSessionSheet',S.sumSid),'',function(r){toast('สร้างชีตแล้ว');showSheetLink(r);});};
  el('tCsv').onclick=function(){act(trun('exportSummary'),'',function(d){downloadCsv('สรุปคะแนน-'+todayYmd()+'.csv',d.head,d.rows);toast('ดาวน์โหลดแล้ว');});};
  el('tSh').onclick=function(){act(trun('buildSummarySheet'),'',function(r){toast('สร้างชีต สรุปคะแนน แล้ว ('+r.rows+' คน)');showSheetLink(r);});};
  el('tMx').onclick=function(){act(trun('buildMatrixSheet'),'',function(r){toast('สร้างชีต ข้อมูลรายคาบ แล้ว');showSheetLink(r);});};
  drawProp();
  trun('exportSummary').then(function(d){S.sumT=d;drawSumTable();}).catch(function(e){el('sumBox').innerHTML='<div class="err" style="margin:16px">'+esc(e.message)+'</div>';});
}
function showSheetLink(r){
  openModal('<h3 style="font-size:16px">สร้างชีตแล้ว</h3><div class="muted" style="margin:8px 0">ชีตนี้อยู่ในไฟล์ Google Sheet ของวิชานี้ เปิดดูหรือดาวน์โหลดเป็น Excel ได้จากเมนู ไฟล์ ใน Google Sheet</div>'+(r&&r.url?'<a class="btn sm" href="'+esc(r.url)+'" target="_blank" rel="noopener">เปิด Google Sheet</a>':'')+'<div class="row" style="margin-top:14px;justify-content:flex-end"><button id="shX" class="btn ghost sm">ปิด</button></div>');
  el('shX').onclick=closeModal;
}
function drawProp(){
  var sid=S.sumSid,l=labById(sid),box=el('sProp');if(!l||!box)return;
  var its=(l.items||[]).filter(function(i){return i.on;}),N=S.data.students.length||1,h='';
  function cnt(fn){var n=0;S.data.students.forEach(function(s){var r=(S.data.records[s.id]||{})[sid]||{},x=((S.data.scores||{})[s.id]||{})[sid]||{};if(fn(r,x))n++;});return n;}
  function bar(label,n,tot,cls){var p=tot?Math.round(100*n/tot):0;return '<div style="margin:8px 0"><div class="row" style="justify-content:space-between"><span>'+label+'</span><span class="muted">'+n+' จาก '+tot+' คน ('+p+'%)</span></div><div class="bar"><i class="'+(cls||'')+'" style="width:'+p+'%"></i></div></div>';}
  its.forEach(function(it){
    if(it.type==='attend'){var a=cnt(function(r){return r.attend==='present';}),b=cnt(function(r){return r.attend==='late';}),c=cnt(function(r){return r.attend==='absent';}),k=N-a-b-c;
      h+=bar('เข้าเรียน',a,N)+bar('สาย',b,N,'warn')+bar('ขาด',c,N,'bad')+(k?'<div class="muted">ยังไม่มีข้อมูล '+k+' คน</div>':'');}
    else if(it.type==='quiz'){var got=0,n=0;S.data.students.forEach(function(s){var r=(S.data.records[s.id]||{})[sid]||{};if(r.quiz!==undefined&&r.quiz!==''){got+=+r.quiz;n++;}});h+='<div style="margin:8px 0">Quiz เต็ม '+esc(it.max)+' มีคะแนนแล้ว '+n+' คน เฉลี่ย '+(n?fmt(got/n,2):'-')+(n&&+it.max?' ('+Math.round(100*got/n/+it.max)+'%)':'')+'</div>';}
    else if(it.type==='worksheet'){h+=bar('ส่งใบงาน',cnt(function(r){return r.worksheet==='sign';}),N);}
    else if(it.type==='honesty'){h+=bar('ซื่อสัตย์ครบ',cnt(function(r){return r.honesty==='sign';}),N);}
    else if(it.type==='score'){var g=0,m=0;S.data.students.forEach(function(s){var x=((S.data.scores||{})[s.id]||{})[sid]||{};if(x[it.id]!==undefined&&x[it.id]!==''){g+=+x[it.id];m++;}});h+='<div style="margin:8px 0">'+esc(it.name)+' (เต็ม '+esc(it.max)+') มีคะแนนแล้ว '+m+' คน เฉลี่ย '+(m?fmt(g/m,2):'-')+'</div>';}
    else if(it.type==='status'){h+=bar(esc(it.name),cnt(function(r,x){return x[it.id]==='sign';}),N);}
  });
  box.innerHTML=h||'<div class="muted">คาบนี้ยังไม่มีรายการประเมิน</div>';
}
function drawSumTable(){
  var d=S.sumT,box=el('sumBox');if(!box||!d)return;
  if(!d.rows.length){box.innerHTML='<div class="muted center" style="padding:24px">ยังไม่มีนิสิตในระบบ</div>';return;}
  box.innerHTML='<table><thead><tr>'+d.head.map(function(x,i){return '<th class="'+(i>3?'right':'')+'">'+esc(x)+'</th>';}).join('')+'</tr></thead><tbody>'+
    d.rows.map(function(r){var flag=String(r[r.length-1]||'');return '<tr'+(flag?' style="background:rgba(239,99,51,.10)"':'')+'>'+r.map(function(c,i){return '<td class="'+(i>3?'right':'')+(i<2?' muted':'')+'"'+(i===2||i===3?' style="white-space:nowrap"':'')+'>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>';
}

/* ===================== อาจารย์: ตั้งค่า ===================== */
function tabSettings(){
  var v=el('tabview'),w=S.data.weights,c=S.data.course,ab=(S.data.x3&&S.data.x3.abs)||{lab:4,lec:3};
  function wi(id,l,val,h){return '<label class="fld"><span class="l">'+l+'</span><input id="'+id+'" class="in" type="number" step="any" min="0" value="'+esc(val)+'">'+(h?'<span class="muted" style="font-size:12px">'+h+'</span>':'')+'</label>';}
  v.innerHTML=
  '<div class="card"><h3 style="font-size:16px">สัดส่วนคะแนน 5 หมวดหลัก</h3>'+
    '<div class="muted" style="margin:4px 0 12px">แต่ละหมวดคิดจาก ที่ได้รวม หารด้วย เต็มรวม ของคาบที่เปิดรายการนั้น แล้วคูณคะแนนเต็มของหมวด ส่วนสอบและงานกลุ่มอยู่ในเมนู รายการประเมิน (ตามประมวลรวมเป็น 100 คะแนน)</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">'+
      wi('wA','เข้าเรียนปฏิบัติ',w.attendance)+wi('wL','เข้าเรียนบรรยาย',w.attendanceLec==null?2:w.attendanceLec)+wi('wQ','Quiz',w.quiz)+wi('wW','ใบงาน',w.worksheet)+wi('wH','ซื่อสัตย์',w.honesty)+'</div>'+
    '<button id="saveW" class="btn sm" style="margin-top:12px">บันทึกสัดส่วน</button></div>'+
  '<div class="card" style="margin-top:14px"><h3 style="font-size:16px">เกณฑ์ขาดเรียน</h3><div class="muted" style="margin:4px 0 12px">ตามประมวล ขาดปฏิบัติเกิน 4 ครั้ง หรือบรรยายเกิน 3 ครั้ง ไม่มีสิทธิ์ได้เกรด (สายเกิน 30 นาทีนับเป็นขาด) ระบบนับเฉพาะคาบที่มีการเช็คชื่อแล้ว และแสดงธงเตือนในสรุปผล</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">'+wi('aLab','ขาดปฏิบัติได้ไม่เกิน',ab.lab,'ครั้ง')+wi('aLec','ขาดบรรยายได้ไม่เกิน',ab.lec,'ครั้ง')+'</div>'+
    '<button id="saveA" class="btn sm" style="margin-top:12px">บันทึกเกณฑ์</button></div>'+
  '<div class="card" style="margin-top:14px"><h3 style="font-size:16px">ข้อมูลรายวิชา</h3>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px">'+
      '<label class="fld"><span class="l">ชื่อวิชา</span><input id="cName" class="in" value="'+esc(c.name)+'"></label>'+
      '<label class="fld"><span class="l">กลุ่ม</span><input id="cGroup" class="in" value="'+esc(c.group)+'"></label>'+
      '<label class="fld"><span class="l">ปีการศึกษา</span><input id="cYear" class="in" value="'+esc(c.year)+'"></label></div>'+
    '<button id="saveC" class="btn sm" style="margin-top:12px">บันทึกข้อมูลวิชา</button></div>'+
  '<div class="card" style="margin-top:14px"><h3 style="font-size:16px">เปลี่ยนรหัสอาจารย์</h3>'+
    '<div class="row" style="margin-top:10px"><input id="npin" class="in grow" placeholder="รหัสอาจารย์ใหม่"><button id="saveP" class="btn dark sm">เปลี่ยน</button></div></div>';
  el('saveW').onclick=function(){act(trun('updateWeights',{attendance:+el('wA').value,attendanceLec:+el('wL').value,quiz:+el('wQ').value,worksheet:+el('wW').value,honesty:+el('wH').value}),'บันทึกสัดส่วนแล้ว',function(d){S.data=d;});};
  el('saveA').onclick=function(){act(trun('admX3Settings',{absLab:el('aLab').value,absLec:el('aLec').value}),'บันทึกเกณฑ์แล้ว',function(d){S.data=d;});};
  el('saveC').onclick=function(){act(trun('updateCourse',{name:el('cName').value,group:el('cGroup').value,year:el('cYear').value}),'บันทึกแล้ว',function(d){S.data=d;renderTeacher();});};
  el('saveP').onclick=function(){var n=el('npin').value;if(!n.trim())return;act(trun('changePin',n),'เปลี่ยนรหัสอาจารย์แล้ว',function(){S.pin=n.trim();el('npin').value='';renderTeacher();});};
}

/* =============================== boot ================================== */
function bootApp(){
  if(!API_URL){renderSetup();return;}
  run('bootstrap').then(function(b){S.boot=b;renderLogin();checkServer();}).catch(function(e){
    el('view').innerHTML='<div class="wrap wrap-sm" style="padding-top:48px"><div class="card"><h3 style="font-size:18px">เชื่อมต่อระบบไม่สำเร็จ</h3><div class="err">'+esc(e.message)+'</div><button id="rt" class="btn" style="margin-top:14px">ลองอีกครั้ง</button></div></div>';
    el('rt').onclick=function(){location.reload();};});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootApp);else bootApp();
