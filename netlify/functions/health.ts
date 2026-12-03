export const handler = async () => ({
  statusCode: 200,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  },
  body: JSON.stringify({
    status: 'ok',
    service: 'New Phone Netlify Functions',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    oneSignalConfigured: Boolean(process.env.ONESIGNAL_REST_API_KEY?.trim()),
    oneSignalAppIdConfigured: Boolean(process.env.ONESIGNAL_APP_ID?.trim()),
  }),
});
