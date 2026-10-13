import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES, keyFromPath, langFromPath, pathFor } from './routes.js'
import { applyHead, buildHead } from './seo.js'
import pages from './pages-copy.js'

export const EMAIL = 'hello@hyptech.studio'
export const PHONE = { display: '+90 546 267 26 05', tel: '+905462672605', wa: '905462672605' }
export const INSTAGRAM = { handle: '@hyptechstudio', url: 'https://www.instagram.com/hyptechstudio/' }

const en = {
  nav: { skip: 'Skip to content', home: 'Home', privacy: 'Privacy', services: 'Services', work: 'Work', about: 'About', contact: 'Contact', cta: 'Start a project', menu: 'Menu' },
  more: { services: 'All services', about: 'More about us' },
  hero: {
    tag: 'Digital Product Studio',
    l1: 'From idea', l2: 'to product.',
    aria: 'From idea to product.',
    sub: 'We design and build digital products for businesses: websites, apps, software and AI tools, shaped around the way you actually work.',
    cta1: 'Bring your idea', cta2: 'See what we build',
  },
  marquee: ['Web', 'Mobile', 'Software', 'AI', 'Automation', 'Social Media', 'Integrations'],
  caps: {
    eyebrow: 'What we do', h: 'Web. Mobile.', hGrad: 'Software. AI.',
    intro: 'Not a single service, but a flexible technology partner. If a process can be improved, automated, digitized or turned into a product, we build around it.',
    items: [
      { title: 'Web', text: 'Modern, responsive, fast and scalable web experiences, from a sharp landing page to a full platform.', chips: ['Corporate sites', 'Landing pages', 'E-commerce', 'Web apps', 'Interactive & 3D'] },
      { title: 'Mobile', text: 'iOS and Android apps designed for real users and real business processes.', chips: ['Consumer apps', 'Booking apps', 'Marketplaces', 'Internal company apps', 'Cross-platform'] },
      { title: 'Software', text: 'Custom tools shaped around your requirements.', chips: ['Dashboards', 'Admin panels', 'CRM', 'Inventory'] },
      { title: 'AI', text: 'Assistants and agents that lift service and productivity.', chips: ['Chatbots', 'RAG systems', 'AI agents', 'Smart search'] },
      { title: 'Automation', text: 'We connect tools and workflows to kill repetitive work.', chips: ['APIs', 'Payments', 'Notifications', 'Data flows'] },
      { title: 'Social Media', text: 'Social media management run on automation: planning, content and posting handled with less manual work.', chips: ['Content planning', 'AI-assisted content', 'Scheduled posting', 'Reporting'] },
    ],
  },
  process: {
    eyebrow: 'Our approach', h1: 'Understand.', hGrad: 'Design. Build.', h3: 'Launch. Improve.',
    intro: 'Product thinking, not just project delivery. We combine engineering, UI/UX, automation and an AI-assisted workflow to get from concept to working product quickly.',
    steps: [
      ['Understand', 'Idea, business model, workflow, problem and target user.'],
      ['Design', 'Product structure, UX, visual direction, features and architecture.'],
      ['Build', 'Modern technologies and an efficient AI-assisted engineering workflow.'],
      ['Launch', 'Deployment, testing, integrations and production readiness.'],
      ['Improve', 'New features, optimization, automation, analytics and integrations.'],
    ],
  },
  products: {
    eyebrow: 'Products', h: 'Built for the way', hGrad: 'your business works.', more: 'And more',
    items: [
      'Corporate websites', 'Landing pages', 'E-commerce platforms', 'Web applications',
      'iOS & Android apps', 'SaaS products', 'Admin panels & dashboards', 'QR menu systems',
      'Reservation & booking', 'CRM systems', 'Inventory & orders', 'Payment integrations',
      'API integrations', 'AI chatbots', 'AI agents & automation', 'RAG knowledge systems',
      'Social media management', 'Custom software', 'Interactive & 3D web',
    ],
  },
  phil: {
    eyebrow: 'Our philosophy', q1: 'You bring', q2: 'the idea.', qGrad: 'We build the product.',
    text: "Businesses shouldn't have to adapt to rigid software. Software should adapt to the business, so we never force a client into the same template.",
  },
  who: {
    eyebrow: 'Who we work with', h: 'Got a problem or just', hGrad: 'a spark?',
    items: [
      'Startups', 'Small businesses', 'Growing companies', 'Restaurants & hospitality',
      'Professional services', 'E-commerce brands', 'Creators', 'Agencies',
      'Entrepreneurs', 'Teams digitizing internal processes',
    ],
  },
  cta: {
    h1: "Let's build", h2: 'it.',
    text: '“I need a better way to manage this.” “Can this be automated?” Start with a sentence and we\'ll shape it into a product.',
  },
  footer: {
    desc: 'Digital Product Studio. We design and build digital products for businesses.',
    explore: 'Explore', hi: 'Say hi', location: 'Konyaaltı, Antalya, Türkiye', rights: 'All rights reserved.', tagline: 'Web. Mobile. Software. AI.',
  },
}

