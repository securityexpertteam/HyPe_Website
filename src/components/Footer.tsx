import genieLogo from "../assets/Genie Logo.webp";

const socialLinks = [
  {
    label: "X",
    icon: "x",
    href: "https://x.com/HyPeGenieAI",
  },
  {
    label: "Instagram",
    icon: "instagram",
    href: "https://www.instagram.com/hypegenieai/?utm_source=ig_web_button_share_sheet",
  },
  {
    label: "YouTube",
    icon: "youtube",
    href: "https://youtube.com/@hypegenieai?si=iP6Eb4011-IWFTPD",
  },
];

export default function Footer() {
  return (
    <footer className="py-20 border-t border-white/5 relative z-10">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-4 mb-6">
              <img src={genieLogo} alt="HyPe Genie AI" className="h-16 w-auto object-contain" />
            </div>
            <p className="text-white/40 max-w-sm leading-relaxed mb-8 font-sans">
              Your Privacy-First Life Companion OS for health, finances, social connection, personal growth, and business operations. We do not sell your personal information.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-primary hover:border-primary transition-all"
                >
                  <span className="sr-only">{social.label}</span>
                  <div
                    className="w-5 h-5 bg-current"
                    style={{
                      WebkitMaskImage: `url('https://cdn.simpleicons.org/${social.icon}')`,
                      maskImage: `url('https://cdn.simpleicons.org/${social.icon}')`,
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                    }}
                  />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6">Product</h4>
            <ul className="space-y-4 text-white/40 text-sm">
              <li><a href="#ecosystem" className="hover:text-primary transition-colors">Personal Mode</a></li>
              <li><a href="#ecosystem" className="hover:text-primary transition-colors">Business Suite</a></li>
              <li><a href="#features" className="hover:text-primary transition-colors">Health &amp; Wellness</a></li>
              <li><a href="#security" className="hover:text-primary transition-colors">Download</a></li>
              <li><a href="#faq" className="hover:text-primary transition-colors">FAQs</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-white/40 text-sm">
              <li><a href="/contact" className="hover:text-primary transition-colors">Contact</a></li>
              <li><a href="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              <li><a href="/terms-of-service" className="hover:text-primary transition-colors">Terms of Service</a></li>
              <li><a href="/data-deletion" className="hover:text-primary transition-colors">Data Deletion</a></li>
              <li><a href="/support" className="hover:text-primary transition-colors">Support</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-center items-center gap-4 text-white/20 text-xs">
          <p>© 2026 HyPe Genie AI Assistant. Built for the future of humanity.</p>
        </div>
      </div>
    </footer>
  );
}
