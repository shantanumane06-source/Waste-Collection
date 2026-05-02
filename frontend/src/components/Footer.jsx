import { useNavigate } from "react-router-dom";

// ── Social icons (simple text glyphs) ────────────────────────────────────────
const socials = [
  { label: "f",  title: "Facebook"  },
  { label: "t",  title: "Twitter/X" },
  { label: "in", title: "LinkedIn"  },
  { label: "▶",  title: "YouTube"   },
];

// ── Footer ────────────────────────────────────────────────────────────────────
export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="bg-[#0f2117] text-white/70 pt-10 pb-6 mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8">

          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <p className="text-lg font-bold text-[#4dd68c] mb-2">
              🌱 EcoCollect
            </p>
            <p className="text-sm leading-relaxed text-white/50 max-w-[200px]">
              Smart doorstep waste collection for cleaner, greener cities across India.
            </p>
            <div className="flex gap-2 mt-4">
              {socials.map((s) => (
                <button
                  key={s.label}
                  title={s.title}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#1a7a4a] flex items-center justify-center text-xs font-bold text-white transition-colors cursor-pointer border-none"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-bold text-white/90 uppercase tracking-wider mb-3">
              Services
            </h4>
            {["Dry Waste Pickup", "Wet Waste Pickup", "E-Waste Collection", "Plastic Recycling", "Bulk Waste"].map(
              (item) => (
                <p key={item} className="text-sm text-white/50 hover:text-[#4dd68c] cursor-pointer mb-1.5 transition-colors">
                  {item}
                </p>
              )
            )}
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-bold text-white/90 uppercase tracking-wider mb-3">
              Company
            </h4>
            {[
              { label: "About Us", path: "/about" },
              { label: "Careers",  path: null },
              { label: "Press",    path: null },
              { label: "Blog",     path: null },
              { label: "Partners", path: null },
            ].map(({ label, path }) => (
              <p
                key={label}
                onClick={() => path && navigate(path)}
                className="text-sm text-white/50 hover:text-[#4dd68c] cursor-pointer mb-1.5 transition-colors"
              >
                {label}
              </p>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold text-white/90 uppercase tracking-wider mb-3">
              Contact
            </h4>
            {[
              "📧 hello@ecocollect.in",
              "📞 1800-ECO-COLLECT",
              "📍 Solapur, Maharashtra",
              "⏰ Mon–Sat, 7AM–8PM",
            ].map((item) => (
              <p key={item} className="text-sm text-white/50 mb-1.5">{item}</p>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-5 flex flex-wrap justify-between gap-2 text-xs text-white/35">
          <span>© 2025 EcoCollect Pvt. Ltd. All rights reserved.</span>
          <span className="flex gap-3">
            <span className="hover:text-white/70 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white/70 cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-white/70 cursor-pointer transition-colors">Cookies</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
