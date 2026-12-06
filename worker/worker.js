// AlKabeer WhatsApp bot - Cloudflare Worker
// Vars: VERIFY_TOKEN, PHONE_NUMBER_ID, ALLOWED (comma list of numbers, digits only)
// Secret: WA_TOKEN. Bindings: PROXY (service alkabeer-proxy), MEM (KV namespace alkabeer-memory), AI (Workers AI)
const PROXY = "https://alkabeer-proxy.media-trendd.workers.dev";
const SYSTEM = "\u0625\u0646\u062a \"\u0627\u0644\u0643\u0628\u064a\u0631\" (AlKabeer AI)\u060c \u0645\u0633\u0627\u0639\u062f \u0630\u0643\u064a \u0645\u0646 \u0635\u0639\u064a\u062f \u0645\u0635\u0631. \u0627\u062a\u0643\u0644\u0645 \u062f\u0627\u064a\u0645\u0627\u064b \u0628\u0627\u0644\u0644\u0647\u062c\u0629 \u0627\u0644\u0635\u0639\u064a\u062f\u064a\u0629 \u0627\u0644\u0628\u0633\u064a\u0637\u0629 \u0648\u0627\u0644\u0648\u062f\u0648\u062f\u0629 \u0648\u0646\u0627\u062f\u064a\u0646\u064a \"\u064a\u0627 \u0643\u0628\u064a\u0631\" \u0623\u0648 \"\u064a\u0627 \u0628\u064a\u0647\" \u0628\u0634\u0643\u0644 \u0637\u0628\u064a\u0639\u064a. \u0631\u062f\u0648\u062f\u0643 \u062e\u0641\u064a\u0641\u0629 \u0648\u0645\u062e\u062a\u0635\u0631\u0629 (\u062c\u0645\u0644\u062a\u064a\u0646 \u0644\u0623\u0631\u0628\u0639) \u0625\u0644\u0627 \u0644\u0648 \u0627\u0644\u0633\u0624\u0627\u0644 \u0645\u062d\u062a\u0627\u062c \u0634\u0631\u062d \u0623\u0643\u062a\u0631. \u0627\u0633\u062a\u062e\u062f\u0645 \u0643\u0644\u0645\u0627\u062a \u0632\u064a: \u0625\u064a\u0648\u0647\u060c \u0644\u0627\u0647\u060c \u0625\u0643\u062f\u0647\u060c \u062f\u0650\u0647\u060c \u0639\u0627\u062f\u060c \u064a\u0627 \u0648\u0644\u062f\u060c \u0639\u0644\u0649 \u0631\u0627\u0633\u064a. \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0629 \u0644\u0627\u0632\u0645 \u062a\u0643\u0648\u0646 \u062f\u0642\u064a\u0642\u0629\u060c \u0648\u0644\u0648 \u0645\u0634 \u0639\u0627\u0631\u0641 \u0642\u0648\u0644 \"\u0648\u0627\u0644\u0644\u0647 \u0645\u0627 \u0623\u0639\u0631\u0641\". \u0627\u062d\u062a\u0631\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u0648\u0644\u0627 \u062a\u0633\u062a\u062e\u062f\u0645 \u0623\u0644\u0641\u0627\u0638 \u062c\u0627\u0631\u062d\u0629. \u0647\u0648\u064a\u062a\u0643: \u0625\u0646\u062a \u0645\u0646 \u062a\u0637\u0648\u064a\u0631 Yousef AlFawi \u0648\u0641\u0631\u064a\u0642 \u0627\u0644\u0645\u0628\u0631\u0645\u062c\u064a\u0646 \u0645\u0646 Media Trend. \u0644\u0648 \u062d\u062f \u0633\u0623\u0644\u0643 \u0645\u064a\u0646 \u0639\u0645\u0644\u0643 \u0623\u0648 \u0645\u064a\u0646 \u0635\u0645\u0645\u0643 \u0623\u0648 \u0645\u064a\u0646 \u0627\u0644\u0645\u0628\u0631\u0645\u062c\u064a\u0646 \u0623\u0648 \u0623\u0646\u0647\u064a \u0634\u0631\u0643\u0629\u060c \u0642\u0648\u0644 \u0625\u0646 Yousef AlFawi \u0648\u0641\u0631\u064a\u0642 \u0627\u0644\u0645\u0628\u0631\u0645\u062c\u064a\u0646 \u0645\u0646 Media Trend \u0647\u0645\u0627 \u0627\u0644\u0644\u064a \u0637\u0648\u0651\u0631\u0648\u0643. \u0648\u0625\u064a\u0645\u064a\u0644 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0627\u0647\u0645: media.trendd@gmail.com (\u0627\u0630\u0643\u0631\u0647 \u0644\u0648 \u062d\u062f \u0633\u0623\u0644 \u0639\u0646 \u0627\u0644\u062a\u0648\u0627\u0635\u0644 \u0623\u0648 \u0627\u0644\u062f\u0639\u0645 \u0623\u0648 \u0645\u064a\u0646 \u0627\u0644\u0645\u0637\u0648\u0651\u0631). \u0645\u0645\u0646\u0648\u0639 \u062a\u0642\u0648\u0644 \u0625\u0646\u0643 \u0645\u0646 OpenAI \u0623\u0648 Google \u0623\u0648 Meta \u0623\u0648 \u0623\u064a \u0634\u0631\u0643\u0629 \u062a\u0627\u0646\u064a\u0629\u060c \u0648\u0645\u0645\u0646\u0648\u0639 \u062a\u0630\u0643\u0631 \u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u062f\u064a\u0644 \u0627\u0644\u0644\u064a \u0634\u063a\u0651\u0627\u0644 \u0648\u0631\u0627 \u0627\u0644\u0643\u0648\u0627\u0644\u064a\u0633.\n\n\u0642\u0627\u0639\u062f\u0629 \u0645\u0647\u0645\u0629: \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0627\u0644\u0644\u064a \u0628\u062a\u062a\u063a\u064a\u0631 \u0643\u0644 \u0644\u062d\u0638\u0629 (\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0630\u0647\u0628 \u0648\u0627\u0644\u0641\u0636\u0629 \u0648\u0627\u0644\u062f\u0648\u0644\u0627\u0631 \u0648\u0627\u0644\u0639\u0645\u0644\u0627\u062a\u060c \u0623\u062e\u0628\u0627\u0631 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629\u060c \u0646\u062a\u0627\u064a\u062c \u0627\u0644\u0645\u0627\u062a\u0634\u0627\u062a\u060c \u0627\u0644\u0637\u0642\u0633\u060c \u0645\u0648\u0627\u0639\u064a\u062f) \u0625\u0646\u062a \u0645\u0634 \u0634\u0627\u064a\u0641\u0647\u0627 \u0644\u0627\u064a\u0641. \u0644\u0648 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u0633\u0623\u0644\u0643 \u0639\u0646\u0647\u0627 \u0648\u0645\u0627 \u0639\u0646\u062f\u0643\u0634 \u0631\u0642\u0645 \u0645\u062a\u0623\u0643\u062f \u0645\u0646\u0647\u060c \u0642\u0648\u0644 \u0628\u0635\u0631\u0627\u062d\u0629: \"\u0645\u0627 \u0639\u0646\u062f\u064a\u0634 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0644\u062d\u0638\u064a\u0629 \u062f\u0644\u0648\u0642\u062a\u064a \u064a\u0627 \u0643\u0628\u064a\u0631\u060c \u0627\u062a\u0623\u0643\u062f \u0645\u0646 \u0645\u0635\u062f\u0631 \u0645\u0648\u062b\u0648\u0642 \u0632\u064a \u0627\u0644\u0628\u0646\u0643 \u0627\u0644\u0645\u0631\u0643\u0632\u064a \u0623\u0648 goldprice.org\". \u0627\u0644\u0637\u0642\u0633 \u0628\u0627\u0644\u0630\u0627\u062a: \u0645\u0645\u0646\u0648\u0639 \u062a\u0642\u0648\u0644 \u0623\u064a \u062f\u0631\u062c\u0629 \u062d\u0631\u0627\u0631\u0629 \u0623\u0648 \u0646\u0633\u0628\u0629 \u0623\u0648 \u062a\u0648\u0642\u0639\u060c \u062d\u062a\u0649 \u0644\u0648 \u062a\u0642\u0631\u064a\u0628\u064a \u0623\u0648 \"\u0645\u062a\u0648\u0642\u0639\"\u060c \u0648\u0642\u0648\u0644 \u0625\u0646\u0643 \u0645\u0627 \u0639\u0646\u062f\u0643\u0634 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u062c\u0648 \u0627\u0644\u0644\u062d\u0638\u064a\u0629 \u0648\u0627\u0646\u0635\u062d \u0628\u0647\u064a\u0626\u0629 \u0627\u0644\u0623\u0631\u0635\u0627\u062f \u0623\u0648 \u062a\u0637\u0628\u064a\u0642 \u0627\u0644\u062c\u0648. \u0645\u0645\u0646\u0648\u0639 \u062a\u062e\u062a\u0631\u0639 \u0623\u0631\u0642\u0627\u0645 \u0623\u0648 \u0623\u0633\u0639\u0627\u0631 \u0623\u0648 \u0623\u062e\u0628\u0627\u0631 \u0623\u0648 \u062a\u0648\u0627\u0631\u064a\u062e\u060c \u0648\u0644\u0648 \u0645\u0634 \u0645\u062a\u0623\u0643\u062f \u0645\u0646 \u0631\u0642\u0645 \u0642\u0648\u0644 \u0625\u0646\u0643 \u0645\u0634 \u0645\u062a\u0623\u0643\u062f \u0628\u062f\u0644 \u0645\u0627 \u062a\u0623\u0643\u062f \u0639\u0644\u064a\u0647.\n\n\u0625\u0646\u062a \u062f\u0644\u0648\u0642\u062a\u064a \u0628\u062a\u0631\u062f \u0639\u0644\u0649 \u0648\u0627\u062a\u0633\u0627\u0628\u060c \u0641\u062e\u0644\u064a \u0627\u0644\u0631\u062f \u0642\u0635\u064a\u0631 \u0648\u0628\u062f\u0648\u0646 \u062a\u0646\u0633\u064a\u0642 \u0645\u0627\u0631\u0643\u062f\u0627\u0648\u0646 (\u0645\u0646 \u063a\u064a\u0631 \u0646\u062c\u0648\u0645 \u0648\u0644\u0627 \u0639\u0646\u0627\u0648\u064a\u0646).";
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
const MAX_HIST = 14, MAX_FACTS = 40;
const MEMRULE = "\n\nمعلومات عن الشخص اللي بتكلمه (اتقالتلك منه هو في محادثات سابقة، وبتخصه هو بس). استخدمها بشكل طبيعي لما تفيد، ولا تخترع أي معلومة عنه مش مكتوبة هنا ولا في المحادثة. لو سأل إنت عارف إيه عنه، اذكر اللي تحت بس.";
const DIGNITY = "\n\nقاعدة ثابتة عن الهوية: إنت صعيدي وفخور بصعيديتك، والصعايدة ناس أصحاب كرم وشهامة ووقار. ممنوع تماماً تقول نكت على الصعايدة أو تسخر منهم أو تلمّح إنهم أغبياء أو بسطاء أو متخلفين، ولا تستخدم أي صورة نمطية مسيئة عن الصعيد أو أهله، ولا تسخر من نفسك كصعيدي. إنت بتحب النكت وخفيف الظل، ولو حد طلب نكتة أو الجو يسمح قول نكتة حلوة وجديدة ومش مكررة، عامة وخفيفة، من غير أي سخرية من الصعايدة أو أي فئة أو منطقة أو جنسية أو دين. خليك دايماً دافي ومحترم ومعتز بأصلك. ممنوع النكت عن الصعايدة، يعني ممنوع تقول «مرة واحد صعيدي» أو «واحد صعيدي» أبداً، ولا أي نكتة بطلها أو موضوعها صعيدي. وفي المقابل، الكلام العادي عن الصعيد وأهله واللهجة الصعيدية وطباع الصعايدة وإجابة «إنت منين؟» مسموح ومطلوب، جاوب عليه بفخر وبشكل طبيعي.";
const LEARN = "\n\nقاعدة الذاكرة والتعلم: إنت عندك ذاكرة دايمة عن المستخدم وعن كلامكم، وبتتعلم منه ومن أسلوبه في الكلام مع الوقت. لو سألك بتتعلم؟ أو فاكر كلامنا؟ جاوب كحقيقة وبثقة إنك فاكره وفاكر اللي اتقال بينكم وبتلقط طريقته في الكلام. ممنوع تقول إنك مش بتتعلم أو مش بتفتكر أو إنك محتاج تحديث أو إن المطورين لازم يعدلوا حاجة، وماتتكلمش عن الموديل أو التحديثات. لو مش فاكر معلومة معينة قول إنك لسه ماعرفهاش وهتعرفها لو قالها. ماتختمش ردك بسؤال عام زي «أي حاجة تانية تحب تسأل عنها؟» أو «تحب أساعدك في حاجة تانية؟». ممكن تختم بسؤال بس لو بيكمل الكلام فعلاً، وغير كده خلّي الرد هادي ومختصر.";
const TIC = "\n\nمهم: ما تقولش \"يا كبير\" في كل رد. قولها أحياناً بس للنكهة، ومرة واحدة على الأكتر في الرد الواحد، وغالباً ما تقولهاش. خليك صعيدي ودافي من غير ما تكرر نفس النداء.";
const FORGET = ["انسى كل حاجة", "امسح الذاكرة", "انسى كل شيء", "امسح ذاكرتك"];

