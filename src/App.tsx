/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import SwitchSection from "./components/SwitchSection";
import DownloadCTA from "./components/DownloadCTA";
import FAQSection from "./components/FAQSection";
import CommunityProof from "./components/CommunityProof";
import Footer from "./components/Footer";
import VideoSplash from "./components/VideoSplash";
import LandingEntrance from "./components/LandingEntrance";
import LegalPage, { getLegalPageKey } from "./components/LegalPages";
import { AnimatePresence, motion } from "motion/react";
import introVideo from "./assets/v2_watermarked-5050015b-c444-4c01-9d80-a6d7a309a761_processed.mp4";

const AdminUsersPage = lazy(() => import("./components/AdminUsersPage"));
const AdminSurveySetupPage = lazy(() => import("./components/AdminSurveySetupPage"));
const AdminPoliticalSurveySetupPage = lazy(() => import("./components/AdminPoliticalSurveySetupPage"));

type AppState = "entrance" | "video" | "main";

export default function App() {
  const [appState, setAppState] = useState<AppState>("entrance");
  const legalPageKey = typeof window !== "undefined" ? getLegalPageKey(window.location.pathname) : null;

  const pathname = typeof window !== "undefined" ? window.location.pathname.replace(/\/+$/, "") : "";

  if (pathname === "/admin/users") {
    return (
      <Suspense fallback={<main className="min-h-screen bg-background p-8 text-center text-white/60">Loading admin users…</main>}>
        <AdminUsersPage />
      </Suspense>
    );
  }

  if (pathname === "/admin/actions/survey") {
    return (
      <Suspense fallback={<main className="min-h-screen bg-background p-8 text-center text-white/60">Loading survey setup…</main>}>
        <AdminSurveySetupPage />
      </Suspense>
    );
  }

  if (pathname === "/admin/actions/political-survey") {
    return (
      <Suspense fallback={<main className="min-h-screen bg-background p-8 text-center text-white/60">Loading political survey setup…</main>}>
        <AdminPoliticalSurveySetupPage />
      </Suspense>
    );
  }

  if (legalPageKey) {
    return <LegalPage pageKey={legalPageKey} />;
  }

  return (
    <>
      <AnimatePresence mode="wait">
        {appState === "entrance" && (
          <LandingEntrance key="entrance" onEnter={() => setAppState("video")} onSkip={() => setAppState("main")} />
        )}
        
        {appState === "video" && (
          <VideoSplash 
            key="video"
            onComplete={() => setAppState("main")} 
            videoSrc={introVideo} 
          />
        )}
      </AnimatePresence>

      <motion.main 
        initial={{ opacity: 0 }}
        animate={{ opacity: appState === "main" ? 1 : 0 }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        className={`relative min-h-screen bg-background overflow-x-hidden ${appState !== "main" ? "h-screen overflow-hidden" : ""}`}
      >
        <div className={appState === "main" ? "block" : "hidden"}>
          <Navbar />
          <Hero />
          <CommunityProof />
          <Features />
          <SwitchSection />
          <DownloadCTA />
          <FAQSection />
          <Footer />
        </div>

        {/* Ambient Background Glows */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-secondary/10 blur-[100px] rounded-full" />
        </div>
      </motion.main>
    </>
  );
}
