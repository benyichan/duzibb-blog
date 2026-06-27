import { relations } from "drizzle-orm/relations";
import { posts, postTags, tags } from "./schema";

export const postTagsRelations = relations(postTags, ({one}) => ({
	post: one(posts, {
		fields: [postTags.postId],
		references: [posts.id]
	}),
	tag: one(tags, {
		fields: [postTags.tagId],
		references: [tags.id]
	}),
}));

export const postsRelations = relations(posts, ({many}) => ({
	postTags: many(postTags),
}));

export const tagsRelations = relations(tags, ({many}) => ({
	postTags: many(postTags),
}));