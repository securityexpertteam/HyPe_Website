import { motion } from "motion/react";
import { Download, ShieldCheck, Zap } from "lucide-react";
import appLandingPage from "../assets/app-landing-page.webp";
import DownloadAppLink from "./DownloadAppLink";

export default function DownloadCTA() {
  return (
    <section id="security" className="py-20 md:py-32 relative overflow-hidden scroll-mt-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-secondary/10 blur-[150px] rounded-full" />
      
      <div className="container mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8 md:p-20 rounded-[40px] md:rounded-[60px] border border-white/5 shadow-2xl relative"
        >
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative z-10 text-center lg:text-left">
              <h2 className="text-4xl md:text-8xl font-display font-black mb-6 md:mb-10 leading-[1.1] md:leading-[0.95] tracking-[-0.05em] overflow-visible">
                Ready to Meet Your <br className="hidden md:block" />
                <span className="hype-text">New</span> <span className="genie-text italic pr-4 inline-block">Self?</span>
              </h2>
              <p className="text-lg md:text-xl text-white/60 mb-10 md:mb-12 max-w-lg mx-auto lg:mx-0 leading-relaxed font-sans tracking-tight">
                HyPe Genie AI is available as a direct download while the Play Store listing is being prepared.
              </p>

              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-6 md:gap-8 mb-10 md:mb-12">
                 <div className="flex items-center lg:items-start gap-4 justify-center lg:justify-start">
                    <div className="p-3 rounded-2xl bg-secondary/10 text-secondary border border-secondary/20">
                       <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                       <h4 className="font-bold tracking-tight">Privacy-first</h4>
                       <span className="text-sm text-white/40">We do not sell personal information</span>
                    </div>
                 </div>
                 <div className="flex items-center lg:items-start gap-4 justify-center lg:justify-start">
                    <div className="p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                       <Zap className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                       <h4 className="font-bold tracking-tight">One companion</h4>
                       <span className="text-sm text-white/40">Personal + business modes</span>
                    </div>
                 </div>
              </div>

              <div className="flex justify-center lg:justify-start">
                <DownloadAppLink className="btn-primary flex items-center gap-4 bg-white text-background w-full sm:w-auto justify-center">
                  <Download className="w-6 h-6" />
                  <span className="font-bold">Download Genie AI</span>
                </DownloadAppLink>
              </div>
            </div>

            <div className="relative flex justify-center mt-12 lg:mt-0">
               <motion.div
                 animate={{ rotateY: [0, 5, 0], y: [0, -20, 0] }}
                 transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                 className="relative z-10 perspective-1000"
               >
                 <div className="w-64 md:w-72 h-[480px] md:h-[550px] rounded-[3rem] border-8 border-white/10 bg-black shadow-2xl overflow-hidden">
                    <img 
                      src={appLandingPage} 
                      className="w-full h-full object-cover brightness-110"
                      alt="HyPe Genie AI mobile app welcome screen with personal and business modes"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=600' }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                 </div>
               </motion.div>
               {/* Floating elements around phone */}
               <div className="absolute top-1/4 -right-10 w-24 h-24 bg-accent blur-3xl opacity-20" />
               <div className="absolute bottom-1/4 -left-10 w-32 h-32 bg-primary blur-3xl opacity-20" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
