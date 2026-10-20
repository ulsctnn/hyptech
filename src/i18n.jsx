import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES, keyFromPath, langFromPath, pathFor } from './routes.js'
import { applyHead, buildHead } from './seo.js'
import { saveLang } from './prefs.js'
import pages from './pages-copy.js'

export const EMAIL = 'hello@hyptech.studio'
export const PHONE = { display: '+90 546 267 26 05', tel: '+905462672605', wa: '905462672605' }
export const INSTAGRAM = { handle: '@hyptechstudio', url: 'https://www.instagram.com/hyptechstudio/' }

const en = {
  nav: { skip: 'Skip to content', home: 'Home', privacy: 'Privacy', services: 'Services', work: 'Work', about: 'About', contact: 'Contact', cta: 'Start a project', menu: 'Menu' },
  more: { services: 'All services', about: 'More about us' },
  notice: { label: 'Privacy notice', text: 'We use no tracking or advertising cookies. Two small cookies remember your language choice and that you closed this notice. Visits are counted anonymously.', ok: 'Got it' },
  hero: {
    hz1: 'Welcome to the', hz2: 'hyptech', hzAria: 'Welcome to the hyptech',
    l1: 'We listen', l2: 'to your idea.', l3: 'We turn it into a product.',
    aria: 'We listen to your idea, then turn it into a product.',
    sub: 'We design and build digital products for businesses: websites, apps, software and AI tools, shaped around the way you actually work.',
    cta2: 'See what we build',
  },
  caps: {
    t1: 'One team.', t2: 'Four crafts.',
    intro: 'Not a single service, but a flexible technology partner. If a process can be improved, automated, digitized or turned into a product, we build around it.',
    items: [
      { kind: 'social', title: 'Social Media', text: 'Social media management run on automation: planning, content and posting handled with less manual work.' },
      { kind: 'web', title: 'Web', text: 'Modern, responsive, fast and scalable web experiences, from a sharp landing page to a full platform.' },
      { kind: 'mobile', title: 'Mobile', text: 'iOS and Android apps designed for real users and real business processes.' },
      { kind: 'software', title: 'Software', text: 'Custom software, AI and automation, shaped around your requirements.' },
    ],
  },
  process: {
    title: 'Our approach', h1: 'Understand.', hGrad: 'Design. Build.', h3: 'Launch. Improve.',
    intro: 'Product thinking, not just project delivery. We combine engineering, UI/UX, automation and an AI-assisted workflow to get from concept to working product quickly.',
    steps: [
      ['Understand', 'Idea, business model, workflow, problem and target user.'],
      ['Design', 'Product structure, UX, visual direction, features and architecture.'],
      ['Build', 'Modern technologies and an efficient AI-assisted engineering workflow.'],
      ['Launch', 'Deployment, testing, integrations and production readiness.'],
      ['Improve', 'New features, optimization, automation, analytics and integrations.'],
    ],
  },
  phil: {
    q1: 'You bring', q2: 'the idea.', qGrad: 'We build the product.',
    text: "Businesses shouldn't have to adapt to rigid software. Software should adapt to the business, so we never force a client into the same template.",
  },
  cta: {
    h1: "Let's build", h2: 'it.',
    text: '“I need a better way to manage this.” “Can this be automated?” Start with a sentence and we\'ll shape it into a product.',
  },
  footer: {
    desc: 'Digital Product Studio. We design and build digital products for businesses.',
    studio: 'Studio', explore: 'Explore', hi: 'Say hi', location: 'Konyaaltı, Antalya, Türkiye', rights: 'All rights reserved.', tagline: 'Web. Mobile. Software. AI.',
  },
}

