import type { DiagramType } from '@/lib/caseStudies'

interface DiagramProps {
  type: DiagramType
  title: string
}

const NODE_FILL = '#14181E'
const NODE_STROKE = '#2C3440'
const ACCENT = '#65D6A6'
const TEXT_PRIMARY = '#F3F5F7'
const TEXT_MUTED = '#A6B0BD'
const CANVAS_BG = '#0B0D10'

function Box({
  x,
  y,
  w,
  h,
  label,
  sub,
  highlight = false,
}: {
  x: number
  y: number
  w: number
  h: number
  label: string
  sub?: string
  highlight?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill={highlight ? '#12211C' : NODE_FILL}
        stroke={highlight ? ACCENT : NODE_STROKE}
        strokeWidth={highlight ? 1.5 : 1.2}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 5 : y + h / 2 + 4}
        textAnchor="middle"
        fill={TEXT_PRIMARY}
        fontSize="12.5"
        fontWeight="600"
        fontFamily="var(--font-sans), system-ui, sans-serif"
      >
        {label}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 13}
          textAnchor="middle"
          fill={highlight ? ACCENT : TEXT_MUTED}
          fontSize="10.5"
          fontFamily="var(--font-mono), ui-monospace, monospace"
        >
          {sub}
        </text>
      )}
    </g>
  )
}

