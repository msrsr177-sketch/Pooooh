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

// AI Chat Route
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, history } = req.body || {};
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (!cleanMessage) {
      return res.status(400).json({ error: 'الرجاء إدخال رسالة صحيحة.' });
    }

    const activeKey = process.env.GEMINI_API_KEY?.trim();
    const client =
      ai ||
      (activeKey
        ? new GoogleGenAI({
            apiKey: activeKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              },
            },
          })
        : null);

    if (!client) {
      return res.status(503).json({
        error: 'مفتاح GEMINI_API_KEY غير مضبوط في متغيرات البيئة على الخادم.',
      });
    }

    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    if (Array.isArray(history) && history.length > 0) {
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
    }

    const lastTurn = contents[contents.length - 1];
    if (lastTurn && lastTurn.role === 'user') {
      lastTurn.parts[0].text += `\n${cleanMessage}`;
    } else {
      contents.push({ role: 'user', parts: [{ text: cleanMessage }] });
    }

    const modelsToTry = ['gemini-2.5-flash', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let reply = '';
    let lastErr: any = null;

    for (const modelName of modelsToTry) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await client.models.generateContent({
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
      return res.status(502).json({
        error: 'لم يرد نموذج الذكاء الاصطناعي بإجابة نصية صالحة.',
      });
    }

    return res.json({ reply });
  } catch (err: any) {
    console.error('Server error in /api/ai/chat:', err);
    const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 502;
    const rawMsg = String(err?.message || '');
    const friendlyError =
      status === 503 || rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE')
        ? 'خدمة الذكاء الاصطناعي مزدحمة مؤقتاً الآن، يرجى المحاولة بعد قليل.'
        : status === 400 || status === 403 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')
        ? 'مفتاح GEMINI_API_KEY غير صالح أو يفتقد الصلاحية المطلوبة.'
        : rawMsg || 'حدث خطأ أثناء الاتصال بخدمة Gemini API.';
    return res.status(status).json({
      error: friendlyError,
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
