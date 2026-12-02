/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore';
import { Users, Send, Tag, Trash2, Search, RefreshCw, MessageSquare } from 'lucide-react';
import { db } from '../../lib/firebase';
import { UserProfile } from '../../context/AuthContext';
import { PersonalOffer, PrivateMessage } from '../../types';
import { useStore } from '../../context/StoreContext';

interface AdminUserInboxTabProps {
  showToast: (msg: string) => void;
}

export const AdminUserInboxTab: React.FC<AdminUserInboxTabProps> = ({ showToast }) => {
  const { categoriesOrder } = useStore();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const [userOffers, setUserOffers] = useState<PersonalOffer[]>([]);
  const [userMessages, setUserMessages] = useState<PrivateMessage[]>([]);

  // Offer form state
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerDiscountText, setOfferDiscountText] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [offerCategory, setOfferCategory] = useState('');
  const [offerExpiresAt, setOfferExpiresAt] = useState('');
  const [sendingOffer, setSendingOffer] = useState(false);

  // Private message form state
  const [msgTitle, setMsgTitle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgTag, setMsgTag] = useState('رسالة خاصة');
  const [sendingMsg, setSendingMsg] = useState(false);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const snap = await getDocs(collection(db, 'users'));
      const list: UserProfile[] = snap.docs.map((d) => ({
        ...(d.data() as UserProfile),
        uid: d.id,
      }));
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setUsers(list);
      if (!selectedUser && list.length > 0) {
        setSelectedUser(list[0]);
      }
    } catch (err) {
      console.warn('Failed loading users list:', err);
      showToast('تعذر تحميل قائمة المستخدمين. تأكد من صلاحيات الأدمن.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadSelectedUserInbox = async (uid: string) => {
    try {
      const [offersSnap, msgsSnap] = await Promise.all([
        getDocs(query(collection(db, 'users', uid, 'personal_offers'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'users', uid, 'messages'), orderBy('createdAt', 'desc'))),
      ]);
      setUserOffers(
        offersSnap.docs.map((d) => ({ ...(d.data() as Omit<PersonalOffer, 'id'>), id: d.id }))
      );
      setUserMessages(
        msgsSnap.docs.map((d) => ({ ...(d.data() as Omit<PrivateMessage, 'id'>), id: d.id }))
      );
    } catch (err) {
      console.warn('Failed loading selected user inbox:', err);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (selectedUser?.uid) {
      loadSelectedUserInbox(selectedUser.uid);
    }
  }, [selectedUser?.uid]);

  const cleanUserEmail = (email?: string) => {
    if (!email) return 'بدون بريد';
    return email.endsWith('@newphone.com') ? email.replace('@newphone.com', '') : email;
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.displayName || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      u.uid.toLowerCase().includes(q)
    );
  });

  const handleSendPersonalOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!offerTitle.trim() || !offerDesc.trim()) {
      showToast('يرجى إدخال عنوان ووصف العرض الشخصي.');
      return;
    }

    setSendingOffer(true);
    try {
      await addDoc(collection(db, 'users', selectedUser.uid, 'personal_offers'), {
        title: offerTitle.trim(),
        description: offerDesc.trim(),
        discountText: offerDiscountText.trim() || '',
        discountCode: offerCode.trim() || '',
        category: offerCategory || '',
        expiresAt: offerExpiresAt || '',
        createdAt: new Date().toISOString(),
        createdBy: 'إدارة نيو فون',
        isRead: false,
      });
      setOfferTitle('');
      setOfferDesc('');
      setOfferDiscountText('');
      setOfferCode('');
      setOfferCategory('');
      setOfferExpiresAt('');
      showToast('تم إرسال العرض الشخصي لهذا المستخدم بنجاح!');
      await loadSelectedUserInbox(selectedUser.uid);
    } catch (err) {
      console.warn('Failed sending personal offer:', err);
      showToast('تعذر إرسال العرض الشخصي.');
    } finally {
      setSendingOffer(false);
    }
  };

  const handleSendPrivateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!msgTitle.trim() || !msgBody.trim()) {
      showToast('يرجى كتابة عنوان ونص الرسالة الخاصة.');
      return;
    }

    setSendingMsg(true);
    try {
      await addDoc(collection(db, 'users', selectedUser.uid, 'messages'), {
        title: msgTitle.trim(),
        body: msgBody.trim(),
        senderName: 'إدارة نيو فون',
        tag: msgTag.trim() || 'رسالة خاصة',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
      setMsgTitle('');
      setMsgBody('');
      showToast('تم إرسال الرسالة الخاصة للمستخدم بنجاح!');
      await loadSelectedUserInbox(selectedUser.uid);
    } catch (err) {
      console.warn('Failed sending private message:', err);
      showToast('تعذر إرسال الرسالة الخاصة.');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleDeleteOffer = async (offerId: string) => {
    if (!selectedUser) return;
    try {
      await deleteDoc(doc(db, 'users', selectedUser.uid, 'personal_offers', offerId));
      setUserOffers((prev) => prev.filter((o) => o.id !== offerId));
      showToast('تم حذف العرض الشخصي.');
    } catch {
      showToast('تعذر حذف العرض.');
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!selectedUser) return;
    try {
      await deleteDoc(doc(db, 'users', selectedUser.uid, 'messages', msgId));
      setUserMessages((prev) => prev.filter((m) => m.id !== msgId));
      showToast('تم حذف الرسالة.');
    } catch {
      showToast('تعذر حذف الرسالة.');
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Users size={20} className="text-amber-400" />
            <span>إرسال عروض ورسائل خاصة لكل مستخدم</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            اختر حساب المستخدم لإرسال عرض متاح له شخصياً أو رسالة خاصة تظهر في بروفايله فقط
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={14} />
          <span>تحديث الحسابات ({users.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Users Picker Column */}
        <div className="bg-[#12030a]/85 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم أو البريد أو الهاتف..."
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 pr-9"
            />
            <Search size={14} className="absolute right-3 top-3 text-slate-500 pointer-events-none" />
          </div>

          <div className="max-h-[420px] overflow-y-auto space-y-2">
            {loadingUsers ? (
              <p className="text-xs text-slate-400 text-center py-6">جاري تحميل الحسابات...</p>
            ) : filteredUsers.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">لا توجد حسابات مطابقة.</p>
            ) : (
              filteredUsers.map((u) => {
                const active = selectedUser?.uid === u.uid;
                const label = u.displayName || u.username || cleanUserEmail(u.email);
                return (
                  <button
                    key={u.uid}
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className={`w-full text-right p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                      active
                        ? 'bg-amber-500/15 border-amber-400/60 text-white'
                        : 'bg-black/30 border-white/5 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-rose-950/60 border border-white/10 flex items-center justify-center shrink-0">
                      {u.photoURL ? (
                        <img src={u.photoURL} alt={label} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-black text-amber-400">{label.slice(0, 1)}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black truncate">{label}</div>
                      <div className="text-[11px] font-mono text-slate-400 truncate">
                        {cleanUserEmail(u.email)}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Forms & Sent History for Selected User */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedUser ? (
            <div className="bg-[#12030a]/85 border border-white/10 rounded-2xl p-10 text-center text-xs text-slate-400">
              اختر مستخدماً من القائمة لإرسال عروض أو رسائل خاصة له.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Send Personal Offer Form */}
                <form
                  onSubmit={handleSendPersonalOffer}
                  className="bg-[#12030a]/85 border border-amber-500/25 rounded-2xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-black text-amber-400 flex items-center gap-2">
                    <Tag size={16} />
                    <span>إرسال عرض شخصي خاص</span>
                  </h3>

                  <input
                    type="text"
                    required
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    placeholder="عنوان العرض (مثال: خصم خاص لك 25%)"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />

                  <textarea
                    rows={3}
                    required
                    value={offerDesc}
                    onChange={(e) => setOfferDesc(e.target.value)}
                    placeholder="تفاصيل العرض المتاح لهذا العميل فقط..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={offerDiscountText}
                      onChange={(e) => setOfferDiscountText(e.target.value)}
                      placeholder="قيمة الخصم (مثال: 25%)"
                      className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    <input
                      type="text"
                      value={offerCode}
                      onChange={(e) => setOfferCode(e.target.value)}
                      placeholder="كود الكوبون (اختياري)"
                      className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={offerCategory}
                      onChange={(e) => setOfferCategory(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    >
                      <option value="">رابط القسم (صفحة الخصومات)</option>
                      {categoriesOrder.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={offerExpiresAt}
                      onChange={(e) => setOfferExpiresAt(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sendingOffer}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send size={14} />
                    <span>{sendingOffer ? 'جاري الإرسال...' : 'إرسال العرض الشخصي'}</span>
                  </button>
                </form>

                {/* Send Private Message Form */}
                <form
                  onSubmit={handleSendPrivateMessage}
                  className="bg-[#12030a]/85 border border-emerald-500/25 rounded-2xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-black text-emerald-400 flex items-center gap-2">
                    <MessageSquare size={16} />
                    <span>إرسال رسالة خاصة للمستخدم فقط</span>
                  </h3>

                  <input
                    type="text"
                    required
                    value={msgTitle}
                    onChange={(e) => setMsgTitle(e.target.value)}
                    placeholder="عنوان الرسالة..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                  />

                  <input
                    type="text"
                    value={msgTag}
                    onChange={(e) => setMsgTag(e.target.value)}
                    placeholder="التصنيف (مثال: تنبيه طلب، رسالة VIP)"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                  />

                  <textarea
                    rows={4}
                    required
                    value={msgBody}
                    onChange={(e) => setMsgBody(e.target.value)}
                    placeholder="اكتب محتوى الرسالة الخاصة التي ستصل لهذا المستخدم فقط..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                  />

                  <button
                    type="submit"
                    disabled={sendingMsg}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send size={14} />
                    <span>{sendingMsg ? 'جاري الإرسال...' : 'إرسال الرسالة الخاصة'}</span>
                  </button>
                </form>
              </div>

              {/* Sent History */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#12030a]/85 border border-white/10 rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-black text-amber-300">
                    العروض المرسلة لهذا الحساب ({userOffers.length})
                  </h4>
                  {userOffers.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">لا توجد عروض مرسلة بعد.</p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {userOffers.map((o) => (
                        <div
                          key={o.id}
                          className="p-3 rounded-xl bg-black/35 border border-white/5 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{o.title}</div>
                            <div className="text-[11px] text-slate-400 line-clamp-2">{o.description}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteOffer(o.id)}
                            className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg cursor-pointer shrink-0"
                            title="حذف العرض"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#12030a]/85 border border-white/10 rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-black text-emerald-300">
                    الرسائل المرسلة لهذا الحساب ({userMessages.length})
                  </h4>
                  {userMessages.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">لا توجد رسائل مرسلة بعد.</p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {userMessages.map((m) => (
                        <div
                          key={m.id}
                          className="p-3 rounded-xl bg-black/35 border border-white/5 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{m.title}</div>
                            <div className="text-[11px] text-slate-400 line-clamp-2">{m.body}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(m.id)}
                            className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg cursor-pointer shrink-0"
                            title="حذف الرسالة"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
