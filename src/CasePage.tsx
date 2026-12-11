import {
  AlertCircle,
  Award,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  Compass,
  Database,
  Eye,
  Filter,
  Flag,
  Globe,
  Grid,
  Heart,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutTemplate,
  Lightbulb,
  List,
  Map,
  MessageSquare,
  Monitor,
  MousePointerClick,
  Palette,
  PencilRuler,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  UserCog,
  Users,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react"
import type { ComponentType } from "react"
import { useParams } from "react-router-dom"
import type { HighlightCard } from "./caseContent"
import { getCaseBySlug } from "./caseContent"
import { ContactModal, Footer, Header } from "./layout"
import { useLang } from "./i18n"
import { publicAsset } from "./publicAsset"
import { useEffect, useRef, useState } from "react"

type LucideIconComponent = ComponentType<{ size?: number; strokeWidth?: number }>

// Curated icon registry (kept explicit, not `import * as`, so unused Lucide
// icons are tree-shaken out of the bundle). Add an import above + an entry
// here whenever a new case needs an icon name that isn't on this list yet.
const iconRegistry: Record<string, LucideIconComponent> = {
  AlertCircle,
  Award,
  ArrowRight,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  Compass,
  Database,
  Eye,
  Filter,
  Flag,
  Globe,
  Grid,
  Heart,
  Image: ImageIcon,
  Info,
  Layers,
  LayoutTemplate,
  Lightbulb,
  List,
  Map,
  MessageSquare,
  Monitor,
  MousePointerClick,
  Palette,
  PencilRuler,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  UserCog,
  Users,
  Wrench,
  XCircle,
  Zap,
}

function DynamicIcon({ name, size = 16, strokeWidth = 1.6 }: { name: string; size?: number; strokeWidth?: number }) {
  const Icon = iconRegistry[name] ?? Circle
  return <Icon size={size} strokeWidth={strokeWidth} />
}

function HighlightCardItem({
  card,
  iconName = card.icon,
}: {
  card: HighlightCard
  iconName?: string
}) {
  return (
    <div className="case-highlight-card">
      {card.withImage && (
        <div className="case-highlight-image" aria-hidden="true">
          {card.image && <img src={publicAsset(card.image)} alt="" loading="lazy" />}
        </div>
      )}
      <div className="case-highlight-body">
        <span className="case-icon-slot case-content-icon">
          <DynamicIcon name={iconName} size={24} strokeWidth={1.5} />
        </span>
        <strong>{card.title}</strong>
        <p>{card.text}</p>
      </div>
    </div>
  )
}

function PhoneMockup({
  src,
  html,
  demos,
}: {
  src?: string
  html?: string
  demos?: { label: string; src: string }[]
}) {
  const { lang } = useLang()
  const [activeDemo, setActiveDemo] = useState(0)
  // "Ghost gesture" hint: a translucent finger swipes up and down inside the phone a few
  // times when it scrolls into view, then stops. It disappears on the first interaction.
  const [hint, setHint] = useState<"idle" | "playing" | "done">("idle")
  const phoneRef = useRef<HTMLDivElement>(null)
  const dismissHint = () => setHint((state) => (state === "done" ? state : "done"))
  const hasMultipleDemos = !!demos && demos.length > 1
  const activeSrc = hasMultipleDemos ? demos![activeDemo].src : src
  const isDesignSystemDemo = hasMultipleDemos && demos![activeDemo].label === "Design System"

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHint("done")
      return
    }
    const node = phoneRef.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHint((state) => (state === "idle" ? "playing" : state))
          observer.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    observer.observe(node)
    // Taps/clicks inside the iframe do not bubble to the page: the window loses focus to it.
    const onBlur = () => {
      if (document.activeElement instanceof HTMLIFrameElement) dismissHint()
    }
    window.addEventListener("blur", onBlur)
    return () => {
      observer.disconnect()
      window.removeEventListener("blur", onBlur)
    }
  }, [])

  return (
    <div className="case-phone-wrap">
      <p className="case-phone-label">
        <strong>{lang === "en" ? "Try the experience" : "Teste a experiência"}</strong>
        <span>{lang === "en" ? "Scroll, tap and explore the prototype" : "Role, clique e explore o protótipo"}</span>
      </p>
      {hasMultipleDemos && (
        <div className="case-phone-switcher" role="tablist" aria-label="Escolher demonstração">
          {demos!.map((demo, index) => (
            <button
              key={demo.label}
              type="button"
              role="tab"
              aria-selected={index === activeDemo}
              className={`case-phone-switcher-option${index === activeDemo ? " is-active" : ""}`}
              onClick={() => setActiveDemo(index)}
            >
              {demo.label}
            </button>
          ))}
        </div>
      )}
      <div
        className="case-phone"
        aria-hidden={false}
        ref={phoneRef}
        onMouseEnter={dismissHint}
        onPointerDown={dismissHint}
        onTouchStart={dismissHint}
      >
        {isDesignSystemDemo ? (
          <div className="case-phone-screen case-phone-coming-soon" role="status">
            <span className="case-phone-coming-soon-icon" aria-hidden="true">
              <TriangleAlert size={16} strokeWidth={1.5} />
            </span>
            <span>Em breve</span>
          </div>
        ) : activeSrc ? (
          <iframe title="Protótipo interativo do case" src={publicAsset(activeSrc)} className="case-phone-screen" />
        ) : (
          <iframe title="Protótipo interativo do case" srcDoc={html} className="case-phone-screen" />
        )}
        {hint === "playing" && !isDesignSystemDemo && (
          <div className="case-phone-hint" aria-hidden="true">
            <span
              className="case-phone-hint-finger"
              onAnimationEnd={(event) => {
                if (event.animationName === "phone-hint-swipe") setHint("done")
              }}
            />
          </div>
        )}
        <img className="case-phone-frame" src={publicAsset("/assets/phone-mockup.webp")} alt="" />
      </div>
      <p className="case-phone-disclaimer">
        <span className="case-icon-slot">
          <Info size={16} />
        </span>
        Detalhes proprietários adaptados para respeitar confidencialidade.
      </p>
    </div>
  )
}

