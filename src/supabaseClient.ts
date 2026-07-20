import { createClient } from "@supabase/supabase-js";
import { Profile, Project, Experience, Skill, Message, Certification, Education } from "./types";
import { initialProfile, initialProjects, initialExperiences, initialSkills, initialCertifications, initialEducations } from "./initialData";

// Retrieve environment variables
const env = (import.meta as any).env || {};
const supabaseUrl = (env.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (env.VITE_SUPABASE_ANON_KEY || "").trim();

// Check if credentials are properly configured and are valid URLs
const checkSupabaseConfigured = (): boolean => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  
  const urlLower = supabaseUrl.toLowerCase();
  const keyLower = supabaseAnonKey.toLowerCase();
  
  if (
    urlLower === "" || 
    keyLower === "" ||
    urlLower.includes("your_supabase") || 
    urlLower.includes("your-supabase") || 
    urlLower.includes("placeholder") ||
    urlLower.includes("your-project-url")
  ) {
    return false;
  }
  
  if (
    keyLower.includes("your_supabase") || 
    keyLower.includes("your-supabase") || 
    keyLower.includes("placeholder") || 
    keyLower.includes("your_anon") ||
    keyLower.includes("your-anon-key")
  ) {
    return false;
  }
  
  if (!supabaseUrl.startsWith("http://") && !supabaseUrl.startsWith("https://")) {
    return false;
  }
  
  return true;
};

export let isSupabaseConfigured = checkSupabaseConfigured();

// Initialize real Supabase client only if configured
let supabaseClient = null;
if (isSupabaseConfigured) {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.error("Gagal menginisialisasi Supabase client:", err);
    isSupabaseConfigured = false;
  }
}

export const supabase = supabaseClient;

// ==========================================
// PORTFOLIO DATA SERVICE (HYBRID MODE)
// If Supabase is connected, it syncs with Supabase.
// Otherwise, it reads and writes to LocalStorage.
// ==========================================

// Seed LocalStorage if empty
const seedLocalStorage = () => {
  if (!localStorage.getItem("ilham_profile")) {
    localStorage.setItem("ilham_profile", JSON.stringify(initialProfile));
  } else {
    // Migrate old placeholder avatar to the new professional one matching user's uploaded photo
    try {
      const stored = JSON.parse(localStorage.getItem("ilham_profile") || "{}");
      if (stored && stored.avatar_url && (stored.avatar_url.includes("photo-1507003211169-0a1dd7228f2d") || stored.avatar_url === "")) {
        stored.avatar_url = initialProfile.avatar_url;
        localStorage.setItem("ilham_profile", JSON.stringify(stored));
      }
    } catch (e) {
      console.warn("Gagal memigrasi foto profil lama:", e);
    }
  }
  if (!localStorage.getItem("ilham_projects")) {
    localStorage.setItem("ilham_projects", JSON.stringify(initialProjects));
  }
  if (!localStorage.getItem("ilham_experiences")) {
    localStorage.setItem("ilham_experiences", JSON.stringify(initialExperiences));
  }
  if (!localStorage.getItem("ilham_skills")) {
    localStorage.setItem("ilham_skills", JSON.stringify(initialSkills));
  }
  if (!localStorage.getItem("ilham_certifications")) {
    localStorage.setItem("ilham_certifications", JSON.stringify(initialCertifications));
  }
  if (!localStorage.getItem("ilham_education")) {
    localStorage.setItem("ilham_education", JSON.stringify(initialEducations));
  }
  if (!localStorage.getItem("ilham_messages")) {
    localStorage.setItem("ilham_messages", JSON.stringify([]));
  }
};

seedLocalStorage();