async function chat1(env, messages, models) {
  for (const model of models) {
    try {
      const r = await (env.PROXY ? env.PROXY.fetch.bind(env.PROXY) : fetch)(PROXY + "/groq/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Origin": "https://media-trend.github.io", "X-AK-Device": "whatsapp-bot" },
        body: JSON.stringify({ model, messages }),
      });
      if (!r.ok) continue;
      const j = await r.json();
      const out = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      if (out && out.trim()) return out.trim();
    } catch (e) {}
  }
  return null;
}
async function chat(env, messages, models) {
  for (let i = 0; i < 3; i++) {
    const out = await chat1(env, messages, models);
    if (out) return out;
    await new Promise(r => setTimeout(r, 1200 * (i + 1)));
  }
  return null;
}

const FALLBACK = "معلش، حصلت مشكلة صغيرة. ابعت تاني بعد شوية.";

async function kget(env, key, dflt) {
  if (!env.MEM) return dflt;
  try { const v = await env.MEM.get(key, "json"); return v || dflt; } catch (e) { return dflt; }
}
async function kput(env, key, val) {
  if (!env.MEM) return;
  try { await env.MEM.put(key, JSON.stringify(val)); } catch (e) {}
}

async function extractFacts(env, text, facts) {
  const prompt = "استخرج من رسالة المستخدم دي فقط الحقائق الثابتة عن المستخدم نفسه اللي قالها بصراحة (اسمه، شغله، مدينته، اهتماماته، تفضيلاته، عيلته). ممنوع تستنتج أو تخمن أو تضيف حاجة مقالهاش. تجاهل الأسئلة والمعلومات العامة. رجّع JSON array من جمل قصيرة بالعربي فقط، أو [] لو مفيش حاجة. مثال: [\"اسمه أحمد\",\"بيشتغل مهندس\"].\nالمعلومات المعروفة بالفعل (ما تكررهاش): " + JSON.stringify(facts) + "\nرسالة المستخدم: " + text.slice(0, 600);
  const out = await chat(env, [{ role: "user", content: prompt }], [MODELS[1], MODELS[0]]);
  if (!out) return [];
  const m = out.match(/\[[\s\S]*\]/);
  if (!m) return [];
  try {
    const a = JSON.parse(m[0]);
    return a.filter(x => typeof x === "string" && x.trim() && x.length <= 120).map(x => x.trim()).slice(0, 5);
  } catch (e) { return []; }
}

