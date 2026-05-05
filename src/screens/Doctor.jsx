import React, { useEffect, useMemo, useState } from "react";

// Help & Guidance — Book a Doctor (1440×990)
// Light theme + rich interactivity. Pure JSX (no TypeScript types).

// --- Mock Data ---
const sampleDoctors = [
  {
    id: "radsharma",
    name: "Dr. Radhika Sharma",
    specialization: "Clinical Psychologist",
    experience: 7,
    qualification: "M.Phil Clinical Psychology",
    languages: ["English", "Marathi"],
    nextSlot: "Today, 6:00 PM",
    rating: 4.8,
    patients: 320,
    bio: "Experienced clinical psychologist focusing on CBT for adolescents and parents navigating school-related stress and anxiety.",
  },
  {
    id: "aaravgupta",
    name: "Dr. Aarav Gupta",
    specialization: "Clinical Psychologist",
    experience: 5,
    qualification: "M.Phil Clinical Psychology",
    languages: ["Marathi", "Hindi"],
    nextSlot: "Today, 6:00 PM",
    rating: 4.6,
    patients: 210,
    bio: "Works with families on behaviour therapy, ADHD strategies, and supportive parenting frameworks.",
  },
  {
    id: "sanvikamat",
    name: "Dr. Sanvi Kamat",
    specialization: "Child & Adolescent Psychologist",
    experience: 9,
    qualification: "Ph.D. Psychology",
    languages: ["English", "Hindi"],
    nextSlot: "Tomorrow, 11:30 AM",
    rating: 4.9,
    patients: 480,
    bio: "Specialist in child development, anxiety management, and parent coaching with a playful, evidence-based approach.",
  },
];

const baseSlots = [
  "9:30 AM",
  "10:00 AM",
  "11:00 AM",
  "12:30 PM",
  "1:30 PM",
  "3:00 PM",
  "4:00 PM",
  "6:00 PM",
];

// --- Small UI helpers ---
function Avatar() {
  return (
    <div className="shrink-0 w-20 h-20 rounded-full bg-gradient-to-b from-cyan-200 to-sky-200 grid place-items-center ring-2 ring-slate-200">
      <svg viewBox="0 0 24 24" className="w-12 h-12 text-slate-500" fill="currentColor" aria-hidden>
        <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5Zm0 2c-4.418 0-8 2.239-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.761-3.582-5-8-5Z" />
      </svg>
    </div>
  );
}

function Spinner() {
  return <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" aria-label="loading"/>;
}

function Pill({ active, children, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        "px-4 py-2 rounded-full text-sm transition-colors border select-none",
        disabled ? "opacity-40 cursor-not-allowed" : "hover:bg-slate-100",
        active ? "bg-cyan-600 text-white border-cyan-600" : "bg-white text-slate-700 border-slate-200",
      ].join(" ")}
      type="button"
    >
      {children}
    </button>
  );
}

function Card({ children }) {
  return (
    <div className="w-full rounded-2xl bg-white border border-slate-200 shadow-lg p-5">
      {children}
    </div>
  );
}

function StarRating({ value }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className="flex items-center gap-1 text-amber-500">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden>
          {i < full ? (
            <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          ) : i === full && half ? (
            <path d="M12 2v15.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61z" />
          ) : (
            <path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24z" fill="none" stroke="currentColor" strokeWidth="2" />
          )}
        </svg>
      ))}
      <span className="text-xs text-slate-600 ml-1">{value.toFixed(1)}</span>
    </div>
  );
}

function Modal({ open, onClose, children, title }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative w-full sm:w-[680px] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button className="p-2 rounded-full hover:bg-slate-100" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" className="w-5 h-5" stroke="currentColor" fill="none" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ message, onHide }) {
  useEffect(() => {
    const t = setTimeout(onHide, 2400);
    return () => clearTimeout(t);
  }, [onHide]);
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2 rounded-xl shadow-xl">
      {message}
    </div>
  );
}

// Next 7 days helper
function nextDays(n = 7) {
  const out = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString(undefined, { weekday: "short" });
    out.push({ key: d.toISOString().slice(0, 10), label });
  }
  return out;
}

