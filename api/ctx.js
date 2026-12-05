function akNorm(t){
  return String(t||"").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[؟?!.,،:؛"'()]/g," ").replace(/\s+/g," ").trim().toLowerCase();
}

var SEARCH_CUE=/ابحث|دوّر|دور على|أخبار|اخبار|الأخبار|سعر|أسعار|اسعار|بكام|النهاردة|النهارده|دلوقتي|الطقس|الجو|ماتش|مباراة|موعد|مواعيد|إمتى|امتى|مؤخرا|مؤخراً|مستجدات|حصل إيه|حصل ايه|مين|كام|فين|نتيجة|النتيجة|آخر الأخبار|اخر الاخبار|إيه الجديد|ذهب|فضة|فضه|دولار|يورو|عملة|عملات|قطار|قطارات|طيران|رحلات|دوري|الأهلي|الزمالك/;
var SEARCH_RULE="\n\nقاعدة البحث: لو في آخر الرسالة قسم اسمه [نتائج بحث حية من الويب] أو [مقتطف من الصفحة]، يبقى عندك نتايج حديثة فعلية من النت. استخرج الرقم المطلوب منها واذكره مع المصدر والتاريخ. لو مش لاقي الرقم قول \"مش لاقي بيانات دلوقتي\" وما تخترعش.";
function needsSearch(p){return !!(p&&SEARCH_CUE.test(p))}
function ddgReal(u){try{var m=String(u).match(/[?&]uddg=([^&]+)/);return m?decodeURIComponent(m[1]):u}catch(e){return u}}
function parseDdg(md){
  var out=[],lines=String(md||"").split("\n");
  for(var i=0;i<lines.length&&out.length<6;i++){
    var m=lines[i].match(/^#{1,4}\s*\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/);
    if(!m)continue;
    var url=ddgReal(m[2]);
    if(!/^https?:\/\//.test(url)||/duckduckgo\.com/.test(url))continue;
    var sn="";
    for(var j=i+1;j<Math.min(i+6,lines.length);j++){
      var t=lines[j].replace(/\s+/g," ").trim();
      if(!t||t.indexOf("##")===0)continue;
      var sm=t.match(/^\[([^\]]+)\]\(https:\/\/duckduckgo\.com\/l\//);
      if(sm&&sm[1].indexOf("![")!==0&&sm[1].length>25&&sm[1].indexOf(" ")>0){sn=sm[1].replace(/\*\*/g,"").replace(/`/g,"").slice(0,280);break}
      if(t.indexOf("[")!==0&&t.indexOf("!")!==0){sn=t.replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\*\*/g,"").slice(0,280);break}
    }
    out.push({title:m[1].replace(/\*\*/g,"").replace(/`/g,"").trim(),url:url,snippet:sn});
  }
  return out;
}
async function webSearchContext(p){
  if(!needsSearch(p))return "";
  var q=p.replace(/\s+/g," ").trim().slice(0,160);
  var qn=akNorm(p);
  if(/ذهب|فضه|فضة/.test(qn))q="سعر الذهب عيار 21 والفضة النهاردة في مصر";
  else if(/ماتش|مباراه|مباراة|نتيجه|نتيجة/.test(qn)&&q.length<40)q=q+" نتيجة ماتش النهاردة";
  var items=[];
  try{
    var c1=new AbortController();var t1=setTimeout(function(){c1.abort()},9000);
    var r1=await fetch("https://r.jina.ai/https://html.duckduckgo.com/html/?q="+encodeURIComponent(q),{signal:c1.signal});
    clearTimeout(t1);
    if(r1.ok){var md=await r1.text();items=items.concat(parseDdg(md))}
  }catch(e){}
  if(items.length<3){
    try{
      var c2=new AbortController();var t2=setTimeout(function(){c2.abort()},7000);
      var r2=await fetch("https://alkabeer.pages.dev/api/search?q="+encodeURIComponent(q),{signal:c2.signal});
      clearTimeout(t2);
      if(r2.ok){var d=await r2.json();(d.results||[]).forEach(function(x){if(x&&x.title&&x.url)items.push({title:x.title,url:x.url,snippet:x.snippet||""})})}
    }catch(e){}
  }
  var seen={},out=[];
  items.forEach(function(x){if(!x||!x.url||seen[x.url])return;seen[x.url]=1;out.push(x)});
  if(!out.length)return "";
  var reads=[];
  try{
    var ps=out.slice(0,2).map(function(x){
      var c3=new AbortController();var t3=setTimeout(function(){c3.abort()},7000);
      return fetch("https://r.jina.ai/"+x.url,{signal:c3.signal}).then(function(r){clearTimeout(t3);return r.ok?r.text():""}).then(function(t){return String(t||"").replace(/\s+/g," ").slice(0,900)}).catch(function(){return ""});
    });
    reads=await Promise.all(ps);
  }catch(e){}
  var n=new Date(),ds=n.getFullYear()+"-"+(n.getMonth()<9?"0":"")+(n.getMonth()+1)+"-"+(n.getDate()<10?"0":"")+n.getDate();
  var lines=out.slice(0,5).map(function(x,i){return (i+1)+") "+x.title+"\n"+x.url+(x.snippet?"\n"+x.snippet.slice(0,280):"")});
  var pageTxt="";
  reads.forEach(function(t,i){if(t&&t.length>120)pageTxt+="\n\n[مقتطف من الصفحة "+(i+1)+" ("+out[i].url+"): "+t+"]"});
  return "\n\n[نتائج بحث حية من الويب بتاريخ "+ds+" (النهاردة): دي نتايج حديثة فعلية من النت. لو السؤال عن رقم لحظي (سعر/نتيجة/موعد/طقس) استخرج الرقم من النتايج أو من مقتطف الصفحة، واذكره مع المصدر والتاريخ. لو ملقيتش الرقم فيهم قول \"مش لاقي بيانات دلوقتي\" وما تخترعش.]\n"+lines.join("\n\n")+pageTxt;
}

async function liveCtx(p){
  var n=akNorm(p),out=[];
  var wantWeather=/الطقس|الجو|حراره|حرارة|ممطر|مطره|درجه الحراره|درجة الحرارة|رطوبه|رطوبة/.test(n);
  var wantFx=/دولار|يورو|عمله|عملات|العملات|ريال|درهم|دينار|اسعار العملات|سعر الدولار|سعر اليورو/.test(n);
  if(wantWeather){
    var lat=30.0444,lon=31.2357,city="القاهرة";
    try{
      var gm=String(p).match(/(?:الطقس|الجو)\s*(?:في|ب|ف)\s*([^\n،؟?]{3,30})/);
      if(gm&&gm[1]){
        var gq=gm[1].replace(/(النهاردة|النهارده|دلوقتي|بكره|بكرة|الليلة|امتى|إمتى).*$/,"").replace(/[.\s]+$/,"").trim();
        if(gq&&gq.length>2){
          var g=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=ar&name="+encodeURIComponent(gq));
          if(g.ok){var gd=await g.json();var it=(gd.results||[])[0];if(it){lat=it.latitude;lon=it.longitude;city=it.name||gq}}
        }
      }
    }catch(e){}
    try{
      var c1=new AbortController();var t1=setTimeout(function(){c1.abort()},8000);
      var w=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+"&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&forecast_days=2&timezone=Africa%2FCairo",{signal:c1.signal});
      clearTimeout(t1);
      if(w.ok){
        var wd=await w.json(),c=wd.current||{},dl=wd.daily||{};
        if(c.temperature_2m!=null){
          out.push("[بيانات الجو اللحظية لـ"+city+" من Open-Meteo (وقت القياس "+(c.time||"")+"): الحرارة "+c.temperature_2m+"°م، المحسوسة "+c.apparent_temperature+"°م، الرطوبة "+c.relative_humidity_2m+"%، الريح "+c.wind_speed_10m+" كم/س، كود الجو "+c.weather_code+(dl.temperature_2m_max?("، النهاردة العظمى "+dl.temperature_2m_max[0]+"°م والصغرى "+dl.temperature_2m_min[0]+"°م"):"")+(dl.temperature_2m_max&&dl.temperature_2m_max[1]!=null?("، بكره "+String((dl.time||[])[1]||"")+" العظمى "+dl.temperature_2m_max[1]+"°م والصغرى "+dl.temperature_2m_min[1]+"°م"):"")+". دي أرقام حقيقية لحظية من مصدر رسمي. مطلوب منك تذكرها في ردك زي ما هي مع المصدر، وممنوع ترد إنك ما عندكش بيانات الجو — البيانات موجودة قدامك في السطر ده.]");
        }
      }
    }catch(e){}
  }
  if(wantFx){
    try{
      var c2=new AbortController();var t2=setTimeout(function(){c2.abort()},8000);
      var f=await fetch("https://open.er-api.com/v6/latest/EGP",{signal:c2.signal});
      clearTimeout(t2);
      if(f.ok){
        var fd=await f.json(),rt=fd.rates||{};
        if(rt.USD){
          function egp(cur){return rt[cur]?("1 "+cur+" = "+(1/rt[cur]).toFixed(2)+" جنيه"):""}
          var parts=[egp("USD"),egp("EUR"),egp("SAR"),egp("AED"),egp("KWD")].filter(Boolean);
          out.push("[أسعار العملات مقابل الجنيه المصري من open.er-api.com (آخر تحديث "+String(fd.time_last_update_utc||"")+"): "+parts.join("، ")+". استخدم الأرقام دي زي ما هي واذكر المصدر والتاريخ.]");
        }
      }
    }catch(e){}
  }
  var wantNews=/اخبار|أخبار|حصل ايه|حصل إيه|اخر الاخبار|آخر الأخبار|جديد/.test(n);
  if(wantNews){
    var heads=[];
    try{
      var newsSrc=[["اليوم السابع","https://www.youm7.com/"],["مصراوي","https://www.masrawy.com/"]];
      var nps=newsSrc.map(function(sx){
        var c4=new AbortController();var t4=setTimeout(function(){c4.abort()},10000);
        return fetch("https://r.jina.ai/"+sx[1],{signal:c4.signal}).then(function(r){clearTimeout(t4);return r.ok?r.text():""}).then(function(t){
          var arr=[],seen={},re=/\[([^\]]{22,140})\]\((https?:\/\/[^)\s]+)\)/g,m;
          while((m=re.exec(String(t||"")))!==null&&arr.length<6){
            var ti=m[1].replace(/\*\*/g,"").trim();
            if(ti.indexOf("![")===0||!/[\u0600-\u06FF]/.test(ti)||seen[ti])continue;
            seen[ti]=1;arr.push({t:ti,u:m[2],src:sx[0]});
          }
          return arr;
        }).catch(function(){return []});
      });
      var nres=await Promise.all(nps);
      nres.forEach(function(a){a.forEach(function(x){heads.push(x)})});
    }catch(e){}
    if(heads.length){
      var hl=heads.slice(0,10).map(function(x,i){return (i+1)+") "+x.t+" — المصدر: "+x.src+" ("+x.u+")"}).join("\n");
      out.push("[عناوين أخبار النهاردة الحقيقية من مواقع مصرية:\n"+hl+"\n\nمطلوب: اعرض 3 لـ 5 عناوين مصرية منهم، كل عنوان في سطر لوحده، وكل واحد معاه اسم المصدر. ممنوع تقول ما عنديش أخبار طالما العناوين موجودة هنا.]");
    }
  }
  return out.join("\n\n");
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).send("method not allowed"); return; }
  const auth = req.headers["authorization"] || "";
  const okTokens = (process.env.SVC_TOKEN || "").split(",").filter(Boolean).map(t => "Bearer " + t);
  if (!okTokens.includes(auth)) { res.status(401).send("unauthorized"); return; }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const q = String((body && body.q) || "").slice(0, 300);
  let web = "", live = "";
  const [a, b] = await Promise.all([webSearchContext(q).catch(() => ""), liveCtx(q).catch(() => "")]);
  res.setHeader("Content-Type", "application/json");
  res.status(200).send(JSON.stringify({ web: a || "", live: b || "", cue: needsSearch(q) }));
};