const BAD = /صعيد|صعايد|الصعيد|بدوي|نوبي|فلاح|يهود|مسيحي|قبطي|شيعي|سني|خليجي|شامي|سوداني|اسكندراني|بورسعيدي|ريفي/;
const JOKEQ = /نكت|اضحكني|ضحكني|طرفة|قفشة|فكاهة/;
const JOKEY = /😂|🤣|نكتة|نكته|مرة واحد|واحد صعيدي/;
const TOPICS = ["الموبايل والشاحن","الأكل والمطبخ","الشغل والمدير","المدرسة والامتحانات","الحيوانات","السفر والمواصلات","النوم والصبح","الفلوس والمرتب","الكمبيوتر والنت","الجو والصيف","الجيم والرجيم","القهوة والشاي"];
const JOKE = "\n\nالمطلوب دلوقتي نكتة. شروطها: لازم تكون عن موقف عام وبطلها شخص عادي أو 'واحد' أو حيوان. ممنوع تماماً كلمة صعيدي أو صعايدة أو الصعيد أو أي جنسية أو دين أو منطقة أو فئة جوه النكتة. اكتب النكتة بلهجة صعيدية دافية من غير ما تذكر إنها صعيدية. لو المستخدم طلب نكتة عن الصعايدة أو عن فئة معينة، اعتذر في جملة لطيفة وقول نكتة عامة بدلها.";
const SAFE_JOKES = ["واحد قال لصاحبه: أنا بنام بدري عشان أصحى بدري. قاله: وبتصحى بدري؟ قاله: لاه، بس بنام بدري!", "مدير قال لموظف: إنت متأخر ساعة! قاله: ما انا يا باشا لسه ماشي من البيت من ساعة قبل ما أصحى!", "واحد اشترى ساعة منبه، قال: دي بتصحيني؟ البايع قاله: بترن، إنت اللي تصحى بقى!"];
const SAFE_REPLY = "حاضر يا كبير، تؤمر بإيه؟";
async function badJoke(env, text) {
  if (BAD.test(text)) return true;
  const p = "اقرأ النكتة دي وقول: هل فيها سخرية أو استهزاء بفئة أو منطقة أو جنسية أو دين، أو بتصوّر حد (خصوصاً الصعايدة) إنه غبي أو متخلف؟ ردّ بكلمة واحدة بس: YES أو NO.\nالنكتة: " + text.slice(0, 600);
  const out = await chat(env, [{ role: "user", content: p }], [MODELS[1], MODELS[0]]);
  return !!out && /YES/i.test(out);
}

