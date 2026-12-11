CREATE INDEX `sessions_expires_at_idx` ON `sessions` (`expires_at`);
--> statement-breakpoint
CREATE INDEX `tasks_owner_status_idx` ON `tasks` (`owner_id`, `status`);
--> statement-breakpoint
CREATE INDEX `tasks_owner_due_date_idx` ON `tasks` (`owner_id`, `due_date`);
--> statement-breakpoint
CREATE TRIGGER `tasks_owner_required_insert`
BEFORE INSERT ON `tasks`
WHEN NEW.`owner_id` IS NULL
BEGIN
	SELECT RAISE(ABORT, 'owner_id is required');
END;
--> statement-breakpoint
CREATE TRIGGER `tasks_owner_required_update`
BEFORE UPDATE OF `owner_id` ON `tasks`
WHEN NEW.`owner_id` IS NULL
BEGIN
	SELECT RAISE(ABORT, 'owner_id is required');
END;
