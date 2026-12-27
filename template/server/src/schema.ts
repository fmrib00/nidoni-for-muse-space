// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Everything the user has put in the room. Nothing is ever deleted: gone = 1 hides it. */
export const items = sqliteTable("room_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull().default(""),
  title: text("title").notNull().default(""),
  note: text("note").notNull().default(""),
  /** wall 照片墙, board 便签墙, box 待办盒子 */
  to: text("place").notNull(),
  /** "", "YYYY-MM-DD" or "YYYY-MM-DD HH:MM", in the user's own time */
  due: text("due").notNull().default(""),
  url: text("url").notNull().default(""),
  done: integer("done").notNull().default(0),
  help: text("help").notNull().default(""),
  /** When the butler took the job (ms), 0 when it is not working on it */
  busyAt: integer("busy_at").notNull().default(0),
  gone: integer("gone").notNull().default(0),
  at: text("at").notNull(),
});

export const photos = sqliteTable("room_photos", { id: integer("id").primaryKey(), src: text("src").notNull() });

/** Names, style, layout, pet, reading places, explanations. One row each. */
export const facts = sqliteTable("room_facts", { key: text("key").primaryKey(), value: text("value").notNull() });

/** What the butler has done, newest last. */
export const log = sqliteTable("room_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  at: text("at").notNull(),
});
