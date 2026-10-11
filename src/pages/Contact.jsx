import { PageHero } from '../components/Header.jsx'
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, Reveal, WhatsAppIcon } from '../components/ui.jsx'
import { EMAIL, INSTAGRAM, PHONE, useLang, usePageTitle } from '../i18n.jsx'

export default function Contact() {
  const { t } = useLang()
  const c = t.contact
  usePageTitle(t.nav.contact, 'contact')

  return (
    <main id="main" tabIndex={-1}>
      <PageHero eyebrow={c.eyebrow} title={c.title} titleGrad={c.titleGrad} intro={c.intro} />
      <section className="sec contact-wrap">
        <div className="wrap contact-grid">
          <Reveal className="contact-side">
            <a className="btn btn-sunset wa-big" href={`https://wa.me/${PHONE.wa}?text=${encodeURIComponent(c.waText)}`} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />{c.wa}
            </a>
            <h2>{c.side.phoneLabel}</h2>
            <a className="mail ig-link" href={`tel:${PHONE.tel}`}><PhoneIcon />{PHONE.display}</a>
            <h2>{c.side.emailLabel}</h2>
            <a className="mail ig-link" href={`mailto:${EMAIL}`}><MailIcon />{EMAIL}</a>
            <h2>Instagram</h2>
            <a className="mail ig-link" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
              <InstagramIcon />{INSTAGRAM.handle}
            </a>
            <h2>{c.side.locationLabel}</h2>
            <p className="loc ig-link"><PinIcon />{c.side.location}</p>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