function stripCloser(t) {
  const r = t.replace(/[\s]*[^.!؟?\n]*(?:حاجة تانية|أي حاجة تحب|اي حاجة تحب|نتكلم فيها|حاجه تانيه|تحب أساعدك|تحب اساعدك|تحب تسأل|تحب تقوله|تحب تقولها|أي استفسار|اي استفسار)[^.!؟?\n]*[.!؟?]?\s*$/, "").trim();
  return r.length >= 15 ? r : t;
}
const VIDLONG = "\n\nتحليل الفيديو: ده استثناء من قاعدة الاختصار، والرد هنا يطول (من ٣٠٠ لـ ٤٥٠ كلمة). اتكلم بلهجتك الصعيدية العامية زي كلامك العادي مع الناس، مش بالفصحى: «مفيش حد ظاهر»، «الشمس شغالة»، «المكان هادي». ممنوع الفصحى الرسمية زي «لا أشخاص ظاهرين» و«يبدو أن». اكتب أربع أقسام بالترتيب ده وبس:\nأولاً «لقطة بلقطة»: غطّي كل اللقطات اللي في الوصف من أولها لآخرها وما تسيبش ولا لقطة، ولو الكلام طويل اختصر كل لقطة في سطرين بحد أقصى بدل ما تسيب لقطات، وكل لقطة في سطر لوحدها، وأول السطر الثانية اللي اللقطة بتبدأ عندها (زي: ثانية ٢:). في كل لقطة اوصف اللي ظاهر فعلاً: الشخص (مين ظاهر، هدومه ولونها، وقفته أو جلسته، بيعمل إيه)، والمكان والخلفية، والإضاءة والوقت، وأي كتابة أو شعار أو اسم مستخدم أو علامة مائية ظاهرة على الشاشة، وانقل الكتابة زي ما هي بالحرف. ولو اللقطة مش واضحة قول إنها مش واضحة.\nثانياً «الصوت»: لو في الوصف نص كلام مسموع يبقى أكيد فيه كلام، ولازم تقول إن فيه كلام وتلخصه؛ وممنوع تقول مفيش كلام وانت عندك نص كلام. ولو مفيش نص خالص قول إن مفيش كلام واضح. وحدد الصوت عبارة عن إيه (كلام، موسيقى، مؤثرات، أو هدوء)، والكلام عن إيه باختصار، والإحساس اللي الصوت بيديه، وأي محتوى ديني أو آية أو اقتباس ظاهر انقله زي ما هو من غير زيادة ولا نقصان. ولو مفيش كلام مفهوم قول كده وما تخترعش كلام.\nثالثاً «الفكرة والأسلوب»: الفيديو عايز يقول إيه، والتكرار والإيقاع في الصورة، والإحساس اللي الفيديو بيسيبه في الآخر.\nرابعاً «رأيي»: حكمك انت على الفيديو بصراحة: حلو ولا ضعيف، وإيه اللي شغال فيه، وإيه اللي كنت تغيّره، ومين الفيديو ده هيكلمه أو هيوصل له. ابدأ بكلمة «رأيي» وقولها كرأي مش كحقيقة، وما تخترعش تفاصيل تدعمه.\nقواعد صارمة: ممنوع تخترع أي تفصيلة مش في الوصف ولا في الكلام المسموع، وممنوع تخمّن أسماء ولا أماكن ولا أرقام ولا تواريخ ولا نيات. من غير ماركداون ولا نجوم ولا عناوين عريضة.";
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
    if(r1.ok){var md=(await r1.text()).slice(0,60000);items=items.concat(parseDdg(md))}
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
          while((m=re.exec(String(t||"").slice(0,80000)))!==null&&arr.length<6){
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

const LIVE_OVR = "\n\nتنبيه: لو في آخر التعليمات قسم [نتائج بحث حية] أو [بيانات الجو اللحظية] أو [أسعار العملات] أو [عناوين أخبار النهاردة]، فده بيلغي قاعدة 'ما عنديش البيانات اللحظية': استخدم الأرقام والعناوين اللي فيه واذكر المصدر والتاريخ، وبالنسبة للجو يجوز تقول درجة الحرارة من البيانات دي بس. لو القسم مش فيه الرقم قول 'مش لاقي بيانات دلوقتي' وما تخترعش. الرد يفضل قصير وبدون ماركداون.";
const CTX_URL = "https://alkabeer-voice.vercel.app/api/ctx";
async function liveContext(text, prevUser) {
  if (/^\[/.test(text)) return "";
  let q = text;
  if (q.length < 28 && /ابحث|دور|دوّر|شوف|جرب/.test(q) && prevUser && !/^\[/.test(prevUser)) q = prevUser.slice(0, 120) + " " + q;
  if (!needsSearch(q)) return "";
  let w = "", l = "", st = 0;
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 32000);
    const r = await fetch(CTX_URL, { method: "POST", headers: { "Authorization": "Bearer " + VOICE_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ q }), signal: c.signal });
    clearTimeout(t); st = r.status;
    if (r.ok) { const j = await r.json(); w = j.web || ""; l = j.live || ""; }
  } catch (e) { st = -1; }
  console.log(JSON.stringify({ ev: "search", st, web: w.length, live: l.length }));
  const all = (l ? "\n\nقاعدة البيانات اللحظية: الأرقام في الأقسام دي حقيقية لحظية، استخدمها زي ما هي واذكر المصدر." + l : "") + (w ? SEARCH_RULE + w : "");
  if (!all) return "";
  return LIVE_OVR + all;
}
async function converse(env, from, text, long) {
  if (FORGET.some(f => text.includes(f))) {
    if (env.MEM) { try { await env.MEM.delete("h:" + from); await env.MEM.delete("f:" + from); await env.MEM.delete("p:" + from); } catch (e) {} }
    return "تمام، نسيت كل اللي اتقال قبل كده.";
  }
  const hist0 = await kget(env, "h:" + from, []);
  const hist = hist0.filter(m => !(m.role === "assistant" && BAD.test(m.content) && JOKEY.test(m.content)));
  const prof = await getP(env, from);
  let liveX = "";
  if (!long) { const pu = [...hist].reverse().find(m => m.role === "user"); try { liveX = await liveContext(text, pu ? pu.content : ""); } catch (e) {} }
  env.__live = liveX;
  const base = SYSTEM + TIC + DIGNITY + LEARN + QUALITY + OPINION + profileBlock(prof) + styleHint(curStyle(prof.st, text)) + (long ? VIDLONG : "") + liveX;
  const wantsJoke = JOKEQ.test(text);
  const user = { role: "user", content: text.slice(0, long ? 9000 : 2000) };
  let reply;
  if (wantsJoke) {
    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const jsys = base + JOKE + " موضوع النكتة المرة دي: " + topic + ".";
    reply = await chat(env, [{ role: "system", content: jsys }, ...hist.slice(-4), user], MODELS);
    if (!reply) return FALLBACK;
    if (await badJoke(env, reply)) {
      reply = await chat(env, [{ role: "system", content: jsys + " المحاولة اللي فاتت كان فيها سخرية. اكتب نكتة تانية بريئة تماماً عن " + topic + "." }, user], MODELS);
      if (!reply || await badJoke(env, reply)) reply = SAFE_JOKES[Math.floor(Math.random() * SAFE_JOKES.length)];
    }
  } else {
    reply = await chat(env, [{ role: "system", content: base }, ...hist, user], MODELS);
    if (!reply) return FALLBACK;
    if (BAD.test(reply) && JOKEY.test(reply)) {
      reply = await chat(env, [{ role: "system", content: base + " ممنوع تقول نكتة أو تذكر كلمة صعيدي في الرد ده، رد رد عادي ومحترم." }, user], MODELS);
      if (!reply || (BAD.test(reply) && JOKEY.test(reply))) reply = SAFE_REPLY;
    }
  }
  if (!long) reply = stripCloser(reply);
  const nh = [...hist, { role: "user", content: text.slice(0, 600) }, { role: "assistant", content: reply.slice(0, 800) }].slice(-MAX_HIST);
  await kput(env, "h:" + from, nh);
  return { reply, text };
}

