import Card from "../components/Card";

const TEAM = [
  { initials: "AR", name: "Arjun Rao",      role: "CEO & Co-founder", bg: "bg-emerald-50",  text: "text-emerald-700"  },
  { initials: "PS", name: "Priya Singh",     role: "CTO",              bg: "bg-emerald-50",   text: "text-emerald-700"   },
  { initials: "MK", name: "Meena Kumar",     role: "Operations Head",  bg: "bg-purple-50", text: "text-purple-700" },
  { initials: "RV", name: "Rohit Verma",     role: "Field Manager",    bg: "bg-amber-50",  text: "text-amber-700"  },
  { initials: "SB", name: "Sneha Bhatt",     role: "Product Manager",  bg: "bg-emerald-50",  text: "text-emerald-700"  },
  { initials: "KN", name: "Kiran Naik",      role: "Tech Lead",        bg: "bg-emerald-50",   text: "text-emerald-700"   },
];

const WASTE_TYPES = [
  { icon: "📄", bg: "bg-emerald-50",   title: "Dry Waste",     desc: "Paper, cardboard, metals, glass — sorted and sent to certified recyclers." },
  { icon: "🥬", bg: "bg-emerald-50",  title: "Wet Waste",     desc: "Kitchen & food waste composted into organic fertilizer for farms."         },
  { icon: "💻", bg: "bg-purple-50", title: "E-Waste",       desc: "Electronics & batteries safely dismantled at authorized facilities."        },
  { icon: "🧴", bg: "bg-amber-50",  title: "Plastic Waste", desc: "Single-use & hard plastics processed through certified recyclers."          },
];

export default function About() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

      {/* ── Header ── */}
      <h1 className="text-3xl font-bold text-gray-900">About EcoCollect</h1>
      <p className="text-sm text-gray-500 mt-1 mb-8">Building cleaner cities, one doorstep at a time</p>

      {/* ── Mission / Story ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10 items-start">
        <div>
          <p className="text-sm text-gray-700 leading-relaxed mb-4">
            EcoCollect was founded in 2021 with a mission to revolutionize urban waste management.
            We connect households directly with trained, verified waste collectors, ensuring
            responsible disposal and maximum recycling.
          </p>
          <p className="text-sm text-gray-700 leading-relaxed mb-6">
            Our technology-driven platform supports multiple waste categories, real-time tracking,
            and transparent reporting — making it easy for individuals and communities to take
            ownership of their environmental footprint.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4">
              <div className="text-2xl mb-1">🌍</div>
              <p className="font-bold text-sm">Mission</p>
              <p className="text-xs text-gray-500 mt-0.5">Zero waste to landfill by 2030</p>
            </Card>
            <Card className="p-4">
              <div className="text-2xl mb-1">👁️</div>
              <p className="font-bold text-sm">Vision</p>
              <p className="text-xs text-gray-500 mt-0.5">Circular economy for all cities</p>
            </Card>
          </div>
        </div>

        {/* Decorative panel */}
        <div className="rounded-2xl bg-gradient-to-br from-green-50 to-blue-50 p-10 flex flex-col items-center justify-center gap-4 min-h-[220px]">
          <div className="text-6xl">🌱</div>
          <p className="text-lg font-bold text-emerald-700 text-center">Building Green Cities</p>
          <p className="text-sm text-gray-700 text-center max-w-[200px] leading-relaxed">
            Partnering with 50+ municipalities across India
          </p>
        </div>
      </div>

      {/* ── Divider ── */}
      <hr className="border-gray-200 mb-8" />

      {/* ── Team ── */}
      <h2 className="text-xl font-semibold mb-5">Our Team</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        {TEAM.map(({ initials, name, role, bg, text }) => (
          <Card key={name} hover className="text-center p-4">
            <div className={`w-12 h-12 rounded-full ${bg} ${text} flex items-center justify-center font-bold text-sm mx-auto mb-2`}>
              {initials}
            </div>
            <p className="font-bold text-sm leading-tight">{name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{role}</p>
          </Card>
        ))}
      </div>

      {/* ── Divider ── */}
      <hr className="border-gray-200 mb-8" />

      {/* ── Waste types ── */}
      <h2 className="text-xl font-semibold mb-5">Waste Types We Handle</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {WASTE_TYPES.map(({ icon, bg, title, desc }) => (
          <Card key={title} hover>
            <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center text-xl mb-3`}>
              {icon}
            </div>
            <h3 className="text-sm font-semibold mb-1">{title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
