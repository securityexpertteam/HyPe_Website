import { motion } from "motion/react";
import { Heart, TrendingUp, Users, Wallet, Sparkles } from "lucide-react";

const pillars = [
  {
    title: "Health & Wellness",
    description: "AI-powered tracker that monitors your vitals and suggests personalized wellness routines.",
    icon: <Heart className="w-8 h-8 text-green-400" />,
    color: "from-green-500/20 to-emerald-500/0",
    border: "border-green-500/20"
  },
  {
    title: "Finance Mastery",
    description: "Smart budgeting and income planning. Let HyPe Genie AI manage your expenses with intelligent forecasts.",
    icon: <Wallet className="w-8 h-8 text-amber-400" />,
    color: "from-amber-500/20 to-orange-500/0",
    border: "border-amber-500/20"
  },
  {
    title: "Social Connection",
    description: "Strengthen your network. HyPe Genie AI helps you manage social commitments and community engagement.",
    icon: <Users className="w-8 h-8 text-blue-400" />,
    color: "from-blue-500/20 to-indigo-500/0",
    border: "border-blue-500/20"
  },
  {
    title: "Business Growth",
    description: "Switch to business mode for order tracking, customer analysis, and performance scaling with HyPe Genie AI.",
    icon: <TrendingUp className="w-8 h-8 text-purple-400" />,
    color: "from-purple-500/20 to-fuchsia-500/0",
    border: "border-purple-500/20"
  }
];

export default function Features() {
  return (
    <section id="features" className="py-20 md:py-32 relative bg-mesh overflow-hidden scroll-mt-20">
      {/* Background Magic Particles */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              y: [0, -100],
              opacity: [0, 1, 0],
              scale: [0.5, 1.5]
            }}
            transition={{
              duration: 5 + Math.random() * 5,
              repeat: Infinity,
              delay: i * 2
            }}
            className="absolute bg-primary/40 w-1 h-1 rounded-full blur-sm"
            style={{ 
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%"
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16 md:mb-24">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-6xl font-display font-black tracking-[-0.05em] mb-6 flex flex-col md:flex-row items-center justify-center gap-4"
          >
            The Four Pillars of <span className="genie-text">Intelligence</span>
          </motion.h2>
          <p className="text-white/40 max-w-2xl mx-auto font-sans tracking-tight px-4">
            Not just a bot. A companion that grows with your career, your health, and your wealth with HyPe Genie AI.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {pillars.map((pillar, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ y: -10 }}
              className={`p-10 rounded-[40px] glass-card border border-white/5 flex flex-col items-center text-center group cursor-default transition-all duration-500`}
            >
              <div className={`w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-primary/10 transition-all duration-500 shadow-[0_10px_30px_rgba(0,0,0,0.2)]`}>
                {pillar.icon}
              </div>
              <h3 className="text-xl font-display font-bold mb-4 tracking-tight">{pillar.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed font-sans">
                {pillar.description}
              </p>
              
              <motion.div 
                className="mt-8 w-12 h-12 rounded-full border border-white/5 flex items-center justify-center text-white/20 group-hover:text-primary group-hover:border-primary/50 group-hover:bg-primary/5 transition-all duration-300"
                whileHover={{ rotate: 90 }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M5 15L15 5M15 5H7M15 5V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