const tr = {
  nav: { skip: 'İçeriğe geç', home: 'Ana sayfa', privacy: 'Gizlilik ve KVKK', services: 'Hizmetler', work: 'Çalışmalar', about: 'Hakkımızda', contact: 'İletişim', cta: 'Proje başlat', menu: 'Menü' },
  more: { services: 'Tüm hizmetler', about: 'Bizi daha yakından tanıyın' },
  notice: { label: 'Gizlilik bildirimi', text: 'Takip ya da reklam çerezi kullanmıyoruz. İki küçük çerez dil seçiminizi ve bu bildirimi kapattığınızı hatırlar. Ziyaretler anonim olarak sayılır.', ok: 'Tamam' },
  hero: {
    hz1: 'Hoş geldiniz, burası', hz2: 'hyptech', hzAria: 'Hoş geldiniz, burası hyptech',
    l1: 'Fikrinizi', l2: 'dinliyoruz.', l3: 'Ürüne dönüştürüyoruz.',
    aria: 'Fikrinizi dinliyoruz, ürüne dönüştürüyoruz.',
    sub: 'İşletmeler için dijital ürünler tasarlıyor ve geliştiriyoruz: web siteleri, uygulamalar, yazılımlar ve yapay zeka araçları. Hepsi tam sizin çalışma biçiminize göre.',
    cta2: 'Çalışmalarımızı görün',
  },
  caps: {
    t1: 'Tek ekip.', t2: 'Dört disiplin.',
    intro: 'Tek bir hizmet değil, esnek bir teknoloji ortağı. İyileştirilebilen, otomatikleştirilebilen, dijitalleştirilebilen ya da ürüne dönüştürülebilen her süreç için çözüm kuruyoruz.',
    items: [
      { kind: 'social', title: 'Sosyal Medya', text: 'Otomasyonla yürüttüğümüz sosyal medya yönetimi: planlama, içerik ve paylaşım daha az manuel iş ile.' },
      { kind: 'web', title: 'Web', text: 'Modern, mobil uyumlu, hızlı ve ölçeklenebilir web deneyimleri: etkili bir tanıtım sayfasından eksiksiz bir platforma.' },
      { kind: 'mobile', title: 'Mobil', text: 'Gerçek kullanıcılar ve gerçek iş süreçleri için tasarlanmış iOS ve Android uygulamaları.' },
      { kind: 'software', title: 'Yazılım', text: 'İhtiyaçlarınıza göre şekillenen özel yazılım, yapay zeka ve otomasyon.' },
    ],
  },
  process: {
    title: 'Yaklaşımımız', h1: 'Anla.', hGrad: 'Tasarla. Geliştir.', h3: 'Yayınla. İyileştir.',
    intro: 'Sadece proje teslimi değil, ürün odaklı düşünce. Mühendislik, UI/UX, otomasyon ve yapay zeka destekli iş akışını birleştirerek fikri hızla çalışan ürüne dönüştürüyoruz.',
    steps: [
      ['Anla', 'Fikir, iş modeli, iş akışı, problem ve hedef kullanıcı.'],
      ['Tasarla', 'Ürün yapısı, kullanıcı deneyimi, görsel yön, özellikler ve mimari.'],
      ['Geliştir', 'Modern teknolojiler ve verimli, yapay zeka destekli mühendislik süreci.'],
      ['Yayınla', 'Yayına alma, test, entegrasyonlar ve canlıya hazırlık.'],
      ['İyileştir', 'Yeni özellikler, optimizasyon, otomasyon, analitik ve entegrasyonlar.'],
    ],
  },
  phil: {
    q1: 'Fikir', q2: 'sizden.', qGrad: 'Ürün bizden.',
    text: 'İşletmeler katı yazılımlara uyum sağlamak zorunda kalmamalı. Yazılım işletmeye uyum sağlamalı, bu yüzden hiçbir müşteriyi aynı şablona sıkıştırmıyoruz.',
  },
  cta: {
    h1: 'Hadi', h2: 'başlayalım.',
    text: '“Bunu yönetmenin daha iyi bir yolu lazım.” “Bu otomatikleştirilebilir mi?” Tek bir cümleyle başlayın, biz onu ürüne dönüştürelim.',
  },
  footer: {
    desc: 'Dijital Ürün Stüdyosu. İşletmeler için dijital ürünler tasarlıyor ve geliştiriyoruz.',
    studio: 'Stüdyo', explore: 'Keşfet', hi: 'Bize ulaşın', location: 'Konyaaltı, Antalya, Türkiye', rights: 'Tüm hakları saklıdır.', tagline: 'Web. Mobil. Yazılım. Yapay Zeka.',
  },
}

export const copy = { en: { ...en, ...pages.en }, tr: { ...tr, ...pages.tr } }
const LangContext = createContext(null)

// Language comes from the URL (/en/... is English, everything else Turkish), so each language has its own crawlable pages.
export function LangProvider({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const lang = langFromPath(pathname)
  const key = keyFromPath(pathname)

  const value = useMemo(() => ({
    lang,
    key,
    t: copy[lang],
    path: (k) => pathFor(lang, k),
    setLang: (l) => { saveLang(l); navigate(key ? ROUTES[key][l] : ROUTES.home[l]) }, // picking a language is a choice worth remembering (hyp-lang cookie)
  }), [lang, key, navigate])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

// wa.me link with the prefilled message.
export function useWaHref() {
  const { t } = useLang()
  return `https://wa.me/${PHONE.wa}?text=${encodeURIComponent(t.contact.waText)}`
}

// Keeps title, description, canonical, hreflang and social tags in sync with the page after client-side navigation.
export function useHead() {
  const { lang, key, t } = useLang()
  useEffect(() => { applyHead(buildHead(lang, key, t)) }, [lang, key, t])
}
