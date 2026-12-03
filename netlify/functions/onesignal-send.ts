import firebaseConfig from '../../firebase-applet-config.json';

const ADMIN_EMAILS = new Set(['hmdhadi07@gmail.com', 'bomastoore@gmail.com']);

interface NetlifyEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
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

async function verifyAdminFirebaseToken(authHeader?: string): Promise<{ ok: boolean; status: number; email?: string; error?: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'مطلوب تسجيل الدخول بحساب الأدمن لإرسال الإشعارات.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: 'رمز التحقق مفقود.' };
  }
  const firebaseWebApiKey = (process.env.FIREBASE_WEB_API_KEY || firebaseConfig?.apiKey || '').trim();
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

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod === 'OPTIONS') {
    return jsonResponse(204, {});
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { ok: false, error: 'Method Not Allowed' });
  }

  try {
    const authHeader = event.headers?.authorization || event.headers?.Authorization;
    const authCheck = await verifyAdminFirebaseToken(authHeader);
    if (!authCheck.ok) {
      return jsonResponse(authCheck.status, { ok: false, error: authCheck.error });
    }

    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || '', 'base64').toString('utf-8')
      : (event.body || '{}');

    const body = JSON.parse(rawBody || '{}');
    const { title, message } = body || {};

    if (typeof title !== 'string' || typeof message !== 'string') {
      return jsonResponse(400, { ok: false, error: 'يرجى إدخال عنوان ونص الإشعار بشكل صحيح.' });
    }

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (!cleanTitle || !cleanMessage) {
      return jsonResponse(400, { ok: false, error: 'عنوان الإشعار ونصه مطلوبان ولا يمكن أن يكونا فارغين.' });
    }
    if (cleanTitle.length > 200 || cleanMessage.length > 2000) {
      return jsonResponse(400, { ok: false, error: 'طول عنوان الإشعار أو نصه يتجاوز الحد المسموح.' });
    }

    const oneSignalRestApiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();
    const oneSignalAppId = process.env.ONESIGNAL_APP_ID?.trim() || 'e0dd3b5e-c60c-4031-952f-8ac07820e03c';

    if (!oneSignalRestApiKey) {
      return jsonResponse(503, {
        ok: false,
        error: 'مفتاح ONESIGNAL_REST_API_KEY غير مضبوط في متغيرات البيئة على الخادم.',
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

    if (!osResponse.ok) {
      const errDetail = formatOneSignalErrors(osData?.errors) || osData?.message || `HTTP ${osResponse.status}`;
      return jsonResponse(osResponse.status, {
        ok: false,
        error: `فشل إرسال الإشعار عبر OneSignal: ${errDetail}`,
      });
    }

    if (osData?.errors && !osData?.id) {
      const errDetail = formatOneSignalErrors(osData.errors) || 'لا يوجد مشتركين نشطين حالياً في OneSignal.';
      return jsonResponse(400, {
        ok: false,
        error: `لم يتم تسليم الإشعار عبر OneSignal: ${errDetail}`,
      });
    }

    return jsonResponse(200, {
      ok: true,
      id: osData?.id || '',
      recipients: typeof osData?.recipients === 'number' ? osData.recipients : null,
      warnings: osData?.errors ? formatOneSignalErrors(osData.errors) : null,
    });
  } catch (err: any) {
    console.error('Netlify Function /api/onesignal/send error:', err);
    return jsonResponse(500, {
      ok: false,
      error: `حدث خطأ غير متوقع أثناء الاتصال بخدمة OneSignal: ${err?.message || 'خطأ في الخادم'}`,
    });
  }
};