export default function HelpGuidancePage() {
  const [query, setQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(nextDays()[0].label);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [favorites, setFavorites] = useState({});
  const [profileDoc, setProfileDoc] = useState(null);
  const [isBooking, setIsBooking] = useState(false);
  const [toast, setToast] = useState(null);
  const [filters, setFilters] = useState({ lang: "", spec: "", sort: "Top Rated" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600); // playful skeleton delay
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    let list = sampleDoctors.slice();
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((d) => [d.name, d.specialization, d.qualification, ...d.languages, d.nextSlot, d.bio].join(" ").toLowerCase().includes(q));
    }
    if (filters.lang) list = list.filter((d) => d.languages.includes(filters.lang));
    if (filters.spec) list = list.filter((d) => d.specialization === filters.spec);
    if (filters.sort === "Top Rated") list.sort((a, b) => b.rating - a.rating);
    if (filters.sort === "Most Experienced") list.sort((a, b) => b.experience - a.experience);
    if (filters.sort === "A–Z") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [query, filters]);

  const dayOptions = nextDays(7);

  function toggleFav(id) {
    setFavorites((f) => ({ ...f, [id]: !f[id] }));
  }

  async function book() {
    if (!selectedDoctor || !selectedSlot) return;
    setIsBooking(true);
    await new Promise((r) => setTimeout(r, 900));
    setIsBooking(false);
    setToast(`Booked with ${selectedDoctor} on ${selectedDate} at ${selectedSlot}.`);
  }

  return (
    <div className="w-[1440px] h-[990px] mx-auto overflow-hidden rounded-[28px] bg-gradient-to-b from-white via-white to-slate-100 text-slate-900 relative">
      {/* Content */}
      <div className="h-full flex flex-col">
        {/* Header */}
        <header className="px-8 pt-6 pb-4 flex items-center gap-4">
          <button className="grid place-items-center w-10 h-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-100" aria-label="Back" type="button">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <div>
            <p className="text-sm tracking-wide text-slate-600">Help & Guidance</p>
            <h1 className="text-2xl font-semibold">Book a Doctor</h1>
            <p className="text-xs text-slate-500">Consult certified mental health professionals anonymously</p>
          </div>
        </header>

        {/* Search + Filters */}
        <div className="px-8">
          <div className="relative w-full max-w-2xl">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search doctors, languages, qualifications, topics..."
              className="w-full h-12 rounded-xl bg-white border border-slate-200 pl-11 pr-4 text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
            <svg viewBox="0 0 24 24" className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
            </svg>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 items-center">
            <select className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm" value={filters.lang} onChange={(e) => setFilters({ ...filters, lang: e.target.value })}>
              <option value="">Language: Any</option>
              <option>English</option>
              <option>Marathi</option>
              <option>Hindi</option>
            </select>
            <select className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm" value={filters.spec} onChange={(e) => setFilters({ ...filters, spec: e.target.value })}>
              <option value="">Specialization: Any</option>
              <option>Clinical Psychologist</option>
              <option>Child & Adolescent Psychologist</option>
            </select>
            <select className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
              <option>Top Rated</option>
              <option>Most Experienced</option>
              <option>A–Z</option>
            </select>
          </div>
        </div>

        {/* Body */}
        <main className="px-8 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6 grow">
          {/* Left: Featured doctor + slot picker */}
          <Card>
            <div className="flex gap-5">
              <Avatar />
              <div className="grow grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <div className="text-slate-600 text-sm">Name</div>
                  <div className="font-medium">Dr. Radhika Sharma</div>
                  <div className="mt-2 text-slate-600 text-sm">Specialization</div>
                  <div>Clinical Psychologist</div>
                  <div className="mt-2 text-slate-600 text-sm">Experience</div>
                  <div>7 years</div>
                  <div className="mt-2 text-slate-600 text-sm">Qualification</div>
                  <div>M.Phil Clinical Psychology</div>
                  <div className="mt-2"><StarRating value={4.8} /></div>
                </div>
                <div>
                  <div className="text-slate-600 text-sm">Languages</div>
                  <div>English, Marathi</div>
                  <div className="mt-2 text-slate-600 text-sm">Availability</div>
                  <div>Next slot: Today, 6:00 PM</div>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => setSelectedDoctor("radsharma")} className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-medium hover:brightness-110" type="button">Confirm</button>
                    <button onClick={() => setProfileDoc(sampleDoctors[0])} className="px-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 hover:bg-slate-100" type="button">View Profile</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Date + Slot picker */}
            <div className="mt-5 pt-5 border-t border-slate-200">
              <div className="text-slate-600 text-sm mb-3">Slot</div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {dayOptions.map((d) => (
                  <Pill key={d.key} active={selectedDate === d.label} onClick={() => setSelectedDate(d.label)}>{d.label}</Pill>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {baseSlots.map((s) => (
                  <Pill key={s} active={selectedSlot === s} onClick={() => setSelectedSlot(s)}>{s}</Pill>
                ))}
              </div>
            </div>
          </Card>

          {/* Right: List */}
          <div className="space-y-4 overflow-auto pr-1">
            {loading && (
              <div className="grid gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-40 rounded-2xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            )}

            {!loading && filtered.map((doc) => (
              <Card key={doc.id}>
                <div className="flex gap-5">
                  <Avatar />
                  <div className="grow grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <div className="text-slate-600 text-sm">Name</div>
                      <div className="font-medium flex items-center gap-2">
                        {doc.name}
                        <button onClick={() => toggleFav(doc.id)} className="ml-1 p-1 rounded-full hover:bg-slate-100" aria-label="Toggle favorite">
                          {favorites[doc.id] ? (
                            <svg viewBox="0 0 24 24" className="w-5 h-5 text-rose-500" fill="currentColor"><path d="M12 21s-8.5-5.4-8.5-11A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8.5 4c0 5.6-8.5 11-8.5 11z"/></svg>
                          ) : (
                            <svg viewBox="0 0 24 24" className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.5 10c0 5.6-8.5 11-8.5 11S3.5 15.6 3.5 10A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8.5 4z"/></svg>
                          )}
                        </button>
                      </div>
                      <div className="mt-2 text-slate-600 text-sm">Specialization</div>
                      <div>{doc.specialization}</div>
                      <div className="mt-2 text-slate-600 text-sm">Experience</div>
                      <div>{doc.experience} years</div>
                    </div>
                    <div>
                      <div className="text-slate-600 text-sm">Qualification</div>
                      <div>{doc.qualification}</div>
                      <div className="mt-2 text-slate-600 text-sm">Languages</div>
                      <div>{doc.languages.join(", ")}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <StarRating value={doc.rating} />
                        <span className="text-xs text-slate-500">{doc.patients} patients</span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => { setSelectedDoctor(doc.id); setProfileDoc(doc); }} className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-medium hover:brightness-110" type="button">Confirm</button>
                        <button onClick={() => setProfileDoc(doc)} className="px-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 hover:bg-slate-100" type="button">View Profile</button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {!loading && filtered.length === 0 && (
              <div className="text-slate-600 text-sm">No doctors match your filters. Try adjusting them.</div>
            )}
          </div>
        </main>

        {/* Footer action bar */}
        <footer className="px-8 pb-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="text-sm text-slate-700">
              {selectedDoctor ? (
                <span>
                  Selected: <span className="font-medium">{selectedDoctor}</span>
                  {selectedSlot && (<>
                    , slot <span className="font-medium">{selectedSlot}</span> ({selectedDate})
                  </>)}
                </span>
              ) : (
                <span>No selection yet</span>
              )}
            </div>
            <button
              className="px-5 py-2.5 rounded-xl bg-cyan-600 text-white font-semibold tracking-wide disabled:opacity-50 flex items-center gap-2"
              disabled={!selectedDoctor || !selectedSlot || isBooking}
              type="button"
              onClick={book}
            >
              {isBooking ? <><Spinner /> Booking…</> : "Book Appointment"}
            </button>
          </div>
        </footer>
      </div>

      {/* Profile Modal */}
      <Modal open={!!profileDoc} onClose={() => setProfileDoc(null)} title={(profileDoc && profileDoc.name) || ""}>
        {profileDoc && (
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <Avatar />
              <div>
                <div className="text-sm text-slate-600">{profileDoc.specialization}</div>
                <div className="text-sm text-slate-600">{profileDoc.experience} years • {profileDoc.qualification}</div>
                <div className="mt-1"><StarRating value={profileDoc.rating} /></div>
                <p className="mt-3 text-sm text-slate-700">{profileDoc.bio}</p>
              </div>
            </div>
            <div>
              <div className="text-sm text-slate-600 mb-2">Quick slots</div>
              <div className="flex flex-wrap gap-2">
                {baseSlots.slice(0, 4).map((s) => (
                  <Pill key={s} active={selectedSlot === s} onClick={() => setSelectedSlot(s)}>{s}</Pill>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 rounded-lg bg-slate-50 border border-slate-200" onClick={() => setProfileDoc(null)}>Close</button>
              <button className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-medium" onClick={() => { setSelectedDoctor(profileDoc.id); setProfileDoc(null); }}>Choose Doctor</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Toast */}
      {toast && <Toast message={toast} onHide={() => setToast(null)} />}
    </div>
  );
}
