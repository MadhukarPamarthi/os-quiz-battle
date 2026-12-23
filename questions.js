/* ============================================================
   OPERATING SYSTEMS QUIZ CHALLENGE - QUESTION BANK
   UNIT I – Operating Systems
   Exactly 30 unique MCQs (alternating turns):
     - Odd questions  (Q1, Q3, Q5…Q29): Team 1's Primary Turn (15 questions)
     - Even questions (Q2, Q4, Q6…Q30): Team 2's Primary Turn (15 questions)
   Difficulty balance per team: 5 Easy, 6 Medium, 4 Hard
   Answer indices (0=A, 1=B, 2=C, 3=D) evenly distributed per team.
   ============================================================ */

const QUESTION_BANK = [
  // ==================== ROUND 1 (Q1–Q15, ALTERNATING T1 / T2) ====================
  {
    id: 1,
    primaryTeam: 1,
    topic: "Introduction to OS",
    difficulty: "Easy",
    question: "Which two core roles best describe an operating system from a system viewpoint?",
    options: [
      "Web server and database manager",
      "Compiler and debugger",
      "Resource allocator and control program",
      "BIOS firmware and instruction decoder"
    ],
    correctIndex: 2,
    explanation: "An OS acts as a resource allocator (managing CPU, memory, and I/O fairly and efficiently) and a control program (supervising execution to prevent errors and improper use)."
  },
  {
    id: 2,
    primaryTeam: 2,
    topic: "OS Functions",
    difficulty: "Easy",
    question: "What is the single program running at all times on a computer while the system is powered on?",
    options: [
      "The file explorer",
      "The kernel",
      "The command interpreter",
      "The bootstrap loader"
    ],
    correctIndex: 1,
    explanation: "The kernel is the core component of the operating system that stays resident in memory and runs continuously from boot until shutdown."
  },
  {
    id: 3,
    primaryTeam: 1,
    topic: "Computing Environments",
    difficulty: "Easy",
    question: "Which type of operating system is required when processing must finish within strict, fixed time deadlines—such as in medical or aviation control systems?",
    options: [
      "Batch operating system",
      "Desktop network operating system",
      "Peer-to-peer operating system",
      "Real-time operating system"
    ],
    correctIndex: 3,
    explanation: "Real-time operating systems (RTOS) enforce rigid timing constraints; in hard real-time systems, missing a deadline is considered a system failure."
  },
  {
    id: 4,
    primaryTeam: 2,
    topic: "User & OS Interface",
    difficulty: "Easy",
    question: "In a Command-Line Interface (CLI), what program directly fetches, parses, and executes commands typed by the user?",
    options: [
      "Shell (command interpreter)",
      "Task scheduler",
      "Device driver",
      "Interrupt handler"
    ],
    correctIndex: 0,
    explanation: "A shell (such as Bash, sh, or PowerShell) acts as the command interpreter, reading user commands and invoking the corresponding utilities or system calls."
  },
  {
    id: 5,
    primaryTeam: 1,
    topic: "Free & Open-Source OS",
    difficulty: "Easy",
    question: "Under which copyleft license is the Linux kernel distributed, requiring derivative works to also be released with source code under the same terms?",
    options: [
      "MIT License",
      "Apache 2.0 License",
      "GNU General Public License (GPL)",
      "BSD 2-Clause License"
    ],
    correctIndex: 2,
    explanation: "The Linux kernel is licensed under GPLv2 (a GNU General Public License), which guarantees users freedom to run, modify, and redistribute code while keeping derivatives open source."
  },
  {
    id: 6,
    primaryTeam: 2,
    topic: "OS Operations",
    difficulty: "Medium",
    question: "In dual-mode operation, what happens if a program running in user mode (mode bit = 1) attempts to execute a privileged instruction?",
    options: [
      "The hardware automatically switches the mode bit to 0 and executes it",
      "The hardware ignores the instruction and silently continues",
      "The hardware traps the illegal instruction to the operating system",
      "The CPU flushes all cache lines and reboots the computer"
    ],
    correctIndex: 2,
    explanation: "Privileged instructions can only execute in kernel mode. Attempting them in user mode causes the hardware to raise a trap to the OS, preventing unauthorized control of hardware."
  },
  {
    id: 7,
    primaryTeam: 1,
    topic: "OS Operations",
    difficulty: "Medium",
    question: "Why does a time-sharing operating system rely on a hardware timer interrupt?",
    options: [
      "To prevent a single user program from monopolizing the CPU indefinitely",
      "To synchronize the screen refresh rate with the GPU",
      "To speed up sequential disk reads during boot",
      "To encrypt data stored in main memory"
    ],
    correctIndex: 0,
    explanation: "The hardware timer interrupts the CPU after a preset interval, returning control to the OS so it can preempt a runaway or long-running process and schedule another task."
  },
  {
    id: 8,
    primaryTeam: 2,
    topic: "OS Services",
    difficulty: "Medium",
    question: "A process crashes due to a memory parity fault, and the OS logs the condition and terminates only the affected process to keep the system consistent. Which OS service is this?",
    options: [
      "Accounting",
      "Resource allocation",
      "Communications",
      "Error detection"
    ],
    correctIndex: 3,
    explanation: "The error detection service constantly monitors hardware (CPU, memory, I/O) and software for faults and takes appropriate action to preserve correct, consistent computing."
  },
  {
    id: 9,
    primaryTeam: 1,
    topic: "System Calls",
    difficulty: "Medium",
    question: "Why do application programmers typically code against an API (like POSIX or Win32) instead of invoking raw system calls directly?",
    options: [
      "APIs completely eliminate the need to enter kernel mode",
      "APIs improve program portability and hide low-level call details",
      "Raw system calls can only be executed from assembly boot sectors",
      "APIs automatically double the available RAM for every process"
    ],
    correctIndex: 1,
    explanation: "Programming with a standard API makes software portable across systems that implement that API and abstracts away architecture-specific trap numbers and register layouts."
  },
  {
    id: 10,
    primaryTeam: 2,
    topic: "Types of System Calls",
    difficulty: "Medium",
    question: "Which category of system calls includes operations such as fork(), exec(), wait(), and exit() on UNIX-like systems?",
    options: [
      "File management",
      "Device management",
      "Information maintenance",
      "Process control"
    ],
    correctIndex: 3,
    explanation: "Process control system calls handle creating, loading, executing, waiting on, signaling, and terminating processes and managing their attributes."
  },
  {
    id: 11,
    primaryTeam: 1,
    topic: "System Programs",
    difficulty: "Medium",
    question: "How do system programs (utilities) such as compilers, file manipulators, and status tools relate to system calls?",
    options: [
      "They replace the kernel during normal user operation",
      "They provide a convenient user environment built mostly on top of system calls",
      "They execute directly inside CPU microcode without using RAM",
      "They bypass all OS protection and security policies"
    ],
    correctIndex: 1,
    explanation: "System programs sit above the system call interface and provide practical utilities for file management, status inspection, programming support, and communications."
  },
  {
    id: 12,
    primaryTeam: 2,
    topic: "OS Design & Implementation",
    difficulty: "Hard",
    question: "In OS design, why is separating policy from mechanism considered a critical engineering principle?",
    options: [
      "It allows the OS to run without a hardware timer",
      "It ensures every system call executes in user mode",
      "It allows rules (what to do) to change easily without rewriting how tasks are implemented",
      "It eliminates the need for device drivers entirely"
    ],
    correctIndex: 2,
    explanation: "Mechanisms determine how to do something (e.g., a timer construct), while policies determine what will be done (e.g., how long to set the timer). Separating them makes systems far more flexible and maintainable."
  },
  {
    id: 13,
    primaryTeam: 1,
    topic: "OS Structures",
    difficulty: "Hard",
    question: "What is the primary performance trade-off of a microkernel architecture compared to a monolithic kernel?",
    options: [
      "Lower security because all services run with kernel privileges",
      "Complete loss of memory protection between applications",
      "Higher overhead from frequent interprocess communication (IPC) between user-space services",
      "Inability to port the kernel to new hardware architectures"
    ],
    correctIndex: 2,
    explanation: "Microkernels improve reliability and security by moving nonessential services into user space, but switching between user mode and passing messages via IPC introduces extra performance overhead."
  },
  {
    id: 14,
    primaryTeam: 2,
    topic: "Building & Booting an OS",
    difficulty: "Hard",
    question: "What is the primary job of the bootstrap loader executed from firmware when a computer is first powered on?",
    options: [
      "Initialize basic hardware and locate/load the OS kernel (or bootloader) into memory",
      "Compile the C source code of the operating system kernel",
      "Schedule all running user applications in round-robin order",
      "Defragment secondary storage drives before starting the CPU"
    ],
    correctIndex: 0,
    explanation: "The bootstrap loader is a small piece of firmware code that performs startup checks, finds the kernel or second-stage bootloader on disk, loads it into RAM, and transfers execution to it."
  },
  {
    id: 15,
    primaryTeam: 1,
    topic: "OS Debugging",
    difficulty: "Hard",
    question: "How does a core dump differ from a crash dump during operating system debugging?",
    options: [
      "A core dump records network packets, whereas a crash dump records CPU temperature",
      "A core dump is written only by the BIOS, whereas a crash dump is written by a web browser",
      "A core dump captures a failed user process's memory, whereas a crash dump captures kernel state on OS failure",
      "They are identical terms for deleting temporary swap files"
    ],
    correctIndex: 2,
    explanation: "When an application fails, the OS can generate a core dump of that process's memory; when the OS kernel itself fails (panic/BSOD), it records a crash dump of kernel memory for diagnosis."
  },

  // ==================== ROUND 2 (Q16–Q30, ALTERNATING T2 / T1) ====================
  {
    id: 16,
    primaryTeam: 2,
    topic: "Introduction to OS",
    difficulty: "Easy",
    question: "What is the primary goal of multiprogramming in an operating system?",
    options: [
      "To keep multiple jobs in memory so the CPU stays busy while one waits for I/O",
      "To attach multiple monitors to a single graphics card",
      "To allow one program to run on multiple computers across a network",
      "To compile a program using multiple programming languages at once"
    ],
    correctIndex: 0,
    explanation: "Multiprogramming organizes jobs so the CPU always has one to execute. Whenever a running job pauses for I/O, the OS switches to another job resident in memory."
  },
  {
    id: 17,
    primaryTeam: 1,
    topic: "OS Operations",
    difficulty: "Easy",
    question: "What hardware mechanism lets an I/O controller notify the CPU that a data transfer or operation is complete?",
    options: [
      "Paging table",
      "Interrupt",
      "Shell script",
      "Linker"
    ],
    correctIndex: 1,
    explanation: "I/O controllers signal the CPU via hardware interrupts so the CPU does not waste cycles continuously polling the device for completion."
  },
  {
    id: 18,
    primaryTeam: 2,
    topic: "Computing Environments",
    difficulty: "Easy",
    question: "In a virtualized environment, what software layer creates and manages multiple guest virtual machines on a single physical host?",
    options: [
      "Assembler",
      "File allocation table",
      "Hypervisor (Virtual Machine Monitor)",
      "Package manager"
    ],
    correctIndex: 2,
    explanation: "A hypervisor (or VMM) abstracts the underlying physical hardware so multiple guest operating systems can run isolated and concurrently on one machine."
  },
  {
    id: 19,
    primaryTeam: 1,
    topic: "Free & Open-Source OS",
    difficulty: "Easy",
    question: "Which open-source UNIX-like OS family originated at UC Berkeley and uses a permissive license allowing proprietary derivatives (such as parts of macOS)?",
    options: [
      "BSD (Berkeley Software Distribution)",
      "MS-DOS",
      "CP/M",
      "Symbian"
    ],
    correctIndex: 0,
    explanation: "BSD uses a permissive license that allows reuse and redistribution—even inside closed-source commercial products like macOS (Darwin)—as long as copyright notices are retained."
  },
  {
    id: 20,
    primaryTeam: 2,
    topic: "Computing Environments",
    difficulty: "Easy",
    question: "A company pays to use an email and document suite entirely through a web browser without managing servers or OS updates. Which cloud service model is this?",
    options: [
      "Infrastructure as a Service (IaaS)",
      "Platform as a Service (PaaS)",
      "Firmware as a Service (FaaS)",
      "Software as a Service (SaaS)"
    ],
    correctIndex: 3,
    explanation: "Software as a Service (SaaS) delivers ready-to-use applications directly over the internet; the cloud provider manages the underlying infrastructure, OS, and application stack."
  },
  {
    id: 21,
    primaryTeam: 1,
    topic: "OS Operations",
    difficulty: "Medium",
    question: "How is a trap (exception) different from a standard hardware interrupt?",
    options: [
      "A trap can only occur while the computer is turned off",
      "A trap is generated exclusively by external USB storage drives",
      "A trap bypasses the interrupt vector table entirely",
      "A trap is a software-generated interrupt caused by an error or a user request for OS service"
    ],
    correctIndex: 3,
    explanation: "A trap is generated in software—either unintentionally by a runtime error (such as division by zero or invalid memory access) or intentionally via a system call request."
  },
  {
    id: 22,
    primaryTeam: 2,
    topic: "OS Services",
    difficulty: "Medium",
    question: "What is the key distinction between protection and security in operating system services?",
    options: [
      "Protection handles user authentication passwords; security schedules CPU threads",
      "Protection controls internal process/user access to resources; security defends the system against unauthorized external and internal attacks",
      "Protection applies only to networks; security applies only to hard drives",
      "There is no difference; both terms refer strictly to file compression"
    ],
    correctIndex: 1,
    explanation: "Protection ensures all access to system resources by internal processes is controlled; security goes further by defending against outsiders and invalid access attempts (e.g., authentication)."
  },
  {
    id: 23,
    primaryTeam: 1,
    topic: "System Calls",
    difficulty: "Medium",
    question: "Which of the following is NOT one of the three general methods used to pass parameters from a user program to the OS during a system call?",
    options: [
      "Passing parameters directly in CPU registers",
      "Storing parameters in a block or table in memory and passing its address in a register",
      "Pushing parameters onto the stack and having the OS pop them off",
      "Writing parameters directly into the motherboard BIOS/CMOS battery memory"
    ],
    correctIndex: 3,
    explanation: "Operating systems commonly pass system call parameters via registers, a memory block/table whose address is placed in a register, or the stack—never via BIOS/CMOS memory."
  },
  {
    id: 24,
    primaryTeam: 2,
    topic: "Types of System Calls",
    difficulty: "Medium",
    question: "System calls such as chmod() and chown() on Linux—or SetFileSecurity() on Windows—belong to which system call category?",
    options: [
      "Protection",
      "Device management",
      "Communications",
      "Accounting"
    ],
    correctIndex: 0,
    explanation: "Protection system calls provide mechanisms for controlling access to computer resources, including setting file permissions, ownership, and allow/deny rules."
  },
  {
    id: 25,
    primaryTeam: 1,
    topic: "Types of System Calls",
    difficulty: "Medium",
    question: "In communications system calls, what distinguishes the shared-memory model from the message-passing model?",
    options: [
      "Shared memory lets processes directly read and write a common region of RAM after setup, whereas message passing exchanges packets via the OS",
      "Message passing works only on single-core CPUs, while shared memory requires the internet",
      "Message passing never uses system calls, while shared memory invokes the kernel on every byte read",
      "Shared memory is exclusively used to communicate with printers"
    ],
    correctIndex: 0,
    explanation: "Message passing is convenient for smaller data exchanges and distributed systems via OS-managed channels, whereas shared memory offers maximum speed by letting processes access a shared region directly."
  },
  {
    id: 26,
    primaryTeam: 2,
    topic: "OS Structures",
    difficulty: "Medium",
    question: "What is a major advantage of the Loadable Kernel Module (LKM) design used in modern Linux kernels?",
    options: [
      "All drivers must be permanently compiled into a single unchangeable file",
      "New features like device drivers and file systems can be linked into the running kernel dynamically without rebooting or recompiling",
      "It removes the need for any hardware memory management unit (MMU)",
      "It forces all kernel modules to run inside a web browser sandbox"
    ],
    correctIndex: 1,
    explanation: "LKMs combine the flexibility of layered/microkernel designs with the speed of monolithic kernels: the core stays lean while modules load dynamically at boot or runtime."
  },
  {
    id: 27,
    primaryTeam: 1,
    topic: "OS Operations",
    difficulty: "Hard",
    question: "How does Direct Memory Access (DMA) improve high-speed I/O performance compared to byte-by-byte interrupt-driven I/O?",
    options: [
      "It transfers an entire block of data directly between the device and main memory, interrupting the CPU only once per block",
      "It stores all disk files permanently inside CPU general-purpose registers",
      "It prevents the CPU from executing any instructions until the user presses Enter",
      "It eliminates main memory by connecting keyboards straight to the ALU"
    ],
    correctIndex: 0,
    explanation: "For high-speed devices like disks and NICs, DMA offloads bulk transfers from the CPU. The CPU gets one interrupt per completed block instead of one per byte."
  },
  {
    id: 28,
    primaryTeam: 2,
    topic: "OS Structures",
    difficulty: "Hard",
    question: "macOS (Darwin) combines the Mach microkernel, BSD UNIX subsystems, and loadable I/O Kit modules. Which OS structure category does this represent?",
    options: [
      "Pure simple monolithic structure",
      "Pure strict layered structure",
      "Hybrid structure",
      "Batch-only structure"
    ],
    correctIndex: 2,
    explanation: "Most modern operating systems such as macOS and Windows use hybrid structures that blend multiple structural approaches to balance performance, security, and modularity."
  },
  {
    id: 29,
    primaryTeam: 1,
    topic: "Building & Booting an OS",
    difficulty: "Hard",
    question: "Which advantage makes modern UEFI firmware preferable to legacy BIOS during the OS boot process?",
    options: [
      "UEFI restricts systems to 16-bit real mode and disks under 2 TB",
      "UEFI can only boot operating systems stored on floppy disks",
      "UEFI replaces the operating system kernel so no OS is needed",
      "UEFI supports large GPT drives, faster 32/64-bit initialization, and Secure Boot verification"
    ],
    correctIndex: 3,
    explanation: "Unlike legacy BIOS (limited to 16-bit mode and MBR partitions), UEFI offers a modern boot architecture with GPT support (>2 TB disks), richer pre-boot services, and Secure Boot."
  },
  {
    id: 30,
    primaryTeam: 2,
    topic: "OS Debugging",
    difficulty: "Hard",
    question: "What capability does a dynamic tracing facility like DTrace provide to OS engineers and administrators?",
    options: [
      "Rewriting hardware silicon gates permanently during runtime",
      "Dynamically adding probes to live kernel and user code to inspect performance and bugs with minimal overhead and no reboot",
      "Deleting all kernel symbol tables to hide crash reports",
      "Converting assembly instructions directly into HTML spreadsheets"
    ],
    correctIndex: 1,
    explanation: "Tools such as DTrace (and Linux eBPF/perf) safely instrument live production systems on the fly, gathering detailed runtime traces without recompiling or restarting the OS."
  }
];
