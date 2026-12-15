import { ShieldCheck, Truck, Cpu, RotateCcw } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Official Brand Warranty",
    description: "Authentic keyboards, mice & audio with verified warranty",
  },
  {
    icon: Truck,
    title: "Fast Trackable Shipping",
    description: "Safe protective packaging with live order tracking",
  },
  {
    icon: Cpu,
    title: "Enthusiast Gear Support",
    description: "Switch, sensor & setup help from real hardware geeks",
  },
  {
    icon: RotateCcw,
    title: "30-Day Hassle-Free Returns",
    description: "Smooth replacements & straightforward return policy",
  },
] as const;

export default function StoreHighlights() {
  return (
    <section className="py-10 sm:py-14 bg-linear-to-b from-white to-indigo-50/40 border-t border-gray-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group bg-white rounded-2xl border border-gray-200/70 px-5 py-4.5 shadow-2xs hover:shadow-md hover:border-indigo-200 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0">
                  <Icon size={20} strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
