CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'todo' NOT NULL,
	`due_date` text,
	`created_at` integer DEFAULT '"2026-12-11T04:22:44.823Z"',
	`updated_at` integer DEFAULT '"2026-12-11T04:22:44.823Z"'
);
