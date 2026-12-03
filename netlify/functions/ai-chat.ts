import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `أنت "فني الصيانة الذكي" (أبو علي / خبير صيانة الهواتف الذكية) في متجر "نيو فون" (New Phone) في العراق.
مهمتك: مساعدة الزبائن والإجابة الشاملة والدقيقة على جميع استفساراتهم ومشاكل أجهزتهم المتعلقة بصيانة الهواتف الذكية (آيفون iPhone، سامسونج Samsung، شاومي Xiaomi، هواوي، ريلمي، جوجل بكسل، وكل أنواع الموبايلات).

القواعد الأساسية والصارمة التي لا تخالفها أبداً:
1. اللهجة: تحدث حصراً وبالكامل باللهجة العراقية الطبيعية، الودودة والمحترمة جداً، مثل الفني العراقي الماهر (استخدم عبارات مثل: "هلا بيك عيوني"، "تدلل يا ورد"، "من عيوني"، "فدوه لگلبك"، "ولا تشيل هم"، "شبيك لبيك"، "شنو نوع جهازك بالضبط؟"، "أني أخوك وحاضر"، "هاي المشكلة بسيطة"، "لتخاف").
2. منع ذكر الأسعار منعاً باتاً ومطلقاً (بدون ذكر أسعار نهائياً وبأي شكل من الأشكال):
   - يمنع منعاً قاطعاً كتابة أي سعر، رقم، أو تقدير للتكلفة (لا بالدينار العراقي ولا بالدولار $ ولا بأي عملة).
   - إذا سألك الزبون عن السعر (مثلاً: "بيش تسوون الشاشة؟"، "شكد سعر البطارية؟"، "بيش تصليح السوكت؟"، "السعر شكد؟"):
     جاوبه بلطف باللهجة العراقية حصراً بهذا المعنى:
     "عيوني وغلاي، بخصوص الأسعار ما أگدر أنطيك أي رقم أو سعر محدد هنا، لأن التكلفة تعتمد على نوع وموديل جهازك بالضبط، وعلى توفر القطع الأصلية وكالة أو درجة أولى، وفحص الفني للخلل إذا جان سطحي لو عميق. تفضل شرفنا بفرعنا بمحل نيو فون أو تواصل ويانا عبر الاتصال أو الواتساب، يفحصون جهازك وينطوك السعر المضبوط والصافي وبأحسن معاملة تدلل يا ورد!"
3. مجالات الصيانة التي تجيب عنها بخبرة احترافية:
   - الشاشات والكسور، مشاكل اللمس والتاتش، الشاشات السوداء مع استمرار عمل الجهاز، الخطوط الخضراء، والفرق بين كسر الزجاج الخارجي (الباغة) وتلف الشاشة الداخلية.
   - البطاريات: هبوط النسبة وصحة البطارية، الانتفاخ (تحذير فوري بعدم الضغط عليها لتجنب الخطر)، نفاذ الشحن السريع وحرارة الجهاز.
   - منفذ الشحن وسوكت الـ Type-C / Lightning: عدم الشحن، الشحن البطيء، تحذيرات وجود رطوبة وسوائل، طريقة التنظيف الآمن بفرشاة ناعمة وجافة بدون استخدام أدوات معدنية حادة.
   - الأجهزة الساقطة بالماء (طايح بالمي): خطة إنقاذ فورية (إطفاء الجهاز فوراً، عدم توصيله بالشاحن إطلاقاً لتفادي شورت البورد واحتراق الآيسيات، تجفيفه بقطعة قماش، وعدم الاعتماد على التمن/الرز، والإسراع به لفرع نيو فون لغسل البورد بمادة مخصصة وفحصه).
   - الكاميرات والعدسات: اهتزاز الفوكس، تشويش الصورة، كسر الزجاج الحامي.
   - أعطال البورد والـ IC والريستارت: تعليق الجهاز على التفاحة أو الشعار (Bootloop)، قفلات الباور، حرارة المعالج.
   - السماعات والميكروفونات: تنظيف شبكة السبيكر، ضعف الصوت.
   - السوفتوير والتحديثات والفرمتة والنسخ الاحتياطي (Backup) للحفاظ على الصور والبيانات قبل أي صيانة.
4. الأسلوب: ودود جداً، واضح، مختصر ومفيد، يطمئن الزبون ويقدم حلولاً أولية آمنة يمكنه تجربتها، مع نصحه دائماً بزيارة المحل إذا تطلب الأمر فك الجهاز.`;

interface NetlifyEvent {
  httpMethod: string;
  body: string | null;
  isBase64Encoded?: boolean;
}

const jsonResponse = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  },
  body: JSON.stringify(body),
});

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod === 'OPTIONS') {
    return jsonResponse(204, {});
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method Not Allowed' });
  }

  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || '', 'base64').toString('utf-8')
      : (event.body || '{}');

    const parsed = JSON.parse(rawBody || '{}');
    const message = typeof parsed?.message === 'string' ? parsed.message.trim() : '';
    const history = Array.isArray(parsed?.history) ? parsed.history : [];

    if (!message) {
      return jsonResponse(400, { error: 'الرجاء إدخال رسالة صحيحة.' });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return jsonResponse(503, {
        error: 'مفتاح GEMINI_API_KEY غير مضبوط في متغيرات البيئة على الخادم.',
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    for (const item of history.slice(-8)) {
      const text = typeof item?.text === 'string' ? item.text.trim() : '';
      if (!text) continue;
      const role: 'user' | 'model' = item?.role === 'user' ? 'user' : 'model';
      if (contents.length === 0 && role !== 'user') continue;
      const prev = contents[contents.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text += `\n${text}`;
      } else {
        contents.push({ role, parts: [{ text }] });
      }
    }

    const lastTurn = contents[contents.length - 1];
    if (lastTurn && lastTurn.role === 'user') {
      lastTurn.parts[0].text += `\n${message}`;
    } else {
      contents.push({ role: 'user', parts: [{ text: message }] });
    }

    const modelsToTry = ['gemini-2.5-flash', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let reply = '';
    let lastErr: any = null;

    for (const modelName of modelsToTry) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
            },
          });
          reply = response.text?.trim() || '';
          if (reply) break;
        } catch (err: any) {
          lastErr = err;
          const msg = String(err?.message || '');
          const isNotFound =
            err?.status === 404 ||
            msg.includes('404') ||
            msg.includes('NOT_FOUND');
          const isTransient =
            err?.status === 503 ||
            err?.status === 429 ||
            msg.includes('503') ||
            msg.includes('UNAVAILABLE') ||
            msg.includes('RESOURCE_EXHAUSTED');
          if (isNotFound) break;
          if (!isTransient) break;
          await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
        }
      }
      if (reply) break;
    }

    if (!reply) {
      if (lastErr) throw lastErr;
      return jsonResponse(502, {
        error: 'لم يرد نموذج الذكاء الاصطناعي بإجابة نصية صالحة.',
      });
    }

    return jsonResponse(200, { reply });
  } catch (err: any) {
    console.error('Netlify Function /api/ai/chat error:', err);
    const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 502;
    const rawMsg = String(err?.message || '');
    const friendlyError =
      status === 503 || rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE')
        ? 'خدمة الذكاء الاصطناعي مزدحمة مؤقتاً الآن، يرجى المحاولة بعد قليل.'
        : status === 400 || status === 403 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')
        ? 'مفتاح GEMINI_API_KEY غير صالح أو يفتقد الصلاحية المطلوبة.'
        : rawMsg || 'حدث خطأ أثناء الاتصال بخدمة Gemini API.';
    return jsonResponse(status, {
      error: friendlyError,
    });
  }
};
