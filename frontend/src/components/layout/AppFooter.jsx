import "../../styles/footer.css";

export default function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <p className="app-footer-brand">Software Solution Development India</p>
        <p className="app-footer-meta">
          <a
            href="https://www.fastrecovery.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.fastrecovery.in
          </a>
          <span className="app-footer-sep">|</span>
          <span>
            For purchase:{" "}
            <a href="tel:+919654008400">9654008400</a>
          </span>
        </p>
      </div>
    </footer>
  );
}
