import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  pgEnum,
  jsonb,
  varchar,
  index,
} from "drizzle-orm/pg-core";

/**
 * ENUM: Match Status
 */
export const matchStatusEnum = pgEnum("match_status", [
  "scheduled",
  "live",
  "finished",
]);

/**
 * TABLE: Matches
 */
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),

  sport: varchar("sport", { length: 100 }).notNull(),

  homeTeam: varchar("home_team", { length: 150 }).notNull(),
  awayTeam: varchar("away_team", { length: 150 }).notNull(),

  status: matchStatusEnum("status")
    .notNull()
    .default("scheduled"),

  startTime: timestamp("start_time", { withTimezone: true }),
  endTime: timestamp("end_time", { withTimezone: true }),

  homeScore: integer("home_score")
    .notNull()
    .default(0),

  awayScore: integer("away_score")
    .notNull()
    .default(0),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
},
(table) => ({
  statusIdx: index("matches_status_idx").on(table.status),
  startTimeIdx: index("matches_start_time_idx").on(table.startTime),
}));

/**
 * TABLE: Commentary (Real-time match events)
 */
export const commentary = pgTable("commentary", {
  id: serial("id").primaryKey(),

  matchId: integer("match_id")
    .notNull()
    .references(() => matches.id, { onDelete: "cascade" }),

  minute: integer("minute"), // e.g., 45
  sequence: integer("sequence").notNull(), // ensures ordering in same minute
  period: varchar("period", { length: 50 }), // e.g., "1st Half", "2nd Half"

  eventType: varchar("event_type", { length: 100 }), // goal, foul, substitution, etc.
  actor: varchar("actor", { length: 150 }), // player name
  team: varchar("team", { length: 150 }), // team name

  message: text("message").notNull(),

  metadata: jsonb("metadata"), // flexible structured data

  tags: text("tags").array(), // optional searchable tags

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
},
(table) => ({
  matchIdx: index("commentary_match_id_idx").on(table.matchId),
  sequenceIdx: index("commentary_sequence_idx").on(
    table.matchId,
    table.sequence
  ),
  eventTypeIdx: index("commentary_event_type_idx").on(table.eventType),
}));
