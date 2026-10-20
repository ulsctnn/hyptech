import { DarkHero } from '../components/DarkHero.jsx'
import { GlassLink } from '../components/Header.jsx'
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, Reveal, WhatsAppIcon } from '../components/ui.jsx'
import { EMAIL, INSTAGRAM, PHONE, useLang, useWaHref } from '../i18n.jsx'

// No form (the privacy notice promises there is none): WhatsApp first, then every other way to reach us,
// each one a single large line that does what it says.
export default function Contact() {
  const { t } = useLang()
  const c = t.contact
  const waHref = useWaHref()
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  const rows = [
    { icon: <WhatsAppIcon />, label: 'WhatsApp', value: PHONE.display, href: waHref, ...ext, primary: true },
    { icon: <PhoneIcon />, label: c.side.phoneLabel, value: PHONE.display, href: `tel:${PHONE.tel}` },
    { icon: <MailIcon />, label: c.side.emailLabel, value: EMAIL, href: `mailto:${EMAIL}` },
    { icon: <InstagramIcon />, label: 'Instagram', value: INSTAGRAM.handle, href: INSTAGRAM.url, ...ext },
    { icon: <PinIcon />, label: c.side.locationLabel, value: c.side.location },
  ]
  return (
    <main id="main" tabIndex={-1} className="contact-page">
      <DarkHero title={[c.title, c.titleGrad]} lede={c.intro}>
        <GlassLink href={waHref} target="_blank" rel="noopener noreferrer" className="wa-glass">{c.wa}</GlassLink>
      </DarkHero>
      <section className="ct" data-theme="light">
        <div className="wrap">
          <ul className="ct-list">
            {rows.map(({ icon, label, value, href, primary, ...rest }, i) => {
              const inner = (
                <>
                  <span className="ct-ico" aria-hidden="true">{icon}</span>
                  <span className="ct-label">{label}</span>
                  <span className="ct-value">{value}</span>
                  {href && <span className="ct-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg></span>}
                </>
              )
              return (
                <Reveal as="li" key={label} delay={`${i * 0.06}s`} className={primary ? 'primary' : ''}>
                  {href ? <a href={href} {...rest}>{inner}</a> : <div className="ct-row">{inner}</div>}
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>
      <section className="ct-horizon" data-theme="dark" aria-hidden="true">
        <div className="fin-planet planet" />
      </section>
    </main>
  )
}