export default function CasePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, lang } = useLang()
  const caseData = getCaseBySlug(slug, lang)
  const [contactOpen, setContactOpen] = useState(false)

  if (!caseData) {
    return (
      <main>
        <Header onContact={() => setContactOpen(true)} />
        <div className="shell case-not-found">
          <p>Case não encontrado.</p>
          <a className="button button-secondary" href={import.meta.env.BASE_URL}>
            Voltar para a Home
          </a>
        </div>
        <Footer />
        {contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}
      </main>
    )
  }

  const isDemo = caseData.type === "demo"
  const isDesktopGallery = caseData.slug === "magalu-craft"
  const isLaut = caseData.slug === "vila-laut"
  const isSabiá = caseData.slug === "sabia"
  const isBrandingSingleSolution = isLaut || isSabiá
  // Reordered layout (Resultado, Minha participação, then Aprofundamento), opt-in per case.
  const isReordered = !!caseData.participation?.length

  return (
    <main className="case-page">
      <Header onContact={() => setContactOpen(true)} />
      <div className="shell case-shell">
        <a className="button button-secondary case-back" href={`${import.meta.env.BASE_URL}#cases`}>
          <span className="case-icon-slot">
            <ArrowLeft size={16} />
          </span>
          {t.casePage.back}
        </a>

        <div className={isDemo ? "case-layout case-layout-demo" : "case-layout"}>
          <div className="case-layout-main">
            <div className="case-hero-head">
              <div className="case-hero-logo">
                <img src={publicAsset(caseData.logo)} alt="" />
                <strong>{caseData.company}</strong>
              </div>
              <div className="case-tags">
                {caseData.tags.map((tag) => {
                  const isAiTag = tag === "IA" || tag === "AI"
                  return (
                    <span
                      className={`case-tag${isAiTag ? " case-tag-ai" : ""}`}
                      data-category={caseData.categoryKey}
                      key={tag}
                    >
                      {tag}
                      {isAiTag && <Sparkles size={12} strokeWidth={1.5} fill="currentColor" />}
                    </span>
                  )
                })}
              </div>
            </div>
            <h1 className="case-title">{caseData.title}</h1>
            {caseData.subtitle && <p className="case-subtitle">{caseData.subtitle}</p>}

            {!isDemo && caseData.highlightCards && (
              <div className={`case-highlight-row${caseData.slug === "incognia" ? " case-highlight-row-clean" : ""}`}>
                {caseData.highlightCards.map((card) => (
                  <HighlightCardItem card={card} key={card.title} />
                ))}
              </div>
            )}

            {isReordered && (
              <>
                <section className="case-section">
                  <h2>{t.casePage.results}</h2>
                  <div className="case-card-row">
                    {caseData.results.cards.map((card) => (
                      <HighlightCardItem card={card} iconName="ArrowUp" key={card.title} />
                    ))}
                  </div>
                  {caseData.publicContext && (
                    <p className="case-image-note">
                      <span className="case-icon-slot">
                        <Info size={14} />
                      </span>
                      {caseData.publicContext}
                    </p>
                  )}
                </section>

                <section className="case-section">
                  <h2>{lang === "en" ? "My role" : "Minha participação"}</h2>
                  <ul className="case-participation-list">
                    {caseData.participation!.map((item) => (
                      <li key={item.slice(0, 24)}>{item}</li>
                    ))}
                  </ul>
                </section>
              </>
            )}

            {!isReordered && caseData.context.length > 0 && (
              <section className="case-section">
                <h2>{t.casePage.context}</h2>
                {caseData.context.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </section>
            )}

            {!isReordered && !isDesktopGallery && !isBrandingSingleSolution && (
              <section className="case-section">
                <h2>{t.casePage.challenge}</h2>
                <div className="case-card-row">
                  {caseData.challenge.cards.map((card) => (
                    <HighlightCardItem card={card} key={card.title} />
                  ))}
                </div>
                {caseData.challenge.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </section>
            )}
          </div>

          {isDemo && (caseData.demoSrc || caseData.demoHtml || caseData.demos) && (
            <div className="case-layout-side">
              <PhoneMockup src={caseData.demoSrc} html={caseData.demoHtml} demos={caseData.demos} />
            </div>
          )}
        </div>

        {isReordered && (
          <>
            <p className="kicker case-deepdive-kicker">{lang === "en" ? "Deep dive" : "Aprofundamento"}</p>
            <section className="case-section case-section-wide">
              <h2>{t.casePage.context}</h2>
              {caseData.context.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </section>
            <section className="case-section case-section-wide">
              <h2>{t.casePage.challenge}</h2>
              <div className="case-card-row">
                {caseData.challenge.cards.map((card) => (
                  <HighlightCardItem card={card} key={card.title} />
                ))}
              </div>
              {caseData.challenge.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </section>
          </>
        )}

        <section className="case-section case-section-wide">
          <h2>{t.casePage.solution}</h2>
          {caseData.solution.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
          {caseData.solution.withImages && (
            <div
              className={`case-image-stack${isLaut ? " case-image-stack-laut" : ""}${isDesktopGallery ? " case-image-stack-magalu-craft" : ""}`}
            >
              {caseData.solution.images?.rows?.map((row, rowIndex) => (
                <div
                  className={`case-image-row${row.length === 4 ? " case-image-row-four" : ""}`}
                  key={rowIndex}
                >
                  {row.map((image, imageIndex) => (
                    <div className="case-image-block" key={image}>
                      <img
                        src={publicAsset(image)}
                        alt={
                          isLaut
                            ? `${lang === "en" ? "Vila Laut brand identity" : "Identidade visual da Vila Laut"}, ${lang === "en" ? "image" : "imagem"} ${rowIndex + imageIndex + 1}`
                            : isSabiá
                              ? `${lang === "en" ? "Sabiá brand identity" : "Identidade visual do Sabiá"}`
                            : caseData.slug === "loft"
                              ? `${lang === "en" ? "Loft Details page" : "Página Details da Loft"}`
                            : `Tela ${rowIndex * 2 + imageIndex + 1} do Magalu Ads`
                        }
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              ))}
              {caseData.slug === "luiza-labs" && (
                <p className="case-image-note">
                  <span className="case-icon-slot">
                    <Info size={14} />
                  </span>
                  {lang === "en"
                    ? "By Product decision, the Beta was desktop only."
                    : "Por decisão de Produto, o Alfa era desktop only."}
                </p>
              )}
            </div>
          )}
        </section>

        {!isDesktopGallery && !isBrandingSingleSolution && (
          <>
            <section className="case-section case-section-wide">
              <h2>{t.casePage.process}</h2>
              {caseData.process.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
              {caseData.process.aiCard && (
                <div className="case-ai-card">
                  <span className="case-icon-slot case-content-icon case-ai-icon">
                    <DynamicIcon name="Sparkles" size={24} strokeWidth={1.5} />
                  </span>
                  <div>
                    <strong>{caseData.process.aiCard.title}</strong>
                    <p>{caseData.process.aiCard.text}</p>
                  </div>
                </div>
              )}
            </section>

            {!isReordered && (
              <section className="case-section case-section-wide">
                <h2>{t.casePage.results}</h2>
                <div className="case-card-row">
                  {caseData.results.cards.map((card) => (
                    <HighlightCardItem card={card} iconName="ArrowUp" key={card.title} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <div className="contact-row">
          <strong>{t.about.contactRow}</strong>
          <button className="button contact-button" type="button" onClick={() => setContactOpen(true)}>
            {t.about.ctaContact}
          </button>
        </div>
      </div>
      <Footer />
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}
    </main>
  )
}