export function ArchitectureDiagram({ type, title }: DiagramProps) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D10] p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-[#65D6A6]">
          Abstracted Topology
        </span>
        <span className="font-mono text-xs text-[#A6B0BD]">
          Sanitised · No internal IPs
        </span>
      </div>

      <svg
        viewBox="0 0 760 270"
        className="h-auto w-full"
        role="img"
        aria-label={`Abstracted architecture diagram for ${title}`}
      >
        <rect width="760" height="270" rx="12" fill={CANVAS_BG} />

        {type === 'aws-render' && (
          <g>
            {/* Studio + Remote Artists -> Transit Gateway -> Multi-Region VPCs + FSx */}
            <Box x={24} y={40} w={156} h={64} label="Sydney Studio" sub="Pipeline & Licenses" />
            <Box x={24} y={160} w={156} h={64} label="Remote Artists" sub="Global Workstations" />

            <line x1={180} y1={72} x2={264} y2={132} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={180} y1={192} x2={264} y2={138} stroke="#64748B" strokeWidth={1.5} strokeDasharray="5 4" />

            <Box x={264} y={96} w={164} h={76} label="AWS Transit Gateway" sub="Core Hub VPC · SGs" highlight />

            <line x1={428} y1={118} x2={520} y2={62} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={428} y1={134} x2={520} y2={134} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={428} y1={150} x2={520} y2={206} stroke="#64748B" strokeWidth={1.5} />

            <Box x={520} y={26} w={216} h={62} label="Render Farm (Private Subnets)" sub="AWS Thinkbox Deadline" />
            <Box x={520} y={103} w={216} h={62} label="Amazon FSx Shared Storage" sub="Project Assets & Caches" highlight />
            <Box x={520} y={180} w={216} h={62} label="Multi-Region Spoke VPCs" sub="S3 Archive & Edge IGW" />
          </g>
        )}

        {type === 'direct-connect' && (
          <g>
            <Box x={24} y={96} w={154} h={76} label="Studio Core LAN" sub="L2/L3 Switching" />
            <line x1={178} y1={134} x2={216} y2={134} stroke={ACCENT} strokeWidth={1.6} />

            <Box x={216} y={96} w={144} h={76} label="FortiGate Edge" sub="BGP & Policy" highlight />

            {/* Primary DX path */}
            <path d="M 360 116 L 420 72 L 530 72" fill="none" stroke={ACCENT} strokeWidth={2} />
            <text x={450} y={62} fill={ACCENT} fontSize="10.5" fontFamily="var(--font-mono)">Primary BGP</text>
            <Box x={412} y={42} w={132} h={56} label="Equinix SY4" sub="Direct Connect" highlight />
            <line x1={544} y1={70} x2={586} y2={114} stroke={ACCENT} strokeWidth={2} />

            {/* Backup VPN path */}
            <path d="M 360 152 L 412 198" fill="none" stroke="#64748B" strokeWidth={1.5} strokeDasharray="5 4" />
            <Box x={412} y={170} w={132} h={56} label="IPSec VPN" sub="Failover Tunnel" />
            <line x1={544} y1={198} x2={586} y2={154} stroke="#64748B" strokeWidth={1.5} strokeDasharray="5 4" />

            <Box x={586} y={94} w={150} h={80} label="AWS Core VPC" sub="TGW · FSx · Render" highlight />
          </g>
        )}

        {type === 'syd-akl' && (
          <g>
            <Box x={24} y={36} w={196} h={70} label="Sydney Studio Core" sub="Cisco · Brocade · Dell" highlight />
            <Box x={24} y={156} w={196} h={70} label="Sydney Perimeter" sub="FortiGate · BGP / OSPF" />
            <line x1={122} y1={106} x2={122} y2={156} stroke={NODE_STROKE} strokeWidth={1.6} />

            {/* Primary Dedicated L2 Link */}
            <line x1={220} y1={71} x2={540} y2={71} stroke={ACCENT} strokeWidth={2.2} />
            <rect x={294} y={48} width={172} height={44} rx={8} fill="#12211C" stroke={ACCENT} strokeWidth={1.3} />
            <text x={380} y={68} textAnchor="middle" fill={TEXT_PRIMARY} fontSize="11.5" fontWeight="600">Dedicated Layer 2 Link</text>
            <text x={380} y={83} textAnchor="middle" fill={ACCENT} fontSize="10" fontFamily="var(--font-mono)">SYD ↔ AKL Trans-Tasman</text>

            {/* Backup L3 IPSec */}
            <line x1={220} y1={191} x2={540} y2={191} stroke="#64748B" strokeWidth={1.6} strokeDasharray="6 5" />
            <rect x={304} y={170} width={152} height={40} rx={8} fill={NODE_FILL} stroke={NODE_STROKE} strokeWidth={1.1} />
            <text x={380} y={188} textAnchor="middle" fill={TEXT_PRIMARY} fontSize="11">IPSec / L2TP VPN</text>
            <text x={380} y={202} textAnchor="middle" fill={TEXT_MUTED} fontSize="10" fontFamily="var(--font-mono)">Encrypted Failover</text>

            <Box x={540} y={36} w={196} h={70} label="Auckland Studio Core" sub="FS · MikroTik · VLANs" highlight />
            <Box x={540} y={156} w={196} h={70} label="Observability & IPAM" sub="NetBox · LibreNMS" />
            <line x1={638} y1={106} x2={638} y2={156} stroke={NODE_STROKE} strokeWidth={1.6} />
          </g>
        )}

        {type === 'proxmox-truenas' && (
          <g>
            {/* Compute HA Tier */}
            <Box x={28} y={32} w={210} h={64} label="Proxmox VE Node A" sub="HA Quorum · Live Migrate" highlight />
            <Box x={275} y={32} w={210} h={64} label="Proxmox VE Node B" sub="HA Quorum · Live Migrate" highlight />
            <Box x={522} y={32} w={210} h={64} label="Hyper-V / ESXi Hosts" sub="Windows & Legacy VMs" />

            <line x1={133} y1={96} x2={133} y2={140} stroke={ACCENT} strokeWidth={1.5} />
            <line x1={380} y1={96} x2={380} y2={140} stroke={ACCENT} strokeWidth={1.5} />
            <line x1={627} y1={96} x2={627} y2={140} stroke="#64748B" strokeWidth={1.5} />

            {/* Dedicated Storage Fabric Bar */}
            <rect x={28} y={136} width={704} height={24} rx={6} fill="#12211C" stroke={ACCENT} strokeWidth={1.1} />
            <text x={380} y={152} textAnchor="middle" fill={ACCENT} fontSize="11" fontFamily="var(--font-mono)">
              Isolated Storage &amp; Cluster Replication VLANs
            </text>

            <line x1={133} y1={160} x2={133} y2={188} stroke={ACCENT} strokeWidth={1.5} />
            <line x1={380} y1={160} x2={380} y2={188} stroke={ACCENT} strokeWidth={1.5} />
            <line x1={627} y1={160} x2={627} y2={188} stroke="#64748B" strokeWidth={1.5} />

            <Box x={28} y={188} w={210} h={58} label="TrueNAS (ZFS Pools)" sub="Snapshots · SMB / NFS" highlight />
            <Box x={275} y={188} w={210} h={58} label="MinIO Object Storage" sub="S3-Compatible Tier" />
            <Box x={522} y={188} w={210} h={58} label="Storage Spaces / OMV" sub="Clustered RAID Volumes" />
          </g>
        )}

        {type === 'security-identity' && (
          <g>
            <Box x={24} y={34} w={164} h={62} label="Managed Endpoints" sub="Win · macOS · Linux" />
            <Box x={24} y={170} w={164} h={62} label="Access Switches" sub="802.1X Port Enforcement" highlight />
            <line x1={106} y1={96} x2={106} y2={170} stroke={ACCENT} strokeWidth={1.6} />

            <line x1={188} y1={201} x2={264} y2={134} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={188} y1={65} x2={264} y2={126} stroke="#64748B" strokeWidth={1.5} />

            <Box x={264} y={92} w={196} h={82} label="Identity & Policy Core" sub="AD · NPS · Entra ID · SSO" highlight />

            <line x1={460} y1={118} x2={540} y2={70} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={460} y1={148} x2={540} y2={194} stroke={ACCENT} strokeWidth={1.6} />

            <Box x={540} y={34} w={196} h={70} label="Departmental VLANs" sub="Least-Privilege Access" />
            <Box x={540} y={162} w={196} h={70} label="Wazuh SIEM" sub="Threat Detection & Audit" highlight />
          </g>
        )}

        {type === 'automation-ai' && (
          <g>
            <Box x={24} y={36} w={184} h={64} label="Source of Truth" sub="NetBox IPAM / DCIM" highlight />
            <Box x={24} y={162} w={184} h={64} label="Telemetry & Fleet" sub="LibreNMS · RMM Agents" />

            <line x1={208} y1={68} x2={284} y2={126} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={208} y1={194} x2={284} y2={140} stroke={ACCENT} strokeWidth={1.6} />

            <Box x={284} y={94} w={192} h={78} label="Automation Engine" sub="Python · PS · Bash · n8n" highlight />

            <line x1={476} y1={118} x2={552} y2={68} stroke={ACCENT} strokeWidth={1.6} />
            <line x1={476} y1={148} x2={552} y2={194} stroke="#64748B" strokeWidth={1.5} />

            <Box x={552} y={36} w={184} h={64} label="Self-Hosted AI Lab" sub="Ollama · ComfyUI (Local)" highlight />
            <Box x={552} y={162} w={184} h={64} label="Cloudflare Edge" sub="DNS · Pages · Access" />
          </g>
        )}
      </svg>

      <figcaption className="mt-3 text-xs leading-relaxed text-[#A6B0BD]">
        Illustrative abstracted architecture diagram for {title}. Internal IP ranges, credentials, and production identifiers are intentionally omitted.
      </figcaption>
    </figure>
  )
}
