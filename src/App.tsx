import { useState } from "react";
import AnatomyViewer from "./AnatomyViewer";

export default function App() {
  const [showInfo, setShowInfo] = useState(true);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Ayan Cell home">
          <span className="brand-mark">A</span>
          <span>AYAN<span className="brand-light"> CELL</span></span>
        </a>
        <div className="topbar-center"><span className="live-dot" /> 3D HUMAN ATLAS <span className="topbar-divider">/</span> PREVIEW 01</div>
        <button className="icon-button" onClick={() => setShowInfo((value) => !value)} aria-label="Toggle information">ⓘ</button>
      </header>

      <section className="workspace">
        <div className="intro">
          <div className="eyebrow">INTERACTIVE ANATOMY WORKSPACE</div>
          <h1>Explore the<br /><em>human form.</em></h1>
          <p>A first look at the Ayan Cell 3D environment. The anatomy model can be connected when its GLB asset is ready.</p>
          <div className="intro-rule" />
          <div className="hint"><span className="hint-icon">↗</span><span>DRAG TO ROTATE<br />SCROLL TO ZOOM</span></div>
        </div>

        <div className="viewer-wrap">
          <AnatomyViewer />
          {showInfo && <div className="viewer-note"><span className="note-dot" /><div><strong>PREVIEW MODEL</strong><small>Temporary 3D mannequin · GLB not connected</small></div><button onClick={() => setShowInfo(false)} aria-label="Close note">×</button></div>}
          <div className="viewer-index">FIG. 001 <span>·</span> HUMAN BODY</div>
        </div>
      </section>

      <footer className="footer">
        <span>AYAN CELL <span className="muted">— EARLY PREVIEW</span></span>
        <span className="footer-center">A SINGLE SPACE FOR HUMAN BIOLOGY</span>
        <span className="footer-right">BUILD 0.1.0</span>
      </footer>
    </main>
  );
}