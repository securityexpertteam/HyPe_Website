import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import genieLogo from "../assets/Genie Logo.webp";

type LegalPageKey = "privacy-policy" | "terms-of-service" | "data-deletion" | "support" | "contact";

type Section = {
  title: string;
  body: string[];
};

const SUPPORT_EMAIL = "support@hypegenieai.com";

const legalPages: Record<LegalPageKey, { title: string; updated: string; intro: string; sections: Section[] }> = {
  "privacy-policy": {
    title: "Privacy Policy",
    updated: "June 8, 2026",
    intro:
      "This Privacy Policy explains how HyPe Genie AI collects, uses, shares, protects, and stores information when you use our mobile app, business tools, website, support channels, and related services. We collect information to power features you choose to use, personalize your experience, support safety and local opportunities, and operate the service responsibly.",
    sections: [
      {
        title: "Information We Collect And Why",
        body: [
          "Account information: name, phone number, email address, login method, role, city, state, country, language, subscription status, and account identifiers. We use this to create your account, authenticate you, route you to user or business features, provide support, and keep your profile secure.",
          "Profile and onboarding information: date of birth or age range, gender, occupation, skills, goals, interests, business needs, family or social preferences, local service preferences, and other answers you choose to provide. We use this to build your life profile and personalize health, wealth, career, social, business, and opportunity features.",
          "Waitlist submissions: name, email address, phone number, optional gender, premium interest, consent, and submission timestamps. We use these details to manage the early-access waitlist and contact you about access.",
          "Health and wellness information: daily metrics, health profile, medicines, reminders, allergies, conditions, disease notes, diet, lifestyle inputs, health goals, care readiness, healthy-place preferences, nearby care interests, and SOS health details. We use this for health dashboards, medicine insights, wellness actions, care readiness, voice coaching, nearby doctors or healthy places, and emergency support.",
          "Finance and wealth information: budgets, goals, spending categories, transaction details you enter, bank SMS insights when SMS permission is granted, tax planning inputs, investments, liabilities, insurance gaps, financial security pillars, rewards, and finance profile details. We use this for finance dashboards, budget and tax tools, spending insights, insurance or investment suggestions, expert connect, and income opportunity recommendations.",
          "Career, earning, and mentorship information: education, occupation, skills, job preferences, location preference, applications, freelance requirements, service offers, referrals, mentor profiles, session requests, feedback, and marketplace access actions. We use this to show relevant jobs, referrals, freelance work, service opportunities, mentors, experts, and growth actions.",
          "Social and family information: trusted contacts, family tree entries, connection requests, circles, personal messages, group chats, group membership, relation labels, and social interaction metadata. We use this to provide family tree, trusted network, personal chat, group chat, connection suggestions, and support-circle features.",
          "Business, marketplace, and local service information: business profile, catalog items, stock, orders, QR or manual order activity, customer interactions, vacancies, marketplace listings, uploaded listing images, daily service needs, commute preferences, and local discovery activity. We use this to run business dashboards, order management, catalog and stock tools, vacancy posting, marketplace discovery, services, and local customer matching.",
          "Safety and SOS information: live SOS alert details, approximate or precise location, emergency contact information, key health details, camera support where enabled, alert status, and notification delivery metadata. We use this to notify trusted contacts and help them understand where support may be needed.",
          "Payment and subscription information: plan selected, transaction identifiers, payment status, payment provider references, access period, posting fees, order references, and receipts. We use this to process subscriptions, paid postings, marketplace payments, mentorship payments, business payments, refunds, audits, and support.",
          "Support, privacy, and compliance information: support tickets, privacy requests, consent status, consent versions, withdrawal requests, deletion requests, grievance messages, admin review notes, and communications with support. We use this to respond to requests, meet legal obligations, and improve user safety.",
          "Device, app, and diagnostic information: device type, operating system, app version, notification token, crash or error logs, feature activity, network status, security events, and approximate usage data. We use this to maintain app reliability, prevent abuse, debug issues, improve performance, and send service notifications.",
        ],
      },
      {
        title: "How We Use Information",
        body: [
          "We use information to provide the features you request, such as onboarding, login, life profile, health tracking, medicine reminders, finance tools, job discovery, mentorship, chat, family tree, marketplace, business orders, support, privacy requests, and SOS.",
          "We use information to personalize recommendations, organize your profile, show nearby opportunities, suggest actions, remember your settings, and make the app useful across health, wealth, career, business, safety, and relationships.",
          "We use information to process payments, subscriptions, business orders, posting fees, mentor sessions, marketplace actions, notifications, support tickets, privacy requests, and account security.",
          "We use information to detect misuse, protect users, prevent fraud, troubleshoot bugs, monitor performance, comply with law, enforce our Terms, and maintain service quality.",
        ],
      },
      {
        title: "App Permissions And Feature Purpose",
        body: [
          "Location permission is used for nearby jobs, businesses, services, maps, commute matching, healthy places, local discovery, local currency or regional settings, and SOS alerts. Precise location is used only when a feature needs accurate location, such as SOS or nearby matching.",
          "Camera permission is used for user-initiated image capture, uploads, business or marketplace photos, camera-based AI or expression features, and SOS camera support where available.",
          "Microphone permission is used for voice input, voice coaching, chat-related voice features, or other user-initiated audio features.",
          "SMS permissions are used only for user-initiated bank SMS transaction classification when you grant permission in the Finance feature. HyPe Genie AI reads relevant bank transaction messages to help classify income, spending, account balance patterns, and budgeting insights. We do not use SMS access for OTP auto-read, background message monitoring, advertising, or selling SMS content.",
          "Calendar permission is used to create, read, or manage reminders and events related to health routines, goals, public events, or app actions you choose.",
          "Notification permission is used for reminders, service alerts, SOS alerts, chat notifications, order updates, subscription updates, and important app messages.",
          "Storage or media access, where applicable, may be used when you choose to upload images, documents, receipts, marketplace photos, business photos, or profile media.",
        ],
      },
      {
        title: "When Information Is Shared",
        body: [
          "With other users or businesses when you choose an interactive feature: chats, groups, connection requests, family/trusted contacts, marketplace listings, service offers, referrals, job applications, mentor sessions, business orders, customer requests, vacancies, or SOS alerts.",
          "With trusted contacts during SOS: location, alert details, contact information, and selected health details may be shared so they can respond or assist.",
          "With service providers that help us operate the app: cloud hosting, databases, payment processors, notification providers, email delivery, analytics, maps, AI providers, security tools, support tools, and communication services.",
          "With payment and transaction partners when needed to process payments, subscriptions, refunds, receipts, order confirmations, marketplace payments, mentorship payments, or paid postings.",
          "For legal, safety, and compliance reasons if required by law, to respond to valid requests, protect rights, prevent fraud, investigate abuse, enforce terms, or protect users and the public.",
          "We do not sell your personal information. We do not sell health information, financial information, SMS content, SOS location, or private messages.",
        ],
      },
      {
        title: "AI, Personalization, And Research",
        body: [
          "HyPe Genie AI may use AI or automated logic to generate suggestions, action plans, summaries, voice-coach routines, finance actions, job recommendations, health prompts, and growth insights.",
          "AI outputs are informational and may not always be accurate or complete. Health, finance, tax, career, insurance, and business suggestions should be reviewed by qualified professionals before important decisions.",
          "Some research or analytics features may use de-identified or aggregated information only when permitted by consent or applicable law. We aim to remove direct identifiers from de-identified research data.",
        ],
      },
      {
        title: "Your Choices, Controls, And Rights",
        body: [
          "You can review or update many profile details inside the app. You can choose whether to grant optional device permissions such as location, camera, microphone, SMS, calendar, or notifications, subject to device settings.",
          "You can submit privacy requests from the in-app Privacy Center or by emailing HyPe Genie AI support. Requests may include access, correction, deletion, withdrawal of consent, grievance support, or contact with HyPe Genie AI support.",
          "You can request account deletion. We will delete or disable personal data tied to your account where reasonably possible, subject to legal, payment, fraud prevention, security, dispute, accounting, or operational retention requirements.",
          "You can withdraw certain consents. Some features may stop working or become limited if required data or permissions are withdrawn.",
        ],
      },
      {
        title: "Retention",
        body: [
          "We retain account and feature data for as long as needed to provide the service, support the user relationship, comply with law, resolve disputes, prevent misuse, maintain security, and operate business records.",
          "Support tickets, privacy requests, payment records, security logs, and legal/compliance records may be retained for longer where required or reasonably necessary.",
          "De-identified or aggregate data may be retained longer if it cannot reasonably identify a user.",
        ],
      },
      {
        title: "Security",
        body: [
          "We use reasonable technical, administrative, and organizational safeguards designed to protect user information against unauthorized access, misuse, loss, or alteration.",
          "Sensitive app features may include authentication, device lock or biometric prompts, secure tokens, server-side access controls, and permission prompts.",
          "No online service can be guaranteed to be fully secure. Users should keep their device, account credentials, OTPs, and app access protected.",
        ],
      },
      {
        title: "Children And Families",
        body: [
          "HyPe Genie AI is intended for users who can lawfully use the service under applicable law. Family-related features should be used responsibly and only with appropriate authority or consent.",
          "If a parent or guardian believes a child has provided personal data without appropriate consent, they may contact HyPe Genie AI support.",
        ],
      },
      {
        title: "Contact",
        body: [
          `For privacy questions, consent withdrawal, deletion, access, correction, or grievance requests, contact ${SUPPORT_EMAIL}.`,
          `For product support, account help, payments, business tools, or technical issues, contact ${SUPPORT_EMAIL}.`,
        ],
      },
    ],
  },
  "terms-of-service": {
    title: "Terms of Service",
    updated: "June 8, 2026",
    intro:
      "These Terms govern your use of HyPe Genie AI. By using the app or website, you agree to use the service responsibly and only for lawful purposes.",
    sections: [
      {
        title: "Service Overview",
        body: [
          "HyPe Genie AI provides life profile, health, finance, career, social, marketplace, business, SOS, mentorship, support, and personalization features.",
          "Features may change, improve, pause, or be removed as the product evolves.",
        ],
      },
      {
        title: "Health, Finance, and Emergency Disclaimer",
        body: [
          "HyPe Genie AI is not a medical device and does not provide medical diagnosis, treatment, or emergency medical services. Always consult qualified healthcare professionals for medical decisions.",
          "Finance, tax, investment, insurance, job, career, and business suggestions are informational and should not be treated as professional advice. Consult qualified experts before making major decisions.",
          "SOS features are support tools for notifying trusted contacts and sharing information. They do not replace official emergency services.",
        ],
      },
      {
        title: "User Responsibilities",
        body: [
          "You are responsible for providing accurate information, keeping account access secure, using permissions intentionally, and following applicable laws.",
          "Do not misuse the service, upload illegal or harmful content, harass others, impersonate anyone, attempt unauthorized access, or interfere with app operation.",
        ],
      },
      {
        title: "Payments and Subscriptions",
        body: [
          "Some features may require payment, subscription, posting fees, service fees, marketplace payments, mentorship payments, or business transaction processing.",
          "Payments for digital app features, subscriptions, or in-app access must use Google Play billing or another billing option only where allowed by Google Play policy and applicable law. Third-party payment processors may be used for eligible real-world goods, services, business transactions, mentorship sessions, or other payment categories where permitted.",
          "Payment terms, refunds, cancellations, and access periods may vary by plan, product, feature, payment processor, app-store rules, and applicable law.",
        ],
      },
      {
        title: "Third-Party Services",
        body: [
          "The app may integrate with hosting, payments, maps, notifications, messaging, AI, analytics, email, or other third-party services.",
          "Third-party services may have their own terms and privacy practices.",
        ],
      },
      {
        title: "Limitation of Liability",
        body: [
          "The service is provided on an as-is and as-available basis. To the fullest extent allowed by law, HyPe Genie AI is not liable for indirect, incidental, consequential, special, or punitive damages.",
          "We do not guarantee uninterrupted availability, perfect accuracy, business results, income, health outcomes, job placement, emergency response, or financial returns.",
        ],
      },
      {
        title: "Contact",
        body: [`For questions about these Terms, contact ${SUPPORT_EMAIL}.`],
      },
    ],
  },
  "data-deletion": {
    title: "Data Deletion",
    updated: "June 8, 2026",
    intro:
      "You can request deletion of your HyPe Genie AI account and personal data through the app or by contacting HyPe Genie AI support. This page explains how to request deletion, what data is deleted, what may be retained, and the expected timeline.",
    sections: [
      {
        title: "How To Request Deletion In The App",
        body: [
          "Open the HyPe Genie AI app and sign in to your account.",
          "Go to Profile, then open Data & Privacy.",
          "Use Delete account for direct account deletion where available, or submit a Privacy request with the deletion option.",
          "Follow any re-authentication step shown in the app, such as password or OTP verification. This helps prevent someone else from deleting your account without permission.",
        ],
      },
      {
        title: "How To Request Deletion By Email",
        body: [
          `Email ${SUPPORT_EMAIL} from the email address linked to your account, or mention the phone number linked to your account.`,
          "Use the subject line: Delete my HyPe Genie AI account.",
          "Include your registered phone number or email address, your full name if available, and a short confirmation that you want account deletion.",
          "We may ask for additional verification before processing the request.",
        ],
      },
      {
        title: "What We Delete",
        body: [
          "Account and profile information tied to your user account, such as name, phone, email, role, onboarding answers, profile preferences, and app identifiers.",
          "Health and wellness data tied to your account where reasonably possible, including health profile, daily metrics, medicines, disease notes, allergies, conditions, goals, and related personalization records.",
          "Finance, career, social, marketplace, and business data tied to your account where reasonably possible, including budgets, goals, job preferences, mentorship activity, trusted connections, chat data, listings, orders, support tickets, and privacy requests.",
          "Push notification tokens and active session information tied to your account.",
          "Local device data may also need to be cleared by signing out, using in-app reset/clear options where available, or uninstalling the app from your device.",
        ],
      },
      {
        title: "What May Be Retained",
        body: [
          "Payment, subscription, invoice, refund, tax, accounting, and transaction records may be retained where required by law or payment partners.",
          "Security, fraud prevention, abuse prevention, audit, support, dispute, legal, or compliance records may be retained when reasonably necessary.",
          "Messages, orders, marketplace listings, business transactions, or support records involving other users or businesses may be retained in limited form where needed for their records, dispute handling, safety, fraud prevention, or legal compliance.",
          "De-identified, anonymized, or aggregate research and analytics data that cannot reasonably identify you may be retained.",
        ],
      },
      {
        title: "Timeline",
        body: [
          "We aim to acknowledge deletion requests within 7 business days after receiving enough information to identify the account.",
          "We aim to complete eligible deletion requests within 30 days after successful verification, unless a longer period is required for legal, security, fraud prevention, dispute, payment, or technical reasons.",
          "If a request is complex or cannot be completed fully, we may explain what was deleted, what was retained, and why.",
        ],
      },
      {
        title: "After Deletion",
        body: [
          "You may lose access to your HyPe Genie AI account, subscription-linked features, saved profiles, health and finance dashboards, business tools, orders, marketplace activity, chats, support tickets, and personalization history.",
          "If you reinstall the app or create a new account later, previous deleted data may not be recoverable.",
        ],
      },
      {
        title: "Contact",
        body: [
          `For deletion requests, contact ${SUPPORT_EMAIL}.`,
          `For general help, contact ${SUPPORT_EMAIL}.`,
        ],
      },
    ],
  },
  support: {
    title: "Support",
    updated: "June 8, 2026",
    intro:
      "HyPe Genie AI support helps with account access, privacy requests, payments, health and finance tools, business features, jobs, marketplace, SOS, and technical issues.",
    sections: [
      {
        title: "Get Help In The App",
        body: [
          "Open Profile, then Support, and create a support ticket with the feature area and issue type.",
          "For privacy, consent, access, correction, deletion, or grievance requests, open Profile, then Privacy.",
        ],
      },
      {
        title: "Email Support",
        body: [
          `General support: ${SUPPORT_EMAIL}`,
          `Privacy and deletion requests: ${SUPPORT_EMAIL}`,
          "When contacting support, include your registered phone or email, the issue area, screenshots if useful, and a short description of what happened.",
        ],
      },
      {
        title: "Supported Areas",
        body: [
          "Account and login, subscriptions and payments, health and medicines, finance tools, family and social features, mentorship and experts, freelance and jobs, business orders, maps and commute, privacy and security, and technical bugs.",
        ],
      },
    ],
  },
  contact: {
    title: "Contact",
    updated: "June 8, 2026",
    intro: "Use these channels to contact HyPe Genie AI for product, support, privacy, or business questions.",
    sections: [
      {
        title: "Support",
        body: [`Email ${SUPPORT_EMAIL} for product support, account help, payments, business tools, and technical issues.`],
      },
      {
        title: "Privacy",
        body: [`Email ${SUPPORT_EMAIL} for privacy requests, deletion requests, consent withdrawal, access, correction, or grievance support.`],
      },
      {
        title: "Business and Partnerships",
        body: [`For business collaboration, mentoring, investment, or partnership conversations, contact ${SUPPORT_EMAIL}.`],
      },
    ],
  },
};

