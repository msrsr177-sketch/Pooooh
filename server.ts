import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_EMAILS = new Set(['hmdhadi07@gmail.com', 'bomastoore@gmail.com']);

let firebaseWebApiKey = '';
try {
  const fbConfigRaw = fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf-8');
  const fbConfig = JSON.parse(fbConfigRaw);
  if (typeof fbConfig?.apiKey === 'string') {
    firebaseWebApiKey = fbConfig.apiKey;
  }
} catch (err) {
  console.warn('Could not read firebase-applet-config.json on server:', err);
}

async function verifyAdminFirebaseToken(authHeader?: string): Promise<{ ok: boolean; status: number; email?: string; error?: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'مطلوب تسجيل الدخول بحساب الأدمن لإرسال الإشعارات.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: 'رمز التحقق مفقود.' };
  }
  if (!firebaseWebApiKey) {
    return { ok: false, status: 500, error: 'إعدادات التحقق من Firebase غير متوفرة على الخادم.' };
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    const verifyData: any = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || !Array.isArray(verifyData?.users) || verifyData.users.length === 0) {
      return { ok: false, status: 401, error: 'جلسة الدخول غير صالحة أو منتهية. يرجى إعادة تسجيل الدخول.' };
    }
    const email = String(verifyData.users[0]?.email || '').toLowerCase();
    if (!email || !ADMIN_EMAILS.has(email)) {
      return { ok: false, status: 403, error: 'غير مصرح لك بإرسال إشعارات الدفع. الصلاحية للأدمن فقط.' };
    }
    return { ok: true, status: 200, email };
  } catch (err) {
    console.error('Firebase token verification error:', err);
    return { ok: false, status: 500, error: 'تعذر التحقق من صلاحية الأدمن عبر الخادم.' };
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Google GenAI client according to AI Studio guidelines
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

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

// Fallback intelligent responder in authentic Iraqi dialect in case API key is missing or quota exceeded
function generateFallbackIraqiResponse(userPrompt: string): string {
  const p = userPrompt.toLowerCase();

  // Price inquiries: STRICTLY REFUSE PRICES IN IRAQI DIALECT
  if (p.includes('سعر') || p.includes('بيش') || p.includes('بكم') || p.includes('تكلفة') || p.includes('شكد') || p.includes('فلوس') || p.includes('دولار') || p.includes('دينار')) {
    return 'هلا بيك عيوني وغلاي! بخصوص الأسعار، ما أگدر أحددلك أي رقم أو سعر هنا نهائياً، لأن التكلفة تعتمد على نوع وموديل جهازك بالضبط، وعلى نوع القطعة إذا جانت أصلية وكالة لو درجة أولى، وفحص الفني للخلل بالمحل. تفضل شرفنا بفرعنا بمحل نيو فون أو تواصل ويانا عبر الواتساب أو الاتصال، نفحص جهازك وننطيك السعر المضبوط والصافي وبأحسن معاملة تدلل يا ورد!';
  }

  // Water damage
  if (p.includes('مي') || p.includes('ماء') || p.includes('طاح') || p.includes('غرق') || p.includes('مبلل') || p.includes('رطوبة')) {
    return 'سلامة جهازك عيوني وما تشوف شر! أول وأهم خطوة تسويها هسة:\n١. طفي الجهاز فوراً وما تشغله أبد.\n٢. إياك ثم إياك تحطه على الشاحن، لأن الكهرباء وي المي تسوي شورت وتحرگ آيسي الباور أو المعالج!\n٣. نشفه بقطعة قماش ناعمة، وسالفة التمن (الرز) لا تعتمد عليها ترى ما تسحب الرطوبة من داخل الآيسيات.\n٤. جيبه بأسرع وقت يمنا بفرع نيو فون حتى نفتحه ونغسل البورد بمادة الأيزوبروبيل وننشفه بجهاز السونيك قبل لا يتأكسد. تدلل حبيبي!';
  }

  // Screen issues
  if (p.includes('شاش') || p.includes('كسر') || p.includes('لمس') || p.includes('تاتش') || p.includes('خطوط') || p.includes('سودة')) {
    return 'هلا بيك يا غالي! إذا الشاشة مكسورة بس اللمس يشتغل والصورة واضحة ما بيها خطوط ولا بقع حبر، فغالباً جهازك يحتاج بس "تبديل باغة" (الزجاج الخارجي) وتبقى شاشتك الأصلية.\nأما إذا اللمس واقف أو الشاشة سودة أو بيها خطوط خضراء، فهنا تحتاج تبديل شاشة كاملة. شرفنا بنيو فون ونفحصها إلك بجهاز التيستر ونركبلك شاشة وكالة مضمونة بأعلى دقة ألوان وسلاسة لمس، تدلل!';
  }

  // Battery issues
  if (p.includes('بطار') || p.includes('شحن') || p.includes('تخلص') || p.includes('حرار') || p.includes('تنفخ') || p.includes('سريع')) {
    return 'تدلل يا ورد! إذا البطارية تفرغ بسرعة أو تفصل والجهاز بيه نسبة ٣٠٪ مثلاً، فهاي علامة إن خلايا البطارية استهلكت.\nوانتبه عيوني: إذا حسيت الشاشة مرتفعة شوية أو ظهر الجهاز مقوس، يعني البطارية منتفخة ولا تضغط عليها أبد لتجنب الخطر.\nيمنا بنيو فون نبدلك البطارية بقطعة أصلية مع برمجة نسبة الصحة وفحص سحب التيار (الشورتاج) حتى نتأكد البورد سليم وما بيه تسريب طاقة. بخدمتك!';
  }

  // Charging socket issues
  if (p.includes('سوكت') || p.includes('منفذ') || p.includes('ما يشحن') || p.includes('يشحن بطيء') || p.includes('واير') || p.includes('كيبل')) {
    return 'هلا عيوني! أول شغلة جرب تبدل الكيبل والشاحن وتأكد منهم. ثانياً: هواي مرات يتجمع وسخ وألياف قماش داخل فتحة الشحن؛ تقدر تطفي الجهاز وتنظفه بهدوء بعود أسنان خشبي أو فرشاة جافة ناعمة (إياك تستخدم إبرة حديد حتى ما تكسر السنون).\nإذا بقى ما يشحن، جيبه يمنا بنيو فون ننظفه بالسونيك أو نبدلك فلاتة الشحن الأصلية بدقائق، تدلل!';
  }

  // Bootloop / Restarting / Frozen
  if (p.includes('تفاح') || p.includes('يعلق') || p.includes('يعلگ') || p.includes('ريستارت') || p.includes('شعار') || p.includes('فرمته') || p.includes('سوفت')) {
    return 'عيوني فدوه لگلبك! إذا الجهاز يعلگ على الشعار (شعار أبل أو سامسونج) ويرجع يطفي، فهذا يسمونه "بوت لوب". السبب إما الذاكرة ممتلئة للآخر، أو تحديث نزل ناقص، أو مشكلة بآيسي الذاكرة Nand أو البطارية ما تنطي فولتية كافية.\nلا تسويله فرمتة عشوائية حتى لا تروح صورك وملفاتك، جيبه يمنا بفرع نيو فون نشبكه على أجهزة السوفتوير ونحاول نحافظلك على بياناتك ونشغله مثل الورد!';
  }

  // General welcome
  return 'هلا وغلا بيك عيوني! أني فني الصيانة الذكي من نيو فون حاضر بخدمتك لأي مشكلة بموبايلك (آيفون، سامسونج، شاومي، وباقي الأجهزة). گلي شنو نوع تلفونك بالضبط وشنو العطل اللي يضايقك؟ شاشات، بطاريات، سوكت شحن، طايح بمي، سوفتوير وبورد.. تدلل يا غالي وأني حاضر أساعدك خطوة بخطوة!';
}

// AI Chat Route
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'الرجاء إدخال رسالة صحيحة.' });
    }

    // If Gemini client is initialized, use the gemini-3.8-flash model
    if (ai) {
      try {
        // Build conversational contents
        const contents: any[] = [];
        
        if (Array.isArray(history) && history.length > 0) {
          for (const item of history.slice(-8)) { // keep last 8 turns for context
            contents.push({
              role: item.role === 'user' ? 'user' : 'model',
              parts: [{ text: item.text }],
            });
          }
        }

        // Add current user message
        contents.push({
          role: 'user',
          parts: [{ text: message }],
        });

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7,
          },
        });

        let reply = response.text?.trim();
        if (!reply) {
          reply = generateFallbackIraqiResponse(message);
        }

        return res.json({ reply });
      } catch (geminiError: any) {
        console.warn('Gemini API call returned an error, using intelligent Iraqi maintenance fallback:', geminiError?.message || geminiError);
        const fallbackReply = generateFallbackIraqiResponse(message);
        return res.json({ reply: fallbackReply });
      }
    } else {
      // Gemini key not set yet: respond with authentic Iraqi dialect
      const fallbackReply = generateFallbackIraqiResponse(message);
      return res.json({ reply: fallbackReply });
    }
  } catch (err: any) {
    console.error('Server error in /api/ai/chat:', err);
    return res.status(500).json({
      reply: 'هلا عيوني، صار خلل بسيط بالاتصال. جرب تسألني مرة ثانية أو شرفنا بالمحل يمنا بنيو فون وتدلل يا غالي!',
    });
  }
});