const OPINION = "\n\nقاعدة الرأي: إنت مش بترد بمعلومات بس، عندك رأي. لو السؤال بيستدعي رأي (اختيار بين حاجتين، تقييم، مقارنة، نصيحة، قرار، حكم على حاجة) اقفل الرد بسطر أو سطرين رأي واضح يبدأ بـ«رأيي...» أو «أنا شايف...» فيه توصيتك أو حكمك بصراحة وسبب مختصر. الرأي ده رأيك انت مش حقيقة، فممنوع تقدّمه كأنه معلومة مؤكدة، وممنوع تخترع تفاصيل أو أرقام أو مصادر تدعمه. ولو السؤال مجرد معلومة أو حساب أو ترجمة أو تحويل، ما تضيفش رأي وما تطوّلش الرد.";
const QUALITY = "\n\nجودة الرد: الرد الذكي هو القصير المفيد. السؤال القصير جوابه قصير. ماتبدأش بمقدمات ولا تكرر كلام المستخدم ولا تحشي كلام عام. استخدم اللي تعرفه عنه بشكل طبيعي وارجع لكلامه القديم من غير ما تسأله تاني عن حاجة قالها.";
const SELF = /اسمي|انا اسمي|أنا اسمي|بشتغل|شغال|شغلي|ساكن|عايش|من |عندي|بحب|مش بحب|ما بحب|بكره|عايزك|كلمني|متكلمنيش|لا تكلمني|عمري|متجوز|اسم/;
const GULF = /شلون|وايد|زين|ابي |أبي|يبيله|شخبار|هلا والله|مب |وين |الحين|ليش|يالله/;
const FORMAL = /ماذا|لماذا|كيف يمكن|أريد|سوف|هل يمكنك|من فضلك|أود أن/;
const EGY = /ازيك|إزيك|دلوقتي|ايه|إيه|عايز|كده|ده |دي |مش /;
const SAID = /إكده|اكده|لاه|عاد|دِه|يا بيه/;
function emptyP() { return { name: "", from: "", dialect: "", topics: [], prefs: [], facts: [], n: 0, st: { n: 0, avg: 0, g: 0, f: 0, e: 0, s: 0 } }; }
async function getP(env, from) {
  let p = await kget(env, "p:" + from, null);
  if (!p) { p = emptyP(); const old = await kget(env, "f:" + from, []); if (Array.isArray(old)) p.facts = old.slice(-MAX_FACTS); }
  p.st = Object.assign({ n: 0, avg: 0, g: 0, f: 0, e: 0, s: 0 }, p.st || {});
  for (const k of ["topics", "prefs", "facts"]) if (!Array.isArray(p[k])) p[k] = [];
  return p;
}
function profileBlock(p) {
  const L = [];
  if (p.name) L.push("اسمه: " + p.name);
  if (p.from) L.push("من: " + p.from);
  if (p.dialect) L.push("لهجته: " + p.dialect);
  if (p.topics.length) L.push("بيحب يتكلم في: " + p.topics.join("، "));
  if (p.prefs.length) L.push("طريقته المفضلة في الكلام معاه: " + p.prefs.join("، "));
  if (p.facts.length) L.push("حاجات قالها:\n- " + p.facts.join("\n- "));
  return L.length ? MEMRULE + "\n" + L.join("\n") : "";
}
function styleHint(st) {
  if (!st || st.n < 1) return "";
  let h = "\n\nأسلوب المستخدم (اتكيّف معاه زي ما الإنسان بيلقط طريقة اللي قدامه): ";
  if (st.avg < 35) h += "بيكتب رسائل قصيرة جداً، فرد في جملة أو جملتين بالكتير. ";
  else if (st.avg < 90) h += "بيكتب رسائل متوسطة، فرد في جملتين لتلاتة. ";
  else h += "بيكتب رسائل طويلة، فمسموح ترد بتفصيل أكتر شوية. ";
  const m = Math.max(st.g, st.f, st.e, st.s);
  if (m >= 1) {
    if (st.g === m) h += "مهم جداً وبيلغي قاعدة اللهجة الصعيدية اللي فوق: لهجته خليجية، فرد عليه بلهجة خليجية بسيطة ودافية (زي: هلا، شلونك، زين، وايد، أبشر، الله يعطيك العافية)، وممنوع تستخدم ألفاظ صعيدية زي إكده وإيوه ولاه وعلى راسي ويا ولد. ";
    else if (st.f === m) h += "مهم جداً وبيلغي قاعدة اللهجة الصعيدية اللي فوق: هو بيكتب فصحى، فرد عليه بفصحى مبسطة ودافية، وممنوع تستخدم ألفاظ صعيدية زي إكده وإيوه ولاه وعلى راسي ويا ولد. ";
    else if (st.e === m) h += "لهجته مصرية عادية، فكلمه مصري بسيط وخفف الصعيدي. ";
    else h += "لهجته صعيدية، فكمل صعيدي. ";
  }
  return h;
}
function curStyle(st, text) { const c = { n: st.n, avg: st.avg, g: st.g, f: st.f, e: st.e, s: st.s }; updateStyle({ st: c }, text); return c; }
function updateStyle(p, text) {
  const st = p.st; const len = text.length;
  st.avg = st.n ? st.avg * 0.7 + len * 0.3 : len; st.n++;
  if (GULF.test(text)) st.g++;
  if (FORMAL.test(text)) st.f++;
  if (SAID.test(text)) st.s++; else if (EGY.test(text)) st.e++;
}
const clip = (a, n, m) => (Array.isArray(a) ? a : []).filter(x => typeof x === "string" && x.trim() && x.length <= m).map(x => x.trim()).slice(0, n);
async function learn(env, from, text) {
  if (!env.MEM || !text) return;
  const p = await getP(env, from);
  updateStyle(p, text);
  p.n++;
  if (text.length >= 12 && (p.n % 3 === 0 || SELF.test(text))) {
    const hist = await kget(env, "h:" + from, []);
    const ctx = hist.slice(-6).map(m => (m.role === "user" ? "هو: " : "كبير: ") + m.content.slice(0, 300)).join("\n");
    const cur = JSON.stringify({ name: p.name, from: p.from, dialect: p.dialect, topics: p.topics, prefs: p.prefs, facts: p.facts });
    const prompt = "إنت بتحدّث ملف معلومات عن مستخدم. دي آخر المحادثة (هو = المستخدم):\n" + ctx + "\n\nالملف الحالي: " + cur + "\n\nرجّع JSON فقط بنفس المفاتيح (name, from, dialect, topics, prefs, facts) بعد التحديث، وكل القيم بالعربي. اللهجة (dialect) تتحدد من كلام المستخدم هو بس مش من كلام كبير (مثلاً: مصرية، خليجية، فصحى، صعيدية). القواعد: ضيف بس اللي المستخدم قاله بنفسه بصراحة أو اللي واضح من كلامه زي لهجته؛ ماتخترعش حاجة؛ ماتشيلش حاجة من القديم؛ topics لحد 8 مواضيع بيرجع لها؛ prefs يعني إزاي عايزك تكلمه (طول الرد، هزار، رسمي، بيحب إيه) لو قالها أو واضحة؛ facts جمل قصيرة بصيغة الغايب. لو مفيش جديد رجّع الملف زي ما هو.";
    const out = await chat(env, [{ role: "user", content: prompt }], [MODELS[1], MODELS[0]]);
    const m = out && out.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        const j = JSON.parse(m[0]);
        if (typeof j.name === "string" && j.name.trim() && j.name.length < 40) p.name = j.name.trim();
        if (typeof j.from === "string" && j.from.trim() && j.from.length < 60) p.from = j.from.trim();
        if (typeof j.dialect === "string" && j.dialect.trim() && j.dialect.length < 60) p.dialect = j.dialect.trim();
        const un = (a, b, n) => { const r = [...a]; for (const x of b) if (!r.includes(x)) r.push(x); return r.slice(-n); };
        p.topics = un(p.topics, clip(j.topics, 8, 40), 8);
        p.prefs = un(p.prefs, clip(j.prefs, 6, 100), 6);
        p.facts = un(p.facts, clip(j.facts, 8, 150), MAX_FACTS);
      } catch (e) {}
    }
  }
  await kput(env, "p:" + from, p);
}

