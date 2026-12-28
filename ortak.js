// ADORA ortak dosyası: üç uygulama da bunu kullanır.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, query, where, onSnapshot, serverTimestamp, runTransaction } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// 1) BURAYA kendi Firebase ayarlarını yapıştır (Firebase Console > Proje ayarları > Web uygulaması)
const firebaseConfig = {
  apiKey: 'BURAYA',
  authDomain: 'BURAYA',
  projectId: 'BURAYA',
  appId: 'BURAYA'
};

export const ayarEksik = firebaseConfig.apiKey === 'BURAYA';
const app = initializeApp(ayarEksik ? { apiKey: 'x', projectId: 'x', appId: 'x' } : firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export { onAuthStateChanged, signOut, deleteUser, collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, query, where, onSnapshot, serverTimestamp, runTransaction };

export const KATEGORILER = ['Elektronik', 'Giyim', 'Ayakkabı', 'Ev & Yaşam', 'Kozmetik'];
export const SEHIRLER = ['Girne', 'Lefkoşa', 'Gazimağusa', 'İskele', 'Yeni Boğaziçi', 'Güzelyurt', 'Lefke'];
export const DURUM = { new: 'Sipariş alındı', preparing: 'Hazırlanıyor', shipped: 'Yolda', delivered: 'Teslim edildi', cancelled: 'İptal edildi' };
export const ONAY = { pending: 'Onay bekliyor', active: 'Yayında', passive: 'Yayından kaldırıldı', approved: 'Onaylı', blocked: 'Engelli' };

export const $ = id => document.getElementById(id);
// Kullanıcıdan gelen her yazı ekrana basılmadan önce buradan geçer (zararlı kod koruması).
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tl = n => Number(n || 0).toLocaleString('tr-TR') + ' ₺';
export const zaman = t => t?.toDate ? t.toDate().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }) : '';
export const yeniden = list => list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
export const rows = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));

export const BTN = 'px-4 py-2.5 rounded-xl bg-[#111622] text-[#DFC15B] text-xs font-black';
export const ALTIN = 'px-4 py-2.5 rounded-xl bg-[#DFC15B] text-[#111622] text-xs font-black';
export const INPUT = 'w-full h-11 bg-white border border-slate-200 rounded-xl px-3 text-sm text-slate-900';
export const KART = 'bg-white border border-slate-200 rounded-2xl p-3.5';

export function toast(msg) {
  let el = $('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-[#111622] text-[#DFC15B] px-4 py-2 rounded-full text-xs font-bold shadow-2xl text-center w-max max-w-[90vw]';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (el.hidden = true), 3000);
}

export function hata(err) {
  console.error(err);
  const m = {
    'permission-denied': 'Bu işleme izin verilmedi. Bilgileri kontrol et.',
    'auth/invalid-credential': 'E-posta veya şifre hatalı.',
    'auth/email-already-in-use': 'Bu e-posta zaten kayıtlı.',
    'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
    'auth/invalid-email': 'E-posta adresi geçersiz.',
    'auth/requires-recent-login': 'Güvenlik için çıkış yapıp tekrar giriş yap.',
    'unavailable': 'İnternet bağlantısı yok.'
  };
  toast(m[err?.code] || err?.message || 'Bir hata oluştu.');
}

// Tüm düğmeler data-is="..." ile çalışır.
export function tiklamalar(islemler) {
  document.addEventListener('click', async ev => {
    const el = ev.target.closest('[data-is]');
    if (!el || !islemler[el.dataset.is] || el.disabled) return;
    el.disabled = true;
    try { await islemler[el.dataset.is](el.dataset, el); } catch (e) { hata(e); }
    el.disabled = false;
  });
}

export const girisFormu = () => `
  <div class="${KART} space-y-2.5">
    <p class="font-black text-slate-900">Giriş yap veya üye ol</p>
    <input id="g-mail" type="email" autocomplete="email" placeholder="E-posta" class="${INPUT}">
    <input id="g-sifre" type="password" autocomplete="current-password" placeholder="Şifre (en az 6 karakter)" class="${INPUT}">
    <div class="grid grid-cols-2 gap-2">
      <button data-is="giris" class="${BTN}">Giriş Yap</button>
      <button data-is="uyeol" class="${ALTIN}">Üye Ol</button>
    </div>
    <button data-is="sifremi" class="text-xs text-slate-500 underline">Şifremi unuttum</button>
  </div>`;

export const girisIslemleri = {
  giris: () => signInWithEmailAndPassword(auth, $('g-mail').value.trim(), $('g-sifre').value),
  uyeol: () => createUserWithEmailAndPassword(auth, $('g-mail').value.trim(), $('g-sifre').value),
  sifremi: async () => { await sendPasswordResetEmail(auth, $('g-mail').value.trim()); toast('Şifre sıfırlama e-postası gönderildi.'); }
};