export const portfolioService = {
  // 1. PROFILES
  getProfile: async (): Promise<Profile> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.warn("Supabase profiles select failed, falling back to local storage:", e);
      }
    }
    
    const local = localStorage.getItem("ilham_profile");
    return local ? JSON.parse(local) : initialProfile;
  },

  updateProfile: async (profile: Profile): Promise<Profile> => {
    if (isSupabaseConfigured && supabase) {
      try {
        // Since we only have 1 profile record, we can upsert
        const { data, error } = await supabase
          .from("profiles")
          .upsert({ id: "00000000-0000-0000-0000-000000000000", ...profile })
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase profiles upsert failed:", e);
      }
    }

    localStorage.setItem("ilham_profile", JSON.stringify(profile));
    return profile;
  },

  // 2. PROJECTS
  getProjects: async (): Promise<Project[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase projects select failed, falling back to local storage:", e);
      }
    }

    const local = localStorage.getItem("ilham_projects");
    return local ? JSON.parse(local) : initialProjects;
  },

  addProject: async (project: Omit<Project, "id">): Promise<Project> => {
    const newProject: Project = {
      ...project,
      id: "proj-" + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("projects")
          .insert([project])
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase project insert failed:", e);
      }
    }

    const current = JSON.parse(localStorage.getItem("ilham_projects") || "[]");
    const updated = [newProject, ...current];
    localStorage.setItem("ilham_projects", JSON.stringify(updated));
    return newProject;
  },

  updateProject: async (project: Project): Promise<Project> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("projects")
          .update(project)
          .eq("id", project.id)
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase project update failed:", e);
      }
    }

    const current: Project[] = JSON.parse(localStorage.getItem("ilham_projects") || "[]");
    const updated = current.map((p) => (p.id === project.id ? project : p));
    localStorage.setItem("ilham_projects", JSON.stringify(updated));
    return project;
  },

  deleteProject: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("projects")
          .delete()
          .eq("id", id);
        if (error) throw error;
        return true;
      } catch (e) {
        console.error("Supabase project delete failed:", e);
      }
    }

    const current: Project[] = JSON.parse(localStorage.getItem("ilham_projects") || "[]");
    const updated = current.filter((p) => p.id !== id);
    localStorage.setItem("ilham_projects", JSON.stringify(updated));
    return true;
  },

  // 3. EXPERIENCES
  getExperiences: async (): Promise<Experience[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("experiences")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase experiences select failed:", e);
      }
    }

    const local = localStorage.getItem("ilham_experiences");
    return local ? JSON.parse(local) : initialExperiences;
  },

  addExperience: async (exp: Omit<Experience, "id">): Promise<Experience> => {
    const newExp: Experience = {
      ...exp,
      id: "exp-" + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("experiences")
          .insert([exp])
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase experience insert failed:", e);
      }
    }

    const current = JSON.parse(localStorage.getItem("ilham_experiences") || "[]");
    const updated = [newExp, ...current];
    localStorage.setItem("ilham_experiences", JSON.stringify(updated));
    return newExp;
  },

  updateExperience: async (exp: Experience): Promise<Experience> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("experiences")
          .update(exp)
          .eq("id", exp.id)
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase experience update failed:", e);
      }
    }

    const current: Experience[] = JSON.parse(localStorage.getItem("ilham_experiences") || "[]");
    const updated = current.map((e) => (e.id === exp.id ? exp : e));
    localStorage.setItem("ilham_experiences", JSON.stringify(updated));
    return exp;
  },

  deleteExperience: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("experiences")
          .delete()
          .eq("id", id);
        if (error) throw error;
        return true;
      } catch (e) {
        console.error("Supabase experience delete failed:", e);
      }
    }

    const current: Experience[] = JSON.parse(localStorage.getItem("ilham_experiences") || "[]");
    const updated = current.filter((e) => e.id !== id);
    localStorage.setItem("ilham_experiences", JSON.stringify(updated));
    return true;
  },

  // 4. SKILLS
  getSkills: async (): Promise<Skill[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("skills")
          .select("*")
          .order("created_at", { ascending: true });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase skills select failed:", e);
      }
    }

    const local = localStorage.getItem("ilham_skills");
    return local ? JSON.parse(local) : initialSkills;
  },

  addSkill: async (skill: Omit<Skill, "id">): Promise<Skill> => {
    const newSkill: Skill = {
      ...skill,
      id: "sk-" + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("skills")
          .insert([skill])
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase skill insert failed:", e);
      }
    }

    const current = JSON.parse(localStorage.getItem("ilham_skills") || "[]");
    const updated = [...current, newSkill];
    localStorage.setItem("ilham_skills", JSON.stringify(updated));
    return newSkill;
  },

  updateSkill: async (skill: Skill): Promise<Skill> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("skills")
          .update(skill)
          .eq("id", skill.id)
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase skill update failed:", e);
      }
    }

    const current: Skill[] = JSON.parse(localStorage.getItem("ilham_skills") || "[]");
    const updated = current.map((s) => (s.id === skill.id ? skill : s));
    localStorage.setItem("ilham_skills", JSON.stringify(updated));
    return skill;
  },

  deleteSkill: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("skills")
          .delete()
          .eq("id", id);
        if (error) throw error;
        return true;
      } catch (e) {
        console.error("Supabase skill delete failed:", e);
      }
    }

    const current: Skill[] = JSON.parse(localStorage.getItem("ilham_skills") || "[]");
    const updated = current.filter((s) => s.id !== id);
    localStorage.setItem("ilham_skills", JSON.stringify(updated));
    return true;
  },

  // 4.5. CERTIFICATIONS
  getCertifications: async (): Promise<Certification[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("certifications")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase certifications select failed, falling back to local storage:", e);
      }
    }

    const local = localStorage.getItem("ilham_certifications");
    return local ? JSON.parse(local) : initialCertifications;
  },

  addCertification: async (cert: Omit<Certification, "id">): Promise<Certification> => {
    const newCert: Certification = {
      ...cert,
      id: "cert-" + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("certifications")
          .insert([cert])
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase certification insert failed:", e);
      }
    }

    const current = JSON.parse(localStorage.getItem("ilham_certifications") || "[]");
    const updated = [newCert, ...current];
    localStorage.setItem("ilham_certifications", JSON.stringify(updated));
    return newCert;
  },

  updateCertification: async (cert: Certification): Promise<Certification> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("certifications")
          .update(cert)
          .eq("id", cert.id)
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase certification update failed:", e);
      }
    }

    const current: Certification[] = JSON.parse(localStorage.getItem("ilham_certifications") || "[]");
    const updated = current.map((c) => (c.id === cert.id ? cert : c));
    localStorage.setItem("ilham_certifications", JSON.stringify(updated));
    return cert;
  },

  deleteCertification: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("certifications")
          .delete()
          .eq("id", id);
        if (error) throw error;
        return true;
      } catch (e) {
        console.error("Supabase certification delete failed:", e);
      }
    }

    const current: Certification[] = JSON.parse(localStorage.getItem("ilham_certifications") || "[]");
    const updated = current.filter((c) => c.id !== id);
    localStorage.setItem("ilham_certifications", JSON.stringify(updated));
    return true;
  },

  // 4.6. EDUCATION
  getEducations: async (): Promise<Education[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("educations")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase educations select failed, falling back to local storage:", e);
      }
    }

    const local = localStorage.getItem("ilham_education");
    return local ? JSON.parse(local) : initialEducations;
  },

  addEducation: async (edu: Omit<Education, "id">): Promise<Education> => {
    const newEdu: Education = {
      ...edu,
      id: "edu-" + Math.random().toString(36).substring(2, 9)
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("educations")
          .insert([edu])
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase education insert failed:", e);
      }
    }

    const current = JSON.parse(localStorage.getItem("ilham_education") || "[]");
    const updated = [newEdu, ...current];
    localStorage.setItem("ilham_education", JSON.stringify(updated));
    return newEdu;
  },

  updateEducation: async (edu: Education): Promise<Education> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("educations")
          .update(edu)
          .eq("id", edu.id)
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase education update failed:", e);
      }
    }

    const current: Education[] = JSON.parse(localStorage.getItem("ilham_education") || "[]");
    const updated = current.map((e) => (e.id === edu.id ? edu : e));
    localStorage.setItem("ilham_education", JSON.stringify(updated));
    return edu;
  },

  deleteEducation: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("educations")
          .delete()
          .eq("id", id);
        if (error) throw error;
        return true;
      } catch (e) {
        console.error("Supabase education delete failed:", e);
      }
    }

    const current: Education[] = JSON.parse(localStorage.getItem("ilham_education") || "[]");
    const updated = current.filter((e) => e.id !== id);
    localStorage.setItem("ilham_education", JSON.stringify(updated));
    return true;
  },

  // 5. MESSAGES (CONTACT)
  getMessages: async (): Promise<Message[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("messages")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.warn("Supabase messages select failed:", e);
      }
    }

    const local = localStorage.getItem("ilham_messages");
    return local ? JSON.parse(local) : [];
  },

  sendMessage: async (msg: Omit<Message, "id" | "created_at">): Promise<Message> => {
    const newMsg: Message = {
      ...msg,
      id: "msg-" + Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("messages")
          .insert([msg])
          .select()
          .single();
        if (error) throw error;
        if (data) return data;
      } catch (e) {
        console.error("Supabase message insert failed:", e);
      }
    }

    const current = JSON.parse(localStorage.getItem("ilham_messages") || "[]");
    const updated = [newMsg, ...current];
    localStorage.setItem("ilham_messages", JSON.stringify(updated));
    return newMsg;
  },

  deleteMessage: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("messages")
          .delete()
          .eq("id", id);
        if (error) throw error;
        return true;
      } catch (e) {
        console.error("Supabase message delete failed:", e);
      }
    }

    const current: Message[] = JSON.parse(localStorage.getItem("ilham_messages") || "[]");
    const updated = current.filter((m) => m.id !== id);
    localStorage.setItem("ilham_messages", JSON.stringify(updated));
    return true;
  },

  // 6. IMAGE UPLOAD TO STORAGE BUCKET
  // Uploads base64 or File directly to Supabase Storage.
  // If not configured, converts to local DataURL for representation in localStorage.
  uploadImage: async (file: File | string, fileName: string): Promise<string> => {
    const cleanFileName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    
    if (isSupabaseConfigured && supabase) {
      try {
        let fileBody: any;
        if (typeof file === "string") {
          // base64 to Blob conversion
          const base64Data = file.split(",")[1] || file;
          const mimeMatch = file.match(/data:([^;]+);/);
          const contentType = mimeMatch ? mimeMatch[1] : "image/png";
          const sliceSize = 1024;
          const byteCharacters = atob(base64Data);
          const byteArrays = [];
          
          for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            const slice = byteCharacters.slice(offset, offset + sliceSize);
            const byteNumbers = new Array(slice.length);
            for (let i = 0; i < slice.length; i++) {
              byteNumbers[i] = slice.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
          }
          fileBody = new Blob(byteArrays, { type: contentType });
        } else {
          fileBody = file;
        }

        const { data, error } = await supabase.storage
          .from("portfolio-images")
          .upload(cleanFileName, fileBody, {
            cacheControl: "3600",
            upsert: false
          });

        if (error) throw error;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from("portfolio-images")
          .getPublicUrl(cleanFileName);

        return publicUrl;
      } catch (e) {
        console.error("Supabase image upload failed, returning fallback placeholder:", e);
        // Fallback to picsum or base64
        if (typeof file === "string") return file;
      }
    }

    // In local development mode, if it's a File, convert it to local base64/DataURL so it persists in state
    if (file instanceof File) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    }

    return file; // Already base64 string
  },

  // 7. SEED DATA TO SUPABASE
  // Populates an empty Supabase database with initial seed data
  seedSupabaseData: async (customUserId?: string): Promise<boolean> => {
    if (!isSupabaseConfigured || !supabase) return false;
    try {
      let finalUserId = customUserId;
      if (!finalUserId) {
        const { data: { user } } = await supabase.auth.getUser();
        finalUserId = user?.id;
      }
      if (!finalUserId) {
        throw new Error("Tidak ada pengguna terautentikasi untuk seeding data profile.");
      }

      console.log("Seeding profile with ID:", finalUserId);
      // Upsert profile
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: finalUserId,
          name: initialProfile.name,
          title: initialProfile.title,
          bio: initialProfile.bio,
          bio_expanded: initialProfile.bio_expanded,
          email: initialProfile.email,
          phone: initialProfile.phone,
          location: initialProfile.location,
          avatar_url: initialProfile.avatar_url,
          linkedin: initialProfile.linkedin,
          github: initialProfile.github
        });
      
      if (profileError) {
        console.error("Gagal melakukan seeding profil:", profileError);
        throw profileError;
      }

      // Check projects count, if 0, seed projects
      const { data: currentProjects } = await supabase.from("projects").select("id").limit(1);
      if (!currentProjects || currentProjects.length === 0) {
        const projectsToInsert = initialProjects.map(({ id, ...p }) => p);
        const { error: projError } = await supabase.from("projects").insert(projectsToInsert);
        if (projError) console.error("Gagal melakukan seeding projects:", projError);
      }

      // Check experiences count, if 0, seed experiences
      const { data: currentExp } = await supabase.from("experiences").select("id").limit(1);
      if (!currentExp || currentExp.length === 0) {
        const expToInsert = initialExperiences.map(({ id, ...e }) => e);
        const { error: expError } = await supabase.from("experiences").insert(expToInsert);
        if (expError) console.error("Gagal melakukan seeding experiences:", expError);
      }

      // Check skills count, if 0, seed skills
      const { data: currentSkills } = await supabase.from("skills").select("id").limit(1);
      if (!currentSkills || currentSkills.length === 0) {
        const skillsToInsert = initialSkills.map(({ id, ...s }) => s);
        const { error: skillError } = await supabase.from("skills").insert(skillsToInsert);
        if (skillError) console.error("Gagal melakukan seeding skills:", skillError);
      }

      // Check certifications count, if 0, seed certifications
      try {
        const { data: currentCerts } = await supabase.from("certifications").select("id").limit(1);
        if (!currentCerts || currentCerts.length === 0) {
          const certsToInsert = initialCertifications.map(({ id, ...c }) => c);
          const { error: certError } = await supabase.from("certifications").insert(certsToInsert);
          if (certError) console.error("Gagal melakukan seeding certifications:", certError);
        }
      } catch (certTableErr) {
        console.warn("Tabel certifications mungkin belum dibuat di Supabase:", certTableErr);
      }

      // Check educations count, if 0, seed educations
      try {
        const { data: currentEdus } = await supabase.from("educations").select("id").limit(1);
        if (!currentEdus || currentEdus.length === 0) {
          const edusToInsert = initialEducations.map(({ id, ...e }) => e);
          const { error: eduError } = await supabase.from("educations").insert(edusToInsert);
          if (eduError) console.error("Gagal melakukan seeding educations:", eduError);
        }
      } catch (eduTableErr) {
        console.warn("Tabel educations mungkin belum dibuat di Supabase:", eduTableErr);
      }

      return true;
    } catch (e) {
      console.error("Gagal melakukan inisialisasi data:", e);
      throw e;
    }
  }
};
export default portfolioService;