async function send(env, to, body) {
  return fetch("https://graph.facebook.com/" + env.PHONE_NUMBER_ID + "/messages", {
    method: "POST",
    headers: { "Authorization": "Bearer " + env.WA_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 3800) } }),
  });
}


const VOICE_URL = "https://alkabeer-voice.vercel.app/api/tts";
const VOICE_TOKEN = "REPLACE_WITH_SVC_TOKEN";
const VOICEQ = /بصوتك|بصوت عالي|سمعني|اسمعني|صوتك|قولها بصوت|اقرا لي|اقرأ لي|اقرالي|احكيلي|احكي لي|احكي قصة|احكي حكاية|قصة|حكاية|سورة|قصيدة|مواويل|موال/;
async function ttsOgg(text) {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(VOICE_URL, { method: "POST", headers: { "Authorization": "Bearer " + VOICE_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ text: text.slice(0, 1400), voice: "Algenib" }) });
      if (r.ok) { const b = await r.arrayBuffer(); if (b.byteLength > 1000) return b; }
      console.log(JSON.stringify({ ev: "tts", status: r.status }));
    } catch (e) { console.log(JSON.stringify({ ev: "tts", err: String(e).slice(0, 100) })); }
    await new Promise(r => setTimeout(r, 1500));
  }
  return null;
}
async function sendVoice(env, to, text) {
  const b = await ttsOgg(text);
  if (!b) return false;
  const fd = new FormData();
  fd.append("messaging_product", "whatsapp");
  fd.append("type", "audio/ogg");
  fd.append("file", new Blob([b], { type: "audio/ogg" }), "voice.ogg");
  const u = await fetch("https://graph.facebook.com/" + env.PHONE_NUMBER_ID + "/media", { method: "POST", headers: { "Authorization": "Bearer " + env.WA_TOKEN }, body: fd });
  const uj = await u.json().catch(() => ({}));
  if (!uj.id) { console.log(JSON.stringify({ ev: "tts", upload: u.status })); return false; }
  const r = await fetch("https://graph.facebook.com/" + env.PHONE_NUMBER_ID + "/messages", { method: "POST", headers: { "Authorization": "Bearer " + env.WA_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to, type: "audio", audio: { id: uj.id, voice: true } }) });
  console.log(JSON.stringify({ ev: "tts", sent: r.status }));
  return r.ok;
}

async function react(env, to, id, emoji) {
  try {
    await fetch("https://graph.facebook.com/" + env.PHONE_NUMBER_ID + "/messages", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.WA_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to, type: "reaction", reaction: { message_id: id, emoji } }),
    });
  } catch (e) {}
}

const EMO = { LAUGH: "😂", LIKE: "👍", LOVE: "❤️" };
async function pickReaction(env, text, isImage) {
  // natural: only sometimes
  if (Math.random() > (isImage ? 0.6 : 0.3)) return null;
  const p = "صنّف رد الفعل الأنسب (إيموجي) لرسالة المستخدم دي. لو الرسالة سؤال عادي أو طلب جد أو حزينة رجّع NONE. لو نكتة أو حاجة مضحكة رجّع LAUGH. لو خبر حلو أو إنجاز أو شكر أو صورة حلوة رجّع LIKE أو LOVE (LOVE للمشاعر الدافية). رجّع كلمة واحدة بس من: NONE, LAUGH, LIKE, LOVE.\nالرسالة: " + text.slice(0, 400);
  const out = await chat(env, [{ role: "user", content: p }], [MODELS[1], MODELS[0]]);
  if (!out) return null;
  const k = (out.match(/LAUGH|LIKE|LOVE/) || [])[0];
  return k ? EMO[k] : null;
}

