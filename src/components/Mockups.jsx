// Live device mockups for "what we do". Pure markup: every animation lives in CSS and plays while an
// ancestor (.wd-mock) carries .on.
const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2 0 3.4 1.1 4.4 2.6C12 6.1 13.4 5 15.4 5 19 5 21 8.6 19.6 11.8 17.5 16.4 12 21 12 21z" /></svg>
)

function SocialMock() {
  return (
    <div className="mk mk-phone">
      <div className="mk-screen">
        <div className="ig-head"><b /><i /><i /></div>
        <div className="ig-stories">{[0, 1, 2, 3, 4].map((i) => <span key={i} />)}</div>
        <div className="ig-feed">
          {[0, 1, 2, 3].map((i) => (
            <div className="ig-post" key={i}>
              <div className="ig-meta"><span /><b /></div>
              <div className={`ig-img g${i}`} />
              <div className="ig-act"><i className="ig-like"><Heart /></i><i /><i /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="ig-pops">{[0, 1, 2].map((i) => <i key={i}><Heart /></i>)}</div>
    </div>
  )
}

function WebMock() {
  return (
    <div className="mk mk-browser">
      <div className="wb-bar"><i /><i /><i /><span /></div>
      <div className="wb-view">
        <div className="wb-page">
          <div className="wb-hero"><b /><b /><span className="wb-btn" /></div>
          <div className="wb-cards"><i /><i /><i /></div>
          <div className="wb-band" />
          <div className="wb-cards"><i /><i /><i /></div>
        </div>
      </div>
      <svg className="wb-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 10-7 1.5L9.5 21z" /></svg>
    </div>
  )
}

function MobileMock() {
  return (
    <div className="mk mk-phone mk-app">
      <div className="mk-screen">
        <div className="mb-notif"><span /><div><b /><i /></div></div>
        <div className="mb-top"><b /><span /></div>
        <div className="mb-card"><b /><i /></div>
        <div className="mb-list">{[0, 1, 2, 3].map((i) => <div key={i}><span /><b /><i /></div>)}</div>
        <div className="mb-tabs"><i /><i /><i /><i /><u /></div>
      </div>
    </div>
  )
}

function SoftwareMock() {
  return (
    <div className="mk mk-dash">
      <div className="ds-side"><b />{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}<u /></div>
      <div className="ds-main">
        <div className="ds-kpis">{[0, 1, 2].map((i) => <div key={i}><i /><b /></div>)}</div>
        <div className="ds-chart">
          <div className="ds-bars">{[42, 64, 38, 80, 56, 92, 70, 100].map((h, i) => <i key={i} style={{ '--h': h / 100, '--i': i }} />)}</div>
          <svg className="ds-line" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 50 C20 46 30 30 50 34 S80 18 100 24 S140 6 160 14 S190 4 200 2" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export const MOCKS = { social: SocialMock, web: WebMock, mobile: MobileMock, software: SoftwareMock }
