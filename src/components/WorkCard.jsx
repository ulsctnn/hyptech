const OutArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
)

// One project: the real screenshot in a quiet browser frame, its name and status, the live address.
// Live sites open in a new tab (and count as portfolio_outbound clicks, see analytics.js).
// `Heading` follows the page: h2 under the page title, h3 under a section heading.
export function WorkCard({ item, meta, w, eager = false, sizes = '(max-width:700px) 100vw, 40vw', Heading = 'h3' }) {
  const body = (
    <>
      <div className="wk-shot">
        <div className="wk-chrome" aria-hidden="true"><i /><i /><i /><span>{meta.host || item.title}</span></div>
        <div className="wk-img">
          <img
            src={`${meta.img}-640.webp`}
            srcSet={`${meta.img}-640.webp 640w, ${meta.img}-1280.webp 1280w`}
            sizes={sizes}
            width="1280" height="800" alt="" decoding="async"
            loading={eager ? 'eager' : 'lazy'}
            style={meta.pos ? { objectPosition: meta.pos } : undefined}
          />
        </div>
      </div>
      <div className="wk-meta">
        <Heading>{item.title}</Heading>
        <span className={`wk-badge ${item.status}`}>{item.status === 'live' ? w.live : w.dev}</span>
      </div>
      <p>{item.text}</p>
      {meta.url && <span className="wk-visit">{meta.host}<OutArrow /></span>}
    </>
  )
  return (
    <article className="work-card">
      {meta.url
        ? <a href={meta.url} target="_blank" rel="noopener noreferrer">{body}</a>
        : <div className="work-static">{body}</div>}
    </article>
  )
}