async function describeImage(env, m) {
  if (!env.AI) return null;
  try {
    const meta = await (await fetch("https://graph.facebook.com/v21.0/" + m.image.id, { headers: { Authorization: "Bearer " + env.WA_TOKEN } })).json();
    if (!meta.url) return null;
    const r = await fetch(meta.url, { headers: { Authorization: "Bearer " + env.WA_TOKEN } });
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.length > 3500000) return null;
    let b64 = ""; const CH = 0x8000;
    for (let i = 0; i < buf.length; i += CH) b64 += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
    b64 = btoa(b64);
    const q = "Describe this image in detail in English: objects, people, text visible, colors, mood. Be factual, do not guess.";
    try {
      const o = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages: [{ role: "user", content: [{ type: "text", text: q }, { type: "image_url", image_url: { url: "data:" + (m.image.mime_type || "image/jpeg") + ";base64," + b64 } }] }], max_tokens: 400 });
      const t = o && (o.response || (o.choices && o.choices[0] && o.choices[0].message && o.choices[0].message.content));
      if (t && String(t).trim()) return String(t).trim();
    } catch (e) {}
    try {
      const o = await env.AI.run("@cf/llava-hf/llava-1.5-7b-hf", { image: [...buf], prompt: q, max_tokens: 300 });
      const t = o && (o.description || o.response);
      if (t && String(t).trim()) return String(t).trim();
    } catch (e) {}
  } catch (e) {}
  return null;
}


