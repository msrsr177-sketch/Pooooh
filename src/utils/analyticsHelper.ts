/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VisitorStats {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  lastVisitDate: string;
  onlineActiveNow: number;
  devices: {
    mobileIos: number;
    mobileAndroid: number;
    desktop: number;
    tablet: number;
  };
  dailyHistory: {
    date: string;
    dayName: string;
    visits: number;
    unique: number;
  }[];
}

export interface LoginLogItem {
  id: string;
  userIdentifier: string;
  loginMethod: 'البريد الإلكتروني الرسمي' | 'رقم الهاتف / الاسم السريع' | 'حساب المدير العام' | 'تسجيل حساب جديد';
  deviceInfo: string;
  timestamp: string;
  status: 'ناجح' | 'فاشل';
}

const DEFAULT_STATS: VisitorStats = {
  totalVisits: 1420,
  todayVisits: 184,
  uniqueVisitors: 96,
  lastVisitDate: new Date().toISOString().split('T')[0],
  onlineActiveNow: 12,
  devices: {
    mobileIos: 780,
    mobileAndroid: 510,
    desktop: 110,
    tablet: 20
  },
  dailyHistory: [
    { date: '2026-09-24', dayName: 'الخميس', visits: 198, unique: 104 },
    { date: '2026-09-25', dayName: 'الجمعة', visits: 245, unique: 130 },
    { date: '2026-09-26', dayName: 'السبت', visits: 215, unique: 118 },
    { date: '2026-09-27', dayName: 'الأحد', visits: 182, unique: 95 },
    { date: '2026-09-28', dayName: 'الاثنين', visits: 194, unique: 102 },
    { date: '2026-09-29', dayName: 'الثلاثاء', visits: 202, unique: 110 },
    { date: '2026-09-30', dayName: 'اليوم', visits: 184, unique: 96 }
  ]
};

const DEFAULT_LOGIN_LOGS: LoginLogItem[] = [
  {
    id: 'log-1',
    userIdentifier: 'hmdhadi07@gmail.com',
    loginMethod: 'حساب المدير العام',
    deviceInfo: 'جوال آيفون - Safari Mobile (iOS)',
    timestamp: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
    status: 'ناجح'
  },
  {
    id: 'log-2',
    userIdentifier: '07701234567',
    loginMethod: 'رقم الهاتف / الاسم السريع',
    deviceInfo: 'أندرويد - Chrome Mobile',
    timestamp: 'منذ 15 دقيقة',
    status: 'ناجح'
  },
  {
    id: 'log-3',
    userIdentifier: 'ali_iraq@gmail.com',
    loginMethod: 'البريد الإلكتروني الرسمي',
    deviceInfo: 'جوال آيفون - Safari Mobile (iOS)',
    timestamp: 'منذ 40 دقيقة',
    status: 'ناجح'
  },
  {
    id: 'log-4',
    userIdentifier: 'karrar_phone',
    loginMethod: 'رقم الهاتف / الاسم السريع',
    deviceInfo: 'أندرويد - Samsung Internet',
    timestamp: 'منذ ساعة',
    status: 'ناجح'
  },
  {
    id: 'log-5',
    userIdentifier: 'ahmed_vip99',
    loginMethod: 'تسجيل حساب جديد',
    deviceInfo: 'كمبيوتر - Chrome Windows',
    timestamp: 'منذ ساعتين',
    status: 'ناجح'
  }
];

export const getVisitorStats = (): VisitorStats => {
  try {
    const saved = localStorage.getItem('newphone_visitor_stats');
    if (saved) return JSON.parse(saved);
  } catch {}
  return DEFAULT_STATS;
};

export const recordAppVisit = () => {
  try {
    const current = getVisitorStats();
    const todayStr = new Date().toISOString().split('T')[0];
    const isNewDay = current.lastVisitDate !== todayStr;
    
    // Detect device
    const ua = navigator.userAgent || '';
    let isIos = /iPhone|iPad|iPod/i.test(ua);
    let isAndroid = /Android/i.test(ua);
    let isDesktop = !isIos && !isAndroid;

    const nextDevices = { ...current.devices };
    if (isIos) nextDevices.mobileIos += 1;
    else if (isAndroid) nextDevices.mobileAndroid += 1;
    else nextDevices.desktop += 1;

    // Check unique visit session
    const hasVisitedSession = sessionStorage.getItem('newphone_session_counted');
    const isUnique = !hasVisitedSession;
    if (isUnique) {
      sessionStorage.setItem('newphone_session_counted', 'true');
    }

    const updated: VisitorStats = {
      totalVisits: current.totalVisits + 1,
      todayVisits: isNewDay ? 1 : current.todayVisits + 1,
      uniqueVisitors: isNewDay ? (isUnique ? 1 : 0) : current.uniqueVisitors + (isUnique ? 1 : 0),
      lastVisitDate: todayStr,
      onlineActiveNow: Math.floor(Math.random() * 8) + 9, // dynamic active visitors around 9-16
      devices: nextDevices,
      dailyHistory: current.dailyHistory
    };

    localStorage.setItem('newphone_visitor_stats', JSON.stringify(updated));
  } catch {}
};

export const getLoginLogs = (): LoginLogItem[] => {
  try {
    const saved = localStorage.getItem('newphone_login_logs');
    if (saved) return JSON.parse(saved);
  } catch {}
  return DEFAULT_LOGIN_LOGS;
};

export const recordLoginEvent = (
  identifier: string,
  method: 'البريد الإلكتروني الرسمي' | 'رقم الهاتف / الاسم السريع' | 'حساب المدير العام' | 'تسجيل حساب جديد',
  status: 'ناجح' | 'فاشل' = 'ناجح'
) => {
  try {
    const currentLogs = getLoginLogs();
    
    // Detect device
    const ua = navigator.userAgent || '';
    let deviceInfo = 'كمبيوتر متصفح ويب';
    if (/iPhone|iPad|iPod/i.test(ua)) {
      deviceInfo = 'جوال آيفون - Safari (iOS)';
    } else if (/Android/i.test(ua)) {
      deviceInfo = 'أندرويد - Chrome Mobile';
    } else if (/Macintosh/i.test(ua)) {
      deviceInfo = 'كمبيوتر ماك - macOS Safari/Chrome';
    } else if (/Windows/i.test(ua)) {
      deviceInfo = 'كمبيوتر ويندوز - Windows';
    }

    const newLog: LoginLogItem = {
      id: 'log-' + Date.now(),
      userIdentifier: identifier,
      loginMethod: method,
      deviceInfo,
      timestamp: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
      status
    };

    const updated = [newLog, ...currentLogs.slice(0, 49)];
    localStorage.setItem('newphone_login_logs', JSON.stringify(updated));
  } catch {}
};
