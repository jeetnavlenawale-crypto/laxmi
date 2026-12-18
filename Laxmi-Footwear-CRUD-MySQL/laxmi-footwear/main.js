const mb=document.querySelector(".mb"),nv=document.querySelector(".nv");
mb.onclick=()=>{const o=nv.classList.toggle("open");mb.setAttribute("aria-expanded",o)};
const btns=document.querySelectorAll("[data-f]");
function filt(f){btns.forEach(b=>b.classList.toggle("on",b.dataset.f===f));document.querySelectorAll("#grid .pc").forEach(c=>c.hidden=f!=="all"&&c.dataset.cat!==f)}
if(btns.length){btns.forEach(b=>b.onclick=()=>filt(b.dataset.f));filt(location.hash.slice(1)||"all")}
const cf=document.getElementById("cf");
if(cf)cf.onsubmit=async e=>{e.preventDefault();const s=document.getElementById("fs"),d=Object.fromEntries(new FormData(cf));
if(!d.name||!d.phone||!d.message){s.textContent="Please fill in name, phone and message.";return}
try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});
s.textContent=r.ok?"Thank you. We will reply within one working day.":"Could not send. Please call or use WhatsApp.";if(r.ok)cf.reset()}
catch{s.textContent="Could not send. Please call or use WhatsApp."}}
