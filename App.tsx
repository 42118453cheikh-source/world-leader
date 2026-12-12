import { useMemo, useState } from "react";
import {
  Activity, ArrowLeft, Bell, Building2, ChevronDown, CircleDollarSign,
  Globe2, Landmark, Menu, Newspaper, Search, Shield, Users, Wallet,
  GraduationCap, HeartPulse, BriefcaseBusiness, Play, Save, Settings,
  TrendingUp, X
} from "lucide-react";
import WorldMap from "./components/WorldMap";
import { initialStats, starterCountries } from "./data/starterCountries";
import type { Country } from "./types/game";
import { isSupabaseConfigured } from "./lib/supabase";

type Section = "overview" | "government" | "economy" | "people" | "defense" | "foreign" | "news";

const navItems = [
  { id: "overview", label: "مكتب الحاكم", icon: Landmark },
  { id: "government", label: "الحكومة والوزارات", icon: Building2 },
  { id: "economy", label: "الاقتصاد والميزانية", icon: Wallet },
  { id: "people", label: "الشعب والمجتمع", icon: Users },
  { id: "defense", label: "الدفاع والأمن", icon: Shield },
  { id: "foreign", label: "العلاقات الدولية", icon: Globe2 },
  { id: "news", label: "الأخبار والتقارير", icon: Newspaper }
] as const;

const formatMoney = (n: number) => new Intl.NumberFormat("ar", {
  notation: "compact", maximumFractionDigits: 1
}).format(n) + " $";