const legalPageDescriptions: Record<LegalPageKey, string> = {
  "privacy-policy": "Learn how HyPe Genie AI collects, uses, protects, and retains personal information across its app, website, and support services.",
  "terms-of-service": "Read the terms for using HyPe Genie AI, including account responsibilities and important health, finance, business, and safety notices.",
  "data-deletion": "Find out how to request deletion of your HyPe Genie AI account and personal information through the app or support.",
  support: "Get help with HyPe Genie AI account access, privacy requests, payments, business tools, and technical issues.",
  contact: "Contact HyPe Genie AI for product support, account help, privacy requests, or business and partnership inquiries.",
};

const publicSiteUrl = "https://www.hypegenieai.com";

export function getLegalPageKey(pathname: string): LegalPageKey | null {
  const key = pathname.replace(/^\/+|\/+$/g, "") as LegalPageKey;
  return key in legalPages ? key : null;
}

export default function LegalPage({ pageKey }: { pageKey: LegalPageKey }) {
  const page = legalPages[pageKey];
  const description = legalPageDescriptions[pageKey];

  useEffect(() => {
    const title = `${page.title} | HyPe Genie AI`;
    const canonicalUrl = `${publicSiteUrl}/${pageKey}`;
    document.title = title;

    const descriptionTag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descriptionTag) descriptionTag.content = description;

    const canonicalTag = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalTag) canonicalTag.href = canonicalUrl;

    const metaValues: Record<string, string> = {
      "og:title": title,
      "og:description": description,
      "og:url": canonicalUrl,
      "twitter:title": title,
      "twitter:description": description,
    };
    Object.entries(metaValues).forEach(([property, content]) => {
      const metaTag = document.querySelector<HTMLMetaElement>(`meta[property="${property}"], meta[name="${property}"]`);
      if (metaTag) metaTag.content = content;
    });

    const structuredData = document.getElementById("site-structured-data");
    if (structuredData) {
      structuredData.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${publicSiteUrl}/#organization`,
            name: "HyPe Genie AI",
            url: `${publicSiteUrl}/`,
          },
          {
            "@type": "WebPage",
            "@id": `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: title,
            description,
            isPartOf: { "@id": `${publicSiteUrl}/#website` },
            about: { "@id": `${publicSiteUrl}/#organization` },
            inLanguage: "en",
          },
        ],
      });
    }
  }, [description, page.title, pageKey]);

  return (
    <main className="min-h-screen bg-background text-white">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-secondary/10 blur-[100px] rounded-full" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <a href="/" className="flex items-center gap-4">
            <img src={genieLogo} alt="HyPe Genie AI" className="h-14 w-auto object-contain" />
          </a>
          <a href="/" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-white/60 transition-colors hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            Home
          </a>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-5xl px-6 py-14 md:py-20">
        <div className="mb-10 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
          <ShieldCheck className="h-4 w-4 text-primary" />
          App policy and support information
        </div>

        <h1 className="mb-4 font-display text-4xl font-black tracking-tight md:text-6xl">{page.title}</h1>
        <p className="mb-3 text-sm uppercase tracking-widest text-white/40">Last updated: {page.updated}</p>
        <p className="mb-12 max-w-3xl text-lg leading-relaxed text-white/70">{page.intro}</p>

        <div className="space-y-6">
          {page.sections.map((section) => (
            <section key={section.title} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
              <h2 className="mb-4 font-display text-2xl font-bold">{section.title}</h2>
              <div className="space-y-4 text-white/65">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-primary/20 bg-primary/10 p-6 text-white/75">
          <div className="mb-3 flex items-center gap-3 font-bold text-white">
            <Mail className="h-5 w-5 text-primary" />
            Need help?
          </div>
          <p className="leading-relaxed">
            Contact <a className="text-primary underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          </p>
        </div>
      </section>
    </main>
  );
}

