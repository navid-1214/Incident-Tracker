const directoryKey='incident-tracker-directory-v1';
let directoryData,defaultNames;
const lists={
  contractor:['#contractorStats','contractorFilter',['stat-card stat-branch','stat-card stat-east','stat-card stat-lavin']],
  customerContractor:['#customerContractorStats','customerContractor',['']],
  mshContractor:['.msh-contractors','mshContractor',['msh-contractor lavin','msh-contractor farniru','msh-contractor aria']]
};
function sharedName(value){
  const name=normalizeText(value);
  if(['فرنیرو','فر نیروی شرق'].includes(name))return 'فرنیروی شرق';
  return name==='آریا برسام'?'اریا برسام':name;
}
function fillNames(id,old){
  const select=$(id),current=sharedName(old);
  select.replaceChildren(new Option('انتخاب پیمانکار',''));
  for(const n of directoryData.names)select.add(new Option(n,n));
  if(current&&!directoryData.names.includes(current))select.add(new Option(current+' (قبلی)',current));
  select.value=current;
}
function updateCounts(id,rows,filter){
  const [selector,key]=lists[id],counts=new Map();
  for(const row of rows){const n=sharedName(row.contractor);counts.set(n,(counts.get(n)||0)+1)}
  for(const b of document.querySelector(selector).children){
    const n=b.dataset[key];
    b.classList.toggle('active',n===filter);
    b.querySelector('b').textContent=n==='all'?rows.length:counts.get(n)||0;
  }
}
function buildCards(){
  for(const [id,[selector,key,styles]] of Object.entries(lists)){
    fillNames(id);
    const box=document.querySelector(selector),total=box.querySelector('[data-'+key.replace(/[A-Z]/g,s=>'-'+s.toLowerCase())+'="all"]');
    box.replaceChildren();
    directoryData.names.forEach((n,i)=>{
      const b=document.createElement('button'),label=document.createElement('span');
      b.type='button';b.className=styles[i%styles.length];b.dataset[key]=n;
      label.textContent=n;b.append(label,document.createElement('b'));box.append(b);
    });
    if(total)box.append(total);
    box.onclick=e=>{
      const n=e.target.closest('button')?.dataset[key];if(!n)return;
      if(id==='contractor'){iContractorFilter=n;renderIncidents()}
      else if(id==='customerContractor'){customerContractorFilter=n;renderCustomers()}
      else{mshFilter=mshFilter===n?'all':n;renderMsh()}
    };
  }
}
function applyZoneLabel(){
  $('zoneTitle').textContent=$('zoneAddTitle').textContent=$('zoneLabel').value=directoryData.label;
  $('zoneFormTitle').textContent='ثبت '+directoryData.label;
}
function showNames(){
  const list=$('namesList');list.replaceChildren();
  for(const name of directoryData.names){
    const row=document.createElement('div'),remove=document.createElement('button');
    row.append(name,remove);remove.textContent='حذف';
    remove.onclick=()=>{
      if(!confirm(`«${name}» از فهرست هر سه بخش حذف شود؟ سوابق قبلی باقی می‌ماند.`))return;
      saveNames(directoryData.names.filter(n=>n!==name));
    };
    list.append(row);
  }
}
function saveNames(names){
  directoryData.names=names;
  localStorage.setItem(directoryKey,JSON.stringify(directoryData));
  if(!names.includes(iContractorFilter))iContractorFilter='all';
  if(!names.includes(customerContractorFilter))customerContractorFilter='all';
  if(!names.includes(mshFilter))mshFilter='all';
  buildCards();showNames();renderIncidents();renderCustomers();renderMsh();
}
function initDirectory(){
  defaultNames=[...new Set(Object.keys(lists).flatMap(id=>Array.from($(id).options,o=>sharedName(o.value))).filter(Boolean))];
  directoryData=JSON.parse(localStorage.getItem(directoryKey))||{names:defaultNames,label:'MSH'};
  applyZoneLabel();buildCards();
  document.querySelectorAll('[data-directory]').forEach(b=>b.onclick=()=>{
    $('newName').value='';applyZoneLabel();showNames();$('directory').showModal();
  });
  $('zoneSettings').onsubmit=e=>{
    e.preventDefault();const label=$('zoneLabel').value.trim();
    if(!label)return alert('عنوان زون را وارد کنید.');
    directoryData.label=label;localStorage.setItem(directoryKey,JSON.stringify(directoryData));
    applyZoneLabel();$('directory').close();
  };
  $('addName').onsubmit=e=>{
    e.preventDefault();const name=sharedName($('newName').value);
    if(!name||name.toLowerCase()==='all')return alert('نام معتبر وارد کنید.');
    if(directoryData.names.some(n=>n.toLowerCase()===name.toLowerCase()))return alert('این پیمانکار قبلاً ثبت شده است.');
    saveNames([...directoryData.names,name]);$('newName').value='';$('namesList').lastElementChild.scrollIntoView({block:'nearest'});
  };
}