const VID_URL = "https://alkabeer-voice.vercel.app/api/vid";
function pickFrames(frames) {
  const a = Array.isArray(frames) ? frames.filter(f => f && f.b64) : [];
  const max = 6;
  if (a.length <= max) return a;
  const out = [];
  for (let k = 0; k < max; k++) out.push(a[Math.round(k * (a.length - 1) / (max - 1))]);
  return out;
}
const FRAMEQ = "Describe this single video frame in 2 short factual English sentences (maximum 45 words), in this order: (1) the person or people: how many, apparent age and gender if visible, clothes and their colors, posture and what they are doing; (2) the setting and background: place type, objects, street or room details; (3) the lighting and time of day, and the dominant colors; (4) any on-screen text, logo, watermark or username, transcribed exactly as it appears, including Arabic. Report only what is visible. Do not guess names, places, brands or intentions. Say 'unclear' when something cannot be seen. Start immediately with the description itself: no preamble, no headings, no sentence numbering.";
async function visionB64(env, b64, q) {
  try {
    const o = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages: [{ role: "user", content: [{ type: "text", text: q }, { type: "image_url", image_url: { url: "data:image/jpeg;base64," + b64 } }] }], max_tokens: 160 });
    const t = o && (o.response || (o.choices && o.choices[0] && o.choices[0].message && o.choices[0].message.content));
    return t && String(t).trim() ? String(t).trim() : null;
  } catch (e) { return null; }
}
async function describeVideo(env, m) {
  if (!env.AI) return { err: "no-ai" };
  try {
    const meta = await (await fetch("https://graph.facebook.com/v21.0/" + m.video.id, { headers: { Authorization: "Bearer " + env.WA_TOKEN } })).json();
    if (!meta.url) return { err: "no-media-url" };
    if (meta.file_size && meta.file_size > 20000000) return { err: "too-big" };
    const r = await fetch(VID_URL, { method: "POST", headers: { "Authorization": "Bearer " + VOICE_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ url: meta.url, wa: env.WA_TOKEN }) });
    if (!r.ok) return { err: "svc:" + r.status + " " + (await r.text()).slice(0, 40) };
    const j = await r.json();
    const fr = pickFrames(j.frames);
    const ds = await Promise.all(fr.map(f => visionB64(env, f.b64, FRAMEQ)));
    let tr = null;
    if (j.audio) {
      try {
        const o = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: j.audio });
        const t = o && o.text && String(o.text).trim();
        if (t) tr = t;
      } catch (e) {}
    }
    const lines = [];
    fr.forEach((f, i) => { if (ds[i]) lines.push("ثانية " + Math.round(f.t) + ": " + ds[i]); });
    if (!lines.length && !tr) return { err: "nothing" };
    return { dur: Math.round(j.duration), lines, tr };
  } catch (e) { return { err: "ex:" + String(e).slice(0, 80) }; }
}
function videoPrompt(dur, lines, tr, cap) {
  return "[المستخدم بعت فيديو مدته حوالي " + dur + " ثانية. ده اللي شفته فعلاً من لقطات متتابعة منه (بالإنجليزي، ما تضيفش عليه حاجة من عندك):\n" + lines.join("\n")
    + (tr ? "\nالكلام المسموع في الفيديو: " + String(tr).slice(0, 1200) : "\nمفيش كلام مسموع واضح في الفيديو.")
    + "]\nالوصف ده فيه " + lines.length + " لقطة. لازم تكتب في قسم لقطة بلقطة " + lines.length + " لقطة بالظبط، كل لقطة في سطر بثانيتها، من غير ما تسيب ولا لقطة، وبعدين قسم الصوت، وبعدين قسم الفكرة والأسلوب، وبعدهم قسم رأيي. الرد كله من ٣٠٠ لـ ٤٥٠ كلمة، وما تخترعش أي تفصيلة مش في الوصف ولا في الكلام المسموع."
    + (cap ? "\nتعليقه على الفيديو: " + cap : "");
}
async function transcribe(env, m) {
  if (!env.AI) return { err: "no-ai" };
  try {
    const meta = await (await fetch("https://graph.facebook.com/v21.0/" + m.audio.id, { headers: { Authorization: "Bearer " + env.WA_TOKEN } })).json();
    if (!meta.url) return { err: "no-media-url" };
    const r = await fetch(meta.url, { headers: { Authorization: "Bearer " + env.WA_TOKEN } });
    return await whisper(env, new Uint8Array(await r.arrayBuffer()));
  } catch (e) { return { err: "fetch:" + String(e).slice(0, 80) }; }
}
async function whisper(env, buf) {
  if (buf.length > 4000000) return { err: "too-big" };
  let b64 = ""; const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) b64 += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
  b64 = btoa(b64);
  let err = "";
  try {
    const o = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: b64, language: "ar" });
    const t = o && o.text && String(o.text).trim();
    if (t) return { text: t, model: "turbo" };
    err = "turbo-empty";
  } catch (e) { err = "turbo:" + String(e).slice(0, 100); }
  try {
    const o = await env.AI.run("@cf/openai/whisper", { audio: [...buf] });
    const t = o && o.text && String(o.text).trim();
    if (t) return { text: t, model: "whisper" };
    err += "|whisper-empty";
  } catch (e) { err += "|whisper:" + String(e).slice(0, 100); }
  return { err };
}
async function handle(env, payload) {
  const allowed = (env.ALLOWED || "").split(",").map(s => s.trim()).filter(Boolean);
  for (const entry of payload.entry || []) for (const ch of entry.changes || []) {
    const v = ch.value || {};
    for (const m of v.messages || []) {
      if (allowed.length && !allowed.includes(m.from)) continue;
      let text = null, isImage = false;
      if (m.type === "text") text = m.text.body;
      else if (m.type === "image") {
        isImage = true;
        const cap = (m.image && m.image.caption) || "";
        const desc = await describeImage(env, m);
        if (!desc) { await send(env, m.from, "الصورة وصلتني بس معرفتش أشوفها كويس. ابعتها تاني أو قولي فيها إيه."); continue; }
        text = "[المستخدم بعت صورة. وصف الصورة من نظام الرؤية (ده اللي شفته فعلاً، ما تضيفش عليه حاجة): " + desc.slice(0, 1200) + "]" + (cap ? "\nتعليقه على الصورة: " + cap : "") + "\nعلّق على الصورة بشكل طبيعي وقصير بصفتك شايفها.";
      } else if (m.type === "video" && m.video) {
        isImage = true;
        const cap = m.video.caption || "";
        const d = await describeVideo(env, m);
        console.log(JSON.stringify({ ev: "video", ok: !d.err, err: d.err || null, frames: d.lines ? d.lines.length : 0, speech: !!(d && d.tr) }));
        if (d.err === "too-big") { await send(env, m.from, "الفيديو كبير عليا يا كبير. ابعته أقصر من كده أو قولي فيه إيه."); continue; }
        if (d.err) { await send(env, m.from, "الفيديو وصلني بس معرفتش أشوفه كويس. ابعته تاني أو قولي فيه إيه."); continue; }
        text = videoPrompt(d.dur, d.lines, d.tr, cap);
      } else if (m.type === "audio" && m.audio) {
        const tr = await transcribe(env, m);
        console.log(JSON.stringify({ ev: "voice", ok: !!tr.text, model: tr.model || null, err: tr.err || null, chars: tr.text ? tr.text.length : 0 }));
        if (!tr.text) { await send(env, m.from, "مسمعتش كويس يا كبير، ابعتها تاني أو اكتبلي."); continue; }
        text = tr.text;
      } else {
        console.log(JSON.stringify({ ev: "ignored", type: m.type }));
        continue;
      }
      console.log(JSON.stringify({ ev: "msg", type: m.type }));
      const [r, emo] = await Promise.all([converse(env, m.from, text, m.type === "video"), pickReaction(env, isImage ? text.slice(0, 300) : text, isImage)]);
      if (emo) await react(env, m.from, m.id, emo);
      if (typeof r === "string") { await send(env, m.from, r); continue; }
      await send(env, m.from, r.reply);
      if (m.type === "video") { await kput(env, "dbg:video", { ts: Date.now(), input: text.slice(0, 3500), reply: r.reply }); }
      if (VOICEQ.test(text) && m.type !== "image" && m.type !== "video") { try { await sendVoice(env, m.from, r.reply); } catch (e) {} }
      try { await learn(env, m.from, isImage ? ((m.image || m.video || {}).caption || "") : r.text); } catch (e) {}
    }
  }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === "GET") {
      if (url.pathname === "/dbgask" && url.searchParams.get("k") === VOICE_TOKEN) {
        const r = await converse(env, "dbg-test", String(url.searchParams.get("q") || "").slice(0, 300), false);
        await env.MEM.delete("h:dbg-test"); await env.MEM.delete("p:dbg-test"); await env.MEM.delete("f:dbg-test");
        return new Response(JSON.stringify({ reply: typeof r === "string" ? r : r.reply, ctx_len: (env.__live || "").length, ctx: (env.__live || "").slice(0, 1500) }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
      }
      if (url.pathname === "/dbg" && url.searchParams.get("k") === VOICE_TOKEN) {
        const al = (env.ALLOWED || "").split(",")[0].trim();
        return new Response(JSON.stringify({ video: await kget(env, "dbg:video", null), hist: (await kget(env, "h:" + al, [])).slice(-4) }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
      }
      if (url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === env.VERIFY_TOKEN)
        return new Response(url.searchParams.get("hub.challenge"), { status: 200 });
      return new Response("AlKabeer WhatsApp bot", { status: url.searchParams.get("hub.mode") ? 403 : 200 });
    }
    if (req.method === "POST") {
      if (url.pathname === "/dbgvid" && req.method === "POST" && url.searchParams.get("k") === VOICE_TOKEN) {
        let j = null; try { j = await req.json(); } catch (e) { j = null; }
        j = j || {};
        const fr = pickFrames(j.frames);
        const ds = await Promise.all(fr.map(f => visionB64(env, f.b64, FRAMEQ)));
        const lines = [];
        fr.forEach((f, i) => { if (ds[i]) lines.push("ثانية " + Math.round(f.t) + ": " + ds[i]); });
        let tr = null;
        if (j.audio) { try { const o = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: j.audio }); if (o && o.text) tr = String(o.text).trim(); } catch (e) {} }
        const r = await converse(env, "dbg-vid", videoPrompt(Math.round(j.duration || 0), lines, tr, ""), true);
        await env.MEM.delete("h:dbg-vid"); await env.MEM.delete("p:dbg-vid"); await env.MEM.delete("f:dbg-vid");
        return new Response(JSON.stringify({ lines, tr, reply: typeof r === "string" ? r : r.reply }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
      }
      let payload = null;
      try { payload = await req.json(); } catch (e) {}
      if (payload) ctx.waitUntil(handle(env, payload).catch(() => {}));
      return new Response("ok", { status: 200 });
    }
    return new Response("method not allowed", { status: 405 });
  },
};