export default function App() {
  const [country, setCountry] = useState<Country | null>(null);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<Section>("overview");
  const [month, setMonth] = useState(1);
  const [year, setYear] = useState(2026);
  const [stats, setStats] = useState(initialStats);
  const [started, setStarted] = useState(false);
  const [notice, setNotice] = useState("مرحبًا بك. اختر دولة لبدء مسيرتك في الحكم.");
  const [mobileNav, setMobileNav] = useState(false);

  const filtered = useMemo(() => starterCountries.filter(c =>
    c.name_ar.includes(query.trim()) || c.iso2.toLowerCase().includes(query.trim().toLowerCase())
  ), [query]);

  const nextTurn = () => {
    // Prototype-only deterministic monthly update. Server-authoritative simulation comes next.
    setStats(s => ({
      ...s,
      treasury: Math.max(0, s.treasury - 18000000),
      approval: Math.max(0, Math.min(100, s.approval + (s.approval < 70 ? 0.4 : -0.2))),
      stability: Math.max(0, Math.min(100, s.stability + 0.1)),
      gdp: s.gdp * 1.004
    }));
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setNotice("اكتملت الدورة التجريبية. تم تحديث المؤشرات التوضيحية.");
  };

  const startGame = () => {
    if (!country) return;
    setStarted(true);
    setNotice(`بدأت مسيرتك في حكم ${country.name_ar}. استلمت تقرير الشهر الأول.`);
  };

  const title = country?.name_ar ?? "لم تُحدد دولة";
  const activeSection = navItems.find(n => n.id === section)?.label ?? "مكتب الحاكم";

  if (!started) {
    return <main className="welcome-screen">
      <div className="welcome-top"><div className="brand"><Globe2 size={26}/><span>WORLD <b>LEADER</b></span></div><span className="alpha-tag">نسخة تجريبية 0.1</span></div>
      <section className="welcome-content">
        <div className="welcome-copy">
          <div className="eyebrow"><span className="live-dot"/> محاكاة العالم والحكم</div>
          <h1>العالم بين يديك.<br/><em>والقرار قرارك.</em></h1>
          <p>اختر دولة حقيقية، وتولَّ قيادتها، وأدر حكومتها واقتصادها وعلاقاتها الدولية. كل قرار يصنع أثرًا في مستقبل الدولة.</p>
          <div className="feature-pills"><span><Globe2 size={15}/> عالم حقيقي</span><span><Activity size={15}/> محاكاة متطورة</span><span><Save size={15}/> حفظ التقدم قريبًا</span></div>
        </div>
        <div className="country-picker">
          <div className="picker-heading"><div><span className="step">الخطوة 01</span><h2>اختر دولتك</h2><p>حدد الدولة التي تريد تولي قيادتها</p></div><Globe2 size={28}/></div>
          <label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن دولة أو رمزها..." /></label>
          <div className="country-list">
            {filtered.map(c => <button key={c.iso3} className={`country-option ${country?.iso3 === c.iso3 ? "selected" : ""}`} onClick={() => setCountry(c)}>
              <span className="country-code">{c.iso2}</span><span className="country-name">{c.name_ar}<small>{c.capital_ar} · {c.government_type}</small></span><span className="radio-mark">{country?.iso3 === c.iso3 ? "✓" : ""}</span>
            </button>)}
            {filtered.length === 0 && <div className="empty-state">لا توجد دولة في البيانات الأولية المطابقة للبحث.</div>}
          </div>
          <div className="picker-footer"><span>{country ? `الدولة المختارة: ${country.name_ar}` : "لم تختر دولة بعد"}</span><button className="primary-button" disabled={!country} onClick={startGame}>متابعة <ArrowLeft size={17}/></button></div>
        </div>
      </section>
      <footer className="welcome-footer"><span>WORLD LEADER © 2026</span><span>نسخة أولية قيد التطوير · البيانات الحالية تجريبية</span></footer>
    </main>;
  }

  return <main className="game-shell">
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="القائمة">{mobileNav ? <X/> : <Menu/>}</button>
      <div className="brand"><Globe2 size={23}/><span>WORLD <b>LEADER</b></span></div>
      <div className="top-country"><span className="country-code">{country?.iso2}</span><div><b>{title}</b><small>{country?.government_type}</small></div><ChevronDown size={15}/></div>
      <div className="top-spacer"/>
      <div className="date-chip">السنة {year} <span>·</span> الشهر {month}</div>
      <button className="icon-button" aria-label="التنبيهات" onClick={() => setNotice("لا توجد تنبيهات جديدة.")}><Bell size={18}/></button>
      <button className="icon-button" aria-label="الإعدادات" onClick={() => setNotice("إعدادات اللعبة ستضاف في إصدار لاحق.")}><Settings size={18}/></button>
    </header>
    <div className="game-layout">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="leader-card"><div className="leader-avatar"><Landmark/></div><div><small>مكتب الحاكم</small><b>القائد الوطني</b><span>الدورة الأولى</span></div></div>
        <div className="nav-caption">إدارة الدولة</div>
        {navItems.map(item => <button key={item.id} className={`nav-item ${section === item.id ? "active" : ""}`} onClick={() => {setSection(item.id);setMobileNav(false);}}><item.icon size={18}/>{item.label}</button>)}
        <div className="sidebar-bottom"><div className="system-status"><span className="live-dot"/> نظام المحاكاة جاهز</div><small>ALPHA 0.1 · BUILD 001</small></div>
      </aside>
      <section className="main-panel">
        <div className="page-heading"><div><div className="breadcrumb">الدولة / {activeSection}</div><h1>{activeSection}</h1><p>{section === "overview" ? "نظرة شاملة على أوضاع الدولة وأهم المؤشرات." : "هذه الوحدة ضمن الهيكل الأولي وسيتم تفعيل وظائفها تباعًا."}</p></div><button className="turn-button" onClick={nextTurn}><Play size={16} fill="currentColor"/> إنهاء الشهر</button></div>
        <div className="notice-bar"><Bell size={16}/><span>{notice}</span></div>
        <div className="stat-grid">
          <StatCard label="رضا الشعب" value={`${stats.approval.toFixed(0)}%`} hint="مؤشر تقديري" icon={<Users/>} tone="green"/>
          <StatCard label="الاستقرار السياسي" value={`${stats.stability.toFixed(0)}%`} hint="مؤشر تقديري" icon={<Landmark/>} tone="blue"/>
          <StatCard label="البطالة" value={`${stats.unemployment}%`} hint="بيانات تجريبية" icon={<BriefcaseBusiness/>} tone="orange"/>
          <StatCard label="التضخم" value={`${stats.inflation}%`} hint="بيانات تجريبية" icon={<TrendingUp/>} tone="purple"/>
        </div>
        <div className="content-grid">
          <div className="map-card"><div className="card-heading"><div><h3>خريطة العالم</h3><p>المشهد الجغرافي والسياسي</p></div><span className="map-label"><span className="live-dot"/> مباشر</span></div><WorldMap selectedIso2={country?.iso2}/></div>
          <div className="side-stack">
            <div className="info-card"><div className="card-heading"><div><h3>الخزانة العامة</h3><p>الرصيد التقديري</p></div><CircleDollarSign/></div><strong className="money-value">{formatMoney(stats.treasury)}</strong><div className="mini-progress"><span style={{width:"64%"}}/></div><small>مؤشر توضيحي وليس رصيدًا رسميًا</small></div>
            <div className="info-card country-summary"><div className="card-heading"><div><h3>بطاقة الدولة</h3><p>معلومات أساسية</p></div><Globe2/></div><dl><div><dt>العاصمة</dt><dd>{country?.capital_ar}</dd></div><div><dt>نظام الحكم</dt><dd>{country?.government_type}</dd></div><div><dt>العملة</dt><dd>{country?.currency}</dd></div><div><dt>السكان</dt><dd>{country?.population?.toLocaleString("ar")}</dd></div></dl></div>
          </div>
        </div>
        <div className="lower-grid">
          <div className="info-card"><div className="card-heading"><div><h3>أولويات الحكومة</h3><p>مجالات العمل المقترحة</p></div><Activity/></div><div className="priority-list"><Priority icon={<GraduationCap/>} name="التعليم" desc="تطوير جودة التعليم والبنية المدرسية"/><Priority icon={<HeartPulse/>} name="الصحة" desc="تحسين الخدمات الصحية والوصول إليها"/><Priority icon={<Wallet/>} name="الاقتصاد" desc="تنويع مصادر الدخل وخلق فرص العمل"/></div></div>
          <div className="info-card"><div className="card-heading"><div><h3>آخر الأخبار</h3><p>موجز مكتب الحاكم</p></div><Newspaper/></div><div className="news-item"><span className="news-dot"/><div><b>تقرير بداية العهد</b><p>تم إنشاء ملف حكم جديد ببيانات أولية.</p><small>الشهر {month} · {year}</small></div></div><div className="news-item"><span className="news-dot muted"/><div><b>تنبيه بيانات</b><p>الأرقام المعروضة في هذه النسخة تجريبية.</p><small>إشعار النظام</small></div></div></div>
        </div>
        <footer className="game-footer"><span>WORLD LEADER · ALPHA 0.1</span><span>{isSupabaseConfigured ? "تم إعداد متغيرات Supabase" : "وضع تجريبي محلي · Supabase غير مربوط بعد"}</span></footer>
      </section>
    </div>
  </main>;
}

function StatCard({label,value,hint,icon,tone}:{label:string;value:string;hint:string;icon:React.ReactNode;tone:string}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><small>{label}</small><strong>{value}</strong><span>{hint}</span></div></div>;
}
function Priority({icon,name,desc}:{icon:React.ReactNode;name:string;desc:string}) {
  return <div className="priority-row"><span className="priority-icon">{icon}</span><div><b>{name}</b><small>{desc}</small></div><ArrowLeft size={15}/></div>;
}