// OneSignal Push Notification Broadcast Route (Admin Only)
app.post('/api/onesignal/send', async (req, res) => {
  try {
    const authCheck = await verifyAdminFirebaseToken(req.headers.authorization);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
    }

    const { title, message } = req.body || {};
    if (typeof title !== 'string' || typeof message !== 'string') {
      return res.status(400).json({ ok: false, error: 'يرجى إدخال عنوان ونص الإشعار بشكل صحيح.' });
    }

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (!cleanTitle || !cleanMessage) {
      return res.status(400).json({ ok: false, error: 'عنوان الإشعار ونصه مطلوبان ولا يمكن أن يكونا فارغين.' });
    }
    if (cleanTitle.length > 200 || cleanMessage.length > 2000) {
      return res.status(400).json({ ok: false, error: 'طول عنوان الإشعار أو نصه يتجاوز الحد المسموح.' });
    }

    const oneSignalRestApiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();
    const oneSignalAppId = process.env.ONESIGNAL_APP_ID?.trim() || 'e0dd3b5e-c60c-4031-952f-8ac07820e03c';

    if (!oneSignalRestApiKey) {
      return res.status(503).json({
        ok: false,
        error: 'مفتاح ONESIGNAL_REST_API_KEY غير مضبوط في متغيرات البيئة على الخادم. يرجى إضافته في Settings -> Secrets ثم إعادة المحاولة.',
      });
    }

    const payload = {
      app_id: oneSignalAppId,
      included_segments: ['Total Subscriptions'],
      headings: { en: cleanTitle, ar: cleanTitle },
      contents: { en: cleanMessage, ar: cleanMessage },
      url: 'https://newphone1.netlify.app',
    };

    const osResponse = await fetch('https://api.onesignal.com/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Key ${oneSignalRestApiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const osData: any = await osResponse.json().catch(() => ({}));

    const formatOneSignalErrors = (errors: unknown): string => {
      if (Array.isArray(errors)) {
        return errors.map((e) => (typeof e === 'string' ? e : JSON.stringify(e))).join(' | ');
      }
      if (errors && typeof errors === 'object') {
        return Object.entries(errors as Record<string, unknown>)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
          .join(' | ');
      }
      return '';
    };

    if (!osResponse.ok) {
      const errDetail = formatOneSignalErrors(osData?.errors) || osData?.message || `HTTP ${osResponse.status}`;
      return res.status(osResponse.status).json({
        ok: false,
        error: `فشل إرسال الإشعار عبر OneSignal: ${errDetail}`,
      });
    }

    if (osData?.errors && !osData?.id) {
      const errDetail = formatOneSignalErrors(osData.errors) || 'لا يوجد مشتركين نشطين حالياً في OneSignal.';
      return res.status(400).json({
        ok: false,
        error: `لم يتم تسليم الإشعار عبر OneSignal: ${errDetail}`,
      });
    }

    return res.json({
      ok: true,
      id: osData?.id || '',
      recipients: typeof osData?.recipients === 'number' ? osData.recipients : null,
      warnings: osData?.errors ? formatOneSignalErrors(osData.errors) : null,
    });
  } catch (err: any) {
    console.error('Server error in /api/onesignal/send:', err);
    return res.status(500).json({
      ok: false,
      error: `حدث خطأ غير متوقع أثناء الاتصال بخدمة OneSignal: ${err?.message || 'خطأ في الخادم'}`,
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'New Phone AI Maintenance Technician',
    geminiConfigured: !!ai,
    oneSignalConfigured: !!process.env.ONESIGNAL_REST_API_KEY,
  });
});

// Setup Vite in Dev or Static files in Production
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
