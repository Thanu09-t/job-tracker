import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, '../data/tracker.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// ============================================
// SCHEMA RE-INITIALIZATION
// ============================================
// Drop old tables to avoid schema mismatch
db.exec(`
  DROP TABLE IF EXISTS status_history;
  DROP TABLE IF EXISTS job_statuses;
  DROP TABLE IF EXISTS saved_jobs;
  DROP TABLE IF EXISTS digests;
  DROP TABLE IF EXISTS jobs;
  DROP TABLE IF EXISTS settings;
  DROP TABLE IF EXISTS test_checklist;
  DROP TABLE IF EXISTS project_submission;
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    keywords TEXT DEFAULT '',
    locations TEXT DEFAULT '',
    work_mode TEXT DEFAULT '',
    experience_level TEXT DEFAULT '',
    skills TEXT DEFAULT '',
    min_match_score INTEGER DEFAULT 40,
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    work_mode TEXT NOT NULL,
    experience_level TEXT NOT NULL,
    description TEXT NOT NULL,
    salary_range TEXT DEFAULT '',
    tags TEXT DEFAULT '[]',
    posted_date TEXT NOT NULL,
    apply_url TEXT DEFAULT '#',
    source TEXT DEFAULT 'LinkedIn',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS saved_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL UNIQUE,
    saved_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (job_id) REFERENCES jobs(id)
  );

  CREATE TABLE IF NOT EXISTS job_statuses (
    job_id INTEGER PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'Not Applied',
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (job_id) REFERENCES jobs(id)
  );

  CREATE TABLE IF NOT EXISTS status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL,
    job_title TEXT NOT NULL,
    company TEXT NOT NULL,
    status TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (job_id) REFERENCES jobs(id)
  );

  CREATE TABLE IF NOT EXISTS digests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    digest_date TEXT NOT NULL UNIQUE,
    job_ids TEXT NOT NULL DEFAULT '[]',
    generated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS test_checklist (
    test_id TEXT PRIMARY KEY,
    checked INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS project_submission (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    lovable_link TEXT DEFAULT '',
    github_link TEXT DEFAULT '',
    deployed_url TEXT DEFAULT '',
    updated_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed default settings row
db.prepare(`INSERT INTO settings (id, keywords, locations, work_mode, experience_level, skills, min_match_score)
          VALUES (1, '', '', '', '', '', 40)`).run();

// Seed default project_submission row
db.prepare(`INSERT INTO project_submission (id, lovable_link, github_link, deployed_url)
          VALUES (1, '', '', '')`).run();

// ============================================
// SEED TEST CHECKLIST
// ============================================
const testItems = [
    { id: 'preferences_persist', checked: 0 },
    { id: 'match_score_correct', checked: 0 },
    { id: 'show_matches_toggle', checked: 0 },
    { id: 'save_persists', checked: 0 },
    { id: 'apply_new_tab', checked: 0 },
    { id: 'status_persists', checked: 0 },
    { id: 'status_filter', checked: 0 },
    { id: 'digest_top10', checked: 0 },
    { id: 'digest_persists', checked: 0 }
];
const insertTest = db.prepare('INSERT INTO test_checklist (test_id, checked) VALUES (?, ?)');
for (const item of testItems) {
    insertTest.run(item.id, item.checked);
}

// ============================================
// SEED 60 INDIAN TECH JOBS
// ============================================
const jobsData = [
    { id: 1, title: "Graduate Engineer Trainee", company: "Infosys", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Java", "Python", "SQL"], source: "Naukri", postedDaysAgo: 2, salaryRange: "3.5–5 LPA", applyUrl: "https://careers.infosys.com/apply", description: "Join our flagship training program for fresh graduates. Work on live projects after comprehensive training. Excellent learning environment with mentorship from senior engineers. Multiple domains to explore including fintech and healthcare." },
    { id: 2, title: "System Engineer Trainee", company: "Infosys", location: "Pune", mode: "Onsite", experience: "Fresher", skills: ["C++", "Data Structures", "Algorithms"], source: "LinkedIn", postedDaysAgo: 1, salaryRange: "3.5–5 LPA", applyUrl: "https://linkedin.com/jobs/infosys", description: "Entry-level position for engineering graduates. Hands-on training in software development lifecycle. Opportunity to work with global clients. Strong foundation building program with career growth path." },
    { id: 3, title: "Assistant System Engineer", company: "TCS", location: "Hyderabad", mode: "Onsite", experience: "Fresher", skills: ["Java", "JavaScript", "HTML/CSS"], source: "Indeed", postedDaysAgo: 3, salaryRange: "3.2–4.5 LPA", applyUrl: "https://careers.tcs.com/graduate", description: "Looking for bright minds to join our development teams. Work on cutting-edge technologies across industries. Comprehensive training and certification programs included. Great work-life balance and employee benefits." },
    { id: 4, title: "Java Developer", company: "TCS", location: "Chennai", mode: "Hybrid", experience: "1-3", skills: ["Java", "Spring Boot", "Microservices", "REST API"], source: "Naukri", postedDaysAgo: 5, salaryRange: "6–9 LPA", applyUrl: "https://naukri.com/tcs-java", description: "Seeking experienced Java developers for enterprise application development. Work with Fortune 500 clients on mission-critical systems. Modern tech stack with cloud technologies. Flexible hybrid work model." },
    { id: 5, title: "Project Engineer - Fresher", company: "Wipro", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Python", "Django", "PostgreSQL"], source: "LinkedIn", postedDaysAgo: 1, salaryRange: "3.8–5.2 LPA", applyUrl: "https://careers.wipro.com/freshers", description: "Kickstart your career with one of India's top IT companies. Work on diverse projects spanning multiple domains. Structured learning path with global exposure. Competitive compensation and benefits package." },
    { id: 6, title: "Frontend Developer", company: "Wipro", location: "Noida", mode: "Hybrid", experience: "1-3", skills: ["React", "TypeScript", "Redux", "CSS"], source: "Indeed", postedDaysAgo: 4, salaryRange: "7–11 LPA", applyUrl: "https://wipro.com/careers/frontend", description: "Build modern, responsive web applications for global clients. Work with latest frontend frameworks and tools. Collaborative environment with cross-functional teams. Hybrid work policy with flexibility." },
    { id: 7, title: "Application Development Associate", company: "Accenture", location: "Mumbai", mode: "Onsite", experience: "Fresher", skills: ["JavaScript", "Node.js", "MongoDB"], source: "Naukri", postedDaysAgo: 2, salaryRange: "4–5.5 LPA", applyUrl: "https://accenture.com/careers/entry", description: "Join our innovative development team working on digital transformation projects. Training in latest technologies provided. Work with Fortune 100 companies. Fast-track career progression opportunities available." },
    { id: 8, title: "Full Stack Developer", company: "Accenture", location: "Bengaluru", mode: "Hybrid", experience: "1-3", skills: ["React", "Node.js", "MongoDB", "AWS"], source: "LinkedIn", postedDaysAgo: 6, salaryRange: "8–12 LPA", applyUrl: "https://linkedin.com/jobs/accenture-fullstack", description: "End-to-end application development for enterprise clients. Modern tech stack including cloud platforms. Agile development methodology. Excellent learning and growth opportunities." },
    { id: 9, title: "Analyst Trainee", company: "Capgemini", location: "Pune", mode: "Onsite", experience: "Fresher", skills: ["Java", "SQL", "Spring"], source: "Indeed", postedDaysAgo: 3, salaryRange: "3.6–5 LPA", applyUrl: "https://capgemini.com/careers/analyst", description: "Graduate training program with hands-on project experience. Work on digital solutions for global brands. Comprehensive onboarding and skill development. International exposure and travel opportunities." },
    { id: 10, title: "React Developer", company: "Capgemini", location: "Chennai", mode: "Hybrid", experience: "1-3", skills: ["React", "Redux", "JavaScript", "REST"], source: "Naukri", postedDaysAgo: 7, salaryRange: "6.5–10 LPA", applyUrl: "https://naukri.com/capgemini-react", description: "Build scalable frontend applications using modern frameworks. Collaborate with UX designers and backend teams. Agile environment with continuous learning. Hybrid working model with flexibility." },
    { id: 11, title: "Programmer Analyst Trainee", company: "Cognizant", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Python", "Data Structures", "Algorithms"], source: "LinkedIn", postedDaysAgo: 2, salaryRange: "4–5.8 LPA", applyUrl: "https://careers.cognizant.com/pat", description: "Comprehensive training program for engineering graduates. Work on live projects from day one. Mentorship from industry experts. Clear career progression path with regular skill assessments." },
    { id: 12, title: "Backend Developer", company: "Cognizant", location: "Hyderabad", mode: "Hybrid", experience: "1-3", skills: ["Java", "Spring Boot", "MySQL", "Kafka"], source: "Indeed", postedDaysAgo: 5, salaryRange: "7–10 LPA", applyUrl: "https://cognizant.com/jobs/backend", description: "Design and develop scalable backend systems. Work with microservices architecture and cloud technologies. Collaborative team environment. Flexible work arrangements available." },
    { id: 13, title: "Associate System Engineer", company: "IBM", location: "Bengaluru", mode: "Hybrid", experience: "Fresher", skills: ["Java", "Python", "Cloud"], source: "Naukri", postedDaysAgo: 4, salaryRange: "4.2–6 LPA", applyUrl: "https://ibm.com/careers/freshers", description: "Join IBM's technology consulting practice. Work on enterprise solutions using cutting-edge tech. Extensive training and certification opportunities. Global work environment with diverse projects." },
    { id: 14, title: "Cloud Developer", company: "IBM", location: "Pune", mode: "Hybrid", experience: "1-3", skills: ["AWS", "Python", "Docker", "Kubernetes"], source: "LinkedIn", postedDaysAgo: 8, salaryRange: "9–14 LPA", applyUrl: "https://linkedin.com/jobs/ibm-cloud", description: "Build cloud-native applications on AWS and IBM Cloud. Work with containerization and orchestration tools. Exciting projects with enterprise clients. Continuous learning culture." },
    { id: 15, title: "Software Developer Trainee", company: "Oracle", location: "Hyderabad", mode: "Onsite", experience: "Fresher", skills: ["Java", "SQL", "PL/SQL"], source: "Indeed", postedDaysAgo: 3, salaryRange: "4.5–6.5 LPA", applyUrl: "https://oracle.com/careers/trainee", description: "Work on Oracle's flagship database and cloud products. Structured training with senior developers. Opportunity to work on products used by millions worldwide. Excellent compensation and stock options." },
    { id: 16, title: "Java Backend Engineer", company: "Oracle", location: "Bengaluru", mode: "Hybrid", experience: "1-3", skills: ["Java", "Spring", "Oracle DB", "REST"], source: "Naukri", postedDaysAgo: 6, salaryRange: "10–15 LPA", applyUrl: "https://naukri.com/oracle-java", description: "Develop enterprise-grade backend solutions for Oracle Cloud. Work with modern Java frameworks and cloud technologies. Competitive compensation with stock benefits. Global team collaboration." },
    { id: 17, title: "SDE Intern", company: "Amazon", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Java", "Data Structures", "Algorithms", "Problem Solving"], source: "LinkedIn", postedDaysAgo: 1, salaryRange: "₹35k–₹50k/month Internship", applyUrl: "https://amazon.jobs/intern-sde", description: "Six-month internship program with potential for full-time conversion. Work on real production systems at scale. Mentorship from senior engineers. Challenging projects with massive impact." },
    { id: 18, title: "Software Development Engineer I", company: "Amazon", location: "Hyderabad", mode: "Onsite", experience: "0-1", skills: ["Java", "AWS", "Distributed Systems", "Design Patterns"], source: "Indeed", postedDaysAgo: 2, salaryRange: "15–22 LPA", applyUrl: "https://amazon.jobs/sde1", description: "Build scalable distributed systems serving millions of customers. Work with cutting-edge AWS technologies. High ownership and impact. Excellent growth opportunities and compensation." },
    { id: 19, title: "Software Engineer Intern", company: "Flipkart", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Python", "Java", "Data Structures"], source: "Naukri", postedDaysAgo: 2, salaryRange: "₹40k–₹60k/month Internship", applyUrl: "https://flipkart.com/careers/intern", description: "Work on India's largest e-commerce platform. Real projects with measurable impact. Collaborative startup culture within large organization. Strong possibility of full-time offer post internship." },
    { id: 20, title: "Backend Engineer", company: "Flipkart", location: "Bengaluru", mode: "Hybrid", experience: "1-3", skills: ["Java", "Microservices", "Kafka", "Redis"], source: "LinkedIn", postedDaysAgo: 4, salaryRange: "18–28 LPA", applyUrl: "https://linkedin.com/jobs/flipkart-backend", description: "Design and build microservices powering Flipkart's platform. Work at massive scale with millions of transactions daily. Modern tech stack and architecture. Competitive compensation with ESOPs." },
    { id: 21, title: "Frontend Engineer Intern", company: "Swiggy", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["React", "JavaScript", "HTML/CSS"], source: "Indeed", postedDaysAgo: 3, salaryRange: "₹30k–₹45k/month Internship", applyUrl: "https://swiggy.com/careers/intern", description: "Build user-facing features for millions of food delivery users. Work with React and modern frontend tools. Fast-paced startup environment. Learn from experienced product engineers." },
    { id: 22, title: "Full Stack Developer", company: "Swiggy", location: "Bengaluru", mode: "Hybrid", experience: "1-3", skills: ["React", "Node.js", "Python", "PostgreSQL"], source: "Naukri", postedDaysAgo: 5, salaryRange: "15–24 LPA", applyUrl: "https://naukri.com/swiggy-fullstack", description: "End-to-end ownership of features across web and mobile platforms. Impact millions of users daily. Dynamic startup culture with rapid growth. Stock options and competitive pay." },
    { id: 23, title: "Software Engineer Intern", company: "Razorpay", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Go", "Python", "SQL"], source: "LinkedIn", postedDaysAgo: 1, salaryRange: "₹50k–₹70k/month Internship", applyUrl: "https://razorpay.com/careers/intern", description: "Work on India's leading payment gateway infrastructure. Solve complex fintech problems at scale. Mentorship from world-class engineers. High conversion rate to full-time roles." },
    { id: 24, title: "Backend Engineer", company: "Razorpay", location: "Bengaluru", mode: "Onsite", experience: "1-3", skills: ["Go", "Python", "MySQL", "Microservices"], source: "Indeed", postedDaysAgo: 3, salaryRange: "20–32 LPA", applyUrl: "https://razorpay.com/jobs/backend", description: "Build robust payment systems handling billions in transactions. Modern tech stack with Go and microservices. High-growth fintech startup. Excellent compensation and learning opportunities." },
    { id: 25, title: "SDE Intern", company: "PhonePe", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Java", "Kotlin", "Android"], source: "Naukri", postedDaysAgo: 2, salaryRange: "₹45k–₹65k/month Internship", applyUrl: "https://phonepe.com/careers/intern", description: "Work on India's most popular payment app. Mobile development for millions of daily users. Learn from tech leaders in fintech. Strong culture of innovation and ownership." },
    { id: 26, title: "Software Engineer", company: "PhonePe", location: "Bengaluru", mode: "Onsite", experience: "1-3", skills: ["Java", "Spring Boot", "Kafka", "Redis"], source: "LinkedIn", postedDaysAgo: 4, salaryRange: "22–35 LPA", applyUrl: "https://linkedin.com/jobs/phonepe-sde", description: "Scale payment infrastructure serving 400M+ users. Work with distributed systems and high-throughput architecture. Collaborative engineering culture. Competitive compensation with ESOPs." },
    { id: 27, title: "Graduate Trainee Engineer", company: "Paytm", location: "Noida", mode: "Onsite", experience: "Fresher", skills: ["Java", "Python", "MySQL"], source: "Indeed", postedDaysAgo: 3, salaryRange: "4.5–6.5 LPA", applyUrl: "https://paytm.com/careers/trainee", description: "Join one of India's largest fintech platforms. Work across payments, banking, and commerce domains. Structured learning program with hands-on projects. Fast-paced work environment." },
    { id: 28, title: "Backend Developer", company: "Paytm", location: "Noida", mode: "Hybrid", experience: "1-3", skills: ["Java", "Spring", "MongoDB", "Redis"], source: "Naukri", postedDaysAgo: 6, salaryRange: "12–20 LPA", applyUrl: "https://naukri.com/paytm-backend", description: "Build scalable backend services for payment and financial products. Work with microservices and cloud infrastructure. Solve challenging technical problems. Good work-life balance with hybrid model." },
    { id: 29, title: "Software Trainee", company: "Zoho", location: "Chennai", mode: "Onsite", experience: "Fresher", skills: ["C", "Java", "Data Structures"], source: "LinkedIn", postedDaysAgo: 2, salaryRange: "3.5–5 LPA", applyUrl: "https://zoho.com/careers/trainee", description: "Intensive training program focusing on fundamentals and problem-solving. Work on enterprise SaaS products. Strong emphasis on engineering excellence. Long-term career growth with Zoho University support." },
    { id: 30, title: "Full Stack Engineer", company: "Zoho", location: "Chennai", mode: "Onsite", experience: "1-3", skills: ["JavaScript", "Java", "SQL", "HTML/CSS"], source: "Indeed", postedDaysAgo: 5, salaryRange: "8–13 LPA", applyUrl: "https://zoho.com/jobs/fullstack", description: "Develop features for Zoho's suite of business applications. End-to-end ownership from design to deployment. Product-focused development culture. Excellent work-life balance." },
    { id: 31, title: "Software Engineer Intern", company: "Freshworks", location: "Chennai", mode: "Onsite", experience: "Fresher", skills: ["Ruby", "JavaScript", "PostgreSQL"], source: "Naukri", postedDaysAgo: 1, salaryRange: "₹35k–₹50k/month Internship", applyUrl: "https://freshworks.com/careers/intern", description: "Work on cloud-based customer engagement software. Real-world projects with production impact. Mentorship from senior engineers. Strong conversion to full-time based on performance." },
    { id: 32, title: "Frontend Developer", company: "Freshworks", location: "Chennai", mode: "Hybrid", experience: "1-3", skills: ["React", "TypeScript", "GraphQL", "CSS"], source: "LinkedIn", postedDaysAgo: 4, salaryRange: "10–16 LPA", applyUrl: "https://linkedin.com/jobs/freshworks-frontend", description: "Build intuitive user interfaces for enterprise SaaS products. Modern frontend stack with React and TypeScript. Collaborative product development. Hybrid work with flexibility." },
    { id: 33, title: "Engineering Intern", company: "Juspay", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Haskell", "Python", "Functional Programming"], source: "Indeed", postedDaysAgo: 2, salaryRange: "₹40k–₹55k/month Internship", applyUrl: "https://juspay.in/careers/intern", description: "Work on payment orchestration platform using functional programming. Exposure to Haskell and advanced programming concepts. Intellectually stimulating environment. High learning curve with excellent mentorship." },
    { id: 34, title: "Software Engineer", company: "Juspay", location: "Bengaluru", mode: "Onsite", experience: "1-3", skills: ["Haskell", "PureScript", "PostgreSQL", "Functional Programming"], source: "Naukri", postedDaysAgo: 7, salaryRange: "16–25 LPA", applyUrl: "https://naukri.com/juspay-sde", description: "Build reliable payment infrastructure using functional programming paradigms. Work with cutting-edge tech stack. Solve complex distributed systems problems. Competitive compensation and stock options." },
    { id: 35, title: "Backend Intern", company: "CRED", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Java", "Kotlin", "PostgreSQL"], source: "LinkedIn", postedDaysAgo: 1, salaryRange: "₹50k–₹75k/month Internship", applyUrl: "https://cred.club/careers/intern", description: "Join India's most premium fintech brand. Work on backend systems for credit card management. High-quality engineering culture. Excellent learning from experienced team members." },
    { id: 36, title: "Full Stack Engineer", company: "CRED", location: "Bengaluru", mode: "Onsite", experience: "1-3", skills: ["React Native", "Node.js", "PostgreSQL", "Redis"], source: "Indeed", postedDaysAgo: 3, salaryRange: "25–40 LPA", applyUrl: "https://cred.club/jobs/fullstack", description: "Build delightful user experiences across mobile and web. High bar for design and engineering quality. Work with top-tier product and design teams. Industry-leading compensation." },
    { id: 37, title: "Associate Developer", company: "SAP", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Java", "SQL", "SAP HANA"], source: "Naukri", postedDaysAgo: 4, salaryRange: "5–7 LPA", applyUrl: "https://sap.com/careers/associate", description: "Work on SAP's enterprise software solutions. Global exposure and training. Comprehensive onboarding program. Work with clients across industries." },
    { id: 38, title: "ABAP Developer", company: "SAP", location: "Bengaluru", mode: "Hybrid", experience: "1-3", skills: ["ABAP", "SAP Fiori", "SAP HANA", "SQL"], source: "LinkedIn", postedDaysAgo: 8, salaryRange: "9–14 LPA", applyUrl: "https://linkedin.com/jobs/sap-abap", description: "Develop and customize SAP applications using ABAP. Work on enterprise implementations for global clients. Training and certification provided. Hybrid work model available." },
    { id: 39, title: "Software Engineer Trainee", company: "Dell", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["C++", "Python", "Linux"], source: "Indeed", postedDaysAgo: 3, salaryRange: "4.2–6 LPA", applyUrl: "https://dell.com/careers/trainee", description: "Work on infrastructure and systems software. Strong focus on fundamentals and system design. Multinational work environment. Good benefits and work culture." },
    { id: 40, title: "Systems Software Engineer", company: "Dell", location: "Bengaluru", mode: "Hybrid", experience: "1-3", skills: ["C++", "Linux", "Networking", "Storage"], source: "Naukri", postedDaysAgo: 6, salaryRange: "10–15 LPA", applyUrl: "https://naukri.com/dell-systems", description: "Develop systems software for Dell's infrastructure products. Low-level programming and performance optimization. Work with global engineering teams. Hybrid work flexibility." },
    { id: 41, title: "Junior Full Stack Developer", company: "TechNova Solutions", location: "Pune", mode: "Remote", experience: "0-1", skills: ["MERN Stack", "MongoDB", "Express", "React", "Node.js"], source: "LinkedIn", postedDaysAgo: 2, salaryRange: "5–8 LPA", applyUrl: "https://technova.in/careers", description: "Early-stage startup building B2B SaaS products. High ownership and learning opportunities. Modern tech stack with cloud deployment. Fully remote with quarterly team meetups." },
    { id: 42, title: "Python Developer - Fresher", company: "DataEdge Analytics", location: "Hyderabad", mode: "Hybrid", experience: "Fresher", skills: ["Python", "Pandas", "NumPy", "SQL"], source: "Naukri", postedDaysAgo: 3, salaryRange: "4–6 LPA", applyUrl: "https://dataedge.io/jobs", description: "Work on data analytics and automation projects. Learn Python programming and data science fundamentals. Growing analytics startup. Hybrid work with flexible hours." },
    { id: 43, title: "React Developer", company: "CloudCraft Technologies", location: "Bengaluru", mode: "Remote", experience: "1-3", skills: ["React", "Redux", "TypeScript", "Tailwind CSS"], source: "Indeed", postedDaysAgo: 1, salaryRange: "8–14 LPA", applyUrl: "https://cloudcraft.tech/careers", description: "Build cloud management dashboards and tools. Modern frontend development with latest frameworks. Fully remote team with async-first culture. Stock options available." },
    { id: 44, title: "Backend Engineer", company: "FinNova Services", location: "Mumbai", mode: "Onsite", experience: "1-3", skills: ["Go", "PostgreSQL", "Docker", "AWS"], source: "LinkedIn", postedDaysAgo: 5, salaryRange: "12–18 LPA", applyUrl: "https://linkedin.com/jobs/finnova", description: "Build fintech infrastructure for lending and payments. Work with Go and modern backend technologies. Fast-growing startup with strong funding. Competitive pay and equity." },
    { id: 45, title: "QA Intern", company: "TestPro Labs", location: "Chennai", mode: "Hybrid", experience: "Fresher", skills: ["Manual Testing", "Selenium", "Java"], source: "Naukri", postedDaysAgo: 2, salaryRange: "₹15k–₹25k/month Internship", applyUrl: "https://testpro.in/intern", description: "Learn software testing and quality assurance. Hands-on experience with automation tools. Structured training program. Potential for full-time role." },
    { id: 46, title: "DevOps Engineer", company: "InfraScale Systems", location: "Bengaluru", mode: "Remote", experience: "1-3", skills: ["Kubernetes", "Docker", "AWS", "Terraform"], source: "Indeed", postedDaysAgo: 4, salaryRange: "10–16 LPA", applyUrl: "https://infrascale.io/jobs", description: "Manage cloud infrastructure and deployment pipelines. Work with modern DevOps tools and practices. Fully remote with global clients. Learning-focused culture." },
    { id: 47, title: "Mobile App Developer", company: "AppWorks Studio", location: "Pune", mode: "Hybrid", experience: "1-3", skills: ["React Native", "JavaScript", "Firebase", "REST API"], source: "LinkedIn", postedDaysAgo: 6, salaryRange: "7–12 LPA", applyUrl: "https://appworks.studio/careers", description: "Develop mobile applications for startups and enterprises. Cross-platform development with React Native. Work on diverse projects. Hybrid work model." },
    { id: 48, title: "Data Analyst Intern", company: "InsightMetrics", location: "Noida", mode: "Onsite", experience: "Fresher", skills: ["Excel", "SQL", "Python", "Tableau"], source: "Naukri", postedDaysAgo: 1, salaryRange: "₹20k–₹30k/month Internship", applyUrl: "https://insightmetrics.co/intern", description: "Work on data analysis and visualization projects. Learn business intelligence tools. Mentorship from senior analysts. Six-month internship with PPO opportunity." },
    { id: 49, title: "Node.js Developer", company: "APIFirst Technologies", location: "Bengaluru", mode: "Remote", experience: "1-3", skills: ["Node.js", "Express", "MongoDB", "GraphQL"], source: "Indeed", postedDaysAgo: 3, salaryRange: "9–15 LPA", applyUrl: "https://apifirst.tech/jobs", description: "Build RESTful and GraphQL APIs for modern applications. Microservices architecture. Fully remote team across India. Flexible work hours." },
    { id: 50, title: "Java Developer - Fresher", company: "CodeCraft Solutions", location: "Hyderabad", mode: "Onsite", experience: "Fresher", skills: ["Java", "Spring", "MySQL", "Git"], source: "LinkedIn", postedDaysAgo: 2, salaryRange: "3.5–5 LPA", applyUrl: "https://codecraft.in/freshers", description: "Training-based role for computer science graduates. Work on Java enterprise applications. Structured mentorship program. Good work-life balance." },
    { id: 51, title: "UI/UX Developer", company: "DesignLab Interactive", location: "Mumbai", mode: "Hybrid", experience: "1-3", skills: ["Figma", "HTML/CSS", "JavaScript", "Adobe XD"], source: "Naukri", postedDaysAgo: 5, salaryRange: "6–10 LPA", applyUrl: "https://designlab.studio/careers", description: "Create beautiful user interfaces and experiences. Work with designers and product teams. Focus on usability and aesthetics. Hybrid work with creative freedom." },
    { id: 52, title: "Python Backend Engineer", company: "ScaleTech Innovations", location: "Bengaluru", mode: "Remote", experience: "1-3", skills: ["Python", "FastAPI", "PostgreSQL", "Redis"], source: "Indeed", postedDaysAgo: 4, salaryRange: "11–17 LPA", applyUrl: "https://scaletech.io/backend", description: "Build high-performance backend systems with Python. Modern async frameworks and cloud deployment. Fully remote with international clients. Stock options and bonuses." },
    { id: 53, title: "Automation Tester", company: "QualityFirst Labs", location: "Chennai", mode: "Hybrid", experience: "1-3", skills: ["Selenium", "Java", "TestNG", "Jenkins"], source: "LinkedIn", postedDaysAgo: 7, salaryRange: "5–8 LPA", applyUrl: "https://qualityfirst.in/jobs", description: "Automate testing for web and mobile applications. Build robust test frameworks. Work with CI/CD pipelines. Hybrid work model." },
    { id: 54, title: "Graduate Trainee - Software", company: "NexGen IT Services", location: "Pune", mode: "Onsite", experience: "Fresher", skills: ["C", "C++", "Data Structures"], source: "Naukri", postedDaysAgo: 3, salaryRange: "3–4.5 LPA", applyUrl: "https://nexgenit.com/trainee", description: "Entry-level training program for fresh graduates. Focus on programming fundamentals and problem-solving. Supportive learning environment. Onsite work in modern office." },
    { id: 55, title: "Flutter Developer", company: "MobileFirst Apps", location: "Bengaluru", mode: "Remote", experience: "1-3", skills: ["Flutter", "Dart", "Firebase", "REST API"], source: "Indeed", postedDaysAgo: 2, salaryRange: "8–13 LPA", applyUrl: "https://mobilefirst.app/careers", description: "Develop cross-platform mobile apps with Flutter. Work on consumer and enterprise applications. Fully remote team. Focus on code quality and user experience." },
    { id: 56, title: "Data Engineer Intern", company: "BigData Solutions", location: "Hyderabad", mode: "Onsite", experience: "Fresher", skills: ["Python", "SQL", "Spark", "Hadoop"], source: "LinkedIn", postedDaysAgo: 1, salaryRange: "₹25k–₹40k/month Internship", applyUrl: "https://bigdata.solutions/intern", description: "Learn data engineering and big data technologies. Work on real data pipelines and ETL processes. Training in Spark and cloud platforms. Six-month internship." },
    { id: 57, title: "Angular Developer", company: "WebTech Enterprises", location: "Noida", mode: "Hybrid", experience: "1-3", skills: ["Angular", "TypeScript", "RxJS", "NgRx"], source: "Naukri", postedDaysAgo: 6, salaryRange: "7–11 LPA", applyUrl: "https://webtech.in/angular", description: "Build enterprise web applications using Angular framework. Work with large codebases and modern patterns. Hybrid work with flexible schedule. Good compensation and benefits." },
    { id: 58, title: "ML Engineer Intern", company: "AI Ventures", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Python", "TensorFlow", "Machine Learning", "NumPy"], source: "Indeed", postedDaysAgo: 2, salaryRange: "₹30k–₹45k/month Internship", applyUrl: "https://aiventures.co/intern", description: "Work on machine learning projects and models. Learn ML algorithms and deep learning. Hands-on experience with real datasets. Research-oriented environment." },
    { id: 59, title: "PHP Developer", company: "WebCraft Studios", location: "Mumbai", mode: "Hybrid", experience: "1-3", skills: ["PHP", "Laravel", "MySQL", "JavaScript"], source: "LinkedIn", postedDaysAgo: 8, salaryRange: "6–9 LPA", applyUrl: "https://webcraft.studio/php", description: "Develop web applications using PHP and Laravel framework. Work on client projects across industries. Collaborative team environment. Hybrid work arrangement." },
    { id: 60, title: "Security Engineer Intern", company: "SecurityNet Solutions", location: "Bengaluru", mode: "Onsite", experience: "Fresher", skills: ["Cybersecurity", "Networking", "Linux", "Python"], source: "Naukri", postedDaysAgo: 3, salaryRange: "₹20k–₹35k/month Internship", applyUrl: "https://securenet.io/intern", description: "Learn cybersecurity and penetration testing. Work on security assessments and vulnerability scanning. Training in ethical hacking tools. Potential for full-time conversion." }
];

const insertJob = db.prepare(`
  INSERT INTO jobs (id, title, company, location, work_mode, experience_level, description, salary_range, tags, posted_date, apply_url, source)
  VALUES (@id, @title, @company, @location, @mode, @experience, @description, @salaryRange, @tags, @posted_date, @applyUrl, @source)
`);

function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
}

const insertManyJobs = db.transaction((jobs) => {
    for (const job of jobs) {
        insertJob.run({
            id: job.id,
            title: job.title,
            company: job.company,
            location: job.location,
            mode: job.mode,
            experience: job.experience,
            description: job.description,
            salaryRange: job.salaryRange,
            tags: JSON.stringify(job.skills || []),
            posted_date: daysAgo(job.postedDaysAgo),
            applyUrl: job.applyUrl,
            source: job.source
        });

        // Also seed initial job status as 'Not Applied'
        db.prepare('INSERT OR IGNORE INTO job_statuses (job_id, status) VALUES (?, ?)').run(job.id, 'Not Applied');
    }
});

insertManyJobs(jobsData);
console.log(`✅ Seeded ${jobsData.length} realistic Indian tech jobs with status values.`);

export default db;
