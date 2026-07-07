import React, { useState, useEffect, useRef } from "react";
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Sparkles, 
  TrendingUp, 
  Coins, 
  ChevronRight, 
  Menu, 
  X, 
  FileText, 
  Check, 
  Trash2, 
  Lock, 
  Settings, 
  AlertCircle, 
  Calendar, 
  Users, 
  Hammer, 
  Eye,
  MapPin,
  ExternalLink,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ServiceType, Inquiry, PropertyShowcase } from "./types";
import { propertyShowcases } from "./propertyData";

export default function App() {
  // Navigation states
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [selectedServices, setSelectedServices] = useState<ServiceType[]>([]);
  const [budget, setBudget] = useState("€250,000 - €500,000");
  const [message, setMessage] = useState("");
  
  // Submission & Loader state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submittedBrief, setSubmittedBrief] = useState<Inquiry | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  // Agent Portal States
  const [showAgentPortal, setShowAgentPortal] = useState(false);
  const [agentAuthenticated, setAgentAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  // Loading quotes during AI consultation drafting
  const loadingSteps = [
    "Transmitting secure client investment parameters...",
    "Analyzing Mediterranean off-market opportunities...",
    "Consulting Casa Beni-Snassen historical asset registry...",
    "Formulating optimal value-add renovation strategy...",
    "Assembling bespoke investment brief with Casa Beni-Snassen Board...",
    "Generating customized strategic real estate roadmap..."
  ];

  // Fetch inquiries for Agent Portal
  const fetchInquiries = async () => {
    try {
      const res = await fetch("/api/inquiries");
      if (res.ok) {
        const data = await res.json();
        setInquiries(data);
      }
    } catch (err) {
      console.error("Failed to load inquiries:", err);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  // Sync section scroll with active section in nav
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "services", "whyus", "contact"];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle section smooth scroll
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Service selection toggle
  const toggleService = (service: ServiceType) => {
    if (selectedServices.includes(service)) {
      setSelectedServices(selectedServices.filter((s) => s !== service));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  // Submit consultation form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || selectedServices.length === 0) {
      alert("Please provide your name, email, and choose at least one service.");
      return;
    }

    setIsSubmitting(true);
    setLoadingStep(0);

    // Dynamic loading steps simulation
    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1500);

    try {
      const payload = {
        name,
        email,
        phone,
        whatsapp,
        services: selectedServices,
        budget,
        message
      };

      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      clearInterval(interval);

      if (res.ok) {
        const data = await res.json();
        setSubmittedBrief(data);
        setSubmissionSuccess(true);
        // Refresh leads database on server
        fetchInquiries();
        // Clear form
        setName("");
        setEmail("");
        setPhone("");
        setWhatsapp("");
        setSelectedServices([]);
        setMessage("");
      } else {
        alert("Failed to submit inquiry. Please try again.");
      }
    } catch (err) {
      clearInterval(interval);
      console.error(err);
      alert("A network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Agent Login Handle
  const handleAgentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Use passcode "casa" or "yasser"
    if (passcode.toLowerCase() === "casa" || passcode.toLowerCase() === "yasser") {
      setAgentAuthenticated(true);
      setPasscodeError(false);
      fetchInquiries();
    } else {
      setPasscodeError(true);
    }
  };

  // Update Inquiry Status on server
  const handleStatusUpdate = async (id: string, newStatus: "pending" | "contacted" | "completed") => {
    setStatusUpdatingId(id);
    try {
      const res = await fetch(`/api/inquiries/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        const updatedInquiry = await res.json();
        setInquiries(inquiries.map((inq) => inq.id === id ? updatedInquiry : inq));
        if (selectedInquiry?.id === id) {
          setSelectedInquiry(updatedInquiry);
        }
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // Helper: Format service label
  const getServiceLabel = (service: ServiceType) => {
    switch (service) {
      case ServiceType.INVESTING: return "Investment Strategy";
      case ServiceType.BUYING: return "Sourcing & Buying";
      case ServiceType.SELLING: return "Property Selling";
      case ServiceType.RENOVATING: return "Property Renovations";
    }
  };

  // Simple Markdown to HTML parser for AI briefing
  const renderMarkdown = (text: string | undefined) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, i) => {
      // Headers
      if (line.startsWith("# ")) {
        return (
          <h1 key={i} className="text-2xl md:text-3xl font-serif-luxury font-bold text-stone-900 mt-6 mb-4 border-b pb-2 border-stone-200">
            {line.replace("# ", "")}
          </h1>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h2 key={i} className="text-lg md:text-xl font-serif-luxury font-bold text-stone-900 mt-5 mb-2">
            {line.replace("## ", "")}
          </h2>
        );
      }
      if (line.startsWith("### ")) {
        return (
          <h3 key={i} className="text-base md:text-lg font-serif-luxury font-semibold text-gold-600 mt-4 mb-2">
            {line.replace("### ", "")}
          </h3>
        );
      }
      // Lists
      if (line.trim().startsWith("- ")) {
        return (
          <li key={i} className="ml-6 list-disc text-stone-600 mb-2 leading-relaxed text-sm md:text-base">
            {parseInlineMarkdown(line.replace(/^- /, ""))}
          </li>
        );
      }
      // Line break empty line
      if (line.trim() === "") {
        return <div key={i} className="h-2" />;
      }
      // Standard Paragraph
      return (
        <p key={i} className="text-stone-600 leading-relaxed text-sm md:text-base mb-3">
          {parseInlineMarkdown(line)}
        </p>
      );
    });
  };

  const parseInlineMarkdown = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="font-semibold text-stone-900">{part}</strong>;
      }
      return part;
    });
  };

  // Precompute mailto and wa.me links to avoid complex syntax inside JSX
  const getAgentWhatsAppLink = (inq: Inquiry) => {
    const num = inq.whatsapp || inq.phone || "";
    const cleanNum = num.replace(/\+/g, "").replace(/\s/g, "");
    const message = `Hi ${inq.name}, this is Yasser from Casa Beni-Snassen. Thank you for contacting our real estate advisory. We received your inquiry for a budget of ${inq.budget}. I have your custom Strategy Brief here. Let's coordinate!`;
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
  };

  const getAgentEmailLink = (inq: Inquiry) => {
    const subject = "Casa Beni-Snassen Real Estate Investment Advisory";
    const servicesStr = inq.services.map(s => getServiceLabel(s)).join(', ');
    const body = `Dear ${inq.name},\n\nThank you for reaching out to Casa Beni-Snassen regarding our ${servicesStr} services.\n\nWe have received your submission and are pleased to begin reviewing our off-market opportunities matching your budget of ${inq.budget}.\n\nI will call or message your WhatsApp shortly to schedule our consultation call.\n\nBest regards,\n\nYasser\nCasa Beni-Snassen Advisory`;
    return `mailto:${inq.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const getWhatsAppCleanNumber = (inq: Inquiry) => {
    const num = inq.whatsapp || inq.phone || "";
    return num.replace(/\+/g, "").replace(/\s/g, "");
  };

  return (
    <div className="min-h-screen bg-sand-50 text-brand-900 selection:bg-gold-100 selection:text-gold-700">
      
      {/* Dynamic Announcement Banner */}
      <div className="bg-brand-950 text-gold-100 text-xs py-2 px-4 text-center tracking-widest uppercase font-mono border-b border-gold-600/20">
        Real Estate Investment advisory • Spain & Mediterranean Corridor • Sourcing & Renovations
      </div>

      {/* Panoramic Real Estate Canopy Banner in the Header of the Site */}
      <div className="relative w-full h-[180px] sm:h-[220px] md:h-[260px] overflow-hidden border-b border-gold-600/20 shadow-inner">
        <img 
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1900&q=80" 
          alt="Casa Beni-Snassen Mediterranean Estate" 
          className="w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        {/* Elegant translucent dark-tinted overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-950/70 to-transparent"></div>
        
        {/* Banner content */}
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gold-600 text-brand-950 font-mono text-[9px] uppercase tracking-widest rounded-sm font-semibold max-w-max">
            Sourcing Channel
          </div>
          <h2 className="font-serif-elegant text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Casa Beni-Snassen
          </h2>
          <p className="text-gold-200 text-xs md:text-sm tracking-wide font-sans max-w-lg leading-relaxed font-light">
            Sourcing, buying, selling, and executing architectural renovations for villas and high-yield properties in Spain.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1.5 text-[10px] md:text-xs font-mono text-stone-300">
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-gold-500" /> casabenisnassen@gmail.com
            </span>
            <span className="hidden sm:inline text-gold-600">•</span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-gold-500" /> +34 613 840 008
            </span>
            <span className="hidden sm:inline text-gold-600">•</span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-gold-500" /> +34 604 330 783
            </span>
          </div>
        </div>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-sand-50/90 backdrop-blur-md border-b border-sand-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Branding Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollToSection("home")}>
              <div className="w-10 h-10 rounded bg-brand-950 flex items-center justify-center border border-gold-500">
                <span className="font-serif-luxury text-gold-200 font-bold text-lg">C</span>
                <span className="font-serif-luxury text-gold-500 font-bold text-sm -ml-0.5">B</span>
              </div>
              <div>
                <h1 className="font-serif-luxury font-bold tracking-tight text-xl leading-none text-brand-950">
                  Casa Beni-Snassen
                </h1>
                <p className="text-[10px] tracking-widest font-mono text-gold-600 uppercase mt-1">
                  Investment Agency
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => scrollToSection("home")}
                className={`text-xs font-semibold tracking-widest transition-all uppercase ${activeSection === "home" ? "text-gold-600 font-bold" : "text-brand-800/70 hover:text-brand-950"}`}
              >
                Home
              </button>
              <button 
                onClick={() => scrollToSection("services")}
                className={`text-xs font-semibold tracking-widest transition-all uppercase ${activeSection === "services" ? "text-gold-600 font-bold" : "text-brand-800/70 hover:text-brand-950"}`}
              >
                Services
              </button>
              <button 
                onClick={() => scrollToSection("whyus")}
                className={`text-xs font-semibold tracking-widest transition-all uppercase ${activeSection === "whyus" ? "text-gold-600 font-bold" : "text-brand-800/70 hover:text-brand-950"}`}
              >
                Why Us
              </button>
              <button 
                onClick={() => scrollToSection("contact")}
                className="bg-brand-950 text-gold-50 text-xs font-bold tracking-wider hover:bg-gold-600 hover:text-brand-950 transition-all duration-300 px-5 py-2.5 rounded uppercase border border-gold-500/20"
              >
                Consult Us
              </button>

              {/* Quick Admin Access (subtle key icon) */}
              <button 
                onClick={() => {
                  setShowAgentPortal(!showAgentPortal);
                  if (!showAgentPortal) {
                    scrollToSection("agent-workspace-anchor");
                  }
                }}
                title="Agent Dashboard"
                className={`p-2 rounded-full border transition-all ${showAgentPortal ? "bg-gold-500 border-gold-600 text-stone-950" : "border-sand-200 text-brand-800/40 hover:text-brand-950 hover:border-sand-300"}`}
              >
                <Settings className="w-4 h-4" />
              </button>
            </nav>

            {/* Mobile Hamburger Button */}
            <div className="flex items-center gap-3 md:hidden">
              <button 
                onClick={() => setShowAgentPortal(!showAgentPortal)}
                className={`p-1.5 rounded-full border transition-all ${showAgentPortal ? "bg-gold-500 text-stone-950" : "border-stone-200 text-stone-400"}`}
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-stone-800 hover:text-gold-600 transition-colors"
                id="mobile-menu-toggle"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-stone-200 bg-[#FAF9F6] overflow-hidden"
            >
              <div className="px-4 pt-4 pb-6 space-y-3 flex flex-col">
                <button 
                  onClick={() => scrollToSection("home")}
                  className="text-left text-base font-medium tracking-wide py-2 text-stone-700 hover:text-gold-600 uppercase border-b border-stone-100"
                >
                  Home
                </button>
                <button 
                  onClick={() => scrollToSection("services")}
                  className="text-left text-base font-medium tracking-wide py-2 text-stone-700 hover:text-gold-600 uppercase border-b border-stone-100"
                >
                  Services
                </button>
                <button 
                  onClick={() => scrollToSection("whyus")}
                  className="text-left text-base font-medium tracking-wide py-2 text-stone-700 hover:text-gold-600 uppercase border-b border-stone-100"
                >
                  Why Us
                </button>
                <button 
                  onClick={() => scrollToSection("contact")}
                  className="bg-stone-900 text-[#FAF9F6] text-xs font-semibold tracking-wider text-center py-3 rounded uppercase border border-gold-500/20"
                >
                  Request Consultation
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section id="home" className="relative py-24 md:py-36 overflow-hidden border-b border-stone-200/60 bg-brand-950">
        {/* Background Image with elegant overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1900&q=80" 
            alt="Beni-Snassen Mediterranean Architecture Background" 
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          {/* Elegant dark gradient overlay for optimal readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-950/85 to-brand-950/60"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold-600/10 border border-gold-500/30 rounded-full text-gold-200 font-mono text-[10px] uppercase tracking-widest backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              Exclusive Real Estate Advisory
            </div>
            
            <h2 className="font-serif-elegant text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]">
              Specialized Investment &amp; Renovations in <span className="font-serif italic text-gold-400">Spain &amp; the Mediterranean</span>
            </h2>
            
            <p className="text-stone-300 text-base sm:text-lg leading-relaxed max-w-xl font-light">
              Casa Beni-Snassen is an investment agency. We coordinate off-market asset sourcing, professional buying and selling advisory, and stunning turn-key renovations to maximize property values and ensure enduring structural elegance.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button 
                onClick={() => scrollToSection("contact")}
                className="bg-gold-500 text-brand-950 px-8 py-4 rounded font-bold text-sm uppercase tracking-wider hover:bg-gold-600 transition-all duration-300 text-center flex items-center justify-center gap-2 shadow-lg shadow-gold-500/20"
              >
                Consultation Form
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => scrollToSection("services")}
                className="bg-white/10 backdrop-blur-sm text-white border border-white/20 px-8 py-4 rounded font-semibold text-sm uppercase tracking-wider hover:bg-white/20 hover:border-white/30 transition-all text-center"
              >
                Our Core Services
              </button>
            </div>

            {/* Mini Highlights */}
            <div className="pt-8 border-t border-white/10 grid grid-cols-3 gap-4 max-w-md">
              <div>
                <p className="font-serif-elegant text-2xl font-bold text-white">100%</p>
                <p className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Off-Market Sourcing</p>
              </div>
              <div>
                <p className="font-serif-elegant text-2xl font-bold text-white">Expert</p>
                <p className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Architectural Teams</p>
              </div>
              <div>
                <p className="font-serif-elegant text-2xl font-bold text-white">Tailored</p>
                <p className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">AI Portfolio Brief</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE SERVICES SECTION */}
      <section id="services" className="py-16 md:py-24 bg-sand-50 border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-mono uppercase tracking-widest text-gold-600 font-semibold">Property Solutions</span>
            <h3 className="font-serif-elegant text-3xl md:text-4xl font-bold text-stone-950">
              Our Comprehensive Services
            </h3>
            <p className="text-stone-600 text-sm md:text-base">
              At Casa Beni-Snassen, we operate as your dedicated property partner. We cover the entire investment lifecycle, ensuring legal protection, financial optimization, and exceptional structural quality.
            </p>
          </div>

          {/* 2x2 Grid of Services */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            
            {/* Service 1: Investing */}
            <div className="bg-white p-8 rounded border border-stone-200 shadow-sm space-y-4 hover:border-gold-500 transition-colors">
              <div className="w-12 h-12 bg-gold-50 border border-gold-200 rounded flex items-center justify-center text-gold-600">
                <Coins className="w-6 h-6" />
              </div>
              <h4 className="font-serif-elegant text-xl font-bold text-stone-950">Real Estate Investing</h4>
              <p className="text-stone-600 text-sm leading-relaxed">
                Unlock high-yielding strategies tailored to your financial objectives. We specialize in buy-to-rent modeling, fractional real estate syndications, and long-term capital preservation.
              </p>
              <ul className="space-y-2 pt-2">
                {["In-depth yield & IRR analysis", "Off-market portfolio modeling", "Local tax optimization consultancy", "Secured passive income strategies"].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-stone-600">
                    <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Service 2: Sourcing & Buying */}
            <div className="bg-white p-8 rounded border border-stone-200 shadow-sm space-y-4 hover:border-gold-500 transition-colors">
              <div className="w-12 h-12 bg-gold-50 border border-gold-200 rounded flex items-center justify-center text-gold-600">
                <Building2 className="w-6 h-6" />
              </div>
              <h4 className="font-serif-elegant text-xl font-bold text-stone-950">Discreet Buying &amp; Sourcing</h4>
              <p className="text-stone-600 text-sm leading-relaxed">
                Secure the perfect residence, historic estate, or beachfront apartment. Our extensive relationships with local landowners allow us to find prime properties that are never publicized on conventional web portals.
              </p>
              <ul className="space-y-2 pt-2">
                {["Exclusive off-market buyer representation", "Thorough structural & environmental checks", "Comprehensive legal & deed diligence", "Strategic price negotiation and secure escrow"].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-stone-600">
                    <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Service 3: Selling */}
            <div className="bg-white p-8 rounded border border-stone-200 shadow-sm space-y-4 hover:border-gold-500 transition-colors">
              <div className="w-12 h-12 bg-gold-50 border border-gold-200 rounded flex items-center justify-center text-gold-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h4 className="font-serif-elegant text-xl font-bold text-stone-950">Selling &amp; Marketing</h4>
              <p className="text-stone-600 text-sm leading-relaxed">
                Position your property for maximum value. We create custom narratives, professional architectural shoots, and secure entry into investor circles to execute rapid transactions.
              </p>
              <ul className="space-y-2 pt-2">
                {["Custom property cinematic media production", "Private invitation-only broker showcases", "Direct exposure to international family office funds", "Turn-key transaction management"].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-stone-600">
                    <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Service 4: Renovating */}
            <div className="bg-white p-8 rounded border border-stone-200 shadow-sm space-y-4 hover:border-gold-500 transition-colors">
              <div className="w-12 h-12 bg-gold-50 border border-gold-200 rounded flex items-center justify-center text-gold-600">
                <Hammer className="w-6 h-6" />
              </div>
              <h4 className="font-serif-elegant text-xl font-bold text-stone-950">Property Renovations</h4>
              <p className="text-stone-600 text-sm leading-relaxed">
                Transform any villa, classic townhouse, or farmhouse. Our internal architecture and builder teams execute high-quality remodels, marrying traditional design heritages with modern materials.
              </p>
              <ul className="space-y-2 pt-2">
                {["Complete turn-key spatial & layout remodeling", "Artistic architectural and interior design", "High-quality organic materials (stonework, hardwoods)", "Sustainable eco-friendly utility integrations"].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-stone-600">
                    <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* WHY US SECTION */}
      <section id="whyus" className="py-16 md:py-24 bg-stone-900 text-[#FAF9F6] overflow-hidden relative">
        {/* Background Subtle Graphic Accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-600/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold-600/5 rounded-full blur-3xl -ml-48 -mb-48"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-mono uppercase tracking-widest text-gold-500 font-semibold">The Casa Beni-Snassen Standard</span>
              <h3 className="font-serif-luxury text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Architects of Structural Wealth
              </h3>
              <p className="text-stone-400 text-sm sm:text-base leading-relaxed">
                We bridge Spanish real estate opportunities with international Mediterranean warmth and meticulous construction values. Here is why discerning buyers and international investors coordinate their activities exclusively through Casa Beni-Snassen.
              </p>

              <div className="space-y-4 pt-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 shrink-0 mt-1">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-serif-elegant font-bold text-base text-gold-100">Boutique, Single-Family Advisory</h5>
                    <p className="text-xs text-stone-400 mt-1">
                      We accept only a limited number of clients simultaneously. This guarantees absolute availability, rigorous personalized focus, and tailored solutions.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 shrink-0 mt-1">
                    <Hammer className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-serif-luxury font-bold text-base text-gold-100">Direct In-house Renovation &amp; Crafts</h5>
                    <p className="text-xs text-stone-400 mt-1">
                      By eliminating structural subcontractors, we maintain absolute design fidelity, select high-grade local marble and woods, and control deadlines.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 shrink-0 mt-1">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-serif-luxury font-bold text-base text-gold-100">Impeccable Confidentiality</h5>
                    <p className="text-xs text-stone-400 mt-1">
                      Discretion is our greatest asset. Our transactions, investor syndicates, and custom building briefs are handled with maximum security.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Graphics/Before After Mockup */}
            <div className="lg:col-span-7 bg-stone-950/40 border border-stone-800 p-6 sm:p-8 rounded-lg space-y-6">
              <h4 className="font-serif-luxury text-lg font-bold text-gold-200 border-b border-stone-800 pb-3">
                Bespoke Renovation &amp; Transformation
              </h4>

              {/* Grid showcasing Before and After */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Before Column */}
                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase text-stone-500 tracking-wider">Historical Shell (Acquisition)</div>
                  <div className="aspect-[4/3] rounded overflow-hidden relative border border-stone-800">
                    <img 
                      src="https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80" 
                      alt="Property Before Renovation" 
                      className="w-full h-full object-cover filter grayscale sepia brightness-90"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 bg-stone-950/70 text-stone-400 text-[8px] font-mono tracking-widest px-2 py-0.5">ESTATE SECURED</div>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed italic">
                    Original stone walls, poor lighting, outdated utilities. Sourced off-market.
                  </p>
                </div>

                {/* After Column */}
                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase text-gold-500 tracking-wider">Casa Beni-Snassen Signature Finished</div>
                  <div className="aspect-[4/3] rounded overflow-hidden relative border border-gold-600/30">
                    <img 
                      src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80" 
                      alt="Property After Renovation" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 bg-gold-600 text-stone-950 text-[8px] font-mono tracking-widest font-bold px-2 py-0.5">COMPLETED MASTERPIECE</div>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed italic">
                    Restored stone arches paired with wide floor-to-ceiling glass, radiant floors, energy-efficient microgrid.
                  </p>
                </div>
              </div>

              {/* Brief Quality details */}
              <div className="p-4 bg-stone-900 rounded border border-stone-800 grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-[10px] font-mono uppercase text-stone-500 block">Noble Materials</span>
                  <span className="font-serif-luxury text-sm font-semibold text-gold-400">Local Stone &amp; Oak</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-stone-500 block">Execution Standard</span>
                  <span className="font-serif-luxury text-sm font-semibold text-gold-400">Fully Bespoke</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-stone-500 block">Management</span>
                  <span className="font-serif-luxury text-sm font-semibold text-gold-400">100% In-house</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CONSULTATION REQUEST & FORM */}
      <section id="contact" className="py-16 md:py-24 bg-stone-50 border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            {/* Left Content: Office Location, Contact information */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
              <span className="text-xs font-mono uppercase tracking-widest text-gold-600 font-semibold">Start Your Journey</span>
              <h3 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-stone-950">
                Arrange a Private Consultation
              </h3>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                Provide your criteria and contact parameters. Upon submission, our AI Strategy Coordinator will immediately formulate a preliminary investment brief. Yasser and our executive advisory board will follow up directly via email or secure WhatsApp within 24 hours.
              </p>

              {/* Direct Access Information Card */}
              <div className="bg-white p-6 rounded border border-stone-200 space-y-5">
                <h4 className="font-serif-luxury text-base font-bold text-stone-900 border-b border-stone-100 pb-3">
                  Direct Agency Contact
                </h4>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded bg-gold-50 flex items-center justify-center text-gold-600 shrink-0 mt-0.5">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-stone-400 block tracking-wider">Executive Email</span>
                    <a 
                      href="mailto:casabenisnassen@gmail.com" 
                      className="text-stone-800 hover:text-gold-600 font-medium text-sm transition-colors break-all"
                    >
                      casabenisnassen@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded bg-gold-50 flex items-center justify-center text-gold-600 shrink-0 mt-0.5">
                    <MessageSquare className="w-4.5 h-4.5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-stone-400 block tracking-wider">Secure WhatsApp</span>
                    <div className="flex flex-col gap-1.5">
                      <a 
                        href="https://wa.me/34613840008" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-stone-800 hover:text-gold-600 font-medium text-sm transition-colors flex items-center gap-1.5"
                      >
                        <span>+34 613 840 008</span>
                        <span className="text-[9px] font-mono uppercase bg-emerald-50 text-emerald-700 px-1 rounded">Desk 1</span>
                      </a>
                      <a 
                        href="https://wa.me/34604330783" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-stone-800 hover:text-gold-600 font-medium text-sm transition-colors flex items-center gap-1.5"
                      >
                        <span>+34 604 330 783</span>
                        <span className="text-[9px] font-mono uppercase bg-emerald-50 text-emerald-700 px-1 rounded">Desk 2</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded bg-gold-50 flex items-center justify-center text-gold-600 shrink-0 mt-0.5">
                    <Clock className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-stone-400 block tracking-wider">Response commitment</span>
                    <span className="text-stone-700 font-medium text-xs md:text-sm">
                      Within 24 hours (including weekends)
                    </span>
                  </div>
                </div>
              </div>

              {/* Interactive WhatsApp quick message */}
              <div className="p-4 bg-gold-50 border border-gold-200 rounded text-xs text-gold-800 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Prefer instant messaging?</strong> Skip the form and touch the WhatsApp number to initiate a direct chat with Yasser in Spain.
                </p>
              </div>
            </div>

            {/* Right Content: The Form / Success State */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-10 rounded border border-stone-200 shadow-sm relative overflow-hidden">
              <AnimatePresence mode="wait">
                
                {/* Loader / AI Strategy Builder State */}
                {isSubmitting && (
                  <motion.div 
                    key="loader"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-16 flex flex-col items-center text-center space-y-6"
                  >
                    {/* Simulated Loading Dial */}
                    <div className="relative w-20 h-20">
                      <div className="absolute inset-0 rounded-full border-4 border-stone-100"></div>
                      <div className="absolute inset-0 rounded-full border-4 border-t-gold-500 animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-gold-600">
                        <Sparkles className="w-8 h-8 animate-pulse" />
                      </div>
                    </div>

                    <div className="space-y-2 max-w-md">
                      <h4 className="font-serif-elegant font-bold text-lg text-stone-900">
                        Drafting Custom Brief
                      </h4>
                      <p className="text-xs font-mono text-gold-600 uppercase tracking-widest animate-pulse h-10">
                        {loadingSteps[loadingStep]}
                      </p>
                      <p className="text-xs text-stone-400">
                        Integrating architectural algorithms with Mediterranean asset metrics...
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* SUCCESS VIEW: Custom AI Consultation Brief Output */}
                {!isSubmitting && submissionSuccess && submittedBrief && (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
                      <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-200">
                        <Check className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-serif-elegant font-bold text-lg text-stone-900">Inquiry Received</h4>
                        <p className="text-xs text-stone-400">Your consultation ID: #{submittedBrief.id}</p>
                      </div>
                    </div>

                    {/* AI Document container */}
                    <div className="bg-[#FAF9F6] border border-stone-200 p-6 sm:p-8 rounded shadow-inner prose prose-stone max-h-[400px] overflow-y-auto font-sans leading-relaxed text-stone-700">
                      <div className="inline-block px-2 py-0.5 bg-stone-950 text-gold-200 font-mono text-[8px] uppercase tracking-widest mb-4">
                        INSTANT AI CONSULTATION REPORT
                      </div>
                      
                      {renderMarkdown(submittedBrief.aiProposal)}
                    </div>

                    {/* Follow Up Call To Actions */}
                    <div className="pt-4 border-t border-stone-100 space-y-4">
                      <p className="text-xs text-stone-500 leading-relaxed">
                        A copy of this custom roadmap has been sent to our desk. Tap below to immediately synchronize this analysis with Yasser over WhatsApp to lock in your live consultation slot.
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <a 
                          href={`https://wa.me/34613840008?text=Hi%20Yasser,%20I%20just%20submitted%20my%20inquiry%20to%20Casa%20Beni-Snassen%20(ID:%20${submittedBrief.id}).%20My%20budget%20is%20${encodeURIComponent(submittedBrief.budget)}.%20I%20would%20love%20to%20schedule%20our%20live%20consultation!`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-600 text-white font-semibold text-xs uppercase tracking-wider py-3.5 px-6 rounded hover:bg-emerald-700 transition-all text-center flex items-center justify-center gap-2 flex-1"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Coordinate on WhatsApp
                        </a>
                        <button 
                          onClick={() => setSubmissionSuccess(false)}
                          className="border border-stone-200 text-stone-600 font-semibold text-xs uppercase tracking-wider py-3.5 px-6 rounded hover:bg-stone-50 transition-all text-center"
                        >
                          Fill Out New Inquiry
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* THE INQUIRY FORM */}
                {!isSubmitting && !submissionSuccess && (
                  <motion.form 
                    key="form"
                    onSubmit={handleSubmit}
                    className="space-y-6"
                  >
                    <div className="border-b border-stone-100 pb-3">
                      <h4 className="font-serif-luxury text-xl font-bold text-stone-900">Consultation Parameters</h4>
                      <p className="text-xs text-stone-400 mt-1">Select your desired investment parameters below.</p>
                    </div>

                    {/* Choose Services (Checkboxes) */}
                    <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                        Which Services Do You Require? <span className="text-gold-600">*</span>
                      </label>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { value: ServiceType.INVESTING, title: "Real Estate Investing", desc: "Passive yield & asset strategy" },
                          { value: ServiceType.BUYING, title: "Sourcing & Buying", desc: "Locate off-market villas" },
                          { value: ServiceType.SELLING, title: "Property Selling", desc: "Liquidate or position estates" },
                          { value: ServiceType.RENOVATING, title: "Property Renovations", desc: "Turnkey architectural updates" }
                        ].map((srv) => {
                          const isChecked = selectedServices.includes(srv.value);
                          return (
                            <div 
                              key={srv.value}
                              onClick={() => toggleService(srv.value)}
                              className={`p-3.5 rounded border cursor-pointer transition-all flex items-start gap-3 select-none ${isChecked ? "bg-gold-50/40 border-gold-500 ring-1 ring-gold-500/20" : "bg-white border-stone-200 hover:border-stone-300"}`}
                            >
                              <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${isChecked ? "bg-stone-950 border-stone-950 text-gold-200" : "border-stone-300 bg-white"}`}>
                                {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                              <div>
                                <span className="text-xs font-bold text-stone-900 block">{srv.title}</span>
                                <span className="text-[10px] text-stone-400 block mt-0.5">{srv.desc}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Personal Information */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label htmlFor="name-input" className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                          Full Name <span className="text-gold-600">*</span>
                        </label>
                        <input 
                          id="name-input"
                          type="text" 
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Sofia Al-Moris"
                          className="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm rounded outline-none focus:bg-white focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all text-stone-900 placeholder:text-stone-300"
                        />
                      </div>

                      {/* Email Address */}
                      <div className="space-y-1.5">
                        <label htmlFor="email-input" className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                          Email Address <span className="text-gold-600">*</span>
                        </label>
                        <input 
                          id="email-input"
                          type="email" 
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Sofia@example.com"
                          className="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm rounded outline-none focus:bg-white focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all text-stone-900 placeholder:text-stone-300"
                        />
                      </div>

                      {/* Phone Number */}
                      <div className="space-y-1.5">
                        <label htmlFor="phone-input" className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                          Phone Number
                        </label>
                        <input 
                          id="phone-input"
                          type="tel" 
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+34 600 000 000"
                          className="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm rounded outline-none focus:bg-white focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all text-stone-900 placeholder:text-stone-300"
                        />
                      </div>

                      {/* WhatsApp Connection */}
                      <div className="space-y-1.5">
                        <label htmlFor="whatsapp-input" className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                          WhatsApp Number
                        </label>
                        <input 
                          id="whatsapp-input"
                          type="tel" 
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="Same as phone / other"
                          className="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm rounded outline-none focus:bg-white focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all text-stone-900 placeholder:text-stone-300"
                        />
                      </div>

                    </div>

                    {/* Budget Tier Buttons */}
                    <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                        Estimated Capital / Investment Budget
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          "Under €250,000",
                          "€250k - €500k",
                          "€500k - €1.5M",
                          "€1.5M - €3M+"
                        ].map((tier) => {
                          const isActive = budget === (tier === "€250k - €500k" ? "€250,000 - €500,000" : tier === "€500k - €1.5M" ? "€500,000 - €1,500,000" : tier === "€1.5M - €3M+" ? "€1,500,000 - €3,000,000+" : tier);
                          const activeValue = tier === "€250k - €500k" ? "€250,000 - €500,000" : tier === "€500k - €1.5M" ? "€500,000 - €1,500,000" : tier === "€1.5M - €3M+" ? "€1,500,000 - €3,000,000+" : tier;
                          return (
                            <button 
                              key={tier}
                              type="button"
                              onClick={() => setBudget(activeValue)}
                              className={`py-2 px-3 rounded text-xs font-medium tracking-wide border transition-all ${isActive ? "bg-stone-950 border-stone-950 text-gold-200 font-semibold" : "bg-white border-stone-200 text-stone-600 hover:border-stone-300"}`}
                            >
                              {tier}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Detailed Message */}
                    <div className="space-y-1.5">
                      <label htmlFor="message-input" className="text-xs font-mono uppercase text-stone-500 tracking-wider block">
                        Investment Vision / Message
                      </label>
                      <textarea 
                        id="message-input"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Please describe the architectural type, desired location (coastal, inland, mountains), or specific renovation ideas you are aiming for..."
                        className="w-full bg-stone-50 border border-stone-200 px-4 py-3 text-sm rounded outline-none focus:bg-white focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all text-stone-900 placeholder:text-stone-300 resize-none"
                      />
                    </div>

                    {/* Privacy Disclaimer */}
                    <p className="text-[10px] text-stone-400 leading-normal">
                      By submitting this consultation parameters form, you authorize Casa Beni-Snassen to process these records strictly for real estate advisory, off-market sourcing, and direct WhatsApp / email liaison. We never sell your data.
                    </p>

                    {/* Submit Button */}
                    <button 
                      type="submit"
                      className="w-full bg-stone-950 text-[#FAF9F6] font-semibold text-xs uppercase tracking-widest py-4 px-6 rounded hover:bg-gold-600 hover:text-stone-950 transition-all duration-300 shadow-md flex items-center justify-center gap-2 border border-gold-500/10 cursor-pointer"
                    >
                      <Sparkles className="w-4.5 h-4.5 text-gold-400" />
                      Generate AI Brief &amp; Submit Inquiry
                    </button>

                  </motion.form>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>
      </section>

      {/* DYNAMIC AGENT LEADS PORTAL (YASSER'S LEAD DESK) */}
      <section id="agent-workspace-anchor" className="border-t border-stone-200 bg-stone-50 overflow-hidden">
        <AnimatePresence>
          {showAgentPortal && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-b border-stone-200"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-stone-900 text-[#FAF9F6] rounded-lg border border-stone-800 shadow-2xl overflow-hidden">
                  
                  {/* Dashboard Header */}
                  <div className="bg-stone-950 px-6 py-5 border-b border-stone-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded bg-gold-500/10 border border-gold-500/20 text-gold-400">
                        <Settings className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-serif-elegant font-bold text-lg text-gold-100">Casa Beni-Snassen Lead Portal</h4>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-stone-500">Executive Dashboard for Yasser</p>
                      </div>
                    </div>
                    
                    {agentAuthenticated && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <a 
                          href="/api/download-zip"
                          download="casa-beni-snassen-project.zip"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gold-600 hover:bg-gold-500 text-brand-950 font-mono text-[10px] uppercase tracking-wider rounded font-bold transition-all shadow-md shadow-gold-600/10"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" />
                          Download Code ZIP
                        </a>
                        <div className="flex items-center gap-2 self-center">
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
                          <span className="text-xs font-mono text-stone-400 uppercase">Live Database connected</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PORTAL AUTHENTICATION GATEWAY */}
                  {!agentAuthenticated ? (
                    <div className="p-8 sm:p-12 text-center max-w-md mx-auto space-y-6">
                      <div className="w-12 h-12 rounded-full bg-stone-800 flex items-center justify-center text-gold-400 mx-auto">
                        <Lock className="w-6 h-6" />
                      </div>
                      <div className="space-y-2">
                        <h5 className="font-serif-elegant font-bold text-lg">Secure Portal Access</h5>
                        <p className="text-xs text-stone-400">
                          Enter your executive credentials to audit active investor briefs, change statuses, or message clients directly.
                        </p>
                      </div>

                      <form onSubmit={handleAgentLogin} className="space-y-3">
                        <div>
                          <input 
                            type="password"
                            placeholder="Enter Passcode"
                            value={passcode}
                            onChange={(e) => setPasscode(e.target.value)}
                            className="w-full text-center bg-stone-950 border border-stone-800 rounded px-4 py-3 text-sm text-[#FAF9F6] focus:border-gold-500 focus:outline-none tracking-widest"
                          />
                          <p className="text-[10px] text-stone-500 mt-2 italic">Hint: Use passcode &apos;casa&apos;</p>
                        </div>
                        {passcodeError && (
                          <p className="text-xs text-rose-400 font-medium">Invalid Passcode. Please try again.</p>
                        )}
                        <button 
                          type="submit"
                          className="w-full bg-gold-500 hover:bg-gold-600 text-stone-950 font-semibold text-xs uppercase tracking-wider py-3 rounded transition-all"
                        >
                          Unlock Workspace
                        </button>
                      </form>
                    </div>
                  ) : (
                    
                    /* THE ACTIVE DASHBOARD WORKSPACE */
                    <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-800 min-h-[500px]">
                      
                      {/* Left: Lead Cards Scroll */}
                      <div className="lg:col-span-5 p-4 sm:p-6 space-y-4 max-h-[600px] overflow-y-auto">
                        <div className="flex justify-between items-center pb-2 border-b border-stone-800">
                          <span className="text-xs font-mono uppercase text-stone-500 tracking-wider">All Submissions ({inquiries.length})</span>
                          <button 
                            onClick={fetchInquiries} 
                            className="text-[10px] font-mono text-gold-500 hover:underline cursor-pointer"
                          >
                            Refresh
                          </button>
                        </div>

                        {inquiries.length === 0 ? (
                          <div className="py-12 text-center text-stone-500 text-sm">
                            No inquiries recorded in database.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {inquiries.map((inq) => {
                              const isSelected = selectedInquiry?.id === inq.id;
                              return (
                                <div 
                                  key={inq.id}
                                  onClick={() => setSelectedInquiry(inq)}
                                  className={`p-4 rounded border transition-all cursor-pointer text-left space-y-3 ${isSelected ? "bg-stone-950 border-gold-500" : "bg-stone-950/40 border-stone-800 hover:border-stone-700"}`}
                                >
                                  <div className="flex justify-between items-start gap-2">
                                    <div>
                                      <h6 className="font-serif-elegant font-bold text-[#FAF9F6] text-sm">{inq.name}</h6>
                                      <p className="text-[10px] font-mono text-stone-400 mt-0.5">
                                        {new Date(inq.createdAt).toLocaleDateString("en-US", { 
                                          month: "short", 
                                          day: "numeric", 
                                          hour: "2-digit", 
                                          minute: "2-digit" 
                                        })}
                                      </p>
                                    </div>
                                    
                                    {/* Status Badge */}
                                    <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded ${inq.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : inq.status === "contacted" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-blue-500/10 text-blue-400 border border-blue-500/20"}`}>
                                      {inq.status}
                                    </span>
                                  </div>

                                  {/* Services list inside card */}
                                  <div className="flex flex-wrap gap-1">
                                    {inq.services.map((s) => (
                                      <span key={s} className="bg-stone-900 border border-stone-800 text-[9px] px-1.5 py-0.5 rounded text-gold-400">
                                        {s}
                                      </span>
                                    ))}
                                  </div>

                                  {/* Budget limit */}
                                  <div className="flex justify-between items-center text-xs pt-1 border-t border-stone-900 text-stone-400">
                                    <span>Budget:</span>
                                    <span className="font-serif-elegant text-gold-300 font-semibold">{inq.budget}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Right: Selected Lead Detailed Brief & CRM Actions */}
                      <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 flex flex-col justify-between max-h-[600px] overflow-y-auto">
                        {selectedInquiry ? (
                          <div className="space-y-6 text-left">
                            
                            {/* Selected Header */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-stone-800">
                              <div>
                                <span className="text-[9px] font-mono uppercase tracking-widest text-gold-500">Lead Dossier #{selectedInquiry.id}</span>
                                <h5 className="font-serif-elegant font-bold text-xl text-[#FAF9F6]">{selectedInquiry.name}</h5>
                              </div>
                              
                              {/* Live Status Control Dropdown */}
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-stone-500">Status:</span>
                                <select 
                                  value={selectedInquiry.status}
                                  disabled={statusUpdatingId === selectedInquiry.id}
                                  onChange={(e) => handleStatusUpdate(selectedInquiry.id, e.target.value as any)}
                                  className="bg-stone-950 border border-stone-800 rounded px-2.5 py-1 text-xs text-gold-400 font-mono outline-none focus:border-gold-500"
                                >
                                  <option value="pending">Pending Audit</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="completed">Completed/Active</option>
                                </select>
                              </div>
                            </div>

                            {/* Contact Dossier Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="p-3.5 bg-stone-950 rounded border border-stone-800 space-y-1">
                                <span className="text-[9px] font-mono uppercase text-stone-500">Email Address</span>
                                <a href={`mailto:${selectedInquiry.email}`} className="text-sm font-semibold text-stone-100 hover:text-gold-400 block transition-colors break-all">
                                  {selectedInquiry.email}
                                </a>
                              </div>
                              <div className="p-3.5 bg-stone-950 rounded border border-stone-800 space-y-1">
                                <span className="text-[9px] font-mono uppercase text-stone-500">WhatsApp / Phone</span>
                                <a 
                                  href={`https://wa.me/${getWhatsAppCleanNumber(selectedInquiry)}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-sm font-semibold text-[#FAF9F6] hover:text-gold-400 block transition-colors"
                                >
                                  {selectedInquiry.whatsapp || selectedInquiry.phone || "Not specified"}
                                </a>
                              </div>
                            </div>

                            {/* Services, Budget, and Message */}
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <span className="text-[10px] font-mono uppercase text-stone-500">Inquiry Target</span>
                                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                                    {selectedInquiry.services.map((srv) => (
                                      <span key={srv} className="bg-stone-900 text-xs text-gold-200 px-2.5 py-1 rounded border border-stone-800">
                                        {getServiceLabel(srv)}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-[10px] font-mono uppercase text-stone-500">Commitment Budget</span>
                                  <p className="font-serif-elegant text-base font-bold text-gold-400 mt-1">{selectedInquiry.budget}</p>
                                </div>
                              </div>

                              <div>
                                <span className="text-[10px] font-mono uppercase text-stone-500">Client Vision Message</span>
                                <p className="bg-stone-950 p-4 rounded border border-stone-800 text-xs sm:text-sm text-stone-300 italic leading-relaxed mt-1.5">
                                  &quot;{selectedInquiry.message || "Client did not submit a personalized message."}&quot;
                                </p>
                              </div>
                            </div>

                            {/* View / Collapse AI Brief details */}
                            <div className="pt-4 border-t border-stone-800">
                              <span className="text-[10px] font-mono uppercase text-stone-500 block mb-2">Custom Generated Brief</span>
                              <div className="bg-stone-950 p-5 rounded border border-stone-800 text-stone-300 max-h-[220px] overflow-y-auto text-xs space-y-2 leading-relaxed">
                                {renderMarkdown(selectedInquiry.aiProposal)}
                              </div>
                            </div>

                            {/* Lead CRM Call Actions */}
                            <div className="pt-4 border-t border-stone-800 flex flex-wrap gap-3">
                              {/* Direct WhatsApp liaison link */}
                              <a 
                                href={getAgentWhatsAppLink(selectedInquiry)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-600 text-white font-semibold text-xs uppercase tracking-wider py-3 px-5 rounded hover:bg-emerald-700 transition-all flex items-center gap-2"
                              >
                                <MessageSquare className="w-4.5 h-4.5" />
                                WhatsApp Client
                              </a>

                              <a 
                                href={getAgentEmailLink(selectedInquiry)}
                                className="bg-stone-800 text-stone-100 font-semibold text-xs uppercase tracking-wider py-3 px-5 rounded hover:bg-stone-700 transition-all border border-stone-700 flex items-center gap-2"
                              >
                                <Mail className="w-4.5 h-4.5" />
                                Email Client
                              </a>
                            </div>

                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-stone-500 space-y-3 py-16">
                            <Eye className="w-12 h-12 text-stone-700 stroke-[1.5]" />
                            <p className="text-sm">Select an investor lead from the sidebar to audit their details.</p>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* Dashboard Footer */}
                  <div className="bg-stone-950 px-6 py-4 border-t border-stone-800 flex justify-between items-center">
                    <button 
                      onClick={() => setAgentAuthenticated(false)}
                      className="text-stone-500 hover:text-stone-300 text-xs font-mono uppercase tracking-widest cursor-pointer"
                    >
                      Lock Workspace
                    </button>
                    <span className="text-[10px] font-mono text-stone-600">Casa Beni-Snassen CRM Workspace v1.1</span>
                  </div>

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* FOOTER SECTION */}
      <footer className="bg-stone-950 text-white pt-16 pb-12 border-t border-gold-600/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-stone-900">
            
            {/* Branding Column */}
            <div className="md:col-span-5 space-y-4 text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded bg-gold-500/10 flex items-center justify-center border border-gold-500">
                  <span className="font-serif-elegant text-gold-200 font-bold text-base">C</span>
                  <span className="font-serif-elegant text-gold-500 font-bold text-xs -ml-0.5">B</span>
                </div>
                <h4 className="font-serif-elegant font-bold text-lg text-gold-100">Casa Beni-Snassen</h4>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
                Real estate investment consulting and turn-key renovations. Coordinating exclusive off-market acquisitions in Spain and the Mediterranean.
              </p>
              <div className="pt-2 flex gap-4">
                <a 
                  href="mailto:casabenisnassen@gmail.com" 
                  className="w-8 h-8 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-gold-500 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
                <a 
                  href="https://wa.me/34613840008" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-emerald-500 transition-colors"
                  title="WhatsApp Desk 1"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
                <a 
                  href="https://wa.me/34604330783" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-emerald-500 transition-colors"
                  title="WhatsApp Desk 2"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Links Column */}
            <div className="md:col-span-3 space-y-4 text-left">
              <h5 className="font-serif-elegant font-semibold text-sm tracking-wider text-gold-300 uppercase">Agency Links</h5>
              <div className="flex flex-col space-y-2 text-xs text-stone-400">
                <button onClick={() => scrollToSection("home")} className="text-left hover:text-gold-500 transition-colors">Home Landing</button>
                <button onClick={() => scrollToSection("services")} className="text-left hover:text-gold-500 transition-colors">Core Services</button>
                <button onClick={() => scrollToSection("whyus")} className="text-left hover:text-gold-500 transition-colors">Why Casa Beni-Snassen</button>
                <button onClick={() => scrollToSection("contact")} className="text-left hover:text-gold-500 transition-colors">Request Consultation</button>
                <a 
                  href="/api/download-zip"
                  download="casa-beni-snassen-project.zip"
                  className="text-left text-gold-400 hover:text-gold-300 transition-colors flex items-center gap-1 font-mono text-[10px] mt-1"
                >
                  <Download className="w-3 h-3 shrink-0" /> Download Project ZIP
                </a>
              </div>
            </div>

            {/* Contacts Column */}
            <div className="md:col-span-4 space-y-4 text-left">
              <h5 className="font-serif-elegant font-semibold text-sm tracking-wider text-gold-300 uppercase">Direct Desk Sourcing</h5>
              <div className="space-y-3 text-xs text-stone-400">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gold-500 shrink-0" />
                  <a href="mailto:casabenisnassen@gmail.com" className="hover:text-gold-500">casabenisnassen@gmail.com</a>
                </p>
                <p className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-gold-500 shrink-0" />
                  <a href="https://wa.me/34613840008" target="_blank" rel="noopener noreferrer" className="hover:text-gold-500">+34 613 840 008</a>
                </p>
                <p className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-gold-500 shrink-0" />
                  <a href="https://wa.me/34604330783" target="_blank" rel="noopener noreferrer" className="hover:text-gold-500">+34 604 330 783</a>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gold-500 shrink-0" />
                  <span>Mon - Sun: 24/7 Digital Desk</span>
                </p>
              </div>
            </div>

          </div>

          {/* Legal / Sub-footer */}
          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-stone-500">
            <p>© 2026 Casa Beni-Snassen. All Rights Reserved. Private Sourcing Advisory.</p>
            <div className="flex gap-4">
              <span className="hover:text-gold-500 transition-colors cursor-pointer">Discretion Covenant</span>
              <span className="hover:text-gold-500 transition-colors cursor-pointer" onClick={() => setShowAgentPortal(true)}>Agent Workspace Portal</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