const tr = {
  nav: { skip: 'İçeriğe geç', home: 'Ana sayfa', privacy: 'Gizlilik ve KVKK', services: 'Hizmetler', work: 'Çalışmalar', about: 'Hakkımızda', contact: 'İletişim', cta: 'Proje başlat', menu: 'Menü' },
  more: { services: 'Tüm hizmetler', about: 'Bizi daha yakından tanıyın' },
  hero: {
    tag: 'Dijital Ürün Stüdyosu',
    l1: 'Fikirden', l2: 'ürüne.',
    aria: 'Fikirden ürüne.',
    sub: 'İşletmeler için dijital ürünler tasarlıyor ve geliştiriyoruz: web siteleri, uygulamalar, yazılımlar ve yapay zeka araçları. Hepsi tam sizin çalışma biçiminize göre.',
    cta1: 'Fikrinizi getirin', cta2: 'Çalışmalarımızı görün',
  },
  marquee: ['Web', 'Mobil', 'Yazılım', 'Yapay Zeka', 'Otomasyon', 'Sosyal Medya', 'Entegrasyon'],
  caps: {
    eyebrow: 'Neler yapıyoruz', h: 'Web. Mobil.', hGrad: 'Yazılım. Yapay Zeka.',
    intro: 'Tek bir hizmet değil, esnek bir teknoloji ortağı. İyileştirilebilen, otomatikleştirilebilen, dijitalleştirilebilen ya da ürüne dönüştürülebilen her süreç için çözüm kuruyoruz.',
    items: [
      { title: 'Web', text: 'Modern, mobil uyumlu, hızlı ve ölçeklenebilir web deneyimleri: etkili bir tanıtım sayfasından eksiksiz bir platforma.', chips: ['Kurumsal siteler', 'Tanıtım sayfası', 'E-ticaret', 'Web uygulamaları', 'İnteraktif & 3D'] },
      { title: 'Mobil', text: 'Gerçek kullanıcılar ve gerçek iş süreçleri için tasarlanmış iOS ve Android uygulamaları.', chips: ['Tüketici uygulamaları', 'Rezervasyon', 'Pazaryerleri', 'Şirket içi uygulamalar', 'Çoklu platform'] },
      { title: 'Yazılım', text: 'İhtiyaçlarınıza göre şekillenen özel araçlar.', chips: ['Kontrol paneli', 'Yönetim paneli', 'CRM', 'Stok'] },
      { title: 'Yapay Zeka', text: 'Hizmet kalitesini ve verimliliği artıran asistanlar ve ajanlar.', chips: ['Chatbot', 'RAG sistemleri', 'AI ajanları', 'Akıllı arama'] },
      { title: 'Otomasyon', text: 'Araçları ve iş akışlarını birbirine bağlayıp tekrarlayan işleri ortadan kaldırıyoruz.', chips: ['API', 'Ödeme', 'Bildirimler', 'Veri akışları'] },
      { title: 'Sosyal Medya', text: 'Otomasyonla yürüttüğümüz sosyal medya yönetimi: planlama, içerik ve paylaşım daha az manuel iş ile.', chips: ['İçerik planı', 'AI destekli içerik', 'Zamanlı paylaşım', 'Raporlama'] },
    ],
  },
  process: {
    eyebrow: 'Yaklaşımımız', h1: 'Anla.', hGrad: 'Tasarla. Geliştir.', h3: 'Yayınla. İyileştir.',
    intro: 'Sadece proje teslimi değil, ürün odaklı düşünce. Mühendislik, UI/UX, otomasyon ve yapay zeka destekli iş akışını birleştirerek fikri hızla çalışan ürüne dönüştürüyoruz.',
    steps: [
      ['Anla', 'Fikir, iş modeli, iş akışı, problem ve hedef kullanıcı.'],
      ['Tasarla', 'Ürün yapısı, kullanıcı deneyimi, görsel yön, özellikler ve mimari.'],
      ['Geliştir', 'Modern teknolojiler ve verimli, yapay zeka destekli mühendislik süreci.'],
      ['Yayınla', 'Yayına alma, test, entegrasyonlar ve canlıya hazırlık.'],
      ['İyileştir', 'Yeni özellikler, optimizasyon, otomasyon, analitik ve entegrasyonlar.'],
    ],
  },
  products: {
    eyebrow: 'Ürünler', h: 'İşinizin çalışma şekline göre', hGrad: 'geliştirilir.', more: 'Ve daha fazlası',
    items: [
      'Kurumsal web siteleri', 'Tanıtım sayfaları', 'E-ticaret platformları', 'Web uygulamaları',
      'iOS & Android uygulamaları', 'SaaS ürünleri', 'Yönetim ve kontrol panelleri', 'QR menü sistemleri',
      'Rezervasyon & randevu', 'CRM sistemleri', 'Stok & sipariş yönetimi', 'Ödeme entegrasyonları',
      'API entegrasyonları', 'Yapay zeka chatbotları', 'Yapay zeka ajanları ve otomasyon', 'RAG bilgi sistemleri',
      'Sosyal medya yönetimi', 'Özel yazılımlar', 'İnteraktif & 3D web',
    ],
  },
  phil: {
    eyebrow: 'Felsefemiz', q1: 'Fikir', q2: 'sizden.', qGrad: 'Ürün bizden.',
    text: 'İşletmeler katı yazılımlara uyum sağlamak zorunda kalmamalı. Yazılım işletmeye uyum sağlamalı, bu yüzden hiçbir müşteriyi aynı şablona sıkıştırmıyoruz.',
  },
  who: {
    eyebrow: 'Kimlerle çalışıyoruz', h: 'Bir sorununuz mu var, yoksa sadece', hGrad: 'bir fikir kıvılcımı mı?',
    items: [
      'Girişimler', 'Küçük işletmeler', 'Büyüyen şirketler', 'Restoran & konaklama',
      'Profesyonel hizmet sağlayıcılar', 'E-ticaret markaları', 'İçerik üreticileri', 'Ajanslar',
      'Girişimciler', 'İç süreçlerini dijitalleştiren ekipler',
    ],
  },
  cta: {
    h1: 'Hadi', h2: 'başlayalım.',
    text: '“Bunu yönetmenin daha iyi bir yolu lazım.” “Bu otomatikleştirilebilir mi?” Tek bir cümleyle başlayın, biz onu ürüne dönüştürelim.',
  },
  footer: {
    desc: 'Dijital Ürün Stüdyosu. İşletmeler için dijital ürünler tasarlıyor ve geliştiriyoruz.',
    explore: 'Keşfet', hi: 'Bize ulaşın', location: 'Konyaaltı, Antalya, Türkiye', rights: 'Tüm hakları saklıdır.', tagline: 'Web. Mobil. Yazılım. Yapay Zeka.',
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
    setLang: (l) => navigate(key ? ROUTES[key][l] : ROUTES.home[l]),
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
