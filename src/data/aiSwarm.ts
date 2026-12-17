/**
 * Demo architectures for the agent-swarm finale on /ai. Each project lays its
 * systems into the same five zones of a 1000×600 canvas; agent cursors build
 * the nodes zone by zone, one node breaks and gets debugged, then it ships.
 * Node labels and zoom-in details are tech names / code identifiers, so they
 * stay untranslated; zone kinds, project names and cursor tasks are translated
 * under `AiPage.swarm`.
 */

export const SWARM_W = 1000;
export const SWARM_H = 600;

export type ZoneKind = "frontend" | "services" | "messaging" | "data" | "edge";
export type SwarmTask =
  | "ui"
  | "api"
  | "queue"
  | "schema"
  | "infra"
  | "tests"
  | "review"
  | "debug"
  | "fix"
  | "deploy"
  | "profile"
  | "docs"
  | "monitor";

export interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Node centres inside this zone, filled in order. */
  slots: [number, number][];
}

export const ZONES: Zone[] = [
  { x: 30, y: 40, w: 260, h: 250, slots: [[160, 115], [160, 220]] },
  { x: 340, y: 40, w: 320, h: 330, slots: [[500, 105], [420, 210], [580, 210], [500, 310]] },
  { x: 710, y: 40, w: 260, h: 250, slots: [[840, 115], [840, 220]] },
  { x: 340, y: 420, w: 630, h: 150, slots: [[450, 500], [655, 500], [860, 500]] },
  { x: 30, y: 420, w: 260, h: 150, slots: [[160, 500]] },
];

export interface SwarmNodeDef {
  id: string;
  label: string;
  details: string[];
}

export interface SwarmProject {
  id: "marketplace" | "parking" | "edtech" | "adtech";
  /** Zone kind for each of the five zones, in ZONES order. */
  kinds: [ZoneKind, ZoneKind, ZoneKind, ZoneKind, ZoneKind];
  /** Nodes per zone, in ZONES order. */
  zones: SwarmNodeDef[][];
  edges: [string, string][];
  bug: string;
}

