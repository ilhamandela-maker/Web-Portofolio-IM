import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import ProjectsSection from "./components/ProjectsSection";
import ExperienceSection from "./components/ExperienceSection";
import SkillsSection from "./components/SkillsSection";
import ContactSection from "./components/ContactSection";
import AIAssistant from "./components/AIAssistant";
import Dashboard from "./components/Dashboard";
import AdminLoginModal from "./components/AdminLoginModal";
import AccountSettingsModal from "./components/AccountSettingsModal";
import { Profile, Project, Experience, Skill, Certification, Education } from "./types";
import { portfolioService, supabase, isSupabaseConfigured } from "./supabaseClient";
import { BrainCircuit, Loader2 } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Core portfolio state
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);

  useEffect(() => {
    // Check if admin is already logged in from a previous session
    const loggedIn = localStorage.getItem("ilham_admin_session") === "true";
    setIsAdminLoggedIn(loggedIn);

    // Listen to Supabase Auth changes if configured
    let authSubscription: any = null;
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setIsAdminLoggedIn(true);
          localStorage.setItem("ilham_admin_session", "true");
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (session) {
          setIsAdminLoggedIn(true);
          localStorage.setItem("ilham_admin_session", "true");
        } else {
          setIsAdminLoggedIn(false);
          localStorage.removeItem("ilham_admin_session");
        }
      });
      authSubscription = subscription;
    }

    // Load initial data from Hybrid Portfolio Service
    const fetchPortfolioData = async () => {
      try {
        setIsLoading(true);
        const [profData, projData, expData, skillData, certData, eduData] = await Promise.all([
          portfolioService.getProfile(),
          portfolioService.getProjects(),
          portfolioService.getExperiences(),
          portfolioService.getSkills(),
          portfolioService.getCertifications(),
          portfolioService.getEducations()
        ]);

        setProfile(profData);
        setProjects(projData);
        setExperiences(expData);
        setSkills(skillData);
        setCertifications(certData);
        setEducations(eduData);
      } catch (error) {
        console.error("Gagal memuat data portofolio:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPortfolioData();

    return () => {
      if (authSubscription) {
        authSubscription.unsubscribe();
      }
    };
  }, []);

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    localStorage.setItem("ilham_admin_session", "true");
    setActiveTab("dashboard");
  };

  const handleAdminLogout = async () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem("ilham_admin_session");
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setActiveTab("home");
  };

  if (isLoading || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 space-y-4">
        <div className="p-3 bg-corporate-50 border border-corporate-100 rounded-2xl text-corporate-600 animate-bounce">
          <BrainCircuit className="h-10 w-10" />
        </div>
        <div className="flex items-center space-x-2 text-slate-500 font-sans font-medium text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-corporate-600" />
          <span>Memuat data portofolio Ilham Maulana...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 relative font-sans text-slate-800">
      
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAdminLoggedIn={isAdminLoggedIn}
        onLogout={handleAdminLogout}
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      {/* Main Container Layout */}
      <main className="flex-grow">
        {activeTab === "home" && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <HeroSection
              profile={profile}
              onNavigateToContact={() => setActiveTab("contact")}
              onNavigateToProjects={() => setActiveTab("projects")}
            />
            <SkillsSection skills={skills} certifications={certifications} />
          </div>
        )}

        {activeTab === "projects" && (
          <div className="animate-in fade-in duration-300">
            <ProjectsSection projects={projects} />
          </div>
        )}

        {activeTab === "experience" && (
          <div className="animate-in fade-in duration-300">
            <ExperienceSection experiences={experiences} educations={educations} />
          </div>
        )}

        {activeTab === "contact" && (
          <div className="animate-in fade-in duration-300">
            <ContactSection profile={profile} />
          </div>
        )}

        {activeTab === "dashboard" && isAdminLoggedIn && (
          <div className="animate-in fade-in duration-300">
            <Dashboard
              profile={profile}
              onUpdateProfile={setProfile}
              projects={projects}
              onUpdateProjects={setProjects}
              experiences={experiences}
              onUpdateExperiences={setExperiences}
              skills={skills}
              onUpdateSkills={setSkills}
              certifications={certifications}
              onUpdateCertifications={setCertifications}
              educations={educations}
              onUpdateEducations={setEducations}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-slate-800 rounded text-corporate-400">
              <BrainCircuit className="h-4 w-4" />
            </div>
            <span className="font-display font-bold text-slate-200">Ilham Maulana Portofolio</span>
          </div>
          <div className="text-center md:text-right space-y-1">
            <p>&copy; {new Date().getFullYear()} Ilham Maulana. All rights reserved.</p>
            <p className="text-[10px] text-slate-500 font-mono">
              Designed with React, Tailwind CSS, Gemini SDK & Supabase Hybrid Integration
            </p>
          </div>
        </div>
      </footer>

      {/* Expandable/Floating AI Assistant (Available on all guest-facing tabs) */}
      {activeTab !== "dashboard" && <AIAssistant />}

      {/* Admin Login Popup */}
      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Account Settings Popup */}
      <AccountSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

    </div>
  );
}
