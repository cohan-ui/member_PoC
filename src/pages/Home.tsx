import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AccountMenu } from "../components/AccountMenu";
import { ArticleImage, ArticleSheet } from "../components/ArticleSheet";
import { Icon, Logo } from "../components/Icon";
import { SearchSheet } from "../components/SearchSheet";
import { TabBar } from "../components/TabBar";
import { activeAlerts, activeMessages, currentLimits, getToday, greeting, money, recentClaims, remaining, selectHomeExtras, settingNumber, shortDate } from "../data/selectors";
import type { Article, Claim } from "../data/types";
import { useStore } from "../store";

type ScrollMode = "top" | "down" | "up";

/** top: full header. down: logo slides left, account icon appears, search leaves. up: search returns. */
function useScrollMode(): ScrollMode {
  const [mode, setMode] = useState<ScrollMode>("top");
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      if (y <= 8) setMode("top");
      else if (y > last + 4) setMode("down");
      else if (y < last - 4) setMode("up");
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return mode;
}

/** Horizontal snap carousel with pagination dots. */
function Carousel({ label, children, className }: { label: string; children: React.ReactNode[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = children.length;
  const onScroll = () => {
    const el = ref.current; if (!el || !el.firstElementChild) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    setIndex(Math.min(count - 1, Math.round(el.scrollLeft / step)));
  };
  const go = (i: number) => (ref.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  return (
    <div className={className} role="group" aria-roledescription="carousel" aria-label={label}>
      <div className="carousel" ref={ref} onScroll={onScroll}>{children}</div>
      {count > 1 && (
        <div className="dots">
          {children.map((_, i) => <button key={i} className={i === index ? "dot dot--on" : "dot"} onClick={() => go(i)} aria-label={`Show ${i + 1} of ${count}`} aria-current={i === index} />)}
        </div>
      )}
    </div>
  );
}

const STATUS_ICON: Record<Claim["status"], string> = { Processing: "clock", Paid: "paid", Declined: "declined", "More info needed": "alert" };

export function Home() {
  const { db, member, dismiss } = useStore();
  const mode = useScrollMode();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [article, setArticle] = useState<Article | null>(null);

  const today = getToday(db!);
  const alerts = activeAlerts(db!, member!, today);
  const messages = activeMessages(db!, member!, today);
  // Per the design: two extras tiles while a marketing message is showing, four once it is cleared.
  const extras = selectHomeExtras(currentLimits(db!, member!.member_id, today), today, messages.length ? 2 : 4, settingNumber(db!, "extras_reset_reminder_days", 60));
  const claims = recentClaims(db!, member!);
  const articles = db!.articles.filter((a) => a.is_active).sort((a, b) => a.priority - b.priority);

  return (
    <div className={`home home--${mode}`}>
      <header className="hdr">
        <div className="hdr__bar">
          <Link to="/" className="hdr__logo" aria-label="CBHS home"><Logo /></Link>
          <button className="hdr__account" onClick={() => setMenuOpen(true)} aria-label="Open account menu" tabIndex={mode === "top" ? -1 : 0}><Icon name="user" size={32} /></button>
        </div>
        <div className="hdr__search">
          <button className="search" onClick={() => setSearchOpen(true)} tabIndex={mode === "down" ? -1 : 0}>
            <Icon name="search" size={20} /><span>Update my details</span><span className="sr-only">: open search</span>
          </button>
        </div>
      </header>

      <main className="home__main">
        {alerts.map((a) => (
          <div key={a.alert_id} className={`alert alert--${a.severity}`} role="status">
            <Icon name="alert" size={20} className="alert__icon" />
            <p><strong>{a.title}</strong><br />{a.body} {a.link_text && a.link_url && <Link to={a.link_url}>{a.link_text}</Link>}</p>
            {a.is_dismissible && <button className="icon-btn icon-btn--plain" onClick={() => dismiss("alert", a.alert_id)} aria-label={`Dismiss ${a.title}`}><Icon name="close" size={20} /></button>}
          </div>
        ))}

        <section className="welcome" aria-label="Welcome">
          <button className="welcome__head" onClick={() => setMenuOpen(true)}>
            <span className="welcome__text"><span className="welcome__hello">{greeting(new Date())}</span><span className="welcome__name">{member!.preferred_name}</span></span>
            <span className="welcome__menu"><span className="welcome__avatar"><Icon name="user" size={32} /></span><span>Menu</span></span>
          </button>
          {messages.length > 0 && (
            <Carousel label="Messages for you" className="welcome__messages">
              {messages.map((m) => (
                <div key={m.message_id} className="message">
                  <button className="icon-btn message__close" onClick={() => dismiss("marketing_message", m.message_id)} aria-label={`Dismiss ${m.title}`}><Icon name="close" size={18} /></button>
                  <h2><Icon name={m.icon_key} size={32} />{m.title}</h2>
                  <p>{m.body}</p>
                  <Link to={m.cta_target} className="message__cta">{m.cta_label}<Icon name="chevron" size={20} /></Link>
                </div>
              ))}
            </Carousel>
          )}
        </section>

        <section className="extras" aria-labelledby="extras-h">
          <div className="card-head"><h2 id="extras-h">My Extras usage</h2><Link to="/extras">View all<span className="sr-only"> extras</span></Link></div>
          <div className="extras__grid">
            {extras.map((l) => {
              const left = remaining(l);
              return (
                <Link key={l.limit_id} to="/extras" className="tile">
                  <span className="tile__top"><span className="tile__name">{l.service_category}</span><Icon name={l.icon_key} size={32} /></span>
                  <span className="tile__amount">{money(left)}</span>
                  <span className="bar" aria-hidden="true"><span className={l.used_amount > 0 ? "bar__fill" : "bar__fill bar__fill--full"} style={{ width: `${l.annual_limit ? (left / l.annual_limit) * 100 : 0}%` }} /></span>
                  <span className="tile__cap">Left of {money(l.annual_limit)}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="claims" aria-labelledby="claims-h">
          <div className="card-head"><h2 id="claims-h">Recent claims</h2><Link to="/claims">View all<span className="sr-only"> claims</span></Link></div>
          {claims.length === 0 && <p className="muted">You haven’t made any claims yet.</p>}
          {claims.map((c) => (
            <Link key={c.claim_id} to="/claims" className="claim">
              <span className="claim__head"><Icon name={c.claim_type === "Hospital" ? "hospital" : "extras"} size={32} /><span className="claim__type">{c.claim_type}</span><Icon name="chevron" size={28} /></span>
              <span className="claim__date">{c.processed_date ? `Claim processed ${shortDate(c.processed_date)}` : `Claim lodged ${shortDate(c.lodged_date)}`}</span>
              <span className="claim__foot"><span className="claim__provider">{c.provider_name}</span><span className="claim__status"><Icon name={STATUS_ICON[c.status]} />{c.status}</span></span>
            </Link>
          ))}
        </section>

        <section className="latest" aria-labelledby="latest-h">
          <div className="card-head"><h2 id="latest-h">Latest from CBHS</h2><Link to="/articles">View all<span className="sr-only"> articles</span></Link></div>
          <Carousel label="Latest articles">
            {articles.map((a) => (
              <button key={a.article_id} className="post" onClick={() => setArticle(a)}>
                <span className="post__media"><ArticleImage article={a} /><span className="post__tag">{a.tag}</span></span>
                <span className="post__title">{a.title}</span>
                <span className="post__summary">{a.summary}</span>
              </button>
            ))}
          </Carousel>
        </section>
      </main>

      <TabBar />
      <AccountMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} onOpenArticle={setArticle} />
      <ArticleSheet article={article} onClose={() => setArticle(null)} />
    </div>
  );
}
