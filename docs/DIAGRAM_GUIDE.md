# Diagram guide

Diagrams in lessons are data. You write a JSON file with boxes and lines, and the site draws it as an SVG in the site style, for light and dark theme and for both languages.

One file serves both languages, so the layout is always the same in English and Vietnamese.

## Add a diagram

1. Create `<lesson>/diagrams/<name>.json`. The name is short, English, and says what the diagram shows, for example `rolling-update`.
2. Use it in `en.mdx` and `vi.mdx` at the same place:

   ```mdx
   <Diagram name="rolling-update" />
   ```

3. Look at it in both languages and both themes:

   ```bash
   npm run diagrams:preview content/kubernetes/modules/03-workloads
   ```

   The command prints the path of an HTML file. Open it in your browser.

4. Run `npm run validate`. It reports text that does not fit, boxes that overlap, lines that run through a box, and labels that cover something.

Good models: `component-connections.json` and `request-path.json` in the lesson `03-control-plane-components`, and `apply-flow.json` in `02-cluster-architecture`.

## Common fields

| Field | Meaning |
| --- | --- |
| `type` | `flow` or `sequence` |
| `title` | Caption under the diagram, in both languages |
| `description` | One or two sentences with the content of the diagram, for readers who cannot see it |

Every text is a string when it is the same in both languages, or `{ "en": "...", "vi": "..." }`.

## Flow

A flow has a `width` (400 to 800), a `height`, and lists of `zones`, `nodes`, and `edges`. Positions are pixels from the top left corner, in steps of 4.

```json
{
  "type": "flow",
  "title": { "en": "A Service sends traffic to its Pods", "vi": "Service gửi traffic tới các Pod" },
  "description": {
    "en": "A client calls the Service, which sends the request to one of two Pods.",
    "vi": "Client gọi Service, Service gửi request tới một trong hai Pod."
  },
  "width": 640,
  "height": 200,
  "nodes": [
    { "id": "client", "kind": "input", "x": 16, "y": 72, "width": 144, "label": "Client" },
    { "id": "service", "kind": "focal", "x": 240, "y": 72, "label": "Service web", "detail": "`10.96.0.20`" },
    { "id": "pod-1", "x": 480, "y": 24, "width": 144, "label": "Pod web-1" },
    { "id": "pod-2", "x": 480, "y": 120, "width": 144, "label": "Pod web-2" }
  ],
  "edges": [
    { "from": "client.right", "to": "service.left" },
    { "from": "service.right:0.3", "to": "pod-1.left" },
    { "from": "service.right:0.7", "to": "pod-2.left" }
  ]
}
```

### Nodes

| Field | Meaning |
| --- | --- |
| `id` | Name for edges |
| `kind` | See the table below, default `step` |
| `x`, `y`, `width`, `height` | Position and size, default size 160 x 56 |
| `label` | Name, bold |
| `detail` | Second line. Text inside backticks is shown in the code font |

| Kind | Use |
| --- | --- |
| `step` | Component, object, or step |
| `focal` | The subject of the diagram, at most two |
| `store` | Data at rest: etcd, volume, Secret, registry |
| `input` | Who or what starts the flow |
| `external` | Outside the cluster or the topic |
| `optional` | Not always there |
| `security` | A check or a protected part |
| `decision` | A question with branches, connect it at the four tips |
| `start`, `end` | First and last point of a life cycle |

### Zones

A zone groups nodes, for example a node, a namespace, or the control plane. `kind` is `zone` (filled) or `boundary` (dashed line). Leave 32 px between the top of a zone with a label and its first node.

### Edges

| Field | Meaning |
| --- | --- |
| `from`, `to` | A side of a node: `web.right`, or a point on the side: `web.right:0.3` |
| `style` | `solid`, `dashed` (optional or asynchronous), or `focal` (the main path) |
| `arrow` | `end`, `both`, or `none` |
| `via` | Points for your own route: `[[320, 40]]` |
| `label` | One to four words |
| `labelSide`, `labelAt`, `labelWidth` | Move the label or change its width |

Lines use right angles and round corners. When two lines cross, one of them gets a small bridge.

## Sequence

A sequence has two to six `actors` and a list of `steps`. The layout is automatic.

```json
{
  "actors": [
    { "id": "kubelet", "label": "kubelet" },
    { "id": "api", "kind": "focal", "label": "kube-apiserver" }
  ],
  "steps": [
    { "from": "kubelet", "to": "api", "label": { "en": "renew the Lease", "vi": "gia hạn Lease" } },
    { "over": ["api"], "note": { "en": "No Lease for 50 seconds", "vi": "Không có Lease trong 50 giây" } },
    {
      "frame": "loop",
      "label": { "en": "every 10 seconds", "vi": "mỗi 10 giây" },
      "steps": [{ "from": "kubelet", "to": "api", "label": { "en": "renew", "vi": "gia hạn" } }]
    }
  ]
}
```

A message has a `style`: `call`, `return`, `async`, or `focal`. A frame is `loop`, `opt`, or `alt`. An `alt` frame can have a second part in `otherwise`.

## Composition

- One idea for each diagram. Remove every box and label that does not help.
- At most about 9 boxes and 12 lines. Draw two diagrams if you need more.
- One reading direction, left to right or top to bottom. The main path is straight.
- Equal things have equal size and stand in one row or column.
- At most two `focal` nodes.
- Narrow diagrams are easier to read on a phone than wide ones.
