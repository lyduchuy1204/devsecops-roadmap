const box = { fill: "rgb(255 255 255 / 0.05)", stroke: "rgb(255 255 255 / 0.28)" }
const chip = { fill: "rgb(255 255 255 / 0.1)", stroke: "rgb(255 255 255 / 0.22)" }

type ChipProps = {
  x: number
  y: number
  width: number
  label: string
  highlight?: boolean
  fontSize?: number
}

type NodeProps = {
  x: number
  name: string
}

type Props = {
  className?: string
}

function Chip({ x, y, width, label, highlight = false, fontSize = 11 }: ChipProps) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={30}
        rx={7}
        fill={highlight ? "#fcaf16" : chip.fill}
        stroke={highlight ? "#fcaf16" : chip.stroke}
      />
      <text
        x={x + width / 2}
        y={y + 19.5}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight={600}
        fill={highlight ? "#17183b" : "#ffffff"}
      >
        {label}
      </text>
    </g>
  )
}

function Node({ x, name }: NodeProps) {
  return (
    <g>
      <rect x={x} y={206} width={150} height={154} rx={12} {...box} />
      <text x={x + 14} y={228} fontSize={10} fontWeight={700} letterSpacing={1.2} fill="rgb(255 255 255 / 0.7)">
        {name}
      </text>
      <Chip x={x + 12} y={238} width={51} label="kubelet" fontSize={9.5} />
      <Chip x={x + 69} y={238} width={69} label="kube-proxy" fontSize={9.5} />
      {[0, 1, 2].map((index) => (
        <g key={index}>
          <rect
            x={x + 12 + index * 44}
            y={278}
            width={38}
            height={36}
            rx={8}
            fill="rgb(252 175 22 / 0.16)"
            stroke="#fcaf16"
          />
          <text x={x + 31 + index * 44} y={300} textAnchor="middle" fontSize={10} fontWeight={700} fill="#fcaf16">
            Pod
          </text>
        </g>
      ))}
      <rect x={x + 12} y={324} width={126} height={24} rx={6} {...chip} />
      <text x={x + 75} y={340} textAnchor="middle" fontSize={10} fontWeight={600} fill="rgb(255 255 255 / 0.85)">
        container runtime
      </text>
    </g>
  )
}

export function ClusterDiagram({ className }: Props) {
  return (
    <svg
      viewBox="0 0 520 380"
      className={className}
      role="img"
      aria-label="Kubernetes cluster: a control plane with kube-apiserver, etcd, kube-scheduler and controller managers, connected to three nodes that run kubelet, kube-proxy and Pods"
      fontFamily="var(--font-jetbrains-mono), monospace"
    >
      <rect x={20} y={16} width={480} height={138} rx={14} {...box} />
      <text x={36} y={40} fontSize={10} fontWeight={700} letterSpacing={1.2} fill="rgb(255 255 255 / 0.7)">
        CONTROL PLANE
      </text>
      <Chip x={36} y={52} width={160} label="kube-apiserver" highlight />
      <Chip x={208} y={52} width={80} label="etcd" />
      <Chip x={300} y={52} width={184} label="kube-scheduler" />
      <Chip x={36} y={94} width={218} label="kube-controller-manager" />
      <Chip x={266} y={94} width={218} label="cloud-controller-manager" />

      <path
        d="M260 154v26M95 206v-26h330v26M260 180v26"
        fill="none"
        stroke="#fcaf16"
        strokeWidth={1.6}
        strokeDasharray="4 4"
      />
      <circle cx={260} cy={154} r={3.5} fill="#fcaf16" />
      {[95, 260, 425].map((cx) => (
        <circle key={cx} cx={cx} cy={206} r={3.5} fill="#fcaf16" />
      ))}

      <Node x={20} name="NODE 1" />
      <Node x={185} name="NODE 2" />
      <Node x={350} name="NODE 3" />
    </svg>
  )
}
