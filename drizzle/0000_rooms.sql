CREATE TABLE anglers (
 room TEXT NOT NULL, seat INTEGER NOT NULL CHECK(seat BETWEEN 1 AND 4),
 token TEXT NOT NULL, name TEXT NOT NULL, state TEXT NOT NULL, seen INTEGER NOT NULL,
 PRIMARY KEY(room,seat)
);
--> statement-breakpoint
CREATE INDEX anglers_seen ON anglers(seen);
