/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function buildGenericSubjects(prefix, programShort, totalSemesters) {
  const templates = [
    {
      sem: 1,
      suffix: "101",
      name: `Foundations of ${programShort}`,
      credits: 4,
      u1: "Core Concepts & Terminology",
      u2: "Historical Evolution & Framework",
      u3: "Applied Analytical Methods",
      u4: "Case Studies & Contemporary Practice"
    },
    {
      sem: 1,
      suffix: "103",
      name: "Communication & Professional Ethics",
      credits: 3,
      u1: "Technical & Academic Writing",
      u2: "Presentation & Group Dynamics",
      u3: "Professional Ethics & Standards",
      u4: "Report Drafting & Documentation"
    },
    {
      sem: 2,
      suffix: "102",
      name: "Quantitative Techniques & Statistics",
      credits: 4,
      u1: "Descriptive Statistics & Distributions",
      u2: "Probability & Sampling Theory",
      u3: "Hypothesis Testing & ANOVA",
      u4: "Correlation, Regression & Forecasting"
    },
    {
      sem: 2,
      suffix: "104",
      name: "Environmental Studies & Sustainability",
      credits: 2,
      u1: "Ecosystems & Biodiversity Conservation",
      u2: "Natural Resources & Energy Systems",
      u3: "Environmental Pollution & Control",
      u4: "Environmental Legislation & Policy"
    },
    {
      sem: 3,
      suffix: "201",
      name: `Applied ${programShort} Methods`,
      credits: 4,
      u1: "Methodology Design & Modeling",
      u2: "Domain Tools & Workflows",
      u3: "Evaluation & Quality Assurance",
      u4: "Field Integration & Capstone Briefs"
    },
    {
      sem: 4,
      suffix: "202",
      name: "Research Methodology & Data Analysis",
      credits: 4,
      u1: "Problem Formulation & Literature Review",
      u2: "Qualitative & Quantitative Designs",
      u3: "Data Collection & Statistical Software",
      u4: "Citation Standards & Research Reporting"
    }
  ];
  return templates.filter((t) => t.sem <= totalSemesters).map((t) => ({
    code: `${prefix}${t.suffix}`,
    name: t.name,
    semester: t.sem,
    credits: t.credits,
    units: [
      {
        unit: "UNIT 1",
        title: t.u1,
        topics: [
          `Core principles and foundational models of ${t.u1.toLowerCase()}.`,
          "Standard GGSIPU CBCS definitions, classifications, and conceptual diagrams.",
          "Introductory numerical and structured problem-solving exercises."
        ]
      },
      {
        unit: "UNIT 2",
        title: t.u2,
        topics: [
          `Detailed framework analysis covering ${t.u2.toLowerCase()}.`,
          "Comparative approaches and structured evaluation techniques.",
          "Mid-term revision derivations and applied examples."
        ]
      },
      {
        unit: "UNIT 3",
        title: t.u3,
        topics: [
          `Practical implementation and workflow design for ${t.u3.toLowerCase()}.`,
          "Common pitfalls, verification checklists, and error analysis.",
          "End-term high-weightage question patterns."
        ]
      },
      {
        unit: "UNIT 4",
        title: t.u4,
        topics: [
          `Synthesis and real-world case reviews in ${t.u4.toLowerCase()}.`,
          "Emerging industry guidelines and regulatory benchmarks.",
          "Comprehensive capstone review and viva preparation."
        ]
      }
    ],
    labs: [
      `Lab 1: Orientation, workspace setup & foundational exercises for ${t.name}.`,
      `Lab 2: Applied simulation and structured record analysis.`,
      `Lab 3: Comparative case evaluation and reporting template.`,
      `Lab 4: End-semester mini-project submission and viva walkthrough.`
    ],
    notes: [
      {
        title: "Unit 1\u20132 Quick Revision Sheet",
        summary: `Condensed definitions, diagrams, and high-frequency exam concepts from ${t.u1} and ${t.u2}.`,
        keyPoints: [
          "Focus on exact GGSIPU marking keywords and neat block diagrams.",
          "Practice 2.5-mark short conceptual distinctions before 12.5-mark essays."
        ]
      },
      {
        title: "Unit 3\u20134 Exam Blueprint",
        summary: `Structured answers and case-study checklists covering ${t.u3} and ${t.u4}.`,
        keyPoints: [
          "Include real Indian institutional examples for full internal & external marks.",
          "Review previous 3-year end-term papers for repeating numerical patterns."
        ]
      }
    ],
    pyqs: [
      {
        year: "End-Term 2024",
        marks: 15,
        question: `Explain the core framework of ${t.u1} with a neat diagram and illustrate how it connects to ${t.u2}.`
      },
      {
        year: "End-Term 2023",
        marks: 15,
        question: `Differentiate between standard methodologies in ${t.u3} and discuss two practical limitations.`
      },
      {
        year: "Mid-Term 2024",
        marks: 10,
        question: `Write short notes on key evaluation metrics used in ${t.u4}.`
      }
    ],
    practicals: [
      {
        title: `Practical Assignment 1 \u2014 ${t.u1}`,
        objective: `Demonstrate structured documentation and applied analysis for ${t.name}.`,
        vivaQuestion: `How do you validate accuracy and consistency when applying ${t.u1.toLowerCase()}?`
      },
      {
        title: `Practical Assignment 2 \u2014 ${t.u3}`,
        objective: `Compile a verified dataset/case dossier and present findings.`,
        vivaQuestion: `What assumptions must hold true before executing ${t.u3.toLowerCase()}?`
      }
    ]
  }));
}
const BCA_SUBJECTS = [
  {
    code: "BCA101T",
    name: "Programming Fundamentals using C",
    semester: 1,
    credits: 4,
    units: [
      {
        unit: "UNIT 1",
        title: "Problem Solving, Algorithms & C Basics",
        topics: [
          "Flowcharts, pseudocode, compilation pipeline (preprocessor, compiler, linker).",
          "Data types, tokens, operators, precedence, type casting, formatted I/O (printf/scanf).",
          "Decision control (if-else, switch) and iteration (for, while, do-while, break, continue)."
        ]
      },
      {
        unit: "UNIT 2",
        title: "Functions, Recursion & Storage Classes",
        topics: [
          "Function prototypes, call by value vs call by reference, inline modular decomposition.",
          "Recursive algorithms: factorial, Fibonacci, Tower of Hanoi, GCD.",
          "Storage classes: auto, static, extern, register and variable scope/lifetime."
        ]
      },
      {
        unit: "UNIT 3",
        title: "Arrays, Strings & Pointers",
        topics: [
          "1D & 2D arrays, matrix operations, linear & binary search, bubble & selection sort.",
          "String library functions (strlen, strcpy, strcmp, strcat) and custom implementations.",
          "Pointer arithmetic, pointers to arrays, dynamic memory allocation (malloc, calloc, realloc, free)."
        ]
      },
      {
        unit: "UNIT 4",
        title: "Structures, Unions & File Handling",
        topics: [
          "Defining structures, nested structures, array of structures, unions, enums, typedef.",
          "Text and binary file modes (fopen, fclose, fprintf, fscanf, fread, fwrite, fseek).",
          "Command-line arguments (argc, argv) and preprocessor macros."
        ]
      }
    ],
    labs: [
      "Write a C program to check prime, Armstrong, and palindrome numbers using functions.",
      "Implement matrix multiplication and transpose using 2D arrays.",
      "Demonstrate pointer arithmetic and dynamic array resizing with malloc/realloc.",
      "Build a Student Record File Manager using structures and binary file I/O."
    ],
    notes: [
      {
        title: "Pointers & Dynamic Memory Cheat Sheet",
        summary: "Visual memory layout of stack vs heap, pointer dereferencing, and avoiding dangling pointers.",
        keyPoints: [
          "Always check malloc() return value for NULL before dereferencing.",
          "arr[i] is strictly equivalent to *(arr + i) in C.",
          "Call free(ptr) and set ptr = NULL after heap cleanup."
        ]
      },
      {
        title: "Storage Classes Comparison Table",
        summary: "Quick-reference matrix of default value, storage location, scope, and lifetime for auto/static/extern/register.",
        keyPoints: [
          "static local variables retain state across function invocations.",
          "extern declares a global variable defined in another translation unit."
        ]
      }
    ],
    pyqs: [
      {
        year: "End-Term Dec 2024",
        marks: 15,
        question: "Differentiate between call by value and call by reference with a swap program. Explain dangling pointers and memory leaks."
      },
      {
        year: "End-Term Dec 2023",
        marks: 15,
        question: "Compare structures and unions in C with memory layout diagrams. Write a program to store and sort 10 student records by marks."
      },
      {
        year: "Mid-Term Oct 2024",
        marks: 10,
        question: "Explain all four storage classes in C with suitable code snippets."
      }
    ],
    practicals: [
      {
        title: "Menu-Driven Matrix Operations",
        objective: "Implement addition, multiplication, and saddle-point detection using modular C functions.",
        vivaQuestion: "Why must the column dimension be specified when passing a 2D array to a C function?"
      },
      {
        title: "File Copy & Word Frequency Counter",
        objective: "Read an arbitrary text file via FILE* streams and report lines, words, and character counts.",
        vivaQuestion: 'What is the difference between text mode ("r") and binary mode ("rb") in fopen()?'
      }
    ]
  },
  {
    code: "BCA103T",
    name: "Mathematics I",
    semester: 1,
    credits: 4,
    units: [
      {
        unit: "UNIT 1",
        title: "Determinants & Matrices",
        topics: [
          "Algebra of matrices, symmetric, skew-symmetric, orthogonal matrices.",
          "Rank of a matrix (echelon & normal form), inverse via Gauss-Jordan, Cayley-Hamilton theorem.",
          "Solving linear systems using Cramer\u2019s rule and matrix inversion."
        ]
      },
      {
        unit: "UNIT 2",
        title: "Limits, Continuity & Differentiation",
        topics: [
          "Limits and continuity of single-variable functions, L\u2019H\xF4pital\u2019s rule.",
          "Successive differentiation, Leibnitz theorem, Taylor & Maclaurin series.",
          "Maxima and minima of single-variable functions."
        ]
      },
      {
        unit: "UNIT 3",
        title: "Integral Calculus",
        topics: [
          "Integration by parts, partial fractions, and trigonometric substitutions.",
          "Definite integrals, properties, reduction formulas.",
          "Area under curves and volumes of solids of revolution."
        ]
      },
      {
        unit: "UNIT 4",
        title: "Vector Algebra & 3D Geometry",
        topics: [
          "Dot product, cross product, scalar and vector triple products.",
          "Equations of straight lines and planes in 3D space.",
          "Shortest distance between skew lines."
        ]
      }
    ],
    labs: [
      "Solve linear systems and verify eigenvalues via Python/Octave numerical exercises.",
      "Plot Taylor approximations and derivative tangent lines for polynomial curves."
    ],
    notes: [
      {
        title: "Cayley-Hamilton & Matrix Rank Shortcut",
        summary: "Step-by-step recipe to compute A^-1 and higher powers A^4 without direct multiplication.",
        keyPoints: [
          "Every square matrix satisfies its own characteristic equation |A - \u03BBI| = 0.",
          "Verify rank by counting non-zero rows in row-echelon form."
        ]
      }
    ],
    pyqs: [
      {
        year: "End-Term Dec 2024",
        marks: 15,
        question: "Verify the Cayley-Hamilton theorem for a 3x3 matrix A and hence compute A^-1."
      },
      {
        year: "End-Term Dec 2023",
        marks: 15,
        question: "State Leibnitz\u2019s theorem and find the nth derivative of y = e^(a sin^-1 x)."
      }
    ],
    practicals: [
      {
        title: "Matrix Rank & Consistency Verification",
        objective: "Test consistency of non-homogeneous systems using augmented matrix rank.",
        vivaQuestion: "When does a system AX = B have infinitely many solutions?"
      }
    ]
  },
  {
    code: "BCA105T",
    name: "Principles of Accounting",
    semester: 1,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Accounting Concepts & Conventions", topics: ["GAAP principles, double-entry system, accounting equation, journal entries."] },
      { unit: "UNIT 2", title: "Ledger, Trial Balance & Subsidiary Books", topics: ["Posting to ledger, cash book, petty cash, bank reconciliation statement."] },
      { unit: "UNIT 3", title: "Depreciation & Inventory Valuation", topics: ["Straight-line & WDV depreciation, FIFO, LIFO, weighted average methods."] },
      { unit: "UNIT 4", title: "Final Accounts of Sole Proprietors", topics: ["Trading account, Profit & Loss account, Balance Sheet with adjustments."] }
    ],
    labs: ["Prepare a digital Trial Balance and Bank Reconciliation Sheet in spreadsheets."],
    notes: [{ title: "Golden Rules of Accounting", summary: "Personal, Real, and Nominal account debit/credit rules with adjustments.", keyPoints: ["Debit the receiver, credit the giver.", "Debit all expenses/losses, credit all incomes/gains."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Prepare a Trading, P&L Account and Balance Sheet from the given Trial Balance with closing stock and prepaid adjustments." }],
    practicals: [{ title: "Spreadsheet Ledger Automation", objective: "Automate trial balance tallies using SUMIF formulas.", vivaQuestion: "Why does a Bank Reconciliation Statement differ from the Cash Book balance?" }]
  },
  {
    code: "BCA107T",
    name: "Communication Skills",
    semester: 1,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Foundations of Business Communication", topics: ["7 Cs of communication, verbal vs non-verbal channels, barriers and remedies."] },
      { unit: "UNIT 2", title: "Technical & Professional Writing", topics: ["Business letters, memos, formal emails, resumes, and technical reports."] },
      { unit: "UNIT 3", title: "Listening & Presentation Skills", topics: ["Active listening, slide deck structuring, audience engagement, body language."] },
      { unit: "UNIT 4", title: "Group Discussions & Interviews", topics: ["GD etiquette, STAR interview answers, workplace digital communication."] }
    ],
    labs: ["Mock technical interview & 5-minute structured presentation evaluation."],
    notes: [{ title: "7 Cs & Report Structure", summary: "Clarity, conciseness, completeness, courtesy, and standard formal report sections.", keyPoints: ["Keep emails scannable with clear subject lines and action items."] }],
    pyqs: [{ year: "End-Term 2024", marks: 12, question: "Explain semantic and psychological barriers to communication with workplace remedies." }],
    practicals: [{ title: "Resume & Cover Letter Workshop", objective: "Draft an ATS-friendly technical resume.", vivaQuestion: "What distinguishes a technical report from an informal memo?" }]
  },
  {
    code: "BCA102T",
    name: "Data Structures using C",
    semester: 2,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Complexity Analysis & Arrays", topics: ["Asymptotic notation (Big-O, Omega, Theta), sparse matrices, searching & sorting."] },
      { unit: "UNIT 2", title: "Stacks, Queues & Linked Lists", topics: ["Infix-to-postfix conversion, circular & priority queues, singly/doubly/circular linked lists."] },
      { unit: "UNIT 3", title: "Trees & Balanced Search Trees", topics: ["Binary trees, traversals (inorder/preorder/postorder), BST, AVL rotations, B-Trees, heaps."] },
      { unit: "UNIT 4", title: "Graphs & Hashing", topics: ["Adjacency list/matrix, BFS, DFS, Dijkstra, Kruskal/Prim MST, hash collision resolution."] }
    ],
    labs: [
      "Implement Stack using linked list and evaluate postfix expressions.",
      "Build Binary Search Tree with insertion, deletion, and recursive traversals.",
      "Implement BFS and DFS graph traversals in C.",
      "Compare Merge Sort, Quick Sort, and Heap Sort runtimes."
    ],
    notes: [
      {
        title: "Sorting & Tree Complexity Matrix",
        summary: "Best/average/worst-case time and space complexities for every GGSIPU exam algorithm.",
        keyPoints: ["Quick Sort is O(n log n) average, O(n^2) worst case.", "AVL tree height stays strictly O(log n) via LL/RR/LR/RL rotations."]
      }
    ],
    pyqs: [
      { year: "End-Term May 2024", marks: 15, question: "Convert the infix expression A+(B*C-(D/E^F)*G)*H into postfix using a stack trace table." },
      { year: "End-Term May 2023", marks: 15, question: "Insert keys 10, 20, 30, 40, 50, 25 into an empty AVL tree showing every rotation step." }
    ],
    practicals: [
      { title: "Circular Queue Implementation", objective: "Prevent false overflow using modulo wrap-around arithmetic.", vivaQuestion: "How do you distinguish full vs empty states in a circular queue?" }
    ]
  },
  {
    code: "BCA104T",
    name: "Digital Electronics",
    semester: 2,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Number Systems & Boolean Algebra", topics: ["Binary, octal, hex, 1s/2s complement, De Morgan\u2019s laws, SOP/POS, K-Map minimization (up to 4 variables)."] },
      { unit: "UNIT 2", title: "Combinational Logic Circuits", topics: ["Half/full adders, subtractors, multiplexers (MUX), demultiplexers, encoders, decoders, comparators."] },
      { unit: "UNIT 3", title: "Sequential Circuits & Flip-Flops", topics: ["SR, JK, D, T flip-flops, excitation tables, race-around condition, master-slave JK."] },
      { unit: "UNIT 4", title: "Registers, Counters & Memory", topics: ["Shift registers (SISO/SIPO/PISO/PIPO), ripple & synchronous counters, RAM/ROM basics."] }
    ],
    labs: ["Verify logic gates and universal NAND/NOR realizations on trainer kit/simulator.", "Design and simulate a 4-bit ripple counter and 8:1 MUX."],
    notes: [{ title: "K-Map Grouping Rules", summary: "Prime implicants, don\u2019t-care conditions, and minimal SOP/POS extraction.", keyPoints: ["Group sizes must be powers of 2 (1, 2, 4, 8, 16)."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Minimize F(A,B,C,D) = \u03A3m(0,1,2,5,8,9,10) + d(3,7) using K-Map and realize with NAND gates only." }],
    practicals: [{ title: "Full Adder using Universal Gates", objective: "Construct sum and carry outputs using only 2-input NAND gates.", vivaQuestion: "Why are NAND and NOR called universal gates?" }]
  },
  {
    code: "BCA201T",
    name: "Object Oriented Programming using Java",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "JVM Architecture & OOP Pillars", topics: ["Bytecode, classes, constructors, encapsulation, this/static keywords, method overloading."] },
      { unit: "UNIT 2", title: "Inheritance, Interfaces & Packages", topics: ["Method overriding, dynamic dispatch, abstract classes, interfaces, access modifiers."] },
      { unit: "UNIT 3", title: "Exception Handling & Multithreading", topics: ["try/catch/finally, custom exceptions, Thread class vs Runnable, synchronization, inter-thread communication."] },
      { unit: "UNIT 4", title: "Collections, File I/O & Swing/JDBC", topics: ["ArrayList, HashMap, Streams, BufferedReader/Writer, JDBC connection lifecycle."] }
    ],
    labs: ["Implement runtime polymorphism with banking account hierarchy.", "Write a producer-consumer multithreaded program using wait()/notify()."],
    notes: [{ title: "Abstract Class vs Interface", summary: "Clear Java 17 comparison including default and static interface methods.", keyPoints: ["A class extends one superclass but implements multiple interfaces."] }],
    pyqs: [{ year: "End-Term Dec 2024", marks: 15, question: "Explain the lifecycle of a Java thread and write a synchronized multithreaded program." }],
    practicals: [{ title: "Custom Exception & Collections Manager", objective: "Throw domain exceptions and sort records with Comparator.", vivaQuestion: "Difference between checked and unchecked exceptions in Java?" }]
  },
  {
    code: "BCA203T",
    name: "Operating Systems",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "OS Structure & Process Scheduling", topics: ["System calls, PCB, FCFS, SJF, SRTF, Round Robin, Priority scheduling."] },
      { unit: "UNIT 2", title: "Synchronization & Deadlocks", topics: ["Critical section, semaphores, monitors, Banker\u2019s algorithm, deadlock detection & recovery."] },
      { unit: "UNIT 3", title: "Memory Management & Virtual Memory", topics: ["Paging, segmentation, page replacement (FIFO, LRU, Optimal), thrashing, TLB."] },
      { unit: "UNIT 4", title: "File Systems & Disk Scheduling", topics: ["Directory structures, allocation methods, SSTF, SCAN, C-SCAN disk scheduling."] }
    ],
    labs: ["Simulate Round Robin & SJF CPU scheduling with average waiting & turnaround time.", "Implement Banker\u2019s safety algorithm and LRU page replacement."],
    notes: [{ title: "Banker\u2019s Algorithm & Page Replacement Steps", summary: "Zero-mistake tabular method for solving exam numericals.", keyPoints: ["Belady\u2019s anomaly can occur in FIFO but never in LRU or Optimal."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Calculate page faults for reference string 7,0,1,2,0,3,0,4,2,3,0,3,2 with 3 frames under FIFO, LRU, and Optimal." }],
    practicals: [{ title: "CPU Scheduling Simulator", objective: "Compare turnaround times across FCFS, SJF, and RR.", vivaQuestion: "What is the convoy effect in FCFS scheduling?" }]
  },
  {
    code: "BCA205T",
    name: "Database Management Systems",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "ER Modeling & Relational Algebra", topics: ["Three-schema architecture, ER/EER diagrams, keys, select, project, join, division operations."] },
      { unit: "UNIT 2", title: "SQL & Integrity Constraints", topics: ["DDL/DML/DCL, nested subqueries, joins, GROUP BY/HAVING, views, triggers, indexes."] },
      { unit: "UNIT 3", title: "Functional Dependencies & Normalization", topics: ["Armstrong\u2019s axioms, closure, 1NF, 2NF, 3NF, BCNF, lossless-join decomposition."] },
      { unit: "UNIT 4", title: "Transactions & Concurrency Control", topics: ["ACID properties, conflict serializability, 2PL, timestamp ordering, ARIES recovery basics."] }
    ],
    labs: ["Design a normalized library schema and run complex SQL joins & aggregate queries.", "Create triggers and stored procedures in PostgreSQL/MySQL."],
    notes: [{ title: "1NF to BCNF Decomposition Guide", summary: "Quickly determine highest normal form from candidate keys and functional dependencies.", keyPoints: ["In BCNF, every non-trivial FD X -> Y must have X as a superkey."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Find all candidate keys for R(A,B,C,D,E) with FDs {AB->C, C->D, D->E, E->A} and check if it is in 3NF/BCNF." }],
    practicals: [{ title: "Normalized University Database", objective: "Eliminate update/delete anomalies using foreign keys and joins.", vivaQuestion: "Difference between WHERE and HAVING clauses in SQL?" }]
  },
  {
    code: "BCA207T",
    name: "Computer Networks",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "OSI & TCP/IP Reference Models", topics: ["Topologies, transmission media, switching techniques, layer responsibilities."] },
      { unit: "UNIT 2", title: "Data Link Layer & MAC Protocols", topics: ["Framing, CRC, Hamming code, Stop-and-Wait, Go-Back-N, Selective Repeat, CSMA/CD."] },
      { unit: "UNIT 3", title: "Network Layer & Routing", topics: ["IPv4 subnetting, CIDR, NAT, IPv6, Distance Vector vs Link State (OSPF), BGP."] },
      { unit: "UNIT 4", title: "Transport & Application Layer", topics: ["TCP 3-way handshake, flow & congestion control, UDP, DNS, HTTP/HTTPS, SMTP."] }
    ],
    labs: ["Inspect HTTP/TCP packets using Wireshark.", "Solve VLSM subnetting allocations for multi-building campus networks."],
    notes: [{ title: "IPv4 Subnetting & TCP State Machine", summary: "Fast binary mask calculations and TCP slow-start/AIMD diagrams.", keyPoints: ["Usable hosts in /n subnet = 2^(32-n) - 2."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Compare Go-Back-N and Selective Repeat ARQ protocols with sliding window diagrams." }],
    practicals: [{ title: "Packet Capture & DNS Resolution Trace", objective: "Trace TCP handshake and DNS UDP query/response payloads.", vivaQuestion: "Why does TCP use a 3-way handshake instead of 2-way?" }]
  },
  {
    code: "BCA202T",
    name: "Web Development using Python & Django",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Modern Python Foundations", topics: ["Comprehensions, decorators, generators, virtual environments, OOP in Python."] },
      { unit: "UNIT 2", title: "Django MVT Architecture", topics: ["URL routing, function & class-based views, Django Template Language, static media."] },
      { unit: "UNIT 3", title: "ORM, Models & Forms", topics: ["Migrations, QuerySet filtering, relationships (FK/M2M), CSRF protection, ModelForms."] },
      { unit: "UNIT 4", title: "Authentication & REST APIs", topics: ["Session/token auth, Django REST Framework serializers, permissions, deployment basics."] }
    ],
    labs: ["Build a CRUD Student Noticeboard app with Django Models, Admin, and Auth."],
    notes: [{ title: "Django MVT Request Lifecycle", summary: "How HTTP requests traverse middleware, urls.py, views, models, and templates.", keyPoints: ["Always include {% csrf_token %} in POST forms."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Explain Django\u2019s MVT architecture and differentiate between select_related and prefetch_related." }],
    practicals: [{ title: "RESTful Notes API", objective: "Expose JSON CRUD endpoints with validation.", vivaQuestion: "How does Django ORM protect against SQL injection?" }]
  },
  {
    code: "BCA204T",
    name: "Software Engineering",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "SDLC Models & Agile", topics: ["Waterfall, Iterative, Spiral, V-Model, Scrum ceremonies, Kanban."] },
      { unit: "UNIT 2", title: "Requirements & System Design", topics: ["SRS (IEEE 830), DFD, UML diagrams, cohesion & coupling, architectural patterns."] },
      { unit: "UNIT 3", title: "Cost Estimation & Metrics", topics: ["Function Points, COCOMO (Basic/Intermediate), cyclomatic complexity."] },
      { unit: "UNIT 4", title: "Testing & Maintenance", topics: ["Black-box (BVA/ECP), white-box (basis path), unit/integration/regression testing."] }
    ],
    labs: ["Draft an IEEE SRS document and UML Use Case / Sequence diagrams for a campus portal."],
    notes: [{ title: "Cyclomatic Complexity & COCOMO Formulas", summary: "V(G) = E - N + 2P = P + 1 and COCOMO effort/time equations.", keyPoints: ["High cohesion and low coupling lead to maintainable modules."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Compute cyclomatic complexity for a given control flow graph and design test cases using equivalence partitioning." }],
    practicals: [{ title: "UML & Test Suite Dossier", objective: "Design boundary-value test cases for an enrollment form.", vivaQuestion: "Difference between verification and validation?" }]
  },
  {
    code: "BCA301T",
    name: "Cloud Computing & DevOps",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Cloud Models & Virtualization", topics: ["IaaS/PaaS/SaaS, public/private/hybrid cloud, Type-1 & Type-2 hypervisors."] },
      { unit: "UNIT 2", title: "Containers & Orchestration", topics: ["Dockerfiles, image layers, Kubernetes pods/services/deployments, autoscaling."] },
      { unit: "UNIT 3", title: "Cloud Storage & Security", topics: ["Object/block storage, IAM least-privilege, shared responsibility model, KMS."] },
      { unit: "UNIT 4", title: "CI/CD & Observability", topics: ["Automated build/test pipelines, blue-green deploys, structured logging & metrics."] }
    ],
    labs: ["Containerize a Node/Python web service with Docker and write a CI workflow."],
    notes: [{ title: "Containers vs Virtual Machines", summary: "Kernel sharing, startup latency, and resource isolation comparison.", keyPoints: ["Containers share the host OS kernel while VMs run full guest OS stacks."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Explain the NIST cloud service and deployment models with real-world examples." }],
    practicals: [{ title: "Multi-Stage Dockerfile Build", objective: "Shrink production image size using multi-stage builds.", vivaQuestion: "What is the shared responsibility model in cloud security?" }]
  },
  {
    code: "BCA302T",
    name: "Artificial Intelligence & Machine Learning",
    semester: 6,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Intelligent Agents & Search", topics: ["BFS, DFS, A* heuristic search, Minimax & Alpha-Beta pruning."] },
      { unit: "UNIT 2", title: "Knowledge Representation & Logic", topics: ["Propositional & first-order logic, resolution, Bayesian networks."] },
      { unit: "UNIT 3", title: "Supervised Learning", topics: ["Linear/logistic regression, decision trees, SVM, evaluation metrics (F1, ROC-AUC)."] },
      { unit: "UNIT 4", title: "Unsupervised & Neural Basics", topics: ["K-Means, PCA, perceptrons, backpropagation, overfitting & regularization."] }
    ],
    labs: ["Train and evaluate classification models on tabular datasets using scikit-learn."],
    notes: [{ title: "A* Admissibility & Bias-Variance Tradeoff", summary: "When h(n) <= h*(n) guarantees optimal path, plus precision vs recall.", keyPoints: ["High variance indicates overfitting; regularize or gather more data."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Trace the A* algorithm on a weighted graph and prove why admissibility ensures optimality." }],
    practicals: [{ title: "Confusion Matrix & Model Comparison", objective: "Compare Logistic Regression and Random Forest using 5-fold cross-validation.", vivaQuestion: "Why is accuracy misleading on imbalanced datasets?" }]
  }
];
const BTECH_SUBJECTS = [
  {
    code: "BS103",
    name: "Applied Mathematics I",
    semester: 1,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Partial Differentiation & Applications", topics: ["Euler\u2019s theorem, Jacobians, Taylor expansion for two variables, Lagrange multipliers."] },
      { unit: "UNIT 2", title: "Ordinary Differential Equations", topics: ["First-order exact/linear ODEs, higher-order linear ODEs with constant coefficients, variation of parameters."] },
      { unit: "UNIT 3", title: "Matrices & Linear Algebra", topics: ["Rank, eigenvalues, eigenvectors, diagonalization, Cayley-Hamilton theorem."] },
      { unit: "UNIT 4", title: "Vector Calculus", topics: ["Gradient, divergence, curl, Green\u2019s, Stokes\u2019, and Gauss divergence theorems."] }
    ],
    labs: ["Numerical verification of ODEs and vector fields using MATLAB/Python."],
    notes: [{ title: "Vector Calculus Theorems Summary", summary: "Convert line <-> surface <-> volume integrals effortlessly with Green, Stokes, and Gauss.", keyPoints: ["Irrotational vector field => curl(F) = 0; Solenoidal => div(F) = 0."] }],
    pyqs: [{ year: "End-Term Dec 2024", marks: 15, question: "Verify Gauss Divergence Theorem for F = 4xz i - y^2 j + yz k over the unit cube." }],
    practicals: [{ title: "Eigenvalue Diagonalization Worksheet", objective: "Compute modal matrix P such that P^-1AP is diagonal.", vivaQuestion: "What is the geometric meaning of an eigenvector?" }]
  },
  {
    code: "ES101",
    name: "Programming in C",
    semester: 1,
    credits: 4,
    units: BCA_SUBJECTS[0].units,
    labs: BCA_SUBJECTS[0].labs,
    notes: BCA_SUBJECTS[0].notes,
    pyqs: BCA_SUBJECTS[0].pyqs,
    practicals: BCA_SUBJECTS[0].practicals
  },
  {
    code: "BS105",
    name: "Applied Physics I",
    semester: 1,
    credits: 3,
    units: [
      { unit: "UNIT 1", title: "Interference & Diffraction", topics: ["Newton\u2019s rings, Michelson interferometer, Fraunhofer single-slit & diffraction grating."] },
      { unit: "UNIT 2", title: "Polarization & Lasers", topics: ["Brewster\u2019s law, quarter/half-wave plates, Ruby & He-Ne lasers, Einstein coefficients."] },
      { unit: "UNIT 3", title: "Fiber Optics & Relativity", topics: ["Numerical aperture, step/graded index fibers, Lorentz transformations, time dilation."] },
      { unit: "UNIT 4", title: "Quantum Mechanics Basics", topics: ["de Broglie matter waves, Heisenberg uncertainty, Schr\xF6dinger wave equation in 1D box."] }
    ],
    labs: ["Determine wavelength of sodium light using Newton\u2019s Rings apparatus.", "Measure numerical aperture of an optical fiber."],
    notes: [{ title: "Optics & Laser Key Derivations", summary: "Concise derivations for fringe width, grating resolving power, and Einstein A/B ratio.", keyPoints: ["Population inversion is essential for stimulated emission amplification."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Derive the energy eigenvalues and normalized wave functions for a particle in a 1D infinite potential well." }],
    practicals: [{ title: "Diffraction Grating Spectrometer", objective: "Measure spectral lines of mercury lamp accurately.", vivaQuestion: "What is the role of the collimator in a spectrometer?" }]
  },
  {
    code: "CIC209",
    name: "Data Structures",
    semester: 3,
    credits: 4,
    units: BCA_SUBJECTS[4].units,
    labs: BCA_SUBJECTS[4].labs,
    notes: BCA_SUBJECTS[4].notes,
    pyqs: BCA_SUBJECTS[4].pyqs,
    practicals: BCA_SUBJECTS[4].practicals
  },
  {
    code: "CIC205",
    name: "Discrete Mathematics",
    semester: 3,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Sets, Relations & Functions", topics: ["Equivalence relations, Hasse diagrams, lattices, pigeonhole principle, mathematical induction."] },
      { unit: "UNIT 2", title: "Propositional & Predicate Logic", topics: ["Truth tables, normal forms (DNF/CNF), rules of inference, quantifiers."] },
      { unit: "UNIT 3", title: "Algebraic Structures", topics: ["Groups, subgroups, Lagrange\u2019s theorem, rings, fields, Boolean algebras."] },
      { unit: "UNIT 4", title: "Graph Theory & Combinatorics", topics: ["Euler & Hamiltonian paths, planar graphs, graph coloring, generating functions, recurrence relations."] }
    ],
    labs: ["Verify equivalence closures and Hasse diagrams programmatically."],
    notes: [{ title: "Recurrence Relations & Graph Coloring", summary: "Master theorem + characteristic root method for linear homogeneous recurrences.", keyPoints: ["A connected graph has an Euler circuit iff every vertex has even degree."] }],
    pyqs: [{ year: "End-Term 2024", marks: 15, question: "Solve the recurrence relation a_n - 5a_(n-1) + 6a_(n-2) = 2^n with initial conditions a_0 = 1, a_1 = 2." }],
    practicals: [{ title: "Graph Isomorphism Checker", objective: "Analyze degree sequences and adjacency invariants.", vivaQuestion: "State Kuratowski\u2019s theorem for planar graphs." }]
  },
  {
    code: "CIC206",
    name: "Theory of Computation",
    semester: 4,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Finite Automata & Regular Languages", topics: ["DFA, NFA, \u03B5-NFA conversion, regular expressions, Arden\u2019s theorem, Pumping Lemma."] },
      { unit: "UNIT 2", title: "Context-Free Grammars & PDA", topics: ["Parse trees, ambiguity, CNF/GNF normalization, Pushdown Automata, CFL pumping lemma."] },
      { unit: "UNIT 3", title: "Turing Machines & Computability", topics: ["TM design, multi-tape TM, Church-Turing thesis, recursive vs recursively enumerable languages."] },
      { unit: "UNIT 4", title: "Decidability & Complexity Classes", topics: ["Halting problem, Rice\u2019s theorem, P, NP, NP-Complete, Cook-Levin reduction basics."] }
    ],
    labs: ["Simulate DFA/NFA transitions and regex equivalence using JFLAP."],
    notes: [{ title: "Chomsky Hierarchy Quick Map", summary: "Type 3 (Regular) -> Type 2 (CFL) -> Type 1 (CSL) -> Type 0 (RE) with corresponding automata.", keyPoints: ["Every DFA is an NFA, and every NFA has an equivalent DFA via subset construction."] }],
    pyqs: [{ year: "End-Term May 2024", marks: 15, question: "Convert the CFG S -> aSb | aS | b to Chomsky Normal Form and design a PDA for L = {a^n b^n | n >= 1}." }],
    practicals: [{ title: "DFA Minimization Engine", objective: "Collapse equivalent states using Myhill-Nerode table filling.", vivaQuestion: "Why can\u2019t a finite automaton recognize {a^n b^n}?" }]
  },
  {
    code: "CIC210",
    name: "Database Management Systems",
    semester: 4,
    credits: 4,
    units: BCA_SUBJECTS[8].units,
    labs: BCA_SUBJECTS[8].labs,
    notes: BCA_SUBJECTS[8].notes,
    pyqs: BCA_SUBJECTS[8].pyqs,
    practicals: BCA_SUBJECTS[8].practicals
  },
  {
    code: "CIC303",
    name: "Compiler Design",
    semester: 5,
    credits: 4,
    units: [
      { unit: "UNIT 1", title: "Lexical Analysis", topics: ["Tokens, patterns, lexemes, Flex/LEX, input buffering, transition diagrams."] },
      { unit: "UNIT 2", title: "Syntax Analysis (Top-Down & Bottom-Up)", topics: ["FIRST & FOLLOW sets, LL(1) parsing, shift-reduce, SLR, CLR, LALR parsers."] },
      { unit: "UNIT 3", title: "Syntax-Directed Translation & IR", topics: ["Synthesized & inherited attributes, three-address code, quadruples, triples."] },
      { unit: "UNIT 4", title: "Code Optimization & Generation", topics: ["Basic blocks, DAGs, peephole optimization, register allocation, runtime environments."] }
    ],
    labs: ["Write LEX and YACC specifications for an arithmetic expression evaluator."],
    notes: [{ title: "LL(1) vs LR(1) Parsing Cheat Sheet", summary: "Computing FIRST/FOLLOW and spotting shift-reduce / reduce-reduce conflicts.", keyPoints: ["Left recursion must be eliminated before building an LL(1) table."] }],
    pyqs: [{ year: "End-Term Dec 2024", marks: 15, question: "Construct the SLR(1) parsing table for the grammar E -> E+T | T, T -> T*F | F, F -> (E) | id." }],
    practicals: [{ title: "Three-Address Code Generator", objective: "Emit quadruples for nested boolean and loop statements.", vivaQuestion: "Difference between synthesized and inherited attributes?" }]
  },
  {
    code: "CIC305",
    name: "Operating Systems",
    semester: 5,
    credits: 4,
    units: BCA_SUBJECTS[7].units,
    labs: BCA_SUBJECTS[7].labs,
    notes: BCA_SUBJECTS[7].notes,
    pyqs: BCA_SUBJECTS[7].pyqs,
    practicals: BCA_SUBJECTS[7].practicals
  },
  {
    code: "CIC307",
    name: "Computer Networks",
    semester: 5,
    credits: 4,
    units: BCA_SUBJECTS[9].units,
    labs: BCA_SUBJECTS[9].labs,
    notes: BCA_SUBJECTS[9].notes,
    pyqs: BCA_SUBJECTS[9].pyqs,
    practicals: BCA_SUBJECTS[9].practicals
  },
  {
    code: "CIC306",
    name: "Machine Learning",
    semester: 6,
    credits: 4,
    units: BCA_SUBJECTS[13].units,
    labs: BCA_SUBJECTS[13].labs,
    notes: BCA_SUBJECTS[13].notes,
    pyqs: BCA_SUBJECTS[13].pyqs,
    practicals: BCA_SUBJECTS[13].practicals
  }
];
const STUDY_PROGRAMS = [
  { id: "btech", code: "BTECH", fullName: "Bachelor of Technology", durationSemesters: 8, subjects: BTECH_SUBJECTS },
  { id: "bca", code: "BCA", fullName: "Bachelor of Computer Applications", durationSemesters: 6, subjects: BCA_SUBJECTS },
  { id: "bba", code: "BBA", fullName: "Bachelor of Business Administration", durationSemesters: 6, subjects: buildGenericSubjects("BBA", "Management", 6) },
  { id: "bcom", code: "BCOM", fullName: "Bachelor of Commerce (Hons)", durationSemesters: 6, subjects: buildGenericSubjects("BCOM", "Commerce & Finance", 6) },
  { id: "ba-llb", code: "BA-LLB", fullName: "Integrated Bachelor of Arts \u2013 Bachelor of Laws (Hons)", durationSemesters: 10, subjects: buildGenericSubjects("LLB", "Constitutional & Corporate Law", 10) },
  { id: "bba-llb", code: "BBA-LLB", fullName: "Integrated BBA LLB (Hons)", durationSemesters: 10, subjects: buildGenericSubjects("BLB", "Business Law", 10) },
  { id: "ba-jmc", code: "BA-JMC", fullName: "Bachelor of Arts (Journalism & Mass Communication)", durationSemesters: 6, subjects: buildGenericSubjects("JMC", "Journalism & Media", 6) },
  { id: "barch", code: "BARCH", fullName: "Bachelor of Architecture", durationSemesters: 10, subjects: buildGenericSubjects("ARC", "Architectural Design", 10) },
  { id: "bpharm", code: "BPHARM", fullName: "Bachelor of Pharmacy", durationSemesters: 8, subjects: buildGenericSubjects("BPH", "Pharmaceutical Sciences", 8) },
  { id: "bed", code: "BED", fullName: "Bachelor of Education", durationSemesters: 4, subjects: buildGenericSubjects("BED", "Pedagogy & Education", 4) },
  { id: "mca", code: "MCA", fullName: "Master of Computer Applications", durationSemesters: 4, subjects: BTECH_SUBJECTS.slice(3, 10) },
  { id: "mba", code: "MBA", fullName: "Master of Business Administration", durationSemesters: 4, subjects: buildGenericSubjects("MBA", "Strategic Management", 4) },
  { id: "ba", code: "BA", fullName: "Bachelor of Arts (Economics / English Hons)", durationSemesters: 6, subjects: buildGenericSubjects("BAE", "Liberal Arts & Economics", 6) },
  { id: "bsc", code: "BSC", fullName: "Bachelor of Science", durationSemesters: 6, subjects: buildGenericSubjects("BSC", "Applied Sciences", 6) },
  { id: "bsc-nur", code: "BSC-NUR", fullName: "Bachelor of Science (Hons) Nursing", durationSemesters: 8, subjects: buildGenericSubjects("NUR", "Clinical Nursing", 8) },
  { id: "bds", code: "BDS", fullName: "Bachelor of Dental Surgery", durationSemesters: 8, subjects: buildGenericSubjects("BDS", "Dental Sciences", 8) },
  { id: "bot", code: "BOT", fullName: "Bachelor of Occupational Therapy", durationSemesters: 8, subjects: buildGenericSubjects("BOT", "Occupational Therapy", 8) },
  { id: "bpo", code: "BPO", fullName: "Bachelor in Prosthetics and Orthotics", durationSemesters: 8, subjects: buildGenericSubjects("BPO", "Prosthetics & Orthotics", 8) },
  { id: "baslp", code: "BASLP", fullName: "Bachelor of Audiology & Speech Language Pathology", durationSemesters: 8, subjects: buildGenericSubjects("ASL", "Audiology & Speech", 8) },
  { id: "bba-ttm", code: "BBA-TTM", fullName: "Bachelor of Business Administration (Tour & Travel)", durationSemesters: 6, subjects: buildGenericSubjects("TTM", "Tourism Management", 6) }
];
export {
  STUDY_PROGRAMS
};
