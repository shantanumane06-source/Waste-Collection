import { useNavigate } from "react-router-dom";
import Card from "../components/Card";

// ── Data ──────────────────────────────────────────────────────────────────────
const STATS = [
  { num: "12,400+", lbl: "Happy Users"     },
  { num: "340+",    lbl: "Collectors"      },
  { num: "98%",     lbl: "On-Time Rate"    },
  { num: "82 T",    lbl: "Waste Recycled"  },
];

const FEATURES = [
  { icon: "♻️", title: "Smart Sorting",     desc: "Separate dry, wet, e-waste & plastic with AI-assisted guidance."          },
  { icon: "📍", title: "Live Tracking",     desc: "Track your collector's location in real-time and get ETA notifications."   },
  { icon: "⏰", title: "Flexible Schedule", desc: "Pick any time slot — one-time, weekly, or monthly subscriptions."          },
  { icon: "💳", title: "Easy Payments",     desc: "Pay cash on delivery or online via UPI, cards, or net banking."            },
  { icon: "🏆", title: "Green Points",      desc: "Earn points for each pickup and redeem for discounts or plant trees."       },
  { icon: "📊", title: "Impact Dashboard",  desc: "See your personal CO₂ savings and contribution to recycling goals."        },
];

// ── Home ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden text-white text-center py-20 px-4"
        style={{ background: "linear-gradient(135deg, #064E3B 0%, #065F46 50%, #10B981 100%)" }}>
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "radial-gradient(circle, #16A34A 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        <div className="relative max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-6">
            🌱 Eco-Friendly Waste Management
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-4">
            Smart <span className="text-white">Doorstep</span> Waste Collection
          </h1>
          <p className="text-white/70 text-base leading-relaxed mb-8 max-w-xl mx-auto">
            Schedule your waste pickup, track collectors in real-time, and contribute to a
            cleaner, greener city — all from your phone.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => navigate("/book")}
              className="px-5 py-2.5 bg-white text-emerald-700 font-semibold rounded-lg text-sm transition-all duration-150 border-none cursor-pointer hover:bg-gray-50 hover:-translate-y-0.5"
            >
              📦 Book Now
            </button>
            <button
              onClick={() => navigate("/about")}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-sm border border-white/20 transition-all duration-150 cursor-pointer"
            >
              Learn More →
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          {STATS.map(({ num, lbl }) => (
            <Card key={lbl} className="text-center py-4">
              <p className="text-2xl font-bold text-emerald-600">{num}</p>
              <p className="text-xs text-gray-500 mt-0.5">{lbl}</p>
            </Card>
          ))}
        </div>

        {/* ── Features ── */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Why Choose EcoCollect?</h2>
          <p className="text-sm text-gray-500 mt-1">We make waste disposal effortless and eco-responsible</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {FEATURES.map(({ icon, title, desc }) => (
            <Card key={title} hover className="flex flex-col gap-2">
              <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center text-xl">
                {icon}
              </div>
              <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{desc}</p>
            </Card>
          ))}"
        </div>

        {/* ── CTA Banner ── */}
        <div className="rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 bg-emerald-50 border border-emerald-200">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Ready to keep your street clean? 🌿
            </h3>
            <p className="text-sm text-gray-600 mt-1">Book your first doorstep collection — free to sign up!</p>
          </div>
          <button
            onClick={() => navigate("/book")}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm border-none cursor-pointer transition-all"
          >
            Schedule Pickup →
          </button>
        </div>
      </div>
    </div>
  );
}
