/* ==========================================================
   FUTURE HIRE SOLUTION (INDEX 1) – COURSES REPOSITORY
   Complete Data with 10 Modules per Discipline & Comprehensive Info
   ========================================================== */

window.GOOGLE_ENROLL_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSc_YOUR_GOOGLE_FORM_ID_HERE/viewform?usp=sf_link";

window.openEnrollmentForm = function(courseName) {
  const url = window.GOOGLE_ENROLL_FORM_URL || "https://docs.google.com/forms/d/e/1FAIpQLSc_YOUR_GOOGLE_FORM_ID_HERE/viewform?usp=sf_link";
  window.open(url, "_blank", "noopener,noreferrer");
};

const COURSES_DATA = {
  'cyber-security': {
    id: 'cyber-security',
    title: 'Cyber Security',
    badge: 'Tech & Security',
    category: 'tech',
    icon: '🛡️',
    duration: '6 Months',
    mode: 'Live Practical Online + Hands-on Offense/Defense Cyber Labs',
    level: 'Intermediate to Advanced',
    price: '₹32,999',
    emi: '₹5,500/month (Zero-Cost EMI)',
    rating: '4.9/5 (1,240+ Alumni)',
    eligibility: 'Graduates, BCA/B.Tech, IT professionals, System Admins, or freshers with passion for cyber defense.',
    certification: 'Certified Cyber Defense & Ethical Hacking Professional (CCDEP)',
    img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=700',
    desc: 'Network defense, ethical hacking, vulnerability assessments, SIEM tools, and SOC analyst training with live cyber labs.',
    overview: 'Master enterprise cyber warfare defense, ethical hacking, vulnerability assessment, penetration testing, and modern security operations. Prepare for high-demand SOC analyst roles, threat hunting, and global cybersecurity certifications with hands-on Kali Linux sandboxes.',
    modules: [
      {
        num: 'Module 01',
        title: 'Computer Networking & Security Fundamentals',
        desc: 'Deep dive into the OSI and TCP/IP stack, packet routing, DNS infrastructure, and network protocols.',
        topics: ['TCP/IP & OSI Model Mechanics', 'Deep Packet Inspection with Wireshark', 'Port Scanners & Protocol Analysis', 'Subnetting & Network Architecture']
      },
      {
        num: 'Module 02',
        title: 'Linux Command-Line & Security Environment Setup',
        desc: 'Mastering Linux administrative commands, permission security models, bash automation, and Kali toolchains.',
        topics: ['Linux File Permissions & ACLs', 'Bash Automation Scripts for Security', 'Kali Linux Navigation & Configuration', 'Process & Memory Management']
      },
      {
        num: 'Module 03',
        title: 'OSINT & Threat Reconnaissance',
        desc: 'Active and passive reconnaissance methodologies, intelligence gathering, footprinting, and target profiling.',
        topics: ['Google Dorking & Shodan Scanning', 'DNS, WHOIS & Domain Footprinting', 'Nmap Advanced Network Discovery', 'Social Engineering Pretexts']
      },
      {
        num: 'Module 04',
        title: 'Vulnerability Scanning & Risk Assessment',
        desc: 'Identifying, assessing, and cataloging enterprise system vulnerabilities with automated auditing suites.',
        topics: ['Nessus Vulnerability Auditing', 'CVSS Scoring & Prioritization', 'OpenVAS Configuration & Reports', 'Remediation Roadmaps']
      },
      {
        num: 'Module 05',
        title: 'Web Application Security & OWASP Top 10',
        desc: 'Discovering and exploiting SQL Injection, XSS, CSRF, SSRF, broken access controls, and authentication flaws.',
        topics: ['Burp Suite Proxy & Repeater', 'SQL Injection Exploitation', 'Cross-Site Scripting (XSS)', 'Authentication Bypasses']
      },
      {
        num: 'Module 06',
        title: 'System Exploitation & Privilege Escalation',
        desc: 'Exploiting known CVEs, establishing initial footholds, and elevating administrative privileges on Linux & Windows.',
        topics: ['Metasploit Framework & Payloads', 'Linux & Windows PrivEsc Drills', 'Password Cracking (John/Hashcat)', 'Lateral Movement Techniques']
      },
      {
        num: 'Module 07',
        title: 'Network Defense, Firewalls & IDS/IPS Systems',
        desc: 'Implementing hardened network perimeters, stateful packet inspection, and intrusion prevention.',
        topics: ['Iptables & UFW Perimeter Rules', 'Snort IDS Rule Authoring', 'pfSense Firewall & DMZ Architecture', 'VPN Tunneling & Zero Trust']
      },
      {
        num: 'Module 08',
        title: 'Security Operations Center (SOC) & SIEM Analytics',
        desc: 'Real-time telemetry monitoring, log aggregation, and threat analysis in high-volume enterprise environments.',
        topics: ['Splunk Enterprise Architecture & SPL', 'Log Ingestion & Correlation Rules', 'SOC Tier-1 Triage Playbooks', 'Threat Intelligence Feeds']
      },
      {
        num: 'Module 09',
        title: 'Incident Response, Forensics & Malware Triage',
        desc: 'Investigating active breaches, memory dump triage, digital forensics, and containment of ransomware attacks.',
        topics: ['Incident Response Lifecycle (PICERL)', 'Memory Forensics with Volatility', 'Autopsy Disk Forensics', 'Static Malware Triage']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Enterprise Red vs. Blue Team Simulation',
        desc: 'End-to-end simulated cyber offensive breach and defensive SOC incident response drill with audit reporting.',
        topics: ['Live Range Penetration Drill', 'Executive Threat Risk Report', 'Blue Team Remediation Matrix', 'Technical Defense Defense Review']
      }
    ],
    tools: ['Kali Linux', 'Wireshark', 'Metasploit', 'Nmap', 'Burp Suite', 'Splunk', 'Nessus', 'Snort'],
    roles: 'SOC Analyst (L1/L2), Penetration Tester, Cyber Security Engineer, Threat Hunter, Security Consultant',
    formValue: 'Cyber Security'
  },

  'blockchain': {
    id: 'blockchain',
    title: 'Block Chain',
    badge: 'Web3 & Crypto',
    category: 'tech',
    icon: '⛓️',
    duration: '4 Months',
    mode: 'Live Interactive Masterclass + DApp Testnet Deployment Labs',
    level: 'Beginner to Intermediate',
    price: '₹27,999',
    emi: '₹4,666/month (Zero-Cost EMI)',
    rating: '4.8/5 (920+ Alumni)',
    eligibility: 'Anyone with basic programming curiosity (JS, Python, C++ or college freshers wanting to enter Web3).',
    certification: 'Certified Web3 & Smart Contract Developer (CWSD)',
    img: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=700',
    desc: 'Smart contracts, Ethereum, Solidity, Web3.js, DApps, and decentralized architecture with live deployment projects.',
    overview: 'Dive deep into decentralized architectures. Master smart contract development using Solidity, Ethereum EVM mechanics, tokenomics (ERC-20 & ERC-721), and build complete full-stack decentralized applications (DApps) with live wallets and decentralized storage.',
    modules: [
      {
        num: 'Module 01',
        title: 'Blockchain Architecture & Cryptography Fundamentals',
        desc: 'Principles of distributed ledgers, SHA-256 hashing, asymmetric cryptography, and consensus protocols.',
        topics: ['Public vs Private Blockchains', 'Cryptographic Hashing & Merkle Trees', 'Proof of Work vs Proof of Stake', 'Byzantine Fault Tolerance']
      },
      {
        num: 'Module 02',
        title: 'Ethereum Virtual Machine (EVM) & Account Model',
        desc: 'EVM internal mechanics, gas economics, account-based transactions, and node infrastructure.',
        topics: ['EVM Opcodes & Gas Calculation', 'EOA vs Contract Accounts', 'RPC Nodes (Alchemy & Infura)', 'Block Explorers & Etherscan']
      },
      {
        num: 'Module 03',
        title: 'Solidity Programming Fundamentals',
        desc: 'Core syntax, primitive types, visibility specifiers, state variables, and constructor design.',
        topics: ['Types, Mappings & Structs', 'View vs Pure Functions', 'Global Variables (msg.sender, timestamp)', 'Remix IDE Development']
      },
      {
        num: 'Module 04',
        title: 'Advanced Smart Contract Engineering',
        desc: 'Inheritance, custom modifiers, interfaces, contract libraries, and error handling mechanisms.',
        topics: ['OpenZeppelin Contracts Library', 'Custom Errors vs Revert Strings', 'Events & Web3 Indexing', 'Contract Factories & Clones']
      },
      {
        num: 'Module 05',
        title: 'Token Standards: ERC-20 & ERC-721/1155 (NFTs)',
        desc: 'Minting, transferring, burning, and allowance logic for fungible and non-fungible tokens.',
        topics: ['ERC-20 Custom Tokenomics', 'ERC-721 NFT Smart Contracts', 'Metadata Hosting on IPFS', 'Royalty Standards (ERC-2981)']
      },
      {
        num: 'Module 06',
        title: 'Hardhat Suite & Automated Testing',
        desc: 'Professional Web3 development workflows, local testing environments, and automated unit test suites.',
        topics: ['Hardhat Setup & Configurations', 'Unit Testing with Chai & Mocha', 'Forking Mainnet State', 'Gas Reporter & Coverage Tools']
      },
      {
        num: 'Module 07',
        title: 'Decentralized Storage & Oracle Integration',
        desc: 'Interfacing off-chain data and storage with immutable on-chain smart contracts.',
        topics: ['IPFS & Pinata Gateways', 'Chainlink Price Data Feeds', 'Chainlink VRF (Random Numbers)', 'Keepers & Automation']
      },
      {
        num: 'Module 08',
        title: 'Web3 Frontend Integration with Ethers.js',
        desc: 'Connecting React user interfaces to decentralized smart contracts and browser wallets.',
        topics: ['MetaMask & WalletConnect Flow', 'Provider & Signer Contracts', 'Reading State & Transacting', 'Handling Pending Transactions']
      },
      {
        num: 'Module 09',
        title: 'Smart Contract Security & Auditing Drills',
        desc: 'Identifying and mitigating critical Web3 vulnerabilities, reentrancy attacks, and frontrunning.',
        topics: ['Reentrancy & Checks-Effects-Interactions', 'Integer Underflow/Overflow', 'Flash Loan Attack Mechanisms', 'Slither & Mythril Static Analysis']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Full-Stack Decentralized Application (DApp)',
        desc: 'Designing, testing, deploying, and verifying a full-featured DeFi staking or NFT marketplace app.',
        topics: ['Full-Stack DApp Architecture', 'Testnet Deployment (Sepolia/Polygon)', 'Contract Verification on Etherscan', 'Live Portfolio Presentation']
      }
    ],
    tools: ['Solidity', 'Remix IDE', 'Hardhat', 'Ethers.js', 'MetaMask', 'IPFS', 'Ganache', 'OpenZeppelin'],
    roles: 'Blockchain Developer, Smart Contract Auditor, Web3 Frontend Developer, DeFi Protocol Engineer',
    formValue: 'Block Chain'
  },

  'data-science': {
    id: 'data-science',
    title: 'Data Science',
    badge: 'AI & Data',
    category: 'data',
    icon: '🧠',
    duration: '6 Months',
    mode: 'Live Practical Lectures + Kaggle Case Studies & Cloud Deployments',
    level: 'Intermediate to Advanced',
    price: '₹34,999',
    emi: '₹5,833/month (Zero-Cost EMI)',
    rating: '4.9/5 (1,580+ Alumni)',
    eligibility: 'Basic math/statistics background, graduates from engineering, science, or commerce disciplines.',
    certification: 'Certified Data Science & Machine Learning Specialist (CDSMS)',
    img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=700',
    desc: 'Python, Machine Learning, statistical modeling, predictive analytics, and deep learning with real-world capstone projects.',
    overview: 'Transform complex enterprise data into predictive insights. Master modern Python, exploratory data analysis, machine learning algorithms, deep learning principles, and end-to-end model deployment on cloud platforms with real-world production datasets.',
    modules: [
      {
        num: 'Module 01',
        title: 'Python for Data Science & Environment Configuration',
        desc: 'Python programming, data structures, Jupyter notebooks, virtual environments, and computational workflows.',
        topics: ['Python Syntax & Functional Tools', 'Jupyter Lab & Virtual Envs', 'Exception Handling & Modules', 'Scripting & Automation']
      },
      {
        num: 'Module 02',
        title: 'Numerical Computing & Vectorization with NumPy',
        desc: 'Multidimensional arrays, broadcasting, matrix mathematics, and vectorized data operations.',
        topics: ['NumPy Ndarrays & Indexing', 'Vectorized Operations & Performance', 'Broadcasting Rules', 'Linear Algebra Operations']
      },
      {
        num: 'Module 03',
        title: 'Data Manipulation & Wrangling with Pandas',
        desc: 'Dataframe manipulation, data cleaning, handling missing values, filtering, grouping, and merging.',
        topics: ['Series & DataFrames', 'Handling Nulls & Outliers', 'GroupBy & Aggregation Methods', 'Merging, Joining & Reshaping']
      },
      {
        num: 'Module 04',
        title: 'Exploratory Data Analysis & Statistical Storytelling',
        desc: 'Uncovering hidden patterns, correlations, distribution analysis, and visual storytelling.',
        topics: ['Descriptive & Inferential Stats', 'Hypothesis Testing & P-Values', 'Matplotlib Plotting Fundamentals', 'Seaborn Heatmaps & Pairplots']
      },
      {
        num: 'Module 05',
        title: 'Supervised Machine Learning: Regression Models',
        desc: 'Predictive modeling for continuous variables, cost functions, gradient descent, and regularization.',
        topics: ['Simple & Multiple Linear Regression', 'Loss Functions & Gradient Descent', 'Ridge & Lasso Regularization', 'R-Squared & RMSE Metrics']
      },
      {
        num: 'Module 06',
        title: 'Supervised Machine Learning: Classification Algorithms',
        desc: 'Classifying categorical outcomes using probabilistic and boundary-based machine learning models.',
        topics: ['Logistic Regression & Odds', 'Decision Trees & Pruning', 'Random Forests & Ensemble Methods', 'Confusion Matrix, ROC-AUC & F1-Score']
      },
      {
        num: 'Module 07',
        title: 'Unsupervised Learning: Clustering & Dimensionality Reduction',
        desc: 'Grouping unlabeled datasets and reducing high-dimensional feature spaces.',
        topics: ['K-Means & Elbow Method', 'Hierarchical Clustering', 'DBSCAN Density-Based Clustering', 'Principal Component Analysis (PCA)']
      },
      {
        num: 'Module 08',
        title: 'Deep Learning & Neural Networks with TensorFlow/Keras',
        desc: 'Artificial neural network architectures, forward/backward propagation, activation functions, and training.',
        topics: ['Perceptrons & Multi-Layer Networks', 'Activations (ReLU, Softmax, Sigmoid)', 'Optimizers (Adam, SGD)', 'Early Stopping & Dropout']
      },
      {
        num: 'Module 09',
        title: 'Natural Language Processing (NLP) Foundations',
        desc: 'Text preprocessing, tokenization, sentiment classification, and modern language modeling basics.',
        topics: ['Text Normalization & Lemmatization', 'TF-IDF & Bag-of-Words', 'Sentiment Analysis Pipeline', 'Introduction to Transformer Models']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: End-to-End ML Pipeline Deployment',
        desc: 'Training, serializing, containerizing, and deploying a production machine learning API.',
        topics: ['Model Serialization (Pickle/Joblib)', 'FastAPI Model Inference Endpoint', 'Interactive Streamlit UI Dashboard', 'Cloud Deployment & Live Demo']
      }
    ],
    tools: ['Python', 'Pandas', 'NumPy', 'Scikit-Learn', 'TensorFlow', 'Seaborn', 'Matplotlib', 'Jupyter'],
    roles: 'Data Scientist, Machine Learning Engineer, AI Associate, Predictive Modeler',
    formValue: 'Data Science'
  },

  'data-engineering': {
    id: 'data-engineering',
    title: 'Data Engineering',
    badge: 'Big Data',
    category: 'data',
    icon: '⚙️',
    duration: '6 Months',
    mode: 'Live Architecture Reviews + Distributed Cloud Mesh Labs',
    level: 'Advanced',
    price: '₹31,999',
    emi: '₹5,333/month (Zero-Cost EMI)',
    rating: '4.9/5 (840+ Alumni)',
    eligibility: 'Experience with SQL or basic programming, IT/CS graduates, database admins, and developers.',
    certification: 'Certified Big Data & Cloud Data Engineer (CBDE)',
    img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=700',
    desc: 'Data pipelines, ETL architectures, Apache Spark, SQL/NoSQL databases, and cloud data warehouses on AWS and Azure.',
    overview: 'Design, build, and optimize scalable enterprise data pipelines. Learn distributed computing with Apache Spark, data pipeline orchestration with Airflow, and modern data warehousing on AWS and Azure cloud platforms.',
    modules: [
      {
        num: 'Module 01',
        title: 'Relational Database Architecture & Advanced SQL',
        desc: 'Relational schemas, ACID transactions, complex indexing, CTEs, and execution plan optimization.',
        topics: ['Query Plan (EXPLAIN ANALYZE)', 'B-Tree & Hash Indexing', 'Window Functions & Ranking', 'Database Partitioning']
      },
      {
        num: 'Module 02',
        title: 'Linux Administration & Docker Containerization',
        desc: 'Server configuration, file system management, process control, and containerized dev environments.',
        topics: ['Linux Bash Scripting', 'SSH & Cron Jobs', 'Dockerfile & Compose Files', 'Multi-Container Pipelines']
      },
      {
        num: 'Module 03',
        title: 'Python for Data Engineering & API Ingestion',
        desc: 'Building resilient ingestion scripts, interacting with REST APIs, and database connectivity.',
        topics: ['Requests & Rate Limiting', 'SQLAlchemy & psycopg2', 'Async Ingestion Pipelines', 'Error Handling & Retries']
      },
      {
        num: 'Module 04',
        title: 'Data Warehousing Fundamentals & Dimensional Modeling',
        desc: 'Star schemas, snowflake schemas, fact tables, dimensions, and slowly changing dimensions (SCD).',
        topics: ['Kimball Dimensional Modeling', 'Fact vs Dimension Tables', 'SCD Type 1, Type 2 & Type 3', 'Data Mart Architecture']
      },
      {
        num: 'Module 05',
        title: 'Distributed Big Data Processing with Apache Spark',
        desc: 'Distributed in-memory data processing, resilient distributed datasets (RDDs), and Spark DataFrames.',
        topics: ['Spark Cluster Architecture', 'Lazy Evaluation & DAGs', 'PySpark Transformations & Actions', 'Caching, Shuffling & Partitioning']
      },
      {
        num: 'Module 06',
        title: 'Modern Data Lakehouse & Columnar Storage',
        desc: 'Architecting reliable data lakes using open columnar file formats and ACID transaction layers.',
        topics: ['Parquet & ORC Columnar Formats', 'Delta Lake ACID Guarantees', 'Time Travel & Table Versioning', 'Schema Enforcement & Evolution']
      },
      {
        num: 'Module 07',
        title: 'Workflow Orchestration with Apache Airflow',
        desc: 'Scheduling, coordinating, and monitoring complex multi-stage ETL DAG workflows.',
        topics: ['Airflow DAG Concepts & Operators', 'Task Dependencies & Scheduling', 'XComs, Variables & Connections', 'Failure Alerts & Retries']
      },
      {
        num: 'Module 08',
        title: 'Real-Time Event Streaming with Apache Kafka',
        desc: 'Building decoupled publish-subscribe streaming data architectures for real-time analytics.',
        topics: ['Kafka Brokers, Topics & Partitions', 'Producers, Consumers & Offsets', 'Kafka Consumer Groups', 'Streaming Event Ingestion']
      },
      {
        num: 'Module 09',
        title: 'Cloud Data Warehousing on Snowflake & AWS',
        desc: 'Managing enterprise cloud data warehouses, virtual warehouses, and cloud storage staging.',
        topics: ['Snowflake Architecture & Virtual Warehouses', 'Snowpipe Auto-Ingestion', 'AWS S3 Data Staging & Redshift', 'Role-Based Access Control']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Production Real-Time & Batch Lakehouse Pipeline',
        desc: 'Constructing a complete enterprise pipeline ingesting raw data into a Delta Lake with Airflow.',
        topics: ['End-to-End Pipeline Engineering', 'Automated Airflow Orchestration', 'Automated Data Quality Testing', 'Live Cloud Demonstration']
      }
    ],
    tools: ['Apache Spark', 'PySpark', 'Apache Airflow', 'Snowflake', 'AWS Redshift', 'Docker', 'Kafka', 'PostgreSQL'],
    roles: 'Data Engineer, Big Data Developer, ETL Developer, Cloud Data Specialist',
    formValue: 'Data Engineering'
  },

  'data-analytics': {
    id: 'data-analytics',
    title: 'Data Analytics',
    badge: 'Analytics & BI',
    category: 'data',
    icon: '📊',
    duration: '3 Months',
    mode: 'Live Business Case Studies + Interactive Dashboard Labs',
    level: 'Beginner to Intermediate',
    price: '₹19,999',
    emi: '₹3,333/month (Zero-Cost EMI)',
    rating: '4.8/5 (2,100+ Alumni)',
    eligibility: 'Open to all graduates, business students, freshers, and professionals looking to work with data.',
    certification: 'Certified Business Intelligence & Data Analyst (CBIDA)',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=700',
    desc: 'Advanced Excel, SQL queries, Power BI, Tableau dashboards, and data-driven business insight reporting.',
    overview: 'Turn raw numbers into strategic business growth. Master advanced spreadsheet calculations, relational database querying with SQL, exploratory data analysis, and interactive executive reporting with Power BI and Tableau.',
    modules: [
      {
        num: 'Module 01',
        title: 'Advanced Excel for Data Analysts',
        desc: 'High-precision formula modeling, modern lookup functions, array formulas, and data sanitation.',
        topics: ['XLOOKUP, INDEX-MATCH & FILTER', 'Data Validation & Dynamic Arrays', 'Conditional Formatting Rules', 'Error Handling (IFERROR)']
      },
      {
        num: 'Module 02',
        title: 'Excel Power Query & Pivot Table Mastery',
        desc: 'Extracting, transforming, and loading structured datasets without writing complex formulas.',
        topics: ['Power Query ETL Workflow', 'Unpivoting & Merging Columns', 'Calculated Fields & Slicers', 'Dynamic Interactive Summaries']
      },
      {
        num: 'Module 03',
        title: 'SQL Database Foundations & Querying',
        desc: 'Querying enterprise databases, filtering records, sorting, and aggregating corporate metrics.',
        topics: ['SELECT, WHERE, ORDER BY & LIMIT', 'Aggregate Functions (SUM, AVG, COUNT)', 'GROUP BY & HAVING Clauses', 'Data Types & Casting']
      },
      {
        num: 'Module 04',
        title: 'Relational Joins & Multi-Table Data Aggregation',
        desc: 'Combining disparate corporate datasets using inner, outer, left, and right SQL joins.',
        topics: ['INNER, LEFT, RIGHT & FULL JOINs', 'Self Joins & Cross Joins', 'Subqueries & Nested SELECTs', 'Set Operations (UNION, INTERSECT)']
      },
      {
        num: 'Module 05',
        title: 'Advanced SQL: Window Functions & Analytical Calculations',
        desc: 'Computing running totals, moving averages, rankings, and cohort analytics.',
        topics: ['OVER(), PARTITION BY & ORDER BY', 'ROW_NUMBER(), RANK() & DENSE_RANK()', 'LEAD(), LAG() & Offset Metrics', 'Common Table Expressions (CTEs)']
      },
      {
        num: 'Module 06',
        title: 'Business Intelligence Metrics & KPI Frameworks',
        desc: 'Defining, calculating, and presenting key corporate metrics that drive executive decisions.',
        topics: ['Revenue, CAC, LTV & Churn Metrics', 'Conversion Funnel Analytics', 'A/B Test Evaluation', 'Executive Summary Frameworks']
      },
      {
        num: 'Module 07',
        title: 'Power BI: Data Modeling & Relationships',
        desc: 'Importing enterprise datasets, creating relationships, star schemas, and data modeling.',
        topics: ['Power Query in Power BI', '1-to-Many Relationships & Star Schema', 'Calculated Columns vs Measures', 'Managing Bi-Directional Filters']
      },
      {
        num: 'Module 08',
        title: 'Power BI: DAX Formulas & Time Intelligence',
        desc: 'Authoring robust Data Analysis Expressions (DAX) for complex analytical computations.',
        topics: ['CALCULATE(), FILTER() & ALL()', 'Time Intelligence (YTD, QTD, MoM)', 'Dynamic Ranking & Segmentations', 'Performance Optimization']
      },
      {
        num: 'Module 09',
        title: 'Tableau Visual Analytics & Storyboarding',
        desc: 'Creating interactive visual reports, parameters, calculated fields, and executive dashboards.',
        topics: ['Tableau Dimensions & Measures', 'Custom Calculated Fields & LODs', 'Interactive Filters & Parameters', 'Publishing & Sharing Dashboards']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Executive Business Performance Dashboard',
        desc: 'Developing a presentation-ready BI dashboard answering vital business growth questions.',
        topics: ['End-to-End Business Case Analysis', 'Multi-Source Data Integration', 'Interactive Dashboard Storytelling', 'Executive Recommendation Deck']
      }
    ],
    tools: ['Microsoft Excel (Advanced)', 'PostgreSQL', 'MySQL', 'Power BI', 'Tableau', 'DAX'],
    roles: 'Data Analyst, Business Intelligence Analyst, Reporting Analyst, Operations Analyst',
    formValue: 'Data Analytics'
  },

  'business': {
    id: 'business',
    title: 'Business Analysis',
    badge: 'Management',
    category: 'business',
    icon: '📈',
    duration: '3 Months',
    mode: 'Corporate Roleplay Simulations + Case Studies & Mentorship',
    level: 'Beginner to Professional',
    price: '₹16,999',
    emi: '₹2,833/month (Zero-Cost EMI)',
    rating: '4.8/5 (980+ Alumni)',
    eligibility: 'Fresh graduates, aspiring managers, entrepreneurs, and team leaders.',
    certification: 'Certified Corporate Business Administration Professional (CCBAP)',
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=700',
    desc: 'Business analysis, Agile project management, operations strategy, KPI tracking, and cross-functional leadership.',
    overview: 'Equip yourself with practical organizational leadership, Agile frameworks, and business analysis skills. Learn cross-functional coordination, operational workflow design, corporate budgeting, and performance metrics.',
    modules: [
      {
        num: 'Module 01',
        title: 'Corporate Business Strategy & Ecosystems',
        desc: 'Understanding business models, value propositions, competitive advantage, and strategic analysis.',
        topics: ['SWOT, PESTEL & Porter\'s 5 Forces', 'Business Model Canvas', 'Corporate Governance & Ethics', 'Revenue Models & Unit Economics']
      },
      {
        num: 'Module 02',
        title: 'Business Analysis & Requirements Engineering',
        desc: 'Translating client problems into technical requirements, specifications, and scope documents.',
        topics: ['Requirements Gathering Techniques', 'Writing BRD & FRD Documents', 'Use Cases & User Story Mapping', 'Gap Analysis & Traceability Matrix']
      },
      {
        num: 'Module 03',
        title: 'Agile Frameworks, Scrum & Kanban Methodologies',
        desc: 'Managing fast-paced modern teams, sprint planning, daily standups, and backlog grooming.',
        topics: ['Agile Manifesto & Principles', 'Scrum Roles, Artifacts & Ceremonies', 'Kanban Board WIP Limits', 'Sprint Velocity & Burn-Down Charts']
      },
      {
        num: 'Module 04',
        title: 'Project Management Tooling (Jira & Confluence)',
        desc: 'Setting up enterprise workflows, roadmaps, epics, sprint backlogs, and team documentation.',
        topics: ['Jira Project Configuration & Epics', 'Backlog Grooming & Sprint Setup', 'Confluence Knowledge Bases', 'Jira Automation & Reports']
      },
      {
        num: 'Module 05',
        title: 'Financial Management, P&L & Corporate Budgeting',
        desc: 'Reading balance sheets, income statements, capital budgeting, and ROI computations.',
        topics: ['P&L Statement & Balance Sheet', 'Cost-Benefit & ROI Analysis', 'Cash Flow Management & Runway', 'Budget Forecasting & Variance']
      },
      {
        num: 'Module 06',
        title: 'Operations Management & Process Optimization',
        desc: 'Streamlining internal processes, bottleneck removal, Lean principles, and efficiency tracking.',
        topics: ['Process Mapping & Flowcharts', 'Six Sigma & Lean Methodologies', 'Root Cause Analysis (5 Whys, Ishikawa)', 'Service Level Agreements (SLAs)']
      },
      {
        num: 'Module 07',
        title: 'Stakeholder Management & High-Stakes Negotiation',
        desc: 'Managing diverse internal and external stakeholders, handling conflicts, and negotiating win-win agreements.',
        topics: ['Stakeholder Mapping Matrix', 'Principled Negotiation (BATNA)', 'Conflict Resolution Strategies', 'Cross-Cultural Communication']
      },
      {
        num: 'Module 08',
        title: 'Business Data Interpretation & Executive KPI Reporting',
        desc: 'Turning operational metrics into actionable executive slides and C-suite status reports.',
        topics: ['Operational vs Strategic KPIs', 'Executive Slide Deck Design', 'Data-Driven Decision Making', 'Risk Management & Mitigation Plans']
      },
      {
        num: 'Module 09',
        title: 'Leadership, Change Management & Team Dynamics',
        desc: 'Leading cross-functional teams, managing organizational change, and motivating employees.',
        topics: ['Kotter\'s 8-Step Change Model', 'High-Performing Team Dynamics', 'Performance Review Systems', 'Coaching & Mentorship Frameworks']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Comprehensive Corporate Transformation Proposal',
        desc: 'Diagnosing an enterprise case study, designing an operational overhaul, and presenting to executives.',
        topics: ['Comprehensive Problem Diagnosis', 'Operational Roadmap & Budgets', 'Agile Rollout Architecture', 'Boardroom Pitch Simulation']
      }
    ],
    tools: ['Jira', 'Confluence', 'Trello', 'MS PowerPoint', 'MS Excel', 'Google Workspace'],
    roles: 'Business Analyst, Project Coordinator, Operations Associate, Management Trainee',
    formValue: 'Business Analysis'
  },

  'digital-marketing': {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    badge: 'Marketing',
    category: 'business',
    icon: '📣',
    duration: '3 Months',
    mode: 'Live Ad Budget Campaigns + Strategy Workshops & Optimization Drills',
    level: 'Beginner to Intermediate',
    price: '₹14,999',
    emi: '₹2,500/month (Zero-Cost EMI)',
    rating: '4.8/5 (1,450+ Alumni)',
    eligibility: 'Open to any graduate, marketing enthusiast, business owner, or fresher.',
    certification: 'Certified Growth Marketer & Digital Strategist (CGMDS)',
    img: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&q=80&w=700',
    desc: 'SEO, SEM, social media growth, paid ad campaigns, email automation, and web analytics with live project budgets.',
    overview: 'Drive customer acquisition and revenue growth. Learn search engine optimization, pay-per-click advertising, social media brand acceleration, email funnels, and marketing analytics with live budgets.',
    modules: [
      {
        num: 'Module 01',
        title: 'Digital Marketing Strategy & Buyer Personas',
        desc: 'Defining target audiences, customer journey mapping, brand positioning, and multichannel funnels.',
        topics: ['Audience Persona Creation', 'Inbound vs Outbound Marketing', 'Customer Acquisition Cost (CAC) vs LTV', 'Digital Marketing Roadmap']
      },
      {
        num: 'Module 02',
        title: 'Search Engine Optimization (SEO) & Keyword Architecture',
        desc: 'Researching high-converting keywords, search intent, site architecture, and on-page optimization.',
        topics: ['Keyword Research (SEMrush/Ahrefs)', 'Search Intent & Competitor Audits', 'Title Tags, Meta & Header Optimization', 'Content Optimization & Clustering']
      },
      {
        num: 'Module 03',
        title: 'Technical SEO & Strategic Link Building',
        desc: 'Ensuring search engines can crawl, index, and rank pages with technical audits and authority links.',
        topics: ['XML Sitemaps, Robots.txt & Canonical Tags', 'PageSpeed & Core Web Vitals', 'White-Hat Link Sourcing', 'Domain Authority & Anchor Texts']
      },
      {
        num: 'Module 04',
        title: 'Google Ads & Pay-Per-Click (PPC) Advertising',
        desc: 'Building profitable Google Search, Display, and Video campaigns with high Quality Scores.',
        topics: ['Search Campaign Structure & Bidding', 'Negative Keywords & Match Types', 'Quality Score Optimization', 'Ad Extensions & High-CTR Copy']
      },
      {
        num: 'Module 05',
        title: 'Meta Ads Manager (Facebook & Instagram Advertising)',
        desc: 'Running high-ROI paid social campaigns, pixel setup, custom audiences, and retargeting funnels.',
        topics: ['Meta Business Suite & Pixel Setup', 'Lookalike & Custom Audiences', 'Creative Formats (Reels, Carousels, Stories)', 'Retargeting Funnel Sequences']
      },
      {
        num: 'Module 06',
        title: 'Content Marketing & High-Converting Copywriting',
        desc: 'Writing sales copy that hooks users, blog distribution, storytelling, and Canva creative design.',
        topics: ['AIDA & PAS Copywriting Frameworks', 'Headline Crafting & CTR Boosters', 'Canva Ad Creatives & Brand Guidelines', 'Content Distribution Channels']
      },
      {
        num: 'Module 07',
        title: 'Email Marketing Automation & CRM Lead Funnels',
        desc: 'Creating automated email drip sequences, lead magnets, segmentation, and open-rate testing.',
        topics: ['Lead Magnets & Opt-in Forms', 'Automated Welcome & Nurture Series', 'List Segmentation & Tagging', 'Mailchimp & CRM Automations']
      },
      {
        num: 'Module 08',
        title: 'Web Analytics with Google Analytics 4 (GA4)',
        desc: 'Tracking traffic sources, user behavior, custom conversion events, and attribution models.',
        topics: ['GA4 Account & Stream Setup', 'Event Tracking & Google Tag Manager', 'Conversion Funnel Reports', 'Multi-Touch Attribution Models']
      },
      {
        num: 'Module 09',
        title: 'Conversion Rate Optimization (CRO) & Growth Hacking',
        desc: 'Optimizing landing pages, running A/B experiments, behavioral heatmaps, and viral referral loops.',
        topics: ['Landing Page Audit Checklist', 'Hotjar Heatmaps & Session Recordings', 'A/B Testing Experiments', 'Referral & Viral Growth Loops']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Live Omnichannel Digital Growth Campaign',
        desc: 'Launching an end-to-end digital acquisition campaign with live ad budgets, analytics, and reporting.',
        topics: ['Multi-Channel Campaign Launch', 'Budget Allocation & ROAS Tracking', 'Live Optimization & Adjustments', 'Executive Growth Performance Deck']
      }
    ],
    tools: ['Google Ads', 'Meta Ads Manager', 'Google Analytics 4 (GA4)', 'SEMrush', 'Mailchimp', 'Canva'],
    roles: 'Digital Marketing Specialist, Performance Marketer, SEO Analyst, Growth Executive',
    formValue: 'Digital Marketing'
  },

  'web-dev': {
    id: 'web-dev',
    title: 'Web Development',
    badge: 'Software Eng',
    category: 'tech',
    icon: '💻',
    duration: '6 Months',
    mode: 'Live Code-Alongs + Full-Stack Architecture Labs + 1-on-1 Code Reviews',
    level: 'Intermediate to Advanced',
    price: '₹29,999',
    emi: '₹5,000/month (Zero-Cost EMI)',
    rating: '4.9/5 (2,400+ Alumni)',
    eligibility: 'Beginners with problem-solving curiosity, college students, career switchers, and aspiring software engineers.',
    certification: 'Certified Full Stack Web Developer (CFSWD)',
    img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=700',
    desc: 'Modern full-stack engineering with HTML/CSS, JavaScript, React, Node.js, Express, databases, and REST APIs.',
    overview: 'Build production-ready web applications from scratch. Master modern JavaScript, frontend frameworks with React, robust backend APIs with Node.js and Express, and full database integration with MongoDB and PostgreSQL.',
    modules: [
      {
        num: 'Module 01',
        title: 'Modern Semantic HTML5 & Responsive CSS3',
        desc: 'Structuring clean, accessible web pages using modern HTML5 tags, CSS layouts, and typography.',
        topics: ['Semantic HTML & Web Accessibility (a11y)', 'CSS Box Model & Specificity', 'Responsive Web Design & Viewports', 'CSS Variables & Modern Reset']
      },
      {
        num: 'Module 02',
        title: 'Advanced CSS Layouts: Flexbox, Grid & Tailwind CSS',
        desc: 'Mastering complex multi-column responsive application layouts with Flexbox, CSS Grid, and utility classes.',
        topics: ['Flexbox Direction, Alignment & Spacing', 'CSS Grid Template Columns & Areas', 'Tailwind CSS Utility-First Styling', 'Mobile-First Media Queries']
      },
      {
        num: 'Module 03',
        title: 'JavaScript Fundamentals: ES6+ & DOM Manipulation',
        desc: 'Core programming concepts, modern ES6+ syntax, functions, objects, and dynamic DOM interaction.',
        topics: ['let/const, Arrow Functions & Destructuring', 'Arrays & High-Order Methods (map, filter)', 'DOM Selection & Event Listeners', 'Form Validation & LocalStorage']
      },
      {
        num: 'Module 04',
        title: 'Asynchronous JavaScript & RESTful API Consumption',
        desc: 'Handling asynchronous data flows, HTTP methods, fetch API, promises, and error handling.',
        topics: ['Event Loop & Microtask Queue', 'Promises & Async/Await', 'Fetch API & Axios Integration', 'Handling HTTP Status Codes & CORS']
      },
      {
        num: 'Module 05',
        title: 'Frontend Engineering with React.js Fundamentals',
        desc: 'Building component-driven user interfaces, JSX syntax, unidirectional data flow, and props.',
        topics: ['Vite Build Tooling & Project Setup', 'Functional Components & JSX', 'Props, State & Component Lifecycle', 'Conditional Rendering & Lists']
      },
      {
        num: 'Module 06',
        title: 'React Hooks, State Management & React Router',
        desc: 'Managing complex application states and client-side multi-page routing with modern hooks.',
        topics: ['useState, useEffect, useRef & useMemo', 'Custom React Hooks Creation', 'Context API & Global State', 'React Router v6 Navigation & Protected Routes']
      },
      {
        num: 'Module 07',
        title: 'Backend Development with Node.js & Express.js',
        desc: 'Building high-performance server architectures, RESTful APIs, and custom middleware pipelines.',
        topics: ['Node.js Event-Driven Architecture', 'Express Server Routing & Controllers', 'Middleware (CORS, Morgan, Body-Parser)', 'Environment Variables & Dotenv']
      },
      {
        num: 'Module 08',
        title: 'Database Engineering: MongoDB & PostgreSQL',
        desc: 'Designing schemas, writing queries, and integrating relational and document databases with Node.js.',
        topics: ['MongoDB Mongoose Schemas & Models', 'PostgreSQL Relational Tables & Queries', 'CRUD Operations & Indexing', 'Database Aggregations & Joins']
      },
      {
        num: 'Module 09',
        title: 'User Authentication, Security & Best Practices',
        desc: 'Implementing secure JSON Web Tokens (JWT), password hashing, cookies, and route protection.',
        topics: ['Bcrypt Password Hashing & Salts', 'JWT Access & Refresh Tokens', 'Protected API Endpoints', 'Security Headers (Helmet) & Sanitization']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Full-Stack SaaS E-Commerce Web Application',
        desc: 'Architecting, developing, testing, and deploying a production-ready full-stack application.',
        topics: ['Full-Stack MERN Architecture', 'Shopping Cart, Stripe Payments & Orders', 'Admin Management Dashboard', 'Cloud Deployment on Render/Vercel']
      }
    ],
    tools: ['HTML5/CSS3', 'JavaScript (ES6+)', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Git & GitHub'],
    roles: 'Full Stack Web Developer, Frontend Engineer, Backend Developer, Software Engineer',
    formValue: 'Web Development'
  },

  'hr-recruitment': {
    id: 'hr-recruitment',
    title: 'HR Recruitment',
    badge: 'Human Resources',
    category: 'business',
    icon: '👥',
    duration: '3 Months',
    mode: 'Live Candidate Sourcing Drills + Mock Screening Interview Labs',
    level: 'Beginner to Professional',
    price: '₹12,999',
    emi: '₹2,166/month (Zero-Cost EMI)',
    rating: '4.8/5 (1,120+ Alumni)',
    eligibility: 'Graduates in any discipline, MBA candidates, freshers, aspiring HR specialists.',
    certification: 'Certified Talent Acquisition & Corporate Recruiter (CTACR)',
    img: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&q=80&w=700',
    desc: 'End-to-end recruitment lifecycle, candidate sourcing, LinkedIn Recruiter, technical screening, and HRMS tools.',
    overview: 'Learn corporate recruitment from candidate identification to final onboarding. Master Boolean search techniques on LinkedIn Recruiter and job boards, interview screening, salary negotiations, and HR tools.',
    modules: [
      {
        num: 'Module 01',
        title: 'Introduction to Corporate HR & Recruitment Lifecycle',
        desc: 'Understanding modern HR functions, talent acquisition pipelines, and strategic organizational hiring.',
        topics: ['In-House vs Agency Recruitment', 'End-to-End Recruitment Lifecycle', 'HR Terminology & Metrics', 'Employer Branding Fundamentals']
      },
      {
        num: 'Module 02',
        title: 'Job Description (JD) Engineering & Requisition Briefs',
        desc: 'Deconstructing hiring manager requirements, defining core competencies, and authoring converting JDs.',
        topics: ['Intake Meetings with Hiring Managers', 'Skill Mapping & Competency Models', 'Salary Benchmarking & Bands', 'Drafting Compelling Job Descriptions']
      },
      {
        num: 'Module 03',
        title: 'Job Portal Mastery (Naukri RMS, Indeed & Monster)',
        desc: 'Leveraging dominant talent databases, keyword matching, search filters, and mass mailers.',
        topics: ['Naukri Resdex Advanced Filters', 'Boolean Logic in Job Portals', 'Active vs Passive Job Seekers', 'Crafting High-Response Outreach Emails']
      },
      {
        num: 'Module 04',
        title: 'LinkedIn Recruiter & Advanced Social Sourcing',
        desc: 'Uncovering top passive talent through advanced search operators, inMails, and network mining.',
        topics: ['LinkedIn Recruiter Dashboard Tools', 'Complex Boolean Search Queries (AND/OR/NOT)', 'Personalized InMail Templates', 'GitHub, StackOverflow & X Sourcing']
      },
      {
        num: 'Module 05',
        title: 'Resume Screening & Talent Shortlisting Standards',
        desc: 'Rapidly screening resumes against technical requirements, detecting red flags, and shortlisting.',
        topics: ['Resume Parsing & Keyword Verification', 'Evaluating Stability & Employment Gaps', 'Academic & Certification Verification', 'Shortlisting Candidate Profiles']
      },
      {
        num: 'Module 06',
        title: 'Telephonic & Behavioral Interview Screening',
        desc: 'Conducting preliminary qualification calls, assessing cultural alignment, and salary expectations.',
        topics: ['STAR Interview Technique (Situation, Task, Action, Result)', 'Telephonic Screening Questionnaire', 'Notice Period & Relocation Feasibility', 'Evaluating Soft Skills & Cultural Fit']
      },
      {
        num: 'Module 07',
        title: 'Applicant Tracking Systems (ATS) & Pipeline Management',
        desc: 'Managing talent stages, interview scheduling, automated status updates, and hiring compliance.',
        topics: ['Popular ATS Tools (BambooHR, Greenhouse, Lever)', 'Candidate Pipeline Stages & Tags', 'Automated Email Workflows', 'GDPR & Candidate Privacy Compliance']
      },
      {
        num: 'Module 08',
        title: 'Compensation Structuring & Offer Negotiation',
        desc: 'Designing competitive compensation packages, overcoming objections, and securing candidate acceptance.',
        topics: ['CTC Breakdown (Fixed, Variable, Allowances)', 'Counter-Offer Handling Strategies', 'Salary Negotiation Psychology', 'Rolling Out Formal Offer Letters']
      },
      {
        num: 'Module 09',
        title: 'Candidate Pre-Boarding, Onboarding & Retention',
        desc: 'Keeping candidates engaged during notice periods, handling background verification, and day-one onboarding.',
        topics: ['Pre-Joining Engagement Protocols', 'Background Verification (BGV) Checks', 'First-Day Documentation Checklist', '30-60-90 Day Retention Strategies']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: End-to-End Technical & Non-Tech Hiring Simulation',
        desc: 'Executing a live recruitment drive from requisition intake to candidate shortlisting and mock negotiation.',
        topics: ['Live Sourcing & Talent Identification', 'Candidate Screening Scorecards', 'Offer Rollout & Objection Handling', 'Hiring Manager Presentation Review']
      }
    ],
    tools: ['LinkedIn Recruiter', 'Naukri RMS', 'Indeed', 'BambooHR', 'ATS Platforms', 'MS Excel'],
    roles: 'HR Recruiter, Talent Acquisition Specialist, Technical Recruiter, HR Generalist',
    formValue: 'HR Recruitment'
  },

  'accounting': {
    id: 'accounting',
    title: 'Accounting',
    badge: 'Finance & Tax',
    category: 'business',
    icon: '📑',
    duration: '3 Months',
    mode: 'Real Corporate Vouchers + Live Tax Portal Demonstrations',
    level: 'Beginner to Professional',
    price: '₹13,999',
    emi: '₹2,333/month (Zero-Cost EMI)',
    rating: '4.9/5 (1,890+ Alumni)',
    eligibility: 'Commerce/B.Com/BBA graduates, non-finance graduates, business owners, and accounting aspirants.',
    certification: 'Certified Corporate Accountant & GST Specialist (CCAGS)',
    img: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=700',
    desc: 'Tally Prime, GST filing, corporate bookkeeping, TDS compliance, balance sheet finalization, and financial reporting.',
    overview: 'Gain practical day-to-day corporate finance and tax compliance skills. Master Tally Prime, GST return preparation and filing, TDS computations, balance sheet finalization, and statutory audits with live case data.',
    modules: [
      {
        num: 'Module 01',
        title: 'Fundamentals of Financial Accounting & Double-Entry',
        desc: 'Mastering core accounting equations, debit/credit rules, chart of accounts, and financial concepts.',
        topics: ['Golden Rules of Accounting', 'Accounting Equations (Assets = Liabilities + Equity)', 'Journal Entries & Ledger Postings', 'Trial Balance Preparation']
      },
      {
        num: 'Module 02',
        title: 'Tally Prime Fundamentals & Company Setup',
        desc: 'Installing Tally Prime, configuring multi-currency companies, groups, ledgers, and voucher types.',
        topics: ['Tally Prime Interface & Shortcuts', 'Creating Master Groups & Ledgers', 'Cost Centers & Categories', 'Security Controls & User Access']
      },
      {
        num: 'Module 03',
        title: 'Inventory Management & Stock Controls in Tally',
        desc: 'Tracking inventory, stock groups, units of measure, godowns, and valuation methods.',
        topics: ['Stock Groups, Categories & Items', 'Units of Measure (UOM) & Alternate Units', 'Multiple Godown Management', 'FIFO & Weighted Average Valuation']
      },
      {
        num: 'Module 04',
        title: 'Day-to-Day Voucher Processing & Bookkeeping',
        desc: 'Recording business transactions across sales, purchase, receipt, payment, contra, and journal vouchers.',
        topics: ['Sales & Purchase Vouchers with Tax', 'Payment, Receipt & Contra Entries', 'Debit Notes & Credit Notes', 'Cheque Printing & Management']
      },
      {
        num: 'Module 05',
        title: 'Bank Reconciliation Statements (BRS) & Cash Controls',
        desc: 'Reconciling bank passbooks with internal cash books, identifying timing differences, and corrections.',
        topics: ['Causes of Differences in Passbook vs Cashbook', 'Auto & Manual BRS in Tally Prime', 'Petty Cash Book Management', 'Cash Flow vs Fund Flow Analysis']
      },
      {
        num: 'Module 06',
        title: 'Goods and Services Tax (GST) Architecture & Rules',
        desc: 'Understanding CGST, SGST, IGST, UTGST, tax slabs, threshold limits, and input tax credit (ITC) rules.',
        topics: ['GST Concept, Slabs & HSN/SAC Codes', 'Interstate vs Intrastate Transactions', 'Input Tax Credit (ITC) Eligibility & Rules', 'Reverse Charge Mechanism (RCM)']
      },
      {
        num: 'Module 07',
        title: 'Practical GST Invoicing & Return Filing',
        desc: 'Generating E-Way bills, filing monthly GSTR-1, GSTR-3B, and matching GSTR-2B credits.',
        topics: ['GST Invoicing in Tally Prime', 'GSTR-1 Outward Supplies Preparation', 'GSTR-3B Summary Return Calculation', 'ITC Reconciliation with GSTR-2B']
      },
      {
        num: 'Module 08',
        title: 'Tax Deducted at Source (TDS) Compliance',
        desc: 'Understanding TDS rates under sections 194C, 194J, 194I, 194H, deductee entries, and challans.',
        topics: ['TDS Sections, Thresholds & Rates', 'Recording TDS Entries in Tally Prime', 'Online TDS Payment via Challan 281', 'Form 26Q & Form 16A Basics']
      },
      {
        num: 'Module 09',
        title: 'Corporate Payroll Accounting & Statutory Deductions',
        desc: 'Computing monthly payroll, salary components, Provident Fund (PF), ESI, and Professional Tax.',
        topics: ['Basic, HRA, Allowances & Gross Salary', 'Provident Fund (PF) & ESI Calculations', 'Professional Tax Deductions', 'Salary Journal Vouchers & Payslips']
      },
      {
        num: 'Module 10',
        title: 'Capstone Project: Year-End Balance Sheet Finalization & Audit',
        desc: 'Finalizing financial statements, depreciation adjustments, provisions, and audit reports.',
        topics: ['Depreciation (SLM vs WDV Methods)', 'Closing Entries, Accruals & Provisions', 'Final Profit & Loss and Balance Sheet', 'Audit Working Papers & Verification']
      }
    ],
    tools: ['Tally Prime', 'GST Portal', 'Income Tax Portal', 'TRACES', 'Microsoft Excel'],
    roles: 'Accounts Executive, Tax Associate, Tally Specialist, Junior Accountant, Bookkeeper',
    formValue: 'Accounting'
  }
};

if (typeof window !== 'undefined') {
  window.COURSES_DATA = COURSES_DATA;
}
