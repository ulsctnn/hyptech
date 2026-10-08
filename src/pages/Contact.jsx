import { useState } from 'react'
import { PageHero } from '../components/Header.jsx'
import { Arrow, InstagramIcon, MailIcon, Reveal } from '../components/ui.jsx'
import { EMAIL, INSTAGRAM, useLang, usePageTitle } from '../i18n.jsx'

export default function Contact() {
  const { t } = useLang()
  const c = t.contact
  usePageTitle(t.nav.contact)
  const [form, setForm] = useState({ name: '', email: '', type: 0, message: '' }) // type = index, so it follows the language
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  // No backend: build a mailto link so the message opens in the visitor's mail app.
  const onSubmit = (e) => {
    e.preventDefault()
    const subject = `${c.form.types[form.type]} | ${form.name}`
    const body = `${form.message}\n\n${form.name}\n${form.email}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <main>
      <PageHero eyebrow={c.eyebrow} title={c.title} titleGrad={c.titleGrad} intro={c.intro} />
      <section className="sec contact-wrap">
        <div className="wrap contact-grid">
          <Reveal as="form" className="form" onSubmit={onSubmit}>
            <label>
              <span>{c.form.name}</span>
              <input required value={form.name} onChange={set('name')} autoComplete="name" />
            </label>
            <label>
              <span>{c.form.email}</span>
              <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
            </label>
            <label>
              <span>{c.form.type}</span>
              <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: Number(e.target.value) }))}>
                {c.form.types.map((x, i) => <option key={x} value={i}>{x}</option>)}
              </select>
            </label>
            <label>
              <span>{c.form.message}</span>
              <textarea required rows="6" value={form.message} onChange={set('message')} />
            </label>
            <button type="submit" className="btn btn-sunset">{c.form.send} <Arrow /></button>
            <p className="hint">{c.form.hint}</p>
          </Reveal>

          <Reveal className="contact-side" delay=".1s">
            <h3>{c.side.emailLabel}</h3>
            <a className="mail ig-link" href={`mailto:${EMAIL}`}><MailIcon />{EMAIL}</a>
            <h3>Instagram</h3>
            <a className="mail ig-link" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
              <InstagramIcon />{INSTAGRAM.handle}
            </a>
            <h3>{c.side.ideasTitle}</h3>
            <ul>
              {c.side.ideas.map((x) => (
                <li key={x}>
                  <button type="button" onClick={() => setForm((f) => ({ ...f, message: x }))}>{x}</button>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