export const SWARM_PROJECTS: SwarmProject[] = [
  {
    id: "marketplace",
    kinds: ["frontend", "services", "messaging", "data", "edge"],
    zones: [
      [
        { id: "web", label: "Next.js store", details: ["/catalog", "/cart", "SSR + ISR"] },
        { id: "mobile", label: "React Native", details: ["iOS · Android", "offline cart"] },
      ],
      [
        { id: "gateway", label: "API gateway", details: ["rate limit", "JWT", "/v2/*"] },
        { id: "search", label: "Search · Go", details: ["GET /search", "facets", "p95 40ms"] },
        { id: "orders", label: "Orders · Go", details: ["POST /orders", "idempotency key"] },
        { id: "auth", label: "Auth", details: ["OAuth2", "sessions"] },
      ],
      [
        { id: "kafka", label: "Kafka", details: ["orders.created", "stock.changed"] },
        { id: "indexer", label: "Indexer", details: ["consumer ×6", "bulk 500"] },
      ],
      [
        { id: "pg", label: "Postgres", details: ["orders", "users", "replica ×2"] },
        { id: "es", label: "Elasticsearch", details: ["idx_products", "200M docs"] },
        { id: "redis", label: "Redis", details: ["facet cache", "TTL 60s"] },
      ],
      [{ id: "cdn", label: "CDN", details: ["images", "static"] }],
    ],
    edges: [
      ["cdn", "web"],
      ["web", "gateway"],
      ["mobile", "gateway"],
      ["gateway", "search"],
      ["gateway", "orders"],
      ["gateway", "auth"],
      ["orders", "kafka"],
      ["kafka", "indexer"],
      ["indexer", "es"],
      ["search", "es"],
      ["search", "redis"],
      ["orders", "pg"],
      ["auth", "pg"],
    ],
    bug: "search",
  },
  {
    id: "parking",
    kinds: ["edge", "services", "messaging", "data", "frontend"],
    zones: [
      [
        { id: "sensors", label: "Sensors · C", details: ["ultrasonic", "fw 3.2"] },
        { id: "camera", label: "Camera · CV", details: ["plate OCR", "on-device"] },
      ],
      [
        { id: "ingest", label: "Ingest · Go", details: ["MQTT → Kafka", "dedupe"] },
        { id: "occupancy", label: "Occupancy", details: ["per level", "1s window"] },
        { id: "routing", label: "Routing", details: ["nearest free", "A*"] },
        { id: "api", label: "Public API", details: ["GET /levels", "WebSocket"] },
      ],
      [
        { id: "mqtt", label: "MQTT broker", details: ["QoS 1", "garage/+/spot/+"] },
        { id: "kafka", label: "Kafka", details: ["spot.events", "7d retention"] },
      ],
      [
        { id: "tsdb", label: "TimescaleDB", details: ["spot_events", "hypertable"] },
        { id: "pg", label: "Postgres", details: ["garages", "spots"] },
        { id: "redis", label: "Redis", details: ["live map", "pub/sub"] },
      ],
      [{ id: "dashboard", label: "Dashboard", details: ["live levels", "alerts"] }],
    ],
    edges: [
      ["sensors", "mqtt"],
      ["camera", "mqtt"],
      ["mqtt", "ingest"],
      ["ingest", "kafka"],
      ["kafka", "occupancy"],
      ["occupancy", "tsdb"],
      ["occupancy", "redis"],
      ["routing", "redis"],
      ["api", "routing"],
      ["api", "pg"],
      ["dashboard", "api"],
    ],
    bug: "ingest",
  },
  {
    id: "edtech",
    kinds: ["frontend", "services", "messaging", "data", "edge"],
    zones: [
      [
        { id: "web", label: "Web · React", details: ["lessons", "homework"] },
        { id: "mobile", label: "Mobile app", details: ["offline", "push"] },
      ],
      [
        { id: "bff", label: "BFF", details: ["GraphQL", "auth"] },
        { id: "courses", label: "Courses · Java", details: ["POST /answers", "grading"] },
        { id: "tutor", label: "AI tutor · LLM", details: ["RAG", "hints"] },
        { id: "billing", label: "Billing", details: ["Stripe", "invoices"] },
      ],
      [
        { id: "rabbit", label: "RabbitMQ", details: ["homework.checked", "DLQ"] },
        { id: "workers", label: "Workers", details: ["transcode", "notify"] },
      ],
      [
        { id: "pg", label: "Postgres", details: ["courses", "answers"] },
        { id: "s3", label: "S3 · media", details: ["videos", "uploads"] },
        { id: "qdrant", label: "Qdrant", details: ["lesson chunks", "embeddings"] },
      ],
      [{ id: "video", label: "Video CDN", details: ["HLS", "signed URLs"] }],
    ],
    edges: [
      ["web", "bff"],
      ["mobile", "bff"],
      ["bff", "courses"],
      ["bff", "tutor"],
      ["bff", "billing"],
      ["courses", "pg"],
      ["billing", "pg"],
      ["tutor", "qdrant"],
      ["courses", "rabbit"],
      ["rabbit", "workers"],
      ["workers", "s3"],
      ["video", "web"],
    ],
    bug: "courses",
  },
  {
    id: "adtech",
    kinds: ["frontend", "services", "messaging", "data", "edge"],
    zones: [
      [
        { id: "console", label: "Ad console", details: ["campaigns", "budgets"] },
        { id: "sdk", label: "SDK · JS", details: ["slots", "consent"] },
      ],
      [
        { id: "bidder", label: "Bidder · Go", details: ["OpenRTB", "p99 < 50ms"] },
        { id: "pacing", label: "Pacing", details: ["budget curve", "per hour"] },
        { id: "fraud", label: "Fraud filter", details: ["IP rules", "bot score"] },
        { id: "reporting", label: "Reporting", details: ["GET /stats", "CSV"] },
      ],
      [
        { id: "kafka", label: "Kafka", details: ["bids", "impressions"] },
        { id: "stream", label: "Stream jobs", details: ["Flink", "1m tumbling"] },
      ],
      [
        { id: "clickhouse", label: "ClickHouse", details: ["events", "MVs"] },
        { id: "pg", label: "Postgres", details: ["campaigns", "advertisers"] },
        { id: "redis", label: "Redis", details: ["frequency caps"] },
      ],
      [{ id: "lb", label: "Load balancer", details: ["L7", "geo"] }],
    ],
    edges: [
      ["sdk", "lb"],
      ["lb", "bidder"],
      ["bidder", "redis"],
      ["bidder", "pacing"],
      ["bidder", "fraud"],
      ["bidder", "kafka"],
      ["kafka", "stream"],
      ["stream", "clickhouse"],
      ["reporting", "clickhouse"],
      ["console", "reporting"],
      ["pacing", "pg"],
    ],
    bug: "bidder",
  },
];

/** Build-phase task per zone kind. */
export const BUILD_TASK: Record<ZoneKind, SwarmTask> = {
  frontend: "ui",
  services: "api",
  messaging: "queue",
  data: "schema",
  edge: "infra",
};

// Script, in ticks: nodes appear over 0..BUILD_TICKS-1, the bug shows up at
// BUG_AT, is fixed at FIX_AT, everything ships at SHIP_AT, then it holds.
export const BUILD_TICKS = 6;
export const BUG_AT = 6;
export const FIX_AT = 8;
export const SHIP_AT = 9;
export const SWARM_LENGTH = 13;
export const CURSOR_COUNT = 4;
