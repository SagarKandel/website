export type DiagramType =
  | 'aws-render'
  | 'direct-connect'
  | 'syd-akl'
  | 'proxmox-truenas'
  | 'security-identity'
  | 'automation-ai'

export interface CaseStudy {
  slug: string
  id: string
  title: string
  shortTitle: string
  category: string
  diagram: DiagramType
  featured: boolean
  summary: string
  metaDescription: string
  keyStack: string[]
  overview: string
  businessProblem: string
  technicalRequirements: string[]
  architectureOverview: string
  technologies: string[]
  responsibilities: string[]
  methodology: string[]
  challengesAndSolutions: { challenge: string; solution: string }[]
  outcomes: string[]
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'multi-region-aws-render-farm',
    id: 'proj-aws-render',
    title: 'Multi-Region AWS Cloud Infrastructure & Render Farm',
    shortTitle: 'Multi-Region AWS Render Farm',
    category: 'Cloud & Hybrid Infrastructure',
    diagram: 'aws-render',
    featured: true,
    summary:
      'Designed and deployed a multi-region AWS VPC architecture with Transit Gateway, Security Groups, and Amazon FSx shared storage powering distributed VFX render farms and remote artists.',
    metaDescription:
      'Case study: Multi-region AWS VPC, Transit Gateway, Amazon FSx, and Thinkbox Deadline cloud render farm architecture engineered by Sagar Kandel in Sydney.',
    keyStack: ['AWS VPC', 'Transit Gateway', 'Amazon FSx', 'Thinkbox Deadline', 'S3'],
    overview:
      'Built a scalable hybrid cloud render fabric in AWS so creative production teams can burst compute-heavy VFX rendering and collaborate across regions without overwhelming on-premises studio infrastructure.',
    businessProblem:
      'Media and VFX production schedules create sharp compute spikes near client delivery deadlines. Relying solely on fixed on-premises render blades created queue bottlenecks and limited global remote artist access to shared scene assets.',
    technicalRequirements: [
      'Isolate production compute inside private subnets while controlling ingress/egress via core routing and Security Groups.',
      'Enable multi-region VPC interconnection for distributed remote artist access and regional compute availability.',
      'Provide low-latency POSIX/SMB shared storage accessible to both cloud render workers and studio pipelines.',
      'Integrate seamlessly with existing AWS Thinkbox Deadline render orchestration and AYON asset workflows.',
    ],
    architectureOverview:
      'A hub-and-spoke multi-region VPC topology anchored by a core studio VPC with segmented public and private subnets, Internet Gateways for controlled edge services, AWS Transit Gateway for inter-VPC routing, and Amazon FSx shared file storage mounted by Deadline render nodes and remote artist environments.',
    technologies: [
      'AWS VPC (Multi-Region)',
      'AWS Transit Gateway',
      'Amazon FSx',
      'Amazon S3',
      'AWS Security Groups & NACLs',
      'AWS Thinkbox Deadline',
      'AYON Pipeline',
    ],
    responsibilities: [
      'Architected core VPC subnetting, route tables, Internet Gateways, and AWS Transit Gateway attachments.',
      'Configured least-privilege Security Groups separating management, storage, licensing, and render worker tiers.',
      'Provisioned and integrated Amazon FSx shared storage volumes with Deadline render queues and remote workstations.',
      'Owned day-to-day operational reliability, L3 escalation troubleshooting, and runbook documentation.',
    ],
    methodology: [
      'Mapped studio pipeline dependencies (render queues, floating license servers, asset mounts) prior to VPC layout.',
      'Segmented management, compute, and storage subnets with explicit route propagation through Transit Gateway.',
      'Validated end-to-end shot submission, storage throughput, and license checkout in staging before production cutover.',
      'Documented topology, routing boundaries, and incident playbooks for L1/L2 support handoff.',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Keeping multi-region routing predictable while isolating render compute from direct public internet exposure.',
        solution:
          'Centralised inter-VPC routing through AWS Transit Gateway and placed render workers and FSx targets in private subnets governed by strict Security Group rules.',
      },
      {
        challenge: 'Ensuring cloud render workers could read shared project assets reliably alongside studio workstations.',
        solution:
          'Standardised shared storage on Amazon FSx integrated with hybrid private connectivity and Deadline path-mapping conventions.',
      },
    ],
    outcomes: [
      'Enabled remote artists across geographies to submit and review workloads against a unified cloud render environment.',
      'Provided on-demand cloud render capacity integrated with studio pipeline tooling without exposing internal storage publicly.',
      'Established documented VPC, Transit Gateway, and FSx operational standards maintained under ITIL change control.',
    ],
  },
  {
    slug: 'aws-direct-connect-connectivity',
    id: 'proj-direct-connect',
    title: 'AWS Direct Connect & Hybrid Cloud Connectivity',
    shortTitle: 'AWS Direct Connect (Equinix SY4)',
    category: 'Cloud & Hybrid Infrastructure',
    diagram: 'direct-connect',
    featured: true,
    summary:
      'Implemented dedicated private connectivity between studio infrastructure and the core AWS VPC via AWS Direct Connect through Equinix SY4, paired with site-to-site VPN resilience.',
    metaDescription:
      'Case study: Dedicated private studio-to-AWS cloud connectivity via AWS Direct Connect at Equinix SY4 with BGP routing and VPN failover.',
    keyStack: ['AWS Direct Connect', 'Equinix SY4', 'BGP', 'FortiGate', 'Amazon FSx'],
    overview:
      'Engineered a private Layer 3 hybrid transport path connecting on-premises studio networks directly to AWS via Equinix SY4 to support consistent, predictable throughput for large media and render transfers.',
    businessProblem:
      'Transferring large VFX caches, textures, and render outputs over standard public internet VPN tunnels introduced variable jitter, bandwidth contention, and inconsistent artist responsiveness during peak studio hours.',
    technicalRequirements: [
      'Establish dedicated private connectivity from Sydney studio networking into the core AWS VPC via Equinix SY4.',
      'Exchange routes cleanly via BGP with deterministic path preference and failover behaviour.',
      'Enforce perimeter firewall inspection and departmental segmentation between studio LANs and cloud subnets.',
      'Maintain continuous link observability and capacity alerting.',
    ],
    architectureOverview:
      'On-premises core switching and FortiGate edge routing terminate private connectivity through Equinix SY4 into an AWS Direct Connect Virtual Interface attached to the core AWS VPC / Transit Gateway fabric, backed by encrypted IPSec VPN failover paths and monitored via LibreNMS.',
    technologies: [
      'AWS Direct Connect',
      'Equinix SY4',
      'BGP Dynamic Routing',
      'FortiGate Firewalls',
      'IPSec Site-to-Site VPN',
      'Amazon FSx',
      'LibreNMS & NetBox',
    ],
    responsibilities: [
      'Coordinated physical/logical circuit handoff through Equinix SY4 and configured BGP peering parameters.',
      'Implemented firewall policy rules, route filtering, and IPSec backup paths on FortiGate perimeter gateways.',
      'Integrated Direct Connect reachability into Amazon FSx storage mounts and studio routing tables.',
      'Documented circuit topology in NetBox and configured interface/BGP health visibility in LibreNMS.',
    ],
    methodology: [
      'Audited studio-to-AWS traffic flows and defined clean non-overlapping RFC 1918 prefix boundaries.',
      'Configured BGP route policies to prefer Direct Connect for production workloads with automated VPN fallback.',
      'Executed controlled failover tests and verified packet paths across both primary and backup links.',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Preventing asymmetric routing when transitioning active studio workloads from IPSec VPN to Direct Connect.',
        solution:
          'Aligned BGP path selection attributes and FortiGate route priorities so symmetric return paths were verified before shifting production traffic.',
      },
      {
        challenge: 'Balancing strict security inspection with high-throughput media asset transfers.',
        solution:
          'Segmented cloud-bound storage and render subnets cleanly with explicit firewall policies tailored to verified production flows.',
      },
    ],
    outcomes: [
      'Delivered dedicated private connectivity between the Sydney studio and core AWS VPC via Equinix SY4.',
      'Improved predictability of hybrid workflows feeding Amazon FSx and cloud render infrastructure.',
      'Full topology documentation in NetBox and continuous telemetry in LibreNMS for rapid L3 diagnostics.',
    ],
  },
  {
    slug: 'sydney-auckland-inter-office-networking',
    id: 'proj-syd-akl',
    title: 'Sydney–Auckland Inter-Office Networking',
    shortTitle: 'Sydney–Auckland L2/L3 Fabric',
    category: 'Enterprise Networking',
    diagram: 'syd-akl',
    featured: true,
    summary:
      'Operated and engineered multi-vendor L2/L3 switching, dynamic routing (BGP, OSPF, EIGRP), IPSec/L2TP VPNs, and a dedicated Layer 2 studio interconnect linking Sydney and Auckland.',
    metaDescription:
      'Case study: Dedicated Sydney–Auckland Layer 2 interconnect and multi-vendor Cisco, Brocade, Dell, MikroTik, FS, and FortiGate L2/L3 network architecture.',
    keyStack: ['BGP / OSPF / EIGRP', 'SYD ↔ AKL L2 Link', 'Cisco / Brocade / FS', 'FortiGate', 'NetBox'],
    overview:
      'Designed, configured, and maintained resilient core L2/L3 enterprise switching and inter-office WAN connectivity bridging the Sydney and Auckland production studios across multi-vendor network hardware.',
    businessProblem:
      'Distributed creative and engineering teams across Sydney and Auckland require dependable inter-site connectivity, segmented departmental VLANs, and fast recovery from link or hardware faults.',
    technicalRequirements: [
      'Operate a dedicated Layer 2 link between Sydney and Auckland studios alongside site-to-site VPN resilience.',
      'Maintain clean L2/L3 switching, VLAN segmentation, and dynamic routing across Cisco, Brocade (Broadcom), Dell, MikroTik, and FS devices.',
      'Enforce perimeter security and inter-VLAN access controls using FortiGate firewalls and ACLs.',
      'Keep physical rack layouts, IPAM, and switch ports accurately documented and monitored.',
    ],
    architectureOverview:
      'Segmented access and distribution switches across Cisco, Brocade, Dell, MikroTik, and FS platforms feed FortiGate perimeter firewalls and dynamic routing domains (BGP, OSPF, EIGRP), bridged across the Tasman by a dedicated Sydney–Auckland L2 interconnect and encrypted IPSec backup tunnels.',
    technologies: [
      'Cisco / Brocade (Broadcom) / Dell / MikroTik / FS',
      'BGP, OSPF, EIGRP, RIPv1/2',
      'Dedicated L2 Inter-Office Link (SYD ↔ AKL)',
      'FortiGate Firewalls',
      'VLANs & ACL Segmentation',
      'IPSec / L2TP VPNs',
      'NetBox & LibreNMS',
    ],
    responsibilities: [
      'Configured L2/L3 switch trunks, VLAN boundaries, ACLs, and dynamic routing protocols across multi-vendor hardware.',
      'Managed the dedicated Sydney–Auckland Layer 2 studio interconnect and site-to-site IPSec/L2TP VPN failover.',
      'Maintained source-of-truth IPAM, rack elevations, and circuit maps in NetBox paired with LibreNMS monitoring.',
      'Led L3 escalation troubleshooting for routing, failover, port redirection, and inter-site throughput incidents.',
    ],
    methodology: [
      'Standardised VLAN numbering, trunking conventions, and switch-port documentation across heterogeneous vendors.',
      'Separated studio production, workstation, management, and guest networks with explicit firewall/ACL boundaries.',
      'Verified dynamic routing convergence and VPN fallback behaviour during scheduled maintenance windows.',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Operating consistent L2/L3 standards across five different switching and routing vendors.',
        solution:
          'Maintained strict NetBox source-of-truth records, standardised routing protocol policies, and documented vendor-specific CLI runbooks.',
      },
      {
        challenge: 'Isolating broadcast domains and maintaining stability across an inter-office Layer 2 bridge.',
        solution:
          'Scoped stretched VLANs strictly to required studio workloads while routing general corporate traffic at Layer 3 with IPSec backup.',
      },
    ],
    outcomes: [
      'Reliable Sydney–Auckland studio interconnect supporting daily collaborative VFX and corporate operations.',
      'Consistent multi-vendor L2/L3 observability via LibreNMS and documented topology governance in NetBox.',
      'Reduced escalation ambiguity through clear runbooks and L1/L2 engineering mentorship.',
    ],
  },
  {
    slug: 'proxmox-ha-truenas-storage',
    id: 'proj-proxmox-storage',
    title: 'High-Availability Proxmox & TrueNAS Storage Infrastructure',
    shortTitle: 'Proxmox HA & TrueNAS ZFS',
    category: 'Virtualisation & Storage',
    diagram: 'proxmox-truenas',
    featured: false,
    summary:
      'Deployed and supported a high-availability Proxmox VE cluster alongside TrueNAS (ZFS), OpenMediaVault, MinIO S3-compatible object storage, RAID, and clustered Microsoft Storage Spaces.',
    metaDescription:
      'Case study: High-availability Proxmox VE cluster, TrueNAS ZFS, MinIO S3 object storage, and Microsoft Storage Spaces engineered for studio and enterprise workloads.',
    keyStack: ['Proxmox HA', 'TrueNAS ZFS', 'MinIO S3', 'VMware ESXi / Hyper-V', 'Storage Spaces'],
    overview:
      'Built resilient on-premises compute and tiered storage infrastructure combining Proxmox VE high-availability clustering with ZFS and S3-compatible object storage to serve studio services, pipelines, and enterprise VMs.',
    businessProblem:
      'Single-host virtualisation and siloed storage created maintenance downtime risk and inconsistent I/O performance for demanding studio pipeline tools, asset databases, and internal infrastructure services.',
    technicalRequirements: [
      'Provide live-migratable, fault-tolerant virtualisation for critical internal and studio infrastructure services.',
      'Deliver tiered storage combining ZFS data integrity, S3-compatible object storage, and Windows Storage Spaces.',
      'Support high-throughput creative pipeline workloads (AYON, floating license servers, build/automation nodes).',
      'Ensure backup, snapshot, and hardware health telemetry are continuously monitored.',
    ],
    architectureOverview:
      'A multi-node Proxmox VE high-availability cluster with dedicated cluster/storage VLANs backed by TrueNAS ZFS pools for block/file workloads, MinIO for S3-compatible object storage, OpenMediaVault for auxiliary storage tiers, and clustered Microsoft Storage Spaces for Windows estates.',
    technologies: [
      'Proxmox VE (HA Cluster)',
      'TrueNAS (ZFS)',
      'MinIO (S3-Compatible Object Storage)',
      'OpenMediaVault',
      'Microsoft Storage Spaces & RAID',
      'Hyper-V / SCVMM & VMware ESXi',
      'AYON Pipeline',
    ],
    responsibilities: [
      'Deployed and maintained the Proxmox VE HA cluster, quorum configuration, and live-migration workflows.',
      'Architected ZFS pool layouts, RAID tiers, dataset snapshots, and MinIO S3 object storage buckets.',
      'Performance-tested enterprise RAID and Microsoft Storage Spaces configurations across MSP and studio estates.',
      'Managed host patching, backup verification, and capacity planning.',
    ],
    methodology: [
      'Separated cluster heartbeat, VM management, and storage traffic onto dedicated VLANs/NICs.',
      'Matched workload profiles (random VM I/O vs sequential media assets vs object archives) to appropriate ZFS/S3 tiers.',
      'Tested controlled node failover and restore workflows before migrating production services.',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Avoiding storage network saturation during concurrent VM backups and heavy studio pipeline access.',
        solution:
          'Isolated storage network interfaces from general corporate traffic and scheduled snapshot/replication windows outside peak production hours.',
      },
      {
        challenge: 'Supporting mixed Windows, Linux, and macOS studio workloads cleanly across shared storage tiers.',
        solution:
          'Combined TrueNAS ZFS SMB/NFS exports, MinIO S3 endpoints, and clustered Microsoft Storage Spaces aligned to each workload tier.',
      },
    ],
    outcomes: [
      'Resilient virtualisation and storage foundation supporting studio pipelines, monitoring, and internal infrastructure.',
      'Stronger data protection through ZFS snapshots, RAID redundancy, and verified restore procedures.',
      'Clean separation of compute, block/file, and S3 object tiers for predictable operations.',
    ],
  },
  {
    slug: 'enterprise-network-security-identity',
    id: 'proj-security-identity',
    title: 'Enterprise Network Security & Identity',
    shortTitle: '802.1X, Entra SSO & Wazuh SIEM',
    category: 'Security & Identity',
    diagram: 'security-identity',
    featured: false,
    summary:
      'Deployed departmental 802.1X/NPS network access control, Active Directory & Microsoft Entra ID SSO, perimeter firewall controls, and Wazuh SIEM for real-time threat detection and compliance.',
    metaDescription:
      'Case study: Enterprise 802.1X/NPS port authentication, Active Directory, Microsoft Entra ID SSO, and Wazuh SIEM security architecture.',
    keyStack: ['802.1X / NPS', 'Microsoft Entra ID', 'Active Directory & SSO', 'Wazuh SIEM', 'DHCP / DNS'],
    overview:
      'Strengthened enterprise network access control, identity governance, and continuous security monitoring across multi-OS production environments (Windows, macOS, and Linux) using layered authentication and SIEM telemetry.',
    businessProblem:
      'Unauthenticated switch ports, fragmented identity policies, and reactive log inspection leave multi-department studio and MSP networks exposed to unauthorised device access and delayed incident detection.',
    technicalRequirements: [
      'Enforce port-level 802.1X network authentication backed by Active Directory and Microsoft NPS.',
      'Unify user identity and access across on-premises Active Directory, Group Policy, Microsoft Entra ID, and SSO.',
      'Deploy centralised SIEM telemetry for real-time threat detection, incident response, and compliance reporting.',
      'Maintain least-privilege departmental network segmentation without disrupting artist or staff productivity.',
    ],
    architectureOverview:
      'Endpoints authenticate at the switch edge via 802.1X against Microsoft NPS and Active Directory, receiving dynamic departmental VLAN/policy assignment alongside Microsoft Entra ID SSO. Endpoint and network telemetry streams continuously to Wazuh SIEM for correlation, alerting, and ITIL incident response.',
    technologies: [
      '802.1X & Microsoft NPS',
      'Active Directory & Group Policy',
      'Microsoft Entra ID (Azure AD)',
      'Single Sign-On (SSO)',
      'Wazuh SIEM',
      'Enterprise DHCP & DNS',
      'ITIL Incident Management',
    ],
    responsibilities: [
      'Implemented enterprise 802.1X authentication, NPS policies, DHCP/DNS integration, and SSO workflows.',
      'Administered Active Directory, Group Policy, and Microsoft Entra ID identity lifecycle and access controls.',
      'Deployed and operated Wazuh SIEM agents, alert tuning, incident response triage, and compliance reporting.',
      'Owned L3 security escalations and cross-OS endpoint compliance across Windows, macOS, and Linux.',
    ],
    methodology: [
      'Rolled out 802.1X in monitor/audit mode per department before enforcing dynamic access policies.',
      'Onboarded servers, workstations, and network logs into Wazuh SIEM with structured alert severity tiers.',
      'Linked security alerts into ITIL incident and change management procedures.',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Enforcing 802.1X across heterogeneous Windows, macOS, Linux, and studio peripheral devices without locking out production.',
        solution:
          'Phased deployment per department using NPS policy groups, staged supplicant profiles, and controlled exception handling for headless studio hardware.',
      },
      {
        challenge: 'Reducing SIEM alert fatigue while retaining audit-ready visibility across endpoints.',
        solution:
          'Tuned Wazuh rulesets around verified production baselines so security alerts surface actionable anomalies cleanly.',
      },
    ],
    outcomes: [
      'Department-level port authentication and unified Active Directory / Entra ID SSO across production environments.',
      'Real-time threat visibility, incident response telemetry, and compliance reporting via Wazuh SIEM.',
      'Aligned identity, endpoint access, and network segmentation under clear ITIL governance.',
    ],
  },
  {
    slug: 'infrastructure-automation-self-hosted-ai',
    id: 'proj-automation-ai',
    title: 'Infrastructure Automation & Self-Hosted AI Workflows',
    shortTitle: 'Automation, Observability & Local AI',
    category: 'Automation & Observability',
    diagram: 'automation-ai',
    featured: false,
    summary:
      'Built practical operational automation and observability combining Python, PowerShell, Bash, n8n, NetBox, LibreNMS, Cloudflare DNS, RMM tooling, and self-hosted local AI (Ollama & ComfyUI).',
    metaDescription:
      'Case study: Python, PowerShell, Bash, n8n workflow automation, NetBox/LibreNMS observability, Cloudflare DNS, and self-hosted Ollama/ComfyUI lab infrastructure.',
    keyStack: ['Python / PowerShell / Bash', 'n8n', 'NetBox & LibreNMS', 'Cloudflare', 'Ollama & ComfyUI'],
    overview:
      'Combined scripting, open-source observability, fleet RMM automation, and self-hosted local AI services to cut repetitive operational toil and keep infrastructure documented, observable, and self-sufficient.',
    businessProblem:
      'Manual server provisioning, fragmented network spreadsheets, repetitive L1/L2 remediation, and cloud-only AI dependencies slow down lean infrastructure teams and reduce visibility.',
    technicalRequirements: [
      'Automate recurring Windows, Linux, and macOS administration tasks using PowerShell, Python, and Bash.',
      'Centralise network source-of-truth documentation (NetBox) and live SNMP/metric observability (LibreNMS).',
      'Orchestrate webhook-driven operational workflows with self-hosted n8n and fleet RMM platforms.',
      'Run local open-weight LLM and generative tooling (Ollama, ComfyUI) privately inside self-hosted infrastructure.',
    ],
    architectureOverview:
      'NetBox acts as the documented infrastructure source of truth alongside LibreNMS telemetry and ManageEngine / NinjaOne / Tactical RMM endpoint fleets. Python, PowerShell, and Bash scripts connect with self-hosted n8n workflows and private Ollama / ComfyUI inference nodes behind Cloudflare DNS edge protection.',
    technologies: [
      'Python, PowerShell & Bash',
      'n8n Workflow Automation',
      'NetBox (IPAM / DCIM)',
      'LibreNMS',
      'Cloudflare DNS & Edge',
      'ManageEngine, NinjaOne & Tactical RMM',
      'Ollama, ComfyUI & Hugging Face',
    ],
    responsibilities: [
      'Authored operational scripts in Python, PowerShell, and Bash for Active Directory, backups, patching, and diagnostics.',
      'Operated NetBox documentation, LibreNMS monitoring, Cloudflare DNS, and multi-platform RMM agents.',
      'Deployed and maintained self-hosted n8n automation pipelines alongside local Ollama and ComfyUI instances.',
      'Designed and operate this portfolio platform on Cloudflare Pages + a private headless API.',
    ],
    methodology: [
      'Identified repetitive manual tasks from ITIL ticket patterns and turned them into repeatable scripted checks.',
      'Standardised open-source self-hosted services in containerised / Proxmox-backed environments for reproducibility.',
      'Kept credentials isolated from code repositories and enforced strict access boundaries on internal tooling.',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Keeping network diagrams and IP inventories accurate as studio and client environments evolve.',
        solution:
          'Adopted NetBox as the living source of truth paired with LibreNMS telemetry so physical ports, VLANs, and live status stay aligned.',
      },
      {
        challenge: 'Experimenting with AI-assisted workflows without sending sensitive operational data to third-party SaaS endpoints.',
        solution:
          'Deployed self-hosted Ollama and ComfyUI models paired with n8n inside private infrastructure.',
      },
    ],
    outcomes: [
      'Streamlined recurring systems administration and endpoint fleet operations across Windows, macOS, and Linux.',
      'Unified open-source observability and documentation stack (NetBox + LibreNMS) used daily for L3 troubleshooting.',
      'Private, self-hosted automation and local AI environment built on open-source software.',
    ],
  },
]

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug)
}
