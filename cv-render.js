/* hibe lab CV renderer — shared by the CV editor artifact and hibe.cau.ac.kr/cv.html.
   Data: {name, lines[], photo, sections:[{title, note, groups:[{title, style:list|num|dot|cols, items:[{t,d,sub[]}]}]}]}
   Text markup: **bold**, [text](https://url), bare https:// links. */
var CV_CSS=`
.cv{--cv-ink:#1b1d1c;--cv-mute:#4a5450;--cv-acc:#0f6b5c;font-family:"Roboto","Noto Sans KR",Arial,"Malgun Gothic",sans-serif;color:var(--cv-ink);background:#fff;font-size:13.5px;line-height:1.45;max-width:210mm;margin:0 auto;padding:16mm 15mm;box-sizing:border-box}
.cv *{box-sizing:border-box}
.cv a{color:var(--cv-acc);text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}
.cv-hd{display:flex;gap:18px;align-items:flex-start;justify-content:space-between;margin-bottom:10px}
.cv-hd h1{font-size:25px;line-height:1.15;margin:0 0 4px;font-weight:700;color:#0c2a25}
.cv-hd p{margin:0;color:var(--cv-mute);font-size:13px}
.cv-ph{width:92px;height:112px;object-fit:cover;flex:none;border-radius:2px}
.cv-s{margin-top:14px;break-inside:auto}
.cv-s>h2{font-size:15px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;margin:0 0 6px;padding-bottom:3px;border-bottom:1.6px solid #23302c;color:#0c2a25;break-after:avoid}
.cv-g{margin:0 0 6px}
.cv-g>h3{font-size:13.5px;font-weight:700;margin:6px 0 3px;break-after:avoid}
.cv-i{display:flex;gap:16px;justify-content:space-between;align-items:baseline;margin:0 0 3px;break-inside:avoid}
.cv-i .t{flex:1}
.cv-i .d{flex:none;white-space:nowrap;text-align:right;color:var(--cv-ink);font-variant-numeric:tabular-nums}
.cv ul.sub{margin:1px 0 4px;padding-left:22px}
.cv ul.sub li{margin:0 0 1px}
.cv ol.num{margin:0 0 4px;padding-left:26px}
.cv ol.num>li{margin:0 0 3px;padding-left:2px;break-inside:avoid}
.cv ol.num .cv-i,.cv ul.dot .cv-i{margin:0}
.cv ul.dot{margin:0 0 4px;padding-left:20px}
.cv ul.dot>li{margin:0 0 3px;break-inside:avoid}
.cv ul.cols{columns:2;column-gap:28px;margin:0;padding-left:20px}
.cv ul.cols li{break-inside:avoid;margin:0 0 2px}
.cv .note{font-size:12px;color:var(--cv-mute);margin:2px 0 0}
@media (max-width:640px){.cv{padding:20px 15px;font-size:14px}.cv-hd h1{font-size:21px}.cv-ph{width:72px;height:88px}.cv ul.cols{columns:1}.cv-i{gap:10px}.cv-i .d{font-size:12.5px}}
@media print{.cv{padding:0;max-width:none;font-size:10pt}}
`;
function cvEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function cvMd(s){
  var h=cvEsc(s),links=[];
  h=h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,function(_,t,u){links.push('<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>');return "\u0000"+(links.length-1)+"\u0000";});
  h=h.replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;)])/g,function(_,p,u){links.push('<a href="'+u+'" target="_blank" rel="noopener">'+u+'</a>');return p+"\u0000"+(links.length-1)+"\u0000";});
  h=h.replace(/(^|[\s(])(?:doi:\s*)?(10\.\d{4,9}\/[^\s<]+[^\s<.,;)])/gi,function(_,p,d){links.push('<a href="https://doi.org/'+d+'" target="_blank" rel="noopener">https://doi.org/'+d+'</a>');return p+"\u0000"+(links.length-1)+"\u0000";});
  h=h.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
  return h.replace(/\u0000(\d+)\u0000/g,function(_,i){return links[+i];});
}
function cvItem(it){
  var sub=(it.sub||[]).filter(function(x){return String(x).trim();});
  return '<div class="cv-i"><div class="t">'+cvMd(it.t)+'</div>'+(it.d?'<div class="d">'+cvEsc(it.d)+'</div>':'')+'</div>'+
    (sub.length?'<ul class="sub">'+sub.map(function(x){return "<li>"+cvMd(x)+"</li>";}).join("")+"</ul>":"");
}
function cvGroup(g){
  var items=(g.items||[]).filter(function(i){return String(i.t||"").trim()||String(i.d||"").trim();});
  if(!items.length)return "";
  var b;
  if(g.style==="num")b='<ol class="num">'+items.map(function(i){return "<li>"+cvItem(i)+"</li>";}).join("")+"</ol>";
  else if(g.style==="dot")b='<ul class="dot">'+items.map(function(i){return "<li>"+cvItem(i)+"</li>";}).join("")+"</ul>";
  else if(g.style==="cols")b='<ul class="cols">'+items.map(function(i){return "<li>"+cvMd(i.t)+"</li>";}).join("")+"</ul>";
  else b=items.map(cvItem).join("");
  return '<div class="cv-g">'+(g.title?"<h3>"+cvMd(g.title)+"</h3>":"")+b+"</div>";
}
function cvRender(cv,opt){
  opt=opt||{};
  var secs=(cv.sections||[]).map(function(s){
    var body=(s.groups||[]).map(cvGroup).join("");
    if(!body)return "";
    return '<section class="cv-s"><h2>'+cvEsc(s.title)+"</h2>"+body+(s.note?'<p class="note">'+cvMd(s.note)+"</p>":"")+"</section>";
  }).join("");
  var ph=cv.photo&&opt.photoSrc!==false?'<img class="cv-ph" alt="" src="'+cvEsc(opt.photoSrc||cv.photo)+'">':"";
  return '<article class="cv"><header class="cv-hd"><div><h1>'+cvEsc(cv.name)+"</h1>"+
    (cv.lines||[]).filter(function(l){return String(l).trim();}).map(function(l){return "<p>"+cvMd(l)+"</p>";}).join("")+"</div>"+ph+"</header>"+secs+"</article>";
}
