/*!
 * NextGen Studio — Website Default State & Portal-Safe BAU HTML Generators (generators.js)
 * Single-line output safe for BAU CMS (.rsText) and live-sync.js auto-updates.
 */
(function (window) {
  "use strict";

  var DEFAULT_STATE = {
    savedAt: 400,
    cleanSlateV2Applied: true,
    googleSheetApiUrl: "",
    googleSheetApiKey: "",
    autoRemoveApprovedFromSheet: false,
    importedApplicants: [],
    selectedApplicantsHistory: [],
    archivedApplicants: [],
    applicantPortraits: {},
    pendingAlumni: [],
    publishedHashes: {},
    about: {
      eyebrow: "WHO WE ARE",
      heading: "Research and innovation in smart agriculture",
      boldLeaderName: "Prof. Dr. Muhammad Ashik-E-Rabbani",
      intro: "NextGen Lab is a university research laboratory in the Department of Farm Power and Machinery, Bangladesh Agricultural University (BAU), Mymensingh, led by Prof. Dr. Muhammad Ashik-E-Rabbani. The lab carries out research and develops new innovations in smart agriculture, combining agricultural machinery with sensors, the Internet of Things (IoT), artificial intelligence and renewable energy.",
      missionTitle: "Our Mission",
      mission: "To advance research in agricultural engineering and smart farming, build the knowledge and research skills of students through hands-on projects, and share new findings with the scientific community through publications and collaboration.",
      visionTitle: "Our Vision",
      vision: "To become a leading centre for smart agricultural engineering research in Bangladesh, where students learn by building real solutions and testing them in the field.",
      showPathways: true,
      pathways: [
        { title: "Research Areas", subtitle: "Explore our core research domains", url: "/forum/research-areas" },
        { title: "Funded Projects", subtitle: "Ongoing and completed grants", url: "/forum/projects" },
        { title: "Research Team", subtitle: "Lab head, students and alumni", url: "/forum/current-members" }
      ],
      ctaTitle: "Stay connected with our research",
      ctaText: "Follow our latest research, publications and project updates on ResearchGate.",
      ctaBtnText: "Visit NextGen Lab on ResearchGate \u2197",
      ctaBtnUrl: "https://www.researchgate.net/lab/NextGen-Lab-M-A-Rabbani"
    },
    labHead: {
      eyebrow: "PRINCIPAL INVESTIGATOR",
      name: "Prof. Dr. Muhammad Ashik-E-Rabbani",
      photoUrl: "https://app.bau.edu.bd/public/file_manager/forum/other_file_ccfa7d89406f2b5613f8d5b3d1d6501c.jpg",
      roleLine1: "Professor and Head, NextGen Lab",
      roleLine2: "Department of Farm Power and Machinery",
      roleLine3: "Bangladesh Agricultural University, Mymensingh",
      email: "ashik@bau.edu.bd",
      orcidUrl: "https://orcid.org/0000-0002-7589-4403",
      rgUrl: "https://www.researchgate.net/profile/M-Rabbani",
      scholarUrl: "https://scholar.google.com/citations?view_op=search_authors&mauthors=Muhammad+Ashik-E-Rabbani",
      bauUrl: "http://fpm.bau.edu.bd/profile/FPM1013",
      bioEyebrow: "BIOGRAPHY",
      biography: "Prof. Dr. Muhammad Ashik-E-Rabbani is a Professor in the Department of Farm Power and Machinery, Bangladesh Agricultural University, and the head of NextGen Lab. He received his Ph.D. from Kyushu University, Japan, as a Monbukagakusho (MEXT) scholar. His research covers agricultural machinery design and testing, IoT and smart farming, renewable energy technology, and modelling and simulation. He teaches undergraduate and graduate courses in agricultural engineering and supervises B.Sc., M.S. and Ph.D. research.",
      eduEyebrow: "EDUCATION",
      education: [
        { year: "2011", degree: "Ph.D. (Laboratory of Bioproduction Engineering)", institution: "Kyushu University, Japan" },
        { year: "2004", degree: "M.S. in Farm Power and Machinery", institution: "Bangladesh Agricultural University" },
        { year: "2003", degree: "B.Sc. in Agricultural Engineering", institution: "Bangladesh Agricultural University" }
      ],
      interestsEyebrow: "RESEARCH INTERESTS",
      interests: "Machinery design and testing, IoT and smart farming, Renewable energy technology, Man\u2013machine\u2013environment interaction, Mathematical modelling and simulation, Agricultural resource conservation",
      honoursEyebrow: "HONOURS AND MEMBERSHIPS",
      honours: [
        { title: "Monbukagakusho Scholarship", detail: "Ministry of Education, Culture, Sports, Science and Technology (MEXT), Japan, 2008" },
        { title: "Fellow", detail: "Institution of Engineers, Bangladesh (IEB)" },
        { title: "Member", detail: "Japanese Society of Agricultural Machinery (JSAM)" },
        { title: "Life Member", detail: "Bangladesh Society of Agricultural Engineering (BSAE)" }
      ]
    },
    students: {
      eyebrow: "OUR TEAM",
      heading: "Current students",
      boldLeaderName: "Prof. Dr. Muhammad Ashik-E-Rabbani",
      intro: "NextGen Lab brings together graduate and undergraduate student researchers working under the supervision of Prof. Dr. Muhammad Ashik-E-Rabbani.",
      showStatsBar: true,
      autoSearchFallback: true,
      ctaTitle: "Interested in joining our team?",
      ctaText: "See who can apply and how to become a member of NextGen Lab.",
      ctaBtnText: "Join Us \u2192",
      ctaBtnUrl: "/forum/join-us",
      ra: [],
      phd: [],
      msResearch: [],
      msReading: [],
      ug4: [],
      ug3: []
    },
    alumni: {
      eyebrow: "OUR GRADUATES",
      heading: "Graduated researchers",
      boldLeaderName: "Prof. Dr. Muhammad Ashik-E-Rabbani",
      intro: "Graduates of NextGen Lab have completed their B.Sc., M.S. and Ph.D. research under the supervision of Prof. Dr. Muhammad Ashik-E-Rabbani.",
      showStatsBar: true,
      autoSearchFallback: true,
      ctaTitle: "Are you a NextGen Lab graduate?",
      ctaText: "Stay connected with us on ResearchGate.",
      ctaBtnText: "Visit NextGen Lab on ResearchGate \u2197",
      ctaBtnUrl: "https://www.researchgate.net/lab/NextGen-Lab-M-A-Rabbani",
      phd: [],
      phdCo: [],
      ms: [],
      msCo: [],
      bsc: []
    },
    researchAreas: {
      eyebrow: "OUR RESEARCH",
      heading: "Six connected areas of smart agriculture",
      intro: "Our work integrates engineering design, sensing, data science and renewable energy to address current challenges in crop, fish and poultry production.",
      ctaTitle: "See our research in action",
      ctaText: "Explore the funded projects and publications behind these research areas.",
      btn1Text: "Projects \u2192",
      btn1Url: "/forum/projects",
      btn2Text: "Publications \u2192",
      btn2Url: "/forum/publications",
      areas: [
        { iconKey: "water", title: "Smart Irrigation and Water Management", description: "Research on intelligent irrigation systems that use soil and weather sensing, solar power and predictive models to improve water and energy efficiency.", topics: "IoT-based solar irrigation, Soil moisture forecasting, Automatic water level control" },
        { iconKey: "waves", title: "Precision Aquaculture", description: "Research on sensor-based monitoring, automation and mechanization to improve water quality management, feeding and post-harvest handling in fish farming.", topics: "Biofloc water quality monitoring, Automated fish feeding, Post-harvest fish handling" },
        { iconKey: "climate", title: "Smart Poultry and Livestock Systems", description: "Research on real-time environmental monitoring and AI-based control systems for poultry houses, together with low-cost automatic egg incubation.", topics: "AIoT environmental control, Edge computing, Automatic egg incubation" },
        { iconKey: "sprout", title: "Controlled-Environment Agriculture", description: "Research on indoor crop production using hydroponics, LED lighting and integrated biofloc\u2013hydroponic systems for efficient, year-round food production.", topics: "Hydroponics, LED lighting, Integrated biofloc\u2013hydroponics" },
        { iconKey: "gear", title: "Agricultural Machinery and Ergonomics", description: "Design, development and performance evaluation of agricultural machines, together with studies of machine reliability, vibration and operator ergonomics.", topics: "Machine design and testing, Reliability and maintenance, Vibration and ergonomics" },
        { iconKey: "cpu", title: "AI, Machine Vision and Data Modelling", description: "Application of machine learning, machine vision and spectroscopy to measure crop quality, predict yield and support data-driven decisions in agriculture.", topics: "Neural network models, Machine vision, NIR spectroscopy" }
      ]
    },
    projects: {
      eyebrow: "OUR PROJECTS",
      heading: "Funded research projects",
      intro: "NextGen Lab research is supported by national and international funding agencies. Our current and recent projects are listed below.",
      showOngoingCount: true,
      showCompletedCount: false,
      ctaTitle: "More projects and updates",
      ctaText: "View all our projects and research updates on ResearchGate.",
      ctaBtnText: "Visit NextGen Lab on ResearchGate \u2197",
      ctaBtnUrl: "https://www.researchgate.net/lab/NextGen-Lab-M-A-Rabbani",
      ongoing: [],
      completed: []
    },
    publications: {
      eyebrow: "OUR PUBLICATIONS",
      heading: "Research publications",
      intro: "NextGen Lab publishes its research in peer-reviewed international and national journals, international conference proceedings, and academic books.",
      showStatsBar: true,
      hideEmptySections: false,
      ctaTitle: "All publications",
      ctaText: "View the complete list of our publications on ResearchGate.",
      ctaBtnText: "Visit NextGen Lab on ResearchGate \u2197",
      ctaBtnUrl: "https://www.researchgate.net/lab/NextGen-Lab-M-A-Rabbani",
      intlJournals: [],
      localJournals: [],
      conferences: [],
      books: []
    },
    joinUs: {
      eyebrow: "JOIN OUR TEAM",
      heading: "Become a member of NextGen Lab",
      intro: "NextGen Lab welcomes motivated students who are interested in research on smart agriculture. Members work on real research projects, gain hands-on experience in engineering design, sensors, IoT and data analysis, and contribute to scientific publications.",
      formUrl: "",
      contactEmail: "ashik@bau.edu.bd",
      ctaTitle: "Ready to join NextGen Lab?",
      ctaBtnText: "Apply Online \u2197",
      whoCanApply: [
        { iconKey: "book", title: "B.Sc. Students", description: "Undergraduate students of the Faculty of Agricultural Engineering and Technology, BAU, looking for a project or research supervisor." },
        { iconKey: "cap", title: "M.S. Students", description: "Master\u2019s students of the Department of Farm Power and Machinery, BAU, pursuing thesis research in smart agriculture." },
        { iconKey: "award", title: "Ph.D. Students", description: "Doctoral candidates of the Department of Farm Power and Machinery, BAU, conducting advanced agricultural engineering research." }
      ],
      benefits: [
        { title: "Research skills", description: "Experimental design, data collection and analysis." },
        { title: "Technical skills", description: "Machinery design, electronics, IoT and programming." },
        { title: "Field experience", description: "Testing research systems on BAU farms and in the field." },
        { title: "Publications", description: "Writing for peer-reviewed journals and international conferences." }
      ],
      steps: [
        { text: "Complete the online application form with your academic details and upload your CV (PDF)." },
        { text: "Shortlisted candidates are invited by email for an interview and evaluation with the Lab Head." },
        { text: "Selected students join active NextGen Lab research projects." }
      ]
    },
    contact: {
      eyebrow: "GET IN TOUCH",
      heading: "Contact NextGen Lab",
      intro: "For research collaboration, student enquiries or lab visits, please contact the lab head.",
      headEyebrow: "LAB HEAD",
      headName: "Prof. Dr. Muhammad Ashik-E-Rabbani",
      headRole: "Professor and Head, NextGen Lab",
      addressLine1: "Department of Farm Power and Machinery",
      addressLine2: "Bangladesh Agricultural University",
      addressLine3: "Mymensingh-2202, Bangladesh",
      officeRoom: "",
      email: "ashik@bau.edu.bd",
      locEyebrow: "LOCATION",
      visitTitle: "Visit the lab",
      visitText: "NextGen Lab is located in the Department of Farm Power and Machinery, Faculty of Agricultural Engineering and Technology, on the Bangladesh Agricultural University campus, Mymensingh.",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Department+of+Farm+Power+and+Machinery+Bangladesh+Agricultural+University+Mymensingh",
      mapsBtnText: "Open in Google Maps \u2197",
      secondaryBtnText: "Student Applications \u2192",
      secondaryBtnUrl: "/forum/join-us"
    },
    skillLibrary: [
      "CAD Design", "IoT & Sensors", "AI Model Development", "Mechanical Design",
      "Software Development", "Web Development", "Remote Sensing", "ArcGIS / QGIS",
      "Data Analysis", "Microcontroller Programming", "Machine Learning", "Deep Learning",
      "PCB Design", "SolidWorks", "AutoCAD", "Python", "MATLAB", "Smart Irrigation",
      "Solar PV", "Debate", "Writing", "Playing", "Singing"
    ],
    customPages: []
  };

  var PAGE_META = {
    about: { title: "About Lab", group: "Foundation Pages", menu: "ABOUT", route: "/forum/about" },
    labHead: { title: "Lab Head", group: "Foundation Pages", menu: "LAB MEMBERS \u2192 Lab Head", route: "/forum/lab-head" },
    students: { title: "Current Students", group: "Collections", menu: "LAB MEMBERS \u2192 Current Members", route: "/forum/current-members" },
    alumni: { title: "Alumni", group: "Collections", menu: "LAB MEMBERS \u2192 Alumni", route: "/forum/alumni" },
    researchAreas: { title: "Research Areas", group: "Foundation Pages", menu: "RESEARCH \u2192 Research Areas", route: "/forum/research-areas" },
    projects: { title: "Funded Projects", group: "Collections", menu: "RESEARCH \u2192 Projects", route: "/forum/projects" },
    publications: { title: "Publications", group: "Collections", menu: "RESEARCH \u2192 Publications", route: "/forum/publications" },
    joinUs: { title: "Join Us", group: "Foundation Pages", menu: "JOIN US", route: "/forum/join-us" },
    contact: { title: "Contact Us", group: "Foundation Pages", menu: "CONTACT", route: "/forum/contact" }
  };

  var DOMAIN_ICONS = {
    water: { label: "Water / Irrigation", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>' },
    waves: { label: "Aquaculture / Waves", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path></svg>' },
    climate: { label: "Climate / Sensor", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"></path></svg>' },
    sprout: { label: "Plant / Hydroponics", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"></path><path d="M10 20c5.5-2.5.8-6.4 3-10"></path><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"></path><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"></path></svg>' },
    gear: { label: "Machinery / Gear", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>' },
    cpu: { label: "AI / Vision / Chip", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"></path></svg>' },
    book: { label: "Book / Study", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>' },
    cap: { label: "Graduation Cap", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"></path></svg>' },
    award: { label: "Doctoral / Award", svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path></svg>' }
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normUrl(u) {
    var s = String(u || "").trim();
    if (!s || s.toLowerCase() === "none" || s === "PASTE_GOOGLE_FORM_LINK") return "";
    var ghPagesPhoto = s.match(/^https:\/\/([a-z0-9-]+)\.github\.io\/([^/]+)\/photos\/([^?#]+)$/i);
    if (ghPagesPhoto) {
      return "https://raw.githubusercontent.com/" + ghPagesPhoto[1] + "/" + ghPagesPhoto[2] + "/main/photos/" + ghPagesPhoto[3];
    }
    if (/^(https?:\/\/|mailto:|data:image\/|\/|#)/i.test(s)) return s;
    return "https://" + s;
  }

  function normPaperUrl(u) {
    var s = String(u || "").trim();
    if (!s) return "";
    if (/^10\.\d{4,9}\//i.test(s)) return "https://doi.org/" + s;
    return normUrl(s);
  }

  function activeRows(arr, field) {
    return (arr || []).filter(function (x) { return x && String(x[field] || "").trim().length > 0; });
  }

  function splitTags(str) {
    return String(str || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean);
  }

  function boldMention(text, phrase) {
    var safe = esc(text);
    if (phrase && String(text || "").indexOf(phrase) !== -1) {
      var pSafe = esc(phrase);
      return safe.replace(pSafe, '<strong style="color:#073D3D;font-weight:700">' + pSafe + "</strong>");
    }
    return safe;
  }

  function smartInitials(name) {
    var raw = String(name || "").trim().split(/\s+/);
    var skip = { md: 1, most: 1, mst: 1, dr: 1, prof: 1, engr: 1, a: 1, k: 1, m: 1, h: 1, anm: 1 };
    var clean = [];
    raw.forEach(function (t) {
      var s = t.replace(/[.,()]/g, "");
      if (s && !skip[s.toLowerCase()]) clean.push(s);
    });
    if (!clean.length) clean = raw.map(function (t) { return t.replace(/[.,()]/g, ""); }).filter(Boolean);
    if (!clean.length) return "NL";
    if (clean.length === 1) return clean[0].slice(0, 2).toUpperCase();
    return (clean[0].charAt(0) + clean[clean.length - 1].charAt(0)).toUpperCase();
  }

  var MOBILE_INNER_RULES =
    ".ngl-intro,.ngl-card-top{padding:20px 18px!important}" +
    ".ngl-h1{font-size:24px!important}" +
    ".ngl-sec-h{font-size:19px!important;justify-content:space-between!important}" +
    ".ngl-stats-3{padding:14px 6px!important;margin-bottom:24px!important}" +
    ".ngl-stats-4{grid-template-columns:repeat(2,1fr)!important;gap:10px 0!important;padding:14px 8px!important;margin-bottom:24px!important}" +
    ".ngl-stats-4 .ngl-stat-cell:nth-child(2){border-right:none!important}" +
    ".ngl-stats-4 .ngl-stat-cell:nth-child(1),.ngl-stats-4 .ngl-stat-cell:nth-child(2){border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:10px}" +
    ".ngl-stat-n{font-size:24px!important}.ngl-stat-l{font-size:11.5px!important}" +
    ".ngl-pgrid{grid-template-columns:1fr!important;gap:14px!important}" +
    ".ngl-pub-row{flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:16px!important}" +
    ".ngl-pub-yr{flex:0 0 auto!important;align-self:flex-start!important;width:auto!important;font-size:12.5px!important;padding:4.5px 11px!important;border-radius:7px!important;margin:0!important}" +
    ".ngl-pub-main{flex:0 0 auto!important;width:100%!important;min-width:0!important}" +
    ".ngl-pub-title{font-size:15.5px!important;line-height:1.42!important}" +
    ".ngl-pub-auth{font-size:13.5px!important;line-height:1.5!important}" +
    ".ngl-pub-venue{font-size:12.5px!important;padding:3px 9px!important}" +
    ".ngl-pub-act{align-self:flex-start!important;width:100%!important;padding-top:6px;border-top:1px solid #F1F1E8}" +
    ".ngl-paper-btn{font-size:12.5px!important;padding:7.5px 15px!important}" +
    ".ngl-lh-hero{flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;padding:22px 18px!important;gap:18px!important}" +
    ".ngl-lh-pwrap{flex:0 0 auto!important;width:184px!important;margin:0 auto!important}" +
    ".ngl-lh-img{width:184px!important;margin:0 auto!important}" +
    ".ngl-lh-info{flex:0 0 auto!important;width:100%!important}" +
    ".ngl-lh-btns{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:8px!important}" +
    ".ngl-lh-btns a{margin:0!important}" +
    ".ngl-lh-name{font-size:23px!important}" +
    ".ngl-gold-btn,.ngl-outline-light{font-size:13.5px!important;padding:11px 18px!important;white-space:normal!important;text-align:center!important;box-sizing:border-box!important;max-width:100%!important}" +
    ".ngl-banner{padding:20px 18px!important;flex-direction:column!important;align-items:stretch!important;gap:14px!important}" +
    ".ngl-banner>div:first-child{flex:0 0 auto!important}" +
    ".ngl-banner .ngl-gold-btn,.ngl-banner .ngl-outline-light{width:100%!important;margin-left:0!important;margin-right:0!important;box-sizing:border-box!important;justify-content:center!important}";

  var PORTAL_STYLE =
    "<style>" +
      ".ngl-root{font-family:var(--font-secondary,'Helvetica Now Text','Helvetica Neue',Helvetica,Arial,sans-serif);color:#1F3330;container-type:inline-size}" +
      ".ngl-intro{background:#FFFFFF;border:1px solid #E1E2D4;border-top:3px solid #C5A358;border-radius:16px;padding:26px 30px;box-shadow:0 2px 6px rgba(7,61,61,.04),0 10px 22px -6px rgba(7,61,61,.05);box-sizing:border-box}" +
      ".ngl-card-top{background:#FFFFFF;border:1px solid #E1E2D4;border-top:3px solid #C5A358;border-radius:16px;padding:26px 28px;box-sizing:border-box;box-shadow:0 2px 6px rgba(7,61,61,.04),0 10px 22px -6px rgba(7,61,61,.05);transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}" +
      ".ngl-card-top:hover{transform:translateY(-2px);border-color:#C5A358!important;box-shadow:0 8px 22px -4px rgba(7,61,61,.10)}" +
      ".ngl-card-left{background:#FFFFFF;border:1px solid #E1E2D4;border-left:3.5px solid #C5A358;border-radius:13px;box-sizing:border-box;box-shadow:0 2px 5px rgba(7,61,61,.03),0 6px 16px -6px rgba(7,61,61,.05);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease,background-color .18s ease}" +
      ".ngl-card-left:hover{background:#FCFBF8!important;border-color:#C5A358!important;border-left-color:#073D3D!important;transform:translateY(-2px);box-shadow:0 8px 20px -4px rgba(7,61,61,.09)}" +
      ".ngl-stats-3{display:grid;grid-template-columns:repeat(3,1fr);background:linear-gradient(135deg,#052B2B 0%,#073D3D 58%,#0B4A48 100%);border:1px solid rgba(230,201,129,.25);border-radius:16px;padding:20px 12px;margin:0 0 34px;box-shadow:0 6px 20px -6px rgba(7,61,61,.14)}" +
      ".ngl-stats-4{display:grid;grid-template-columns:repeat(4,1fr);background:linear-gradient(135deg,#052B2B 0%,#073D3D 58%,#0B4A48 100%);border:1px solid rgba(230,201,129,.25);border-radius:16px;padding:20px 12px;margin:0 0 34px;box-shadow:0 6px 20px -6px rgba(7,61,61,.14)}" +
      ".ngl-stat-cell{text-align:center;padding:6px 10px;border-right:1px solid rgba(255,255,255,.12)}" +
      ".ngl-stat-cell:last-child{border-right:none}" +
      ".ngl-stat-n{font-family:var(--font-primary,'Nexa',sans-serif);font-size:34px;font-weight:800;color:#E6C981;line-height:1.1}" +
      ".ngl-stat-l{font-size:14px;color:#CFE0DC;margin-top:6px;line-height:1.3}" +
      ".ngl-sec-h{display:flex;align-items:center;gap:10px;font-family:var(--font-primary,'Nexa','Helvetica Now Text',Arial,sans-serif);font-size:22px;font-weight:800;line-height:1.3;color:#073D3D;margin:0 0 18px;padding-bottom:10px;border-bottom:1px solid #E5E6DA}" +
      ".ngl-pill{display:inline-block;background:#073D3D;color:#E6C981;font-family:var(--font-secondary,'Helvetica Now Text',Arial,sans-serif);font-size:13px;font-weight:700;line-height:1.2;padding:3px 11px;border-radius:999px;flex-shrink:0}" +
      ".ngl-gold-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#E6C981;color:#052B2B!important;font-size:15px;font-weight:700;line-height:1.2;padding:13px 26px;border-radius:999px;text-decoration:none!important;white-space:nowrap;transition:transform .2s ease,background-color .2s ease,box-shadow .2s ease}" +
      ".ngl-gold-btn:hover{background:#F0D694!important;transform:translateY(-1px);box-shadow:0 6px 16px rgba(0,0,0,.18)}" +
      ".ngl-outline-light{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.36);color:#FFFFFF!important;font-size:14.5px;font-weight:700;line-height:1.2;padding:11px 20px;border-radius:999px;text-decoration:none!important;transition:all .18s ease}" +
      ".ngl-outline-light:hover{border-color:#E6C981!important;background:rgba(230,201,129,.14)!important;color:#E6C981!important;transform:translateY(-1px)}" +
      ".ngl-paper-btn{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #073D3D;background:#FFFFFF;color:#073D3D!important;font-size:13.5px;font-weight:700;line-height:1.2;text-decoration:none!important;padding:9px 18px;border-radius:999px;white-space:nowrap;flex-shrink:0;transition:all .18s ease}" +
      ".ngl-paper-btn:hover{background:#073D3D!important;color:#E6C981!important;transform:translateY(-1px)}" +
      ".ngl-pathway{display:flex;align-items:center;justify-content:space-between;gap:14px;background:#FFFFFF;border:1px solid #E1E2D4;border-radius:14px;padding:15px 18px;color:#073D3D!important;text-decoration:none!important;box-shadow:0 1px 4px rgba(7,61,61,.03);transition:all .2s ease}" +
      ".ngl-pathway:hover{border-color:#C5A358!important;background:#FCFBF8!important;transform:translateY(-1px);box-shadow:0 6px 16px rgba(7,61,61,.07)}" +
      ".ngl-pathway:hover .ngl-pw-arr{background:#073D3D!important;color:#E6C981!important;transform:translateX(2px)}" +
      "@media (max-width:640px){" + MOBILE_INNER_RULES + "}" +
      "@container (max-width:600px){" + MOBILE_INNER_RULES + "}" +
      ".is-mobile .ngl-pub-row{flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:16px!important}" +
      ".is-mobile .ngl-pub-yr{flex:0 0 auto!important;align-self:flex-start!important;width:auto!important;font-size:12.5px!important;padding:4.5px 11px!important;border-radius:7px!important;margin:0!important}" +
      ".is-mobile .ngl-pub-main{flex:0 0 auto!important;width:100%!important;min-width:0!important}" +
      ".is-mobile .ngl-pub-act{align-self:flex-start!important;width:100%!important;padding-top:6px;border-top:1px solid #F1F1E8}" +
      ".is-mobile .ngl-lh-hero{flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;padding:22px 18px!important;gap:18px!important}" +
      ".is-mobile .ngl-lh-pwrap,.is-mobile .ngl-lh-img{width:184px!important;margin:0 auto!important;flex:0 0 auto!important}" +
      ".is-mobile .ngl-lh-btns{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:8px!important}" +
      ".is-mobile .ngl-lh-btns a{margin:0!important}" +
      ".is-mobile .ngl-stats-4{grid-template-columns:repeat(2,1fr)!important;gap:10px 0!important;padding:14px 8px!important}" +
      ".is-mobile .ngl-stats-4 .ngl-stat-cell:nth-child(2){border-right:none!important}" +
      ".is-mobile .ngl-pgrid{grid-template-columns:1fr!important;gap:14px!important}" +
      ".is-mobile .ngl-banner{flex-direction:column!important;align-items:stretch!important;padding:20px 18px!important;gap:14px!important}" +
      ".is-mobile .ngl-banner .ngl-gold-btn,.is-mobile .ngl-banner .ngl-outline-light{width:100%!important;margin-left:0!important;margin-right:0!important;box-sizing:border-box!important}" +
    "</style>";

  var PERSON_CARD_STYLE =
    "<style>" +
      ".ngl-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(316px,100%),1fr));gap:20px;margin:0 0 30px}" +
      ".ngl-mcard{background:#FFFFFF;border:1px solid #E1E2D4;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box;box-shadow:0 3px 8px rgba(7,61,61,.04),0 12px 26px -8px rgba(7,61,61,.09);transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s cubic-bezier(.16,1,.3,1),border-color .22s ease}" +
      ".ngl-mcard:hover{transform:translateY(-4px);border-color:#C5A358!important;box-shadow:0 20px 38px -12px rgba(7,61,61,.17)}" +
      ".ngl-mban{height:68px;background-color:#052B2B;background-size:cover,100% 100%;background-position:center,center;background-repeat:no-repeat;border-bottom:2.5px solid #C5A358;display:flex;align-items:center;justify-content:flex-end;padding:0 13px;gap:6px;box-sizing:border-box;flex-shrink:0;position:relative}" +
      ".ngl-cov-0{background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20380%20100%22%20preserveAspectRatio=%22xMidYMid%20slice%22%3E%3Cg%20stroke=%22%2355B5AA%22%20stroke-width=%220.55%22%20stroke-opacity=%220.16%22%3E%3Cpath%20d=%22M90%2025h290M90%2050h290M90%2075h290M140%200v100M200%200v100M260%200v100M320%200v100%22/%3E%3C/g%3E%3Cg%20fill=%22none%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.40%22%20stroke-width=%221.2%22%3E%3Ccircle%20cx=%22204%22%20cy=%2250%22%20r=%2228%22%20stroke-dasharray=%226.2%204.2%22%20stroke-width=%224.5%22%20stroke-opacity=%220.26%22/%3E%3Ccircle%20cx=%22204%22%20cy=%2250%22%20r=%2222.5%22/%3E%3Ccircle%20cx=%22204%22%20cy=%2250%22%20r=%2211%22/%3E%3Ccircle%20cx=%22204%22%20cy=%2250%22%20r=%223.8%22%20fill=%22%23E6C981%22%20fill-opacity=%220.42%22/%3E%3Cpath%20d=%22M204%2018v9M204%2073v9M172%2050h9M227%2050h9M181%2027l6.5%206.5M220.5%2066.5l6.5%206.5M227%2027l-6.5%206.5M187.5%2066.5L181%2073%22/%3E%3Ccircle%20cx=%22148%22%20cy=%2272%22%20r=%2213.5%22%20stroke-dasharray=%224.5%203.2%22%20stroke-width=%223.2%22%20stroke-opacity=%220.24%22/%3E%3Ccircle%20cx=%22148%22%20cy=%2272%22%20r=%229.5%22/%3E%3Cpath%20d=%22M112%2082l36-26h24%22%20stroke-opacity=%220.32%22/%3E%3C/g%3E%3Cpath%20d=%22M160%2012a52%2052%200%200%201%2088%2016%22%20fill=%22none%22%20stroke=%22%2362C7BC%22%20stroke-width=%221.05%22%20stroke-dasharray=%223%203%22%20stroke-opacity=%220.42%22/%3E%3C/svg%3E'),linear-gradient(132deg,#042525 0%,#073D3D 55%,#0B4D4A 100%)}" +
      ".ngl-cov-1{background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20380%20100%22%20preserveAspectRatio=%22xMidYMid%20slice%22%3E%3Cg%20fill=%22none%22%20stroke=%22%2353BCB1%22%20stroke-opacity=%220.30%22%20stroke-width=%221.15%22%3E%3Cpath%20d=%22M105%2088c42-20%2098-28%20275-24%22/%3E%3Cpath%20d=%22M128%2096c48-18%20104-24%20252-20%22/%3E%3Cpath%20d=%22M92%2078c46-22%20110-32%20288-28%22%20stroke-dasharray=%224%204%22/%3E%3C/g%3E%3Cg%20fill=%22none%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.42%22%20stroke-width=%221.25%22%3E%3Cpath%20d=%22M202%2038l7.8%209.8a10%2010%200%201%201-15.6%200L202%2038z%22/%3E%3Cpath%20d=%22M186%2030a22%2022%200%200%201%2032%200%22%20stroke-opacity=%220.36%22/%3E%3Cpath%20d=%22M178%2022a33%2033%200%200%201%2048%200%22%20stroke-opacity=%220.26%22/%3E%3Cpath%20d=%22M170%2014a44%2044%200%200%201%2064%200%22%20stroke-opacity=%220.18%22/%3E%3Cpath%20d=%22M126%2044h24l10-11h16%22%20stroke-opacity=%220.34%22/%3E%3C/g%3E%3Cg%20fill=%22%23E6C981%22%20fill-opacity=%220.68%22%3E%3Ccircle%20cx=%22126%22%20cy=%2244%22%20r=%222.2%22/%3E%3Ccircle%20cx=%22176%22%20cy=%2233%22%20r=%222.2%22/%3E%3Ccircle%20cx=%22164%22%20cy=%2272%22%20r=%222.1%22/%3E%3Ccircle%20cx=%22242%22%20cy=%2266%22%20r=%222.1%22/%3E%3C/g%3E%3C/svg%3E'),linear-gradient(132deg,#042729 0%,#073D3D 55%,#0B4F4A 100%)}" +
      ".ngl-cov-2{background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20380%20100%22%20preserveAspectRatio=%22xMidYMid%20slice%22%3E%3Cg%20fill=%22none%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.42%22%20stroke-width=%221.25%22%3E%3Cpath%20d=%22M182%2018h-10v10M232%2018h10v10M182%2078h-10V68M232%2078h10V68%22/%3E%3Cpath%20d=%22M207%2068V40%22%20stroke-opacity=%220.48%22/%3E%3Cpath%20d=%22M207%2055c-10-1-16-7.5-17-17%209.5%200%2016%205.5%2017%2017z%22%20stroke=%22%2362C9BE%22%20stroke-opacity=%220.55%22/%3E%3Cpath%20d=%22M207%2049c9.5-1%2015-6.5%2016-15-8.5%200-15%204.8-16%2015z%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.48%22/%3E%3C/g%3E%3Cg%20fill=%22none%22%20stroke=%22%2358B9AE%22%20stroke-opacity=%220.34%22%20stroke-width=%221%22%3E%3Cpath%20d=%22M120%2024l30%2014-22%2028%2036%2010M150%2038l22-10M150%2038l22%2030%22/%3E%3C/g%3E%3Cg%20fill=%22%23E6C981%22%20fill-opacity=%220.7%22%3E%3Ccircle%20cx=%22120%22%20cy=%2224%22%20r=%222.3%22/%3E%3Ccircle%20cx=%22150%22%20cy=%2238%22%20r=%222.7%22/%3E%3Ccircle%20cx=%22128%22%20cy=%2266%22%20r=%222.2%22/%3E%3Ccircle%20cx=%22164%22%20cy=%2276%22%20r=%222.3%22/%3E%3C/g%3E%3C/svg%3E'),linear-gradient(132deg,#05262B 0%,#073B3E 55%,#0A4A4F 100%)}" +
      ".ngl-cov-3{background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20380%20100%22%20preserveAspectRatio=%22xMidYMid%20slice%22%3E%3Cg%20fill=%22none%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.38%22%20stroke-width=%221.2%22%3E%3Cpolygon%20points=%22152,84%20178,44%20252,44%20232,84%22/%3E%3Cpath%20d=%22M177%2084l21-40M204%2084l20-40M161%2071h78M170%2057h76%22%20stroke-opacity=%220.28%22/%3E%3Ccircle%20cx=%22232%22%20cy=%2220%22%20r=%227.5%22%20stroke-opacity=%220.48%22/%3E%3Cpath%20d=%22M232%206v4M232%2030v4M218%2020h4M242%2020h4M222%2010l3%203M239%2027l3%203M242%2010l-3%203M225%2027l-3%203%22/%3E%3C/g%3E%3Cg%20fill=%22none%22%20stroke=%22%2355BBAE%22%20stroke-opacity=%220.34%22%20stroke-width=%221%22%3E%3Cpath%20d=%22M110%2062h24l10%2012h22%22/%3E%3Cpath%20d=%22M122%2036h20l12%2012h20%22/%3E%3C/g%3E%3Cg%20fill=%22%23E6C981%22%20fill-opacity=%220.65%22%3E%3Ccircle%20cx=%22110%22%20cy=%2262%22%20r=%222.1%22/%3E%3Ccircle%20cx=%22122%22%20cy=%2236%22%20r=%222.1%22/%3E%3Ccircle%20cx=%22174%22%20cy=%2248%22%20r=%222.1%22/%3E%3C/g%3E%3C/svg%3E'),linear-gradient(132deg,#052B26 0%,#073E3A 55%,#0D4E44 100%)}" +
      ".ngl-cov-4{background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20380%20100%22%20preserveAspectRatio=%22xMidYMid%20slice%22%3E%3Cg%20fill=%22none%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.40%22%20stroke-width=%221.25%22%3E%3Cpath%20d=%22M176%2082c4-34%2028-58%2066-66-4%2038-28%2062-66%2066z%22/%3E%3Cpath%20d=%22M176%2082l58-58%22%20stroke-opacity=%220.44%22/%3E%3Cpath%20d=%22M196%2062l-3.5-15M210%2048l-3-14M198%2060l16%203M212%2046l14%203%22%20stroke-opacity=%220.30%22/%3E%3C/g%3E%3Cg%20fill=%22none%22%20stroke=%22%2357BBAF%22%20stroke-opacity=%220.30%22%20stroke-width=%221%22%3E%3Cpolygon%20points=%22128,24%20139,18%20150,24%20150,37%20139,43%20128,37%22/%3E%3Cpolygon%20points=%22150,37%20161,31%20172,37%20172,50%20161,56%20150,50%22/%3E%3Cpolygon%20points=%22117,44%20128,38%20139,44%20139,57%20128,63%20117,57%22/%3E%3C/g%3E%3Ccircle%20cx=%22139%22%20cy=%2230.5%22%20r=%222.1%22%20fill=%22%23E6C981%22%20fill-opacity=%220.64%22/%3E%3Ccircle%20cx=%22161%22%20cy=%2243.5%22%20r=%222.1%22%20fill=%22%23E6C981%22%20fill-opacity=%220.64%22/%3E%3C/svg%3E'),linear-gradient(132deg,#052C28 0%,#08403C 55%,#0C5046 100%)}" +
      ".ngl-cov-5{background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20380%20100%22%20preserveAspectRatio=%22xMidYMid%20slice%22%3E%3Cg%20fill=%22none%22%20stroke=%22%2357BBAF%22%20stroke-opacity=%220.30%22%20stroke-width=%221.1%22%3E%3Cpath%20d=%22M126%2094c16-30%2054-50%20112-44%2022%202%2040%2010%2062%2020%22/%3E%3Cpath%20d=%22M148%2098c14-22%2044-34%2088-30%2020%202%2038%208%2056%2016%22/%3E%3Cpath%20d=%22M106%2090c20-40%2066-66%20138-58%2020%202%2038%208%2056%2016%22%20stroke-dasharray=%224%203%22/%3E%3C/g%3E%3Cg%20fill=%22none%22%20stroke=%22%23E6C981%22%20stroke-opacity=%220.42%22%20stroke-width=%221.2%22%3E%3Ccircle%20cx=%22210%22%20cy=%2228%22%20r=%2210.5%22/%3E%3Cpath%20d=%22M210%2013v6.5M210%2036.5V43M195%2028h6.5M218.5%2028h6.5%22/%3E%3Cpath%20d=%22M138%2018h22l10%2018h-23z%22%20stroke-opacity=%220.28%22/%3E%3Cpath%20d=%22M160%2018h23l7%2018h-20z%22%20stroke-opacity=%220.28%22/%3E%3C/g%3E%3Ccircle%20cx=%22210%22%20cy=%2228%22%20r=%222.3%22%20fill=%22%23E6C981%22%20fill-opacity=%220.76%22/%3E%3C/svg%3E'),linear-gradient(132deg,#04282C 0%,#073D40 55%,#0B4B4E 100%)}" +
      ".ngl-mico{width:29px;height:29px;border-radius:8.5px;background:rgba(4,32,32,.66);border:1px solid rgba(230,201,129,.5);color:#E6C981!important;display:inline-flex;align-items:center;justify-content:center;text-decoration:none!important;box-sizing:border-box;flex-shrink:0;transition:all .18s cubic-bezier(.25,1,.5,1)}" +
      ".ngl-mico svg{display:block;flex-shrink:0}" +
      ".ngl-mico:hover{background:#E6C981!important;border-color:#E6C981!important;color:#052B2B!important;transform:translateY(-1.5px) scale(1.05);box-shadow:0 5px 12px rgba(0,0,0,.28)}" +
      ".ngl-midrow{display:flex;align-items:flex-start;gap:13px;padding:0 14px 2px;background:#FFFFFF;position:relative;z-index:2;box-sizing:border-box}" +
      ".ngl-midrow-al{padding-bottom:15px}" +
      ".ngl-mphoto{width:104px;height:104px;margin-top:-47px;border-radius:20px;border:3px solid #FFFFFF;box-shadow:0 0 0 1.5px #C5A358,0 10px 22px -6px rgba(7,61,61,.24);flex-shrink:0;box-sizing:border-box;overflow:hidden;background:#FFFFFF;transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .3s cubic-bezier(.16,1,.3,1)}" +
      ".ngl-mcard:hover .ngl-mphoto{transform:translateY(-1.5px) scale(1.03)}" +
      ".ngl-mphoto img{width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;margin:0!important;padding:0!important;border:none!important;border-radius:0!important;display:block!important}" +
      ".ngl-mmono{width:100%;height:100%;background:linear-gradient(135deg,#052B2B 0%,#0B4A48 100%);color:#E6C981;font-family:var(--font-primary,'Nexa','Helvetica Now Text',Arial,sans-serif);font-size:25px;font-weight:800;letter-spacing:.5px;display:flex;align-items:center;justify-content:center;user-select:none}" +
      ".ngl-mmeta{flex:1;min-width:0;min-height:57px;padding-top:9px;display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;text-align:left;gap:5.5px;box-sizing:border-box}" +
      ".ngl-mname{font-size:16px;font-weight:800;color:#073D3D;line-height:1.25;letter-spacing:-.01em;margin:0;word-break:normal;overflow-wrap:break-word}" +
      ".ngl-mstrow{display:flex;flex-wrap:wrap;align-items:center;gap:5px}" +
      ".ngl-mstatus{display:inline-flex;align-items:center;gap:5.5px;padding:3.5px 10px;border-radius:999px;background:#F6F3E8;border:1px solid #DFD3B2;color:#073D3D;font-size:11px;font-weight:700;line-height:1.25;white-space:nowrap}" +
      ".ngl-mstdot{width:5px;height:5px;border-radius:50%;background:#073D3D;display:inline-block;flex-shrink:0}" +
      ".ngl-mra{display:inline-flex;align-items:center;padding:2.5px 7.5px;border-radius:999px;background:#073D3D;border:1px solid #C5A358;color:#E6C981;font-size:9.5px;font-weight:800;letter-spacing:.45px;line-height:1.25;white-space:nowrap}" +
      ".ngl-mbody{padding:10px 12px 12px;display:flex;flex-direction:column;flex:1;box-sizing:border-box}" +
      ".ngl-mtray{padding:10px;border-radius:12px;background:#FAF9F4;border:1px solid #EAE6D7;display:flex;flex-wrap:wrap;align-content:flex-start;gap:5.5px;flex:1;box-sizing:border-box}" +
      ".ngl-mskill{display:inline-flex;align-items:center;gap:4.5px;padding:4px 9px;border-radius:999px;background:#FFFFFF;border:1px solid #DDD6BE;color:#073D3D;font-size:11px;font-weight:600;line-height:1.25;transition:border-color .18s ease}" +
      ".ngl-mcard:hover .ngl-mskill{border-color:#C5A358}" +
      ".ngl-mskill svg{color:#9A792E;flex-shrink:0;display:block}" +
      "@media (max-width:640px){.ngl-pgrid{grid-template-columns:1fr!important;gap:14px!important}}" +
      "@media (max-width:350px){.ngl-mphoto{width:92px;height:92px;margin-top:-41px;border-radius:18px}.ngl-mmeta{min-height:51px;padding-top:7px}.ngl-mname{font-size:15px}.ngl-mstatus{font-size:10.5px;padding:3px 8.5px}}" +
    "</style>";

  var SVG_RG_VEC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.2 6.4h5.3c2.55 0 4.15 1.32 4.15 3.55 0 1.62-.88 2.82-2.42 3.32l3.12 5.73h-2.62l-2.78-5.33H6.75V19H4.2V6.4zm2.55 2.12v3.25h2.42c1.22 0 1.92-.6 1.92-1.62 0-1.03-.7-1.63-1.92-1.63H6.75z"></path><path d="M21.4 6.7h-2.85v1.38h1.42c-.18.72-.78 1.14-1.52 1.14-1.12 0-1.84-.82-1.84-2.02s.72-2.02 1.84-2.02c.62 0 1.12.3 1.42.82l1.32-.78c-.52-.92-1.5-1.44-2.74-1.44-2.02 0-3.42 1.42-3.42 3.42s1.4 3.42 3.42 3.42c1.92 0 3.14-1.3 3.14-3.22 0-.28-.04-.5-.19-.7z"></path></svg>';
  var SVG_GS_VEC = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 1.8 8.5 12 14l8.4-4.53V16h1.8V8.5L12 3zm-6.2 8.76v3.64C5.8 18.05 8.58 20 12 20s6.2-1.95 6.2-4.6v-3.64L12 15.1l-6.2-3.34z"></path></svg>';
  var SVG_MAIL_MINI = '<svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2.5"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>';

  function getSkillIconSvg(skill) {
    var s = String(skill || "").toLowerCase();
    if (/iot|sensor|remote|wireless/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"></circle><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"></path></svg>';
    }
    if (/irrigation|solar|energy|hydro|water|aquaculture/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>';
    }
    if (/ai|machine learning|deep learning|vision|neural/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"></path></svg>';
    }
    if (/pcb|microcontroller|edge|hardware|circuit|arduino|electronic/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"></path></svg>';
    }
    if (/cad|solidworks|autocad|mechanical|machinery|design/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>';
    }
    if (/python|matlab|software|web|program|code/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>';
    }
    if (/data|arcgis|qgis|gis|analysis|model/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>';
    }
    if (/writ|debate|present|paper/.test(s)) {
      return '<svg width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>';
    }
    return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  }
  var SVG_CALENDAR = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';

  function buildIntroCard(eyebrow, heading, introHtml, bottomMargin) {
    return (
      '<div class="ngl-intro" style="margin:0 0 ' + (bottomMargin || "28px") + '">' +
        '<div style="margin:0 0 12px;font-size:12.5px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#073D3D;text-transform:uppercase"><span style="display:inline-block;width:26px;height:2.5px;background:#C5A358;vertical-align:middle;margin-right:10px"></span>' + esc(eyebrow) + "</div>" +
        '<div class="ngl-h1" style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:28px;font-weight:800;line-height:1.3;color:#073D3D;margin:0 0 12px">' + esc(heading) + "</div>" +
        '<p style="font-size:16px;font-weight:400;line-height:1.7;color:#1F3330;margin:0">' + introHtml + "</p>" +
      "</div>"
    );
  }

  function buildSecHead(title, count) {
    var pill = (count !== null && count !== undefined) ? '<span class="ngl-pill">' + count + "</span>" : "";
    return '<div class="ngl-sec-h"><span>' + esc(title) + "</span>" + pill + "</div>";
  }

  function buildSubHead(label) {
    return '<div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:1.8px;line-height:1.4;color:#566B67;text-transform:uppercase;margin:0 0 14px"><span style="width:16px;height:2px;background:#C5A358;display:inline-block"></span><span>' + esc(label) + "</span></div>";
  }

  function buildBanner(title, subHtml, btnText, btnUrl, newTab) {
    var target = newTab ? ' target="_blank" rel="noopener noreferrer"' : "";
    return (
      '<div class="ngl-banner" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;background:linear-gradient(135deg,#052B2B 0%,#073D3D 60%,#0B4A48 100%);border:1px solid rgba(230,201,129,.24);border-radius:16px;padding:26px 30px;margin-top:24px">' +
        '<div style="flex:1 1 280px">' +
          '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:20px;font-weight:800;line-height:1.3;color:#FFFFFF;margin:0 0 5px">' + esc(title) + "</div>" +
          '<div style="font-size:15.5px;font-weight:400;line-height:1.6;color:#CFE0DC">' + subHtml + "</div>" +
        "</div>" +
        '<a class="ngl-gold-btn" href="' + esc(normUrl(btnUrl) || "#") + '"' + target + ">" + esc(btnText) + "</a>" +
      "</div>"
    );
  }

  function coverSeedFromText(str) {
    var s = String(str || "");
    var sum = 0;
    for (var i = 0; i < s.length; i++) sum = (sum * 31 + s.charCodeAt(i)) >>> 0;
    return sum % 6;
  }

  function buildSinglePersonCard(p, autoFallback, showSkills, statusLabel, coverIdx) {
    var nm = String(p.name || "").trim();
    var pUrl = normUrl(p.photo);
    var avatar = pUrl
      ? '<img class="ngl-mavatar" src="' + esc(pUrl) + '" alt="' + esc(nm) + '" style="width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;margin:0!important;padding:0!important;border:none!important;border-radius:0!important;display:block!important" />'
      : '<div class="ngl-mmono" aria-hidden="true">' + esc(smartInitials(nm)) + "</div>";

    var cIdx = typeof coverIdx === "number" ? ((coverIdx % 6) + 6) % 6 : coverSeedFromText(nm);
    var stText = String(statusLabel || (showSkills ? "Lab Researcher" : "Lab Graduate")).trim();
    var statusPill = '<span class="ngl-mstatus"><span class="ngl-mstdot"></span><span>' + esc(stText) + "</span></span>";

    var roleHtml = "";
    var skHtml = "";
    var hasSkillTray = false;
    if (showSkills) {
      var roleRaw = String(p.roleBadge || "").trim();
      if (roleRaw) {
        var shortRole = /^research\s+assistant$/i.test(roleRaw) ? "RA" : roleRaw;
        roleHtml = '<span class="ngl-mra" title="' + esc(roleRaw) + '">' + esc(shortRole) + "</span>";
      }
      var skArr = splitTags(p.skills);
      if (skArr.length) {
        hasSkillTray = true;
        skHtml = '<div class="ngl-mbody"><div class="ngl-mtray">' + skArr.map(function (sk) {
          return '<span class="ngl-mskill">' + getSkillIconSvg(sk) + "<span>" + esc(sk) + "</span></span>";
        }).join("") + "</div></div>";
      }
    }

    var rgRaw = String(p.rgUrl || "").trim();
    var gsRaw = String(p.scholarUrl || "").trim();
    var emRaw = String(p.email || "").trim().replace(/^mailto:/i, "");
    var rgHref = rgRaw.toLowerCase() === "none" ? "" : (normUrl(rgRaw) || (autoFallback !== false ? "https://www.researchgate.net/search/researcher?q=" + encodeURIComponent(nm) : ""));
    var gsHref = gsRaw.toLowerCase() === "none" ? "" : (normUrl(gsRaw) || (autoFallback !== false ? "https://scholar.google.com/citations?view_op=search_authors&mauthors=" + encodeURIComponent(nm) : ""));

    var iconsHtml = "";
    if (rgHref) iconsHtml += '<a class="ngl-mico" href="' + esc(rgHref) + '" target="_blank" rel="noopener noreferrer" title="ResearchGate \u2014 ' + esc(nm) + '">' + SVG_RG_VEC + "</a>";
    if (gsHref) iconsHtml += '<a class="ngl-mico" href="' + esc(gsHref) + '" target="_blank" rel="noopener noreferrer" title="Google Scholar \u2014 ' + esc(nm) + '">' + SVG_GS_VEC + "</a>";
    if (emRaw) iconsHtml += '<a class="ngl-mico" href="mailto:' + esc(emRaw) + '" title="Email ' + esc(nm) + " (" + esc(emRaw) + ')">' + SVG_MAIL_MINI + "</a>";

    return (
      '<div class="ngl-mcard">' +
        '<div class="ngl-mban ngl-cov-' + cIdx + '">' + iconsHtml + "</div>" +
        '<div class="ngl-midrow' + (hasSkillTray ? "" : " ngl-midrow-al") + '">' +
          '<div class="ngl-mphoto">' + avatar + "</div>" +
          '<div class="ngl-mmeta">' +
            '<div class="ngl-mname">' + esc(nm) + "</div>" +
            '<div class="ngl-mstrow">' + statusPill + roleHtml + "</div>" +
          "</div>" +
        "</div>" +
        skHtml +
      "</div>"
    );
  }

  function buildPersonCards(list, autoFallback, showSkills, statusLabel) {
    var clean = activeRows(list, "name");
    if (!clean.length) {
      return '<div style="background:#FAF9F5;border:1px dashed #D5D2C2;border-radius:13px;padding:15px 18px;font-size:15px;color:#566B67;margin:0 0 24px">No members currently listed in this category.</div>';
    }
    var seed = coverSeedFromText(String(statusLabel || "") + ":" + String(clean[0].name || ""));
    var cards = clean.map(function (p, idx) {
      return buildSinglePersonCard(p, autoFallback, showSkills, statusLabel, (seed + idx * 5) % 6);
    }).join("");
    return '<div class="ngl-pgrid">' + cards + "</div>";
  }

  var GENERATORS = {
    about: function (state) {
      var ab = state.about;
      var introHtml = boldMention(ab.intro, ab.boldLeaderName);
      var mvHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:24px;margin:0 0 24px">' +
          '<div class="ngl-card-top">' +
            '<div style="display:flex;align-items:center;gap:12px;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid #EFEFE6">' +
              '<span style="width:38px;height:38px;border-radius:10px;background:#073D3D;color:#E6C981;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="4"></circle><line x1="12" y1="3" x2="12" y2="5"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="3" y1="12" x2="5" y2="12"></line><line x1="19" y1="12" x2="21" y2="12"></line></svg></span>' +
              '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:19px;font-weight:800;color:#073D3D;line-height:1.3">' + esc(ab.missionTitle || "Our Mission") + "</div>" +
            "</div>" +
            '<p style="font-size:16px;font-weight:400;line-height:1.7;color:#1F3330;margin:0">' + esc(ab.mission) + "</p>" +
          "</div>" +
          '<div class="ngl-card-top">' +
            '<div style="display:flex;align-items:center;gap:12px;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid #EFEFE6">' +
              '<span style="width:38px;height:38px;border-radius:10px;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg></span>' +
              '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:19px;font-weight:800;color:#073D3D;line-height:1.3">' + esc(ab.visionTitle || "Our Vision") + "</div>" +
            "</div>" +
            '<p style="font-size:16px;font-weight:400;line-height:1.7;color:#1F3330;margin:0">' + esc(ab.vision) + "</p>" +
          "</div>" +
        "</div>";

      var pwRows = activeRows(ab.pathways, "title");
      var pwHtml = (ab.showPathways !== false && pwRows.length)
        ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:16px;margin:0 0 26px">' +
            pwRows.map(function (pw) {
              return (
                '<a class="ngl-pathway" href="' + esc(normUrl(pw.url) || "#") + '">' +
                  '<div><div style="font-size:15.5px;font-weight:700;color:#073D3D;line-height:1.3">' + esc(pw.title) + '</div><div style="font-size:13.5px;color:#566B67;margin-top:3px;line-height:1.4">' + esc(pw.subtitle) + "</div></div>" +
                  '<span class="ngl-pw-arr" style="width:30px;height:30px;border-radius:8px;background:#F6F3E8;color:#073D3D;display:inline-flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0;transition:all .2s ease">\u2192</span>' +
                "</a>"
              );
            }).join("") +
          "</div>"
        : "";

      return PORTAL_STYLE + '<div class="ngl-root">' + buildIntroCard(ab.eyebrow, ab.heading, introHtml, "24px") + mvHtml + pwHtml + buildBanner(ab.ctaTitle, esc(ab.ctaText), ab.ctaBtnText, ab.ctaBtnUrl, true) + "</div>";
    },

    labHead: function (state) {
      var lh = state.labHead;
      var aff = [lh.roleLine1, lh.roleLine2, lh.roleLine3].filter(Boolean).map(esc).join("<br>");
      var btns = "";
      if (lh.email) {
        btns += '<a class="ngl-gold-btn" href="mailto:' + esc(lh.email.trim()) + '" style="font-size:14px;padding:10px 18px;margin:0 8px 8px 0"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg><span>' + esc(lh.email.trim()) + "</span></a>";
      }
      if (normUrl(lh.orcidUrl)) btns += '<a class="ngl-outline-light" href="' + esc(normUrl(lh.orcidUrl)) + '" target="_blank" rel="noopener noreferrer" style="font-size:14px;padding:9px 17px;margin:0 8px 8px 0"><span>ORCID</span><span>\u2197</span></a>';
      if (normUrl(lh.rgUrl)) btns += '<a class="ngl-outline-light" href="' + esc(normUrl(lh.rgUrl)) + '" target="_blank" rel="noopener noreferrer" style="font-size:14px;padding:9px 17px;margin:0 8px 8px 0"><span>ResearchGate</span><span>\u2197</span></a>';
      if (normUrl(lh.scholarUrl)) btns += '<a class="ngl-outline-light" href="' + esc(normUrl(lh.scholarUrl)) + '" target="_blank" rel="noopener noreferrer" style="font-size:14px;padding:9px 17px;margin:0 8px 8px 0"><span>Google Scholar</span><span>\u2197</span></a>';
      if (normUrl(lh.bauUrl)) btns += '<a class="ngl-outline-light" href="' + esc(normUrl(lh.bauUrl)) + '" target="_blank" rel="noopener noreferrer" style="font-size:14px;padding:9px 17px;margin:0 8px 8px 0"><span>BAU Profile</span><span>\u2197</span></a>';

      var eduRows = activeRows(lh.education, "degree").map(function (ed) {
        return (
          '<div style="display:flex;gap:15px;align-items:flex-start;padding:13px 0;border-top:1px solid #EFEFE6">' +
            '<div style="flex:0 0 62px;text-align:center;background:#073D3D;color:#E6C981;font-size:14px;font-weight:800;border-radius:8px;padding:6px 0;line-height:1.2">' + esc(ed.year) + "</div>" +
            '<div><div style="font-size:15.5px;font-weight:700;color:#073D3D;line-height:1.4">' + esc(ed.degree) + '</div><div style="font-size:14.5px;color:#566B67;margin-top:2px;line-height:1.45">' + esc(ed.institution) + "</div></div>" +
          "</div>"
        );
      }).join("");

      var tags = splitTags(lh.interests).map(function (t) {
        return '<span style="display:inline-block;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;font-size:14px;font-weight:600;line-height:1.4;padding:7px 14px;border-radius:8px;margin:0 8px 9px 0">' + esc(t) + "</span>";
      }).join("");

      var honRows = activeRows(lh.honours, "title").map(function (h) {
        return (
          '<div style="display:flex;align-items:flex-start;gap:11px;padding:13px 0;border-top:1px solid #EFEFE6">' +
            '<span style="width:7px;height:7px;border-radius:50%;background:#C5A358;margin-top:7px;flex-shrink:0"></span>' +
            '<div><div style="font-size:15.5px;font-weight:700;color:#073D3D;line-height:1.4">' + esc(h.title) + '</div><div style="font-size:14.5px;color:#566B67;margin-top:2px;line-height:1.45">' + esc(h.detail) + "</div></div>" +
          "</div>"
        );
      }).join("");

      return (
        PORTAL_STYLE +
        '<div class="ngl-root">' +
          '<div class="ngl-lh-hero" style="display:flex;flex-wrap:wrap;align-items:center;gap:32px;background:linear-gradient(135deg,#052B2B 0%,#073D3D 58%,#0B4A48 100%);border:1px solid rgba(230,201,129,.25);border-radius:18px;padding:30px 32px;margin:0 0 24px;box-shadow:0 8px 24px -6px rgba(7,61,61,.16)">' +
            '<div class="ngl-lh-pwrap" style="flex:0 0 216px;max-width:100%"><img class="ngl-lh-img" src="' + esc(normUrl(lh.photoUrl)) + '" alt="' + esc(lh.name) + '" style="width:216px!important;max-width:100%!important;height:auto!important;object-fit:cover!important;margin:0!important;display:block!important;border-radius:14px;border:3px solid #C5A358;box-shadow:0 8px 22px rgba(0,0,0,.28)" /></div>' +
            '<div class="ngl-lh-info" style="flex:1 1 360px;min-width:0">' +
              '<div style="margin:0 0 10px;font-size:12.5px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#E6C981;text-transform:uppercase"><span style="display:inline-block;width:26px;height:2.5px;background:#E6C981;vertical-align:middle;margin-right:10px"></span>' + esc(lh.eyebrow) + "</div>" +
              '<div class="ngl-lh-name" style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:30px;font-weight:800;line-height:1.22;color:#FFFFFF;margin:0 0 10px">' + esc(lh.name) + "</div>" +
              '<div style="font-size:16px;font-weight:400;line-height:1.65;color:#CFE0DC;margin:0 0 20px">' + aff + "</div>" +
              '<div class="ngl-lh-btns">' + btns + "</div>" +
            "</div>" +
          "</div>" +
          '<div class="ngl-card-top" style="margin:0 0 24px">' +
            '<div style="margin:0 0 12px;font-size:12.5px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#073D3D;text-transform:uppercase"><span style="display:inline-block;width:24px;height:2.5px;background:#C5A358;vertical-align:middle;margin-right:10px"></span>' + esc(lh.bioEyebrow || "BIOGRAPHY") + "</div>" +
            '<p style="font-size:16px;font-weight:400;line-height:1.72;color:#1F3330;margin:0">' + esc(lh.biography) + "</p>" +
          "</div>" +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:24px;margin:0 0 24px">' +
            '<div class="ngl-card-top"><div style="margin:0 0 14px;font-size:12.5px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#073D3D;text-transform:uppercase"><span style="display:inline-block;width:24px;height:2.5px;background:#C5A358;vertical-align:middle;margin-right:10px"></span>' + esc(lh.eduEyebrow || "EDUCATION") + "</div>" + eduRows + "</div>" +
            '<div class="ngl-card-top"><div style="margin:0 0 16px;font-size:12.5px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#073D3D;text-transform:uppercase"><span style="display:inline-block;width:24px;height:2.5px;background:#C5A358;vertical-align:middle;margin-right:10px"></span>' + esc(lh.interestsEyebrow || "RESEARCH INTERESTS") + '</div><div style="padding-top:14px;border-top:1px solid #EFEFE6">' + tags + "</div></div>" +
          "</div>" +
          '<div class="ngl-card-top"><div style="margin:0 0 14px;font-size:12.5px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#073D3D;text-transform:uppercase"><span style="display:inline-block;width:24px;height:2.5px;background:#C5A358;vertical-align:middle;margin-right:10px"></span>' + esc(lh.honoursEyebrow || "HONOURS AND MEMBERSHIPS") + '</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(400px,100%),1fr));gap:0 32px">' + honRows + "</div></div>" +
        "</div>"
      );
    },

    students: function (state) {
      var s = state.students;
      var phd = activeRows(s.phd, "name");
      var msRes = activeRows(s.msResearch, "name");
      var msRead = activeRows(s.msReading, "name");
      var ug4 = activeRows(s.ug4, "name");
      var ug3 = activeRows(s.ug3, "name");
      var phdCount = phd.length;
      var msCount = msRes.length + msRead.length;
      var ugCount = ug4.length + ug3.length;
      var totalCount = phdCount + msCount + ugCount;
      var phdTitle = phdCount === 1 ? "Ph.D. Researcher" : "Ph.D. Researchers";
      var fb = s.autoSearchFallback !== false;

      var stats = "";
      if (s.showStatsBar !== false) {
        if (phdCount > 0) {
          stats =
            '<div class="ngl-stats-4">' +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + totalCount + '</div><div class="ngl-stat-l">Active Students</div></div>' +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + phdCount + '</div><div class="ngl-stat-l">' + esc(phdTitle) + "</div></div>" +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + msCount + '</div><div class="ngl-stat-l">M.S. Students</div></div>' +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + ugCount + '</div><div class="ngl-stat-l">Undergraduate Students</div></div>' +
            "</div>";
        } else {
          stats =
            '<div class="ngl-stats-3">' +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + totalCount + '</div><div class="ngl-stat-l">Active Students</div></div>' +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + msCount + '</div><div class="ngl-stat-l">M.S. Students</div></div>' +
              '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + ugCount + '</div><div class="ngl-stat-l">Undergraduate Students</div></div>' +
            "</div>";
        }
      }

      /* Dynamic Ph.D. Researchers section: automatically appears ONLY when >= 1 active Ph.D. researcher */
      var phdSection = phdCount > 0
        ? buildSecHead(phdTitle, phdCount) + buildPersonCards(phd, fb, true, "Ph.D. Researcher") + '<div style="height:8px"></div>'
        : "";

      return (
        PORTAL_STYLE + PERSON_CARD_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(s.eyebrow, s.heading, boldMention(s.intro, s.boldLeaderName), s.showStatsBar !== false ? "22px" : "30px") +
          stats +
          phdSection +
          buildSecHead("M.S. Students", msCount) +
          buildSubHead("RESEARCH SEMESTER") + buildPersonCards(msRes, fb, true, "M.S. Student") +
          buildSubHead("READING SEMESTER") + buildPersonCards(msRead, fb, true, "M.S. Student") +
          '<div style="height:8px"></div>' +
          buildSecHead("Undergraduate Students", ugCount) +
          buildSubHead("LEVEL 4") + buildPersonCards(ug4, fb, true, "Undergraduate Student") +
          buildSubHead("LEVEL 3") + buildPersonCards(ug3, fb, true, "Undergraduate Student") +
          buildBanner(s.ctaTitle, esc(s.ctaText), s.ctaBtnText, s.ctaBtnUrl, /^https?:/i.test(s.ctaBtnUrl)) +
        "</div>"
      );
    },

    alumni: function (state) {
      var al = state.alumni;
      var phd = activeRows(al.phd, "name");
      var phdCo = activeRows(al.phdCo, "name");
      var ms = activeRows(al.ms, "name");
      var msCo = activeRows(al.msCo, "name");
      var bsc = activeRows(al.bsc, "name");
      var phdTot = phd.length + phdCo.length;
      var msTot = ms.length + msCo.length;
      var bscTot = bsc.length;
      var fb = al.autoSearchFallback !== false;

      var stats = al.showStatsBar !== false
        ? '<div class="ngl-stats-3">' +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + phdTot + '</div><div class="ngl-stat-l">' + (phdTot === 1 ? "Ph.D. Graduate" : "Ph.D. Graduates") + "</div></div>" +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + msTot + '</div><div class="ngl-stat-l">' + (msTot === 1 ? "M.S. Graduate" : "M.S. Graduates") + "</div></div>" +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + bscTot + '</div><div class="ngl-stat-l">' + (bscTot === 1 ? "B.Sc. Graduate" : "B.Sc. Graduates") + "</div></div>" +
          "</div>"
        : "";

      var secs = "";
      if (phd.length) secs += buildSecHead("Ph.D.", phd.length) + buildPersonCards(phd, fb, false, "Ph.D. Graduate") + '<div style="height:8px"></div>';
      if (phdCo.length) secs += buildSecHead("Ph.D. (Co-supervised)", phdCo.length) + buildPersonCards(phdCo, fb, false, "Ph.D. Graduate") + '<div style="height:8px"></div>';
      if (!phd.length && !phdCo.length) secs += buildSecHead("Ph.D.", 0) + buildPersonCards([], fb, false, "Ph.D. Graduate") + '<div style="height:8px"></div>';
      secs += buildSecHead("M.S.", ms.length) + buildPersonCards(ms, fb, false, "M.S. Graduate") + '<div style="height:8px"></div>';
      if (msCo.length) secs += buildSecHead("M.S. (Co-supervised)", msCo.length) + buildPersonCards(msCo, fb, false, "M.S. Graduate") + '<div style="height:8px"></div>';
      secs += buildSecHead("B.Sc.", bsc.length) + buildPersonCards(bsc, fb, false, "B.Sc. Graduate");

      return (
        PORTAL_STYLE + PERSON_CARD_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(al.eyebrow, al.heading, boldMention(al.intro, al.boldLeaderName), al.showStatsBar !== false ? "22px" : "30px") +
          stats + secs +
          buildBanner(al.ctaTitle, esc(al.ctaText), al.ctaBtnText, al.ctaBtnUrl, true) +
        "</div>"
      );
    },

    researchAreas: function (state) {
      var ra = state.researchAreas;
      var list = activeRows(ra.areas, "title");
      var cards = list.map(function (a, i) {
        var num = i + 1 < 10 ? "0" + (i + 1) : String(i + 1);
        var ic = (DOMAIN_ICONS[a.iconKey] || DOMAIN_ICONS.cpu).svg;
        var tags = splitTags(a.topics).map(function (t) {
          return '<span style="display:inline-block;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;font-size:13px;font-weight:600;line-height:1.35;padding:5px 12px;border-radius:8px;margin:0 6px 7px 0">' + esc(t) + "</span>";
        }).join("");
        return (
          '<div class="ngl-card-top" style="padding:26px 28px 22px;display:flex;flex-direction:column;justify-content:space-between">' +
            "<div>" +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 16px">' +
                '<span style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:#073D3D;color:#E6C981;font-family:var(--font-primary,\'Nexa\',sans-serif);font-size:15px;font-weight:800">' + num + "</span>" +
                '<span aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D">' + ic + "</span>" +
              "</div>" +
              '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:19.5px;font-weight:800;line-height:1.32;color:#073D3D;margin:0 0 10px">' + esc(a.title) + "</div>" +
              '<p style="font-size:16px;font-weight:400;line-height:1.7;color:#1F3330;margin:0 0 18px">' + esc(a.description) + "</p>" +
            "</div>" +
            '<div style="border-top:1px solid #EFEFE6;padding-top:14px"><div style="font-size:11.5px;font-weight:700;letter-spacing:1.8px;color:#566B67;margin:0 0 10px">KEY TOPICS</div><div>' + tags + "</div></div>" +
          "</div>"
        );
      }).join("");

      return (
        PORTAL_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(ra.eyebrow, ra.heading, esc(ra.intro), "26px") +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(400px,100%),1fr));gap:22px;margin:0 0 32px">' + cards + "</div>" +
          '<div class="ngl-banner" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;background:linear-gradient(135deg,#052B2B 0%,#073D3D 60%,#0B4A48 100%);border:1px solid rgba(230,201,129,.24);border-radius:16px;padding:26px 30px">' +
            '<div style="flex:1 1 300px"><div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:20px;font-weight:800;line-height:1.3;color:#FFFFFF;margin:0 0 5px">' + esc(ra.ctaTitle) + '</div><div style="font-size:15.5px;font-weight:400;line-height:1.6;color:#CFE0DC">' + esc(ra.ctaText) + "</div></div>" +
            "<div>" +
              '<a class="ngl-gold-btn" href="' + esc(normUrl(ra.btn1Url) || "#") + '" style="margin:4px 8px 4px 0">' + esc(ra.btn1Text) + "</a>" +
              '<a class="ngl-outline-light" href="' + esc(normUrl(ra.btn2Url) || "#") + '" style="border-color:#E6C981;color:#E6C981!important;margin:4px 0">' + esc(ra.btn2Text) + "</a>" +
            "</div>" +
          "</div>" +
        "</div>"
      );
    },

    projects: function (state) {
      var pr = state.projects;
      var ongoing = activeRows(pr.ongoing, "title");
      var completed = activeRows(pr.completed, "title");

      function buildProjGrid(list, isOngoing) {
        if (!list.length) {
          return '<div style="background:#FAF9F5;border:1px dashed #D5D2C2;border-radius:13px;padding:16px 20px;font-size:15px;color:#566B67;margin:0 0 32px">No projects currently listed in this section.</div>';
        }
        var cards = list.map(function (p) {
          var topCol = isOngoing ? "#C5A358" : "#8FA19C";
          var pill = isOngoing
            ? '<span style="display:inline-flex;align-items:center;gap:6px;background:#F6F1E1;border:1px solid #E2D2A8;color:#5A4514;font-size:11.5px;font-weight:700;letter-spacing:1px;padding:4px 11px;border-radius:999px"><span style="width:6px;height:6px;border-radius:50%;background:#B6913B;display:inline-block"></span>ONGOING</span>'
            : '<span style="display:inline-flex;align-items:center;gap:6px;background:#EEF2F0;border:1px solid #D5DFDB;color:#445955;font-size:11.5px;font-weight:700;letter-spacing:1px;padding:4px 11px;border-radius:999px">COMPLETED</span>';
          var dateHtml = String(p.date || "").trim()
            ? '<span style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;color:#566B67;background:#F6F3E8;border:1px solid #E3DAC2;padding:3px 10px;border-radius:999px">' + SVG_CALENDAR + "<span>" + esc(p.date.trim()) + "</span></span>"
            : "";
          var grantHtml = String(p.grantNo || "").trim()
            ? '<div style="color:#566B67;font-size:13.5px;margin-top:2px">' + esc(p.grantNo.trim()) + "</div>"
            : "";
          return (
            '<div class="ngl-card-top" style="border-top-color:' + topCol + ';padding:24px 26px 18px;display:flex;flex-direction:column;justify-content:space-between">' +
              '<div><div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">' + pill + dateHtml + '</div><div style="font-size:17.5px;font-weight:700;line-height:1.42;color:#073D3D;margin:14px 0 18px">' + esc(p.title) + "</div></div>" +
              "<div>" +
                '<div style="padding:10px 0;border-top:1px solid #EFEFE6"><div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#566B67;margin:0 0 3px">ROLE</div><div style="font-size:14.5px;font-weight:600;line-height:1.45;color:#1F3330">' + esc(p.role) + "</div></div>" +
                '<div style="padding:10px 0 2px;border-top:1px solid #EFEFE6"><div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#566B67;margin:0 0 3px">FUNDED BY</div><div style="font-size:14.5px;font-weight:600;line-height:1.45;color:#1F3330">' + esc(p.funder) + "</div>" + grantHtml + "</div>" +
              "</div>" +
            "</div>"
          );
        }).join("");
        return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:22px;margin:0 0 36px">' + cards + "</div>";
      }

      return (
        PORTAL_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(pr.eyebrow, pr.heading, esc(pr.intro), "30px") +
          buildSecHead("Ongoing projects", pr.showOngoingCount !== false ? ongoing.length : null) +
          buildProjGrid(ongoing, true) +
          buildSecHead("Recently completed projects", pr.showCompletedCount ? completed.length : null) +
          buildProjGrid(completed, false) +
          buildBanner(pr.ctaTitle, esc(pr.ctaText), pr.ctaBtnText, pr.ctaBtnUrl, true) +
        "</div>"
      );
    },

    publications: function (state) {
      var pb = state.publications;
      function parseYr(y) {
        var m = String(y || "").match(/\b(19|20)\d{2}\b/);
        return m ? parseInt(m[0], 10) : 0;
      }
      function sortYearDesc(arr) {
        return arr.map(function (item, idx) { return { item: item, idx: idx }; })
          .sort(function (a, b) {
            var diff = parseYr(b.item.year) - parseYr(a.item.year);
            return diff !== 0 ? diff : (a.idx - b.idx);
          })
          .map(function (x) { return x.item; });
      }
      var intl = sortYearDesc(activeRows(pb.intlJournals, "title"));
      var loc = sortYearDesc(activeRows(pb.localJournals, "title"));
      var conf = sortYearDesc(activeRows(pb.conferences, "title"));
      var books = sortYearDesc(activeRows(pb.books, "title"));

      var stats = pb.showStatsBar !== false
        ? '<div class="ngl-stats-4">' +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + intl.length + '</div><div class="ngl-stat-l">International Journals</div></div>' +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + loc.length + '</div><div class="ngl-stat-l">Local Journals</div></div>' +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + conf.length + '</div><div class="ngl-stat-l">Conference Papers</div></div>' +
            '<div class="ngl-stat-cell"><div class="ngl-stat-n">' + books.length + '</div><div class="ngl-stat-l">Books</div></div>' +
          "</div>"
        : "";

      function buildPubRows(list, emptyMsg, btnLabel) {
        if (!list.length) {
          return '<div style="margin:0 0 34px"><div style="background:#FAF9F5;border:1px dashed #D5D2C2;border-radius:13px;padding:16px 20px;font-size:15px;color:#566B67">' + esc(emptyMsg) + "</div></div>";
        }
        var venueIcon = '<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="#9A792E" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>';
        var rows = list.map(function (p) {
          var auth = String(p.authors || "").trim()
            ? '<div class="ngl-pub-auth" style="font-size:14px;font-weight:500;line-height:1.55;color:#243A37;margin:0 0 7px">' + esc(p.authors.trim()) + "</div>"
            : "";
          var venue = String(p.venue || "").trim()
            ? '<div class="ngl-pub-venue" style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-style:italic;font-weight:600;line-height:1.4;color:#4E6561;background:#F7F6EE;border:1px solid #E6E2D0;padding:3.5px 10px;border-radius:7px;max-width:100%;box-sizing:border-box">' + venueIcon + "<span>" + esc(p.venue.trim()) + "</span></div>"
            : "";
          var href = normPaperUrl(p.url);
          var btn = href
            ? '<div class="ngl-pub-act" style="display:flex;align-items:center;align-self:center;flex-shrink:0"><a class="ngl-paper-btn" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(btnLabel) + "</span><span>\u2197</span></a></div>"
            : "";
          return (
            '<div class="ngl-card-left ngl-pub-row" style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:14px 20px;padding:20px 24px;margin:0 0 14px">' +
              '<div class="ngl-pub-yr" style="flex:0 0 66px;text-align:center;background:linear-gradient(135deg,#052B2B 0%,#094543 100%);border:1px solid rgba(197,163,88,.42);color:#E6C981;font-family:var(--font-primary,\'Nexa\',sans-serif);font-size:15.5px;font-weight:800;line-height:1.1;border-radius:10px;padding:9px 0;margin-top:2px">' + esc(p.year) + "</div>" +
              '<div class="ngl-pub-main" style="flex:1 1 280px;min-width:200px">' +
                '<div class="ngl-pub-title" style="font-size:16.5px;font-weight:800;line-height:1.44;color:#073D3D;margin:0 0 6px">' + esc(p.title) + "</div>" +
                auth +
                venue +
              "</div>" +
              btn +
            "</div>"
          );
        }).join("");
        return '<div style="margin:0 0 34px">' + rows + "</div>";
      }

      var secs = "";
      if (!pb.hideEmptySections || intl.length) secs += buildSecHead("International journal articles", intl.length) + buildPubRows(intl, "No international journal articles listed yet.", "View Paper");
      if (!pb.hideEmptySections || loc.length) secs += buildSecHead("Local journal articles", loc.length) + buildPubRows(loc, "No local journal articles listed yet.", "View Paper");
      if (!pb.hideEmptySections || conf.length) secs += buildSecHead("Conference papers", conf.length) + buildPubRows(conf, "No conference papers listed yet.", "View Paper");
      if (!pb.hideEmptySections || books.length) secs += buildSecHead("Books", books.length) + buildPubRows(books, "No books or book chapters listed yet.", "View Book");

      return (
        PORTAL_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(pb.eyebrow, pb.heading, esc(pb.intro), pb.showStatsBar !== false ? "22px" : "30px") +
          stats + secs +
          buildBanner(pb.ctaTitle, esc(pb.ctaText), pb.ctaBtnText, pb.ctaBtnUrl, true) +
        "</div>"
      );
    },

    joinUs: function (state) {
      var j = state.joinUs;
      var who = activeRows(j.whoCanApply, "title").map(function (c) {
        var ic = (DOMAIN_ICONS[c.iconKey] || DOMAIN_ICONS.cap).svg;
        return (
          '<div class="ngl-card-top" style="padding:24px 26px">' +
            '<div style="display:flex;align-items:center;gap:12px;margin:0 0 12px">' +
              '<span aria-hidden="true" style="width:38px;height:38px;border-radius:10px;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + ic + "</span>" +
              '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:18.5px;font-weight:800;color:#073D3D;line-height:1.3">' + esc(c.title) + "</div>" +
            "</div>" +
            '<p style="font-size:15.5px;font-weight:400;line-height:1.7;color:#1F3330;margin:0">' + esc(c.description) + "</p>" +
          "</div>"
        );
      }).join("");

      var gains = activeRows(j.benefits, "title").map(function (b) {
        return (
          '<div class="ngl-card-left" style="padding:20px 22px">' +
            '<div style="font-size:17px;font-weight:700;color:#073D3D;line-height:1.35;margin:0 0 6px">' + esc(b.title) + "</div>" +
            '<p style="font-size:15px;font-weight:400;line-height:1.65;color:#1F3330;margin:0">' + esc(b.description) + "</p>" +
          "</div>"
        );
      }).join("");

      var steps = activeRows(j.steps, "text").map(function (st, i) {
        var sNum = i + 1 < 10 ? "0" + (i + 1) : String(i + 1);
        return (
          '<div class="ngl-card-top" style="border-top-width:1px;padding:24px 26px">' +
            '<div style="display:flex;align-items:center;gap:12px;margin:0 0 14px">' +
              '<span style="width:42px;height:42px;border-radius:10px;background:#073D3D;color:#E6C981;font-family:var(--font-primary,\'Nexa\',sans-serif);font-size:18px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + (i + 1) + "</span>" +
              '<span style="flex:1;height:1px;background:#E8E8DE"></span>' +
              '<span style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#8C6D23">STEP ' + sNum + "</span>" +
            "</div>" +
            '<p style="font-size:15.5px;font-weight:400;line-height:1.7;color:#1F3330;margin:0">' + esc(st.text) + "</p>" +
          "</div>"
        );
      }).join("");

      var safeEmail = String(j.contactEmail || "ashik@bau.edu.bd").trim();
      var safeFormHref = normUrl(j.formUrl) || ("mailto:" + safeEmail);
      var subHtml = 'Submit your application online. Questions? Email <a href="mailto:' + esc(safeEmail) + '" style="color:#E6C981;font-weight:700;text-decoration:none">' + esc(safeEmail) + "</a>";

      return (
        PORTAL_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(j.eyebrow, j.heading, esc(j.intro), "30px") +
          buildSecHead("Who can apply", null) +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:20px;margin:0 0 34px">' + who + "</div>" +
          buildSecHead("What you will gain", null) +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:16px;margin:0 0 34px">' + gains + "</div>" +
          buildSecHead("How to apply", null) +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:20px;margin:0 0 34px">' + steps + "</div>" +
          buildBanner(j.ctaTitle, subHtml, j.ctaBtnText, safeFormHref, /^https?:/i.test(safeFormHref)) +
        "</div>"
      );
    },

    contact: function (state) {
      var c = state.contact;
      var addr = [c.addressLine1, c.addressLine2, c.addressLine3].filter(Boolean).map(esc).join("<br>");
      var officeHtml = String(c.officeRoom || "").trim()
        ? '<div style="display:flex;align-items:flex-start;gap:13px;padding:15px 0;border-top:1px solid #EFEFE6">' +
            '<span aria-hidden="true" style="width:36px;height:36px;border-radius:9px;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="22" x2="9" y2="18"/><line x1="15" y1="22" x2="15" y2="18"/><line x1="8" y1="6" x2="10" y2="6"/><line x1="14" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/></svg></span>' +
            '<div><div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#566B67;margin:0 0 4px">OFFICE / ROOM</div><div style="font-size:15.5px;line-height:1.6;color:#1F3330">' + esc(c.officeRoom.trim()) + "</div></div>" +
          "</div>"
        : "";

      var secBtnLabel = c.secondaryBtnText || "Student Applications \u2192";
      var secBtnHref = normUrl(c.secondaryBtnUrl || "/forum/join-us") || ("mailto:" + c.email);

      return (
        PORTAL_STYLE +
        '<div class="ngl-root">' +
          buildIntroCard(c.eyebrow, c.heading, esc(c.intro), "24px") +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:24px">' +
            '<div class="ngl-card-top" style="padding:28px 30px">' +
              '<div style="margin:0 0 12px;font-size:12px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#073D3D;text-transform:uppercase"><span style="display:inline-block;width:24px;height:2.5px;background:#C5A358;vertical-align:middle;margin-right:10px"></span>' + esc(c.headEyebrow || "LAB HEAD") + "</div>" +
              '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:21px;font-weight:800;color:#073D3D;line-height:1.3;margin:0 0 4px">' + esc(c.headName) + "</div>" +
              '<div style="font-size:15.5px;color:#566B67;line-height:1.45;margin:0 0 18px">' + esc(c.headRole) + "</div>" +
              '<div style="display:flex;align-items:flex-start;gap:13px;padding:15px 0;border-top:1px solid #EFEFE6">' +
                '<span aria-hidden="true" style="width:36px;height:36px;border-radius:9px;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg></span>' +
                '<div><div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#566B67;margin:0 0 4px">ADDRESS</div><div style="font-size:15.5px;line-height:1.65;color:#1F3330">' + addr + "</div></div>" +
              "</div>" +
              officeHtml +
              '<div style="display:flex;align-items:flex-start;gap:13px;padding:15px 0 2px;border-top:1px solid #EFEFE6">' +
                '<span aria-hidden="true" style="width:36px;height:36px;border-radius:9px;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg></span>' +
                '<div><div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#566B67;margin:0 0 4px">EMAIL</div><div style="font-size:15.5px;line-height:1.6"><a href="mailto:' + esc(c.email) + '" style="color:#073D3D!important;font-weight:700;text-decoration:none!important;border-bottom:1.5px solid #C5A358;padding-bottom:1px">' + esc(c.email) + "</a></div></div>" +
              "</div>" +
            "</div>" +
            '<div style="background:linear-gradient(145deg,#052B2B 0%,#073D3D 58%,#0B4A48 100%);border:1px solid rgba(230,201,129,.25);border-top:3px solid #C5A358;border-radius:16px;padding:28px 30px;display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;box-shadow:0 8px 24px -6px rgba(7,61,61,.16)">' +
              "<div>" +
                '<div style="margin:0 0 12px;font-size:12px;font-weight:700;letter-spacing:2px;line-height:1.4;color:#E6C981;text-transform:uppercase"><span style="display:inline-block;width:24px;height:2.5px;background:#E6C981;vertical-align:middle;margin-right:10px"></span>' + esc(c.locEyebrow || "LOCATION") + "</div>" +
                '<div style="font-family:var(--font-primary,\'Nexa\',\'Helvetica Now Text\',Arial,sans-serif);font-size:21px;font-weight:800;color:#FFFFFF;line-height:1.3;margin:0 0 12px">' + esc(c.visitTitle) + "</div>" +
                '<p style="font-size:16px;font-weight:400;line-height:1.72;color:#CFE0DC;margin:0 0 26px">' + esc(c.visitText) + "</p>" +
              "</div>" +
              '<div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:16px;border-top:1px solid rgba(255,255,255,.12)">' +
                '<a class="ngl-gold-btn" href="' + esc(normUrl(c.mapsUrl)) + '" target="_blank" rel="noopener noreferrer" style="font-size:14.5px;padding:13px 24px">' + esc(c.mapsBtnText || "Open in Google Maps \u2197") + "</a>" +
                '<a class="ngl-outline-light" href="' + esc(secBtnHref) + '" style="font-size:14.5px;padding:11.5px 22px">' + esc(secBtnLabel) + "</a>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>"
      );
    },

    customPage: function (cp) {
      var cards = activeRows(cp.cards, "title").map(function (c) {
        var tags = splitTags(c.tags).map(function (t) {
          return '<span style="display:inline-block;background:#F6F3E8;border:1px solid #E3DAC2;color:#073D3D;font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:7px;margin:0 6px 6px 0">' + esc(t) + "</span>";
        }).join("");
        var meta = String(c.subtitle || "").trim() ? '<div style="font-size:13px;font-weight:700;color:#8C6D23;margin:0 0 6px">' + esc(c.subtitle) + "</div>" : "";
        var lnk = normUrl(c.linkUrl) ? '<div style="margin-top:12px"><a class="ngl-paper-btn" href="' + esc(normUrl(c.linkUrl)) + '" target="_blank" rel="noopener noreferrer"><span>View Details</span><span>\u2197</span></a></div>' : "";
        return (
          '<div class="ngl-card-top" style="padding:24px 26px;display:flex;flex-direction:column;justify-content:space-between">' +
            '<div>' + meta + '<div style="font-size:18.5px;font-weight:800;color:#073D3D;line-height:1.35;margin:0 0 10px">' + esc(c.title) + '</div><p style="font-size:15.5px;line-height:1.7;color:#1F3330;margin:0 0 14px">' + esc(c.description) + "</p></div>" +
            "<div>" + (tags ? '<div style="border-top:1px solid #EFEFE6;padding-top:12px">' + tags + "</div>" : "") + lnk + "</div>" +
          "</div>"
        );
      }).join("");
      var secH = String(cp.sectionHeading || "").trim() ? buildSecHead(cp.sectionHeading, null) : "";
      var cta = cp.showCta !== false ? buildBanner(cp.ctaTitle, esc(cp.ctaText), cp.ctaBtnText, cp.ctaBtnUrl, /^https?:/i.test(cp.ctaBtnUrl)) : "";
      return PORTAL_STYLE + '<div class="ngl-root">' + buildIntroCard(cp.eyebrow, cp.heading, esc(cp.intro), "26px") + secH + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:22px;margin:0 0 28px">' + cards + "</div>" + cta + "</div>";
    }
  };

  function generatePageHtml(state, pageKey) {
    var out = "";
    if (GENERATORS[pageKey]) {
      out = GENERATORS[pageKey](state);
    } else if (String(pageKey || "").indexOf("custom:") === 0) {
      var cid = pageKey.slice(7);
      var cp = (state.customPages || []).find(function (x) { return x.id === cid; });
      if (cp) out = GENERATORS.customPage(cp);
    }
    return String(out || "").replace(/\r?\n/g, "");
  }

  function buildAllLivePagesPayload(state) {
    var pages = {};
    Object.keys(PAGE_META).forEach(function (k) {
      pages[k] = generatePageHtml(state, k);
    });
    (state.customPages || []).forEach(function (cp) {
      pages["custom:" + cp.id] = generatePageHtml(state, "custom:" + cp.id);
    });
    return {
      version: 2,
      publishedAt: new Date().toISOString(),
      pages: pages
    };
  }

  function buildBauConnectorSnippet(state, pageKey, publicBaseUrl) {
    var base = String(publicBaseUrl || "https://nextgen-rasel.github.io/nextgen-lab-admin/").replace(/\/+$/, "") + "/";
    var staticHtml = generatePageHtml(state, pageKey);
    var safeKey = esc(pageKey);
    var syncUrl = esc(base + "live-sync.js");
    /* Nuxt/Vue v-html (innerHTML) on ngl.bau.edu.bd ignores <script> tags per HTML5 spec; a 0x0 data-URI <img> onload executes reliably on both initial render and SPA route switches while skipping Summernote (.note-editable) */
    var onloadJs =
      "if(!(this.closest&&this.closest('.note-editable,[contenteditable=true]'))){" +
        "if(window.__NGL_SYNC_REFRESH__){window.__NGL_SYNC_REFRESH__();}" +
        "else if(!document.getElementById('ngl-live-sync-js')){" +
          "var s=document.createElement('script');s.id='ngl-live-sync-js';" +
          "s.src='" + syncUrl + "?v='+Math.floor(Date.now()/20000);s.async=true;document.head.appendChild(s);" +
        "}" +
      "}";
    var loaderImg =
      '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" aria-hidden="true" ' +
      'style="display:none!important;width:0!important;height:0!important;border:0!important;margin:0!important;padding:0!important;position:absolute!important;pointer-events:none!important" ' +
      'onload="' + onloadJs + '" />';
    return ('<div id="ngl-live-root-' + safeKey + '" data-ngl-page="' + safeKey + '">' + staticHtml + "</div>" + loaderImg).replace(/\r?\n/g, "");
  }

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  window.NGLGen = {
    DEFAULT_STATE: DEFAULT_STATE,
    PAGE_META: PAGE_META,
    DOMAIN_ICONS: DOMAIN_ICONS,
    PERSON_CARD_STYLE: PERSON_CARD_STYLE,
    PORTAL_STYLE: PORTAL_STYLE,
    esc: esc,
    normUrl: normUrl,
    normPaperUrl: normPaperUrl,
    activeRows: activeRows,
    splitTags: splitTags,
    smartInitials: smartInitials,
    buildSinglePersonCard: buildSinglePersonCard,
    generatePageHtml: generatePageHtml,
    buildAllLivePagesPayload: buildAllLivePagesPayload,
    buildBauConnectorSnippet: buildBauConnectorSnippet,
    hashString: hashString
  };
})(window);
