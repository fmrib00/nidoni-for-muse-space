CREATE TABLE `room_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`text` text DEFAULT '' NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`place` text NOT NULL,
	`due` text DEFAULT '' NOT NULL,
	`url` text DEFAULT '' NOT NULL,
	`done` integer DEFAULT 0 NOT NULL,
	`help` text DEFAULT '' NOT NULL,
	`busy_at` integer DEFAULT 0 NOT NULL,
	`gone` integer DEFAULT 0 NOT NULL,
	`at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `room_photos` (
	`id` integer PRIMARY KEY NOT NULL,
	`src` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `room_facts` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `room_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`text` text NOT NULL,
	`at` text NOT NULL
);
