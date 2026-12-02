export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-xl shadow-emerald-950/5">
        <svg
          viewBox="0 0 520 380"
          className="h-auto w-full rounded-2xl bg-gradient-to-b from-[#ECF7EE] via-[#F5FBF6] to-[#FFFFFF]"
          role="img"
          aria-label="KrishiMitra Smart Agriculture and Mandi Price Analytics Illustration"
        >
          {/* Sun */}
          <circle cx="430" cy="72" r="34" fill="#FEF08A" />
          <circle cx="430" cy="72" r="22" fill="#FACC15" />

          {/* Rolling Farm Hills */}
          <path
            d="M0 265 Q120 215 260 250 T520 235 L520 380 L0 380 Z"
            fill="#C6E7CD"
          />
          <path
            d="M0 295 Q160 255 310 285 T520 270 L520 380 L0 380 Z"
            fill="#2E7D32"
          />
          <path
            d="M0 328 Q190 300 350 326 T520 312 L520 380 L0 380 Z"
            fill="#143D23"
          />

          {/* Furrow Lines */}
          <path d="M35 352 Q180 330 340 355" stroke="#4ADE80" strokeOpacity="0.35" strokeWidth="3" fill="none" />
          <path d="M70 368 Q220 348 390 370" stroke="#4ADE80" strokeOpacity="0.3" strokeWidth="3" fill="none" />

          {/* Crop Stalks Left */}
          <g transform="translate(52, 185)">
            <path d="M18 90 L18 22" stroke="#1B512F" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="10" cy="38" rx="8" ry="4" transform="rotate(-35 10 38)" fill="#2E7D32" />
            <ellipse cx="26" cy="30" rx="8" ry="4" transform="rotate(35 26 30)" fill="#4ADE80" />
            <ellipse cx="10" cy="56" rx="9" ry="4.5" transform="rotate(-30 10 56)" fill="#2E7D32" />
            <ellipse cx="26" cy="48" rx="9" ry="4.5" transform="rotate(30 26 48)" fill="#2E7D32" />
            <circle cx="18" cy="18" r="5" fill="#FACC15" />
          </g>

          {/* Analytics Dashboard Card inside Illustration */}
          <rect x="115" y="54" width="275" height="175" rx="18" fill="#FFFFFF" stroke="#D1E7D5" strokeWidth="2" />
          <rect x="135" y="74" width="105" height="12" rx="6" fill="#143D23" />
          <rect x="135" y="94" width="68" height="8" rx="4" fill="#86EFAC" />
          <rect x="305" y="72" width="65" height="22" rx="11" fill="#FEF08A" />
          <text x="337" y="87" textAnchor="middle" fontSize="10" fontWeight="700" fill="#854D0E">
            AI FORECAST
          </text>

          {/* Mini Bar & Line Chart */}
          <rect x="142" y="168" width="20" height="40" rx="5" fill="#E4F4E7" />
          <rect x="174" y="152" width="20" height="56" rx="5" fill="#C6E7CD" />
          <rect x="206" y="158" width="20" height="50" rx="5" fill="#86EFAC" />
          <rect x="238" y="136" width="20" height="72" rx="5" fill="#4ADE80" />
          <rect x="270" y="124" width="20" height="84" rx="5" fill="#2E7D32" />
          <rect x="302" y="116" width="20" height="92" rx="5" fill="#143D23" />
          <rect x="334" y="108" width="20" height="100" rx="5" fill="#EAB308" />

          <path
            d="M152 160 L184 144 L216 150 L248 128 L280 116 L312 108 L344 98"
            fill="none"
            stroke="#143D23"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="344" cy="98" r="5" fill="#EAB308" stroke="#FFFFFF" strokeWidth="2" />
        </svg>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-agri-50 px-3 py-2">
            <p className="text-[11px] font-semibold text-slate-500">CROP AI</p>
            <p className="text-sm font-bold text-forest-800">Random Forest</p>
          </div>
          <div className="rounded-xl bg-agri-50 px-3 py-2">
            <p className="text-[11px] font-semibold text-slate-500">MANDI FEED</p>
            <p className="text-sm font-bold text-forest-800">INR / Quintal</p>
          </div>
          <div className="rounded-xl bg-harvest-100/70 px-3 py-2">
            <p className="text-[11px] font-semibold text-amber-800">FORECAST</p>
            <p className="text-sm font-bold text-amber-950">7 / 15 / 30 Days</p>
          </div>
        </div>
      </div>
    </div>
  );
}
