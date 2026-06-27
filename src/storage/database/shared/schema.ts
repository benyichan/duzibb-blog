import { pgTable, serial, timestamp, index, unique, varchar, text, boolean, integer, foreignKey, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const posts = pgTable("posts", {
	id: varchar({ length: 36 }).default(sql`(gen_random_uuid())::character varying(36)`).primaryKey().notNull(),
	title: varchar({ length: 255 }).notNull(),
	slug: varchar({ length: 255 }).notNull(),
	excerpt: text(),
	content: text().notNull(),
	dateModified: timestamp("date_modified", { withTimezone: true, mode: 'string' }),
	coverImage: text("cover_image"),
	featured: boolean().default(false).notNull(),
	published: boolean().default(true).notNull(),
	viewCount: integer("view_count").default(0),
	likeCount: integer("like_count").default(0),
	shortId: integer("short_id").unique(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("idx_posts_created_at").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	index("idx_posts_featured").using("btree", table.featured.asc().nullsLast().op("bool_ops")),
	index("idx_posts_slug").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	unique("posts_slug_key").on(table.slug),
]);

export const tags = pgTable("tags", {
	id: varchar({ length: 36 }).default(sql`(gen_random_uuid())::character varying(36)`).primaryKey().notNull(),
	name: varchar({ length: 100 }).notNull(),
	slug: varchar({ length: 100 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_tags_slug").using("btree", table.slug.asc().nullsLast().op("text_ops")),
	unique("tags_name_key").on(table.name),
	unique("tags_slug_key").on(table.slug),
]);

export const postTags = pgTable("post_tags", {
	postId: varchar("post_id", { length: 36 }).notNull(),
	tagId: varchar("tag_id", { length: 36 }).notNull(),
}, (table) => [
	index("idx_post_tags_post_id").using("btree", table.postId.asc().nullsLast().op("text_ops")),
	index("idx_post_tags_tag_id").using("btree", table.tagId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.postId],
			foreignColumns: [posts.id],
			name: "post_tags_post_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tagId],
			foreignColumns: [tags.id],
			name: "post_tags_tag_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.postId, table.tagId], name: "post_tags_pkey"}),
]);
