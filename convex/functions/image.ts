import { R2 } from "@convex-dev/r2";
import { v } from "convex/values";
import { components, internal } from "../_generated/api";
import {
	action,
	internalMutation,
	mutation,
	query,
} from "../_generated/server";
import schema from "../schema";
import { requireAuth } from "./auth";
import type { R2Callbacks } from "@convex-dev/r2";
import type { DataModel } from "../_generated/dataModel";

export const r2 = new R2(components.r2);
const callbacks: R2Callbacks = internal.functions.image;

const { ...imageCreateValidatorFields } = schema.tables.image.validator.fields;

const _imageCreateValidator = v.object(imageCreateValidatorFields);
const imageUpdateValidator = v.object({
	_id: v.id("image"),
	_creationTime: v.number(),
	...schema.tables.image.validator.fields,
});

const imageValidator = v.object({
	_id: v.id("image"),
	_creationTime: v.number(),
	...schema.tables.image.validator.fields,
});

export const {
	generateUploadUrl,
	syncMetadata,

	// These aren't used in the example, but can be exported this way to utilize
	// the permission check callbacks.
	getMetadata,
	listMetadata,
	deleteObject,
	onSyncMetadata,
} = r2.clientApi<DataModel>({
	// The checkUpload callback is used for both `generateUploadUrl` and
	// `syncMetadata`.
	// In any of these checks, throw an error to reject the request.
	checkUpload: async (ctx, _bucket) => {
		await requireAuth(ctx);
	},
	checkReadKey: async (_ctx, _bucket, _key) => {
		// const user = await userFromAuth(ctx);
		// ...validate that the user can read this key
	},
	checkReadBucket: async (_ctx, _bucket) => {
		// const user = await userFromAuth(ctx);
		// ...validate that the user can read this bucket
	},
	checkDelete: async (_ctx, _bucket, _key) => {
		// const user = await userFromAuth(ctx);
		// ...validate that the user can delete this key
	},
	onUpload: async (ctx, bucket, key) => {
		// ...do something with the key
		// This technically runs in the `syncMetadata` mutation, as the upload
		// is performed from the client side. Will run if using the `useUploadFile`
		// hook, or if `syncMetadata` function is called directly. Runs after the
		// `checkUpload` callback.
		//
		// Note: If you want to associate the newly uploaded file with some other
		// data, like a message, useUploadFile returns the key in the client so you
		// can do it there.
		await ctx.db.insert("image", {
			bucket,
			key,
		});
	},
	// onDelete: async (ctx, bucket, key) => {
	//   // Delete related data from your database, etc.
	//   // Runs after the `checkDelete` callback.
	//   // Alternatively, you could have your own `deleteImage` mutation that calls
	//   // the r2 component's `deleteObject` function.
	//   const image = await ctx.db
	//     .query("image")
	//     .withIndex("bucket_key", (q) => q.eq("bucket", bucket).eq("key", key))
	//     .unique();
	//   if (image) {
	//     await ctx.db.delete(image._id);
	//   }
	// },
	onSyncMetadata: async (ctx, args) => {
		console.log("onSyncMetadata", args);
		const metadata = await r2.getMetadata(ctx, args.key);
		console.log("metadata", metadata);
	},
	callbacks,
});

export const listImages = query({
	args: {},
	handler: async (ctx) => {
		const images = await ctx.db.query("image").collect();
		return Promise.all(
			images.map(async (image) => ({
				...image,
				url: await r2.getUrl(image.key),
			})),
		);
	},
});

export const getByKey = query({
	args: {
		key: v.string(),
	},
	returns: v.union(imageValidator, v.null()),
	handler: async (ctx, args) => {
		const image = await ctx.db
			.query("image")
			.withIndex("byKey", (q) => q.eq("key", args.key))
			.unique();
		return image;
	},
});

export const update = mutation({
	args: {
		image: imageUpdateValidator,
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		await requireAuth(ctx);
		const { _id, _creationTime, ...updates } = args.image;
		const image = await ctx.db.get("image", _id);
		if (!image) {
			throw new Error("Image not found");
		}

		await ctx.db.patch("image", _id, {
			...updates,
		});

		// Auto-update place.lastVisitedAt from image.dateTime if newer
		if (
			typeof updates.dateTime === "number" &&
			updates.location?.imageType === "place"
		) {
			const place = await ctx.db.get("place", updates.location.locationId);
			if (place) {
				const shouldUpdate =
					place.lastVisitedAt === undefined ||
					updates.dateTime > place.lastVisitedAt;
				if (shouldUpdate) {
					await ctx.db.patch("place", place._id, {
						lastVisitedAt: updates.dateTime,
					});
				}
			}
		}

		return null;
	},
});

export const insertImage = internalMutation({
	args: {
		key: v.string(),
	},
	handler: async (ctx, args) => {
		await ctx.db.insert("image", { key: args.key, bucket: r2.config.bucket });
	},
});

/**
 * Get all images for a specific place.
 */
export const getByPlace = query({
	args: {
		placeId: v.id("place"),
	},
	handler: async (ctx, args) => {
		const images = await ctx.db
			.query("image")
			.withIndex("byImageType_byLocationId", (q) =>
				q
					.eq("location.imageType", "place")
					.eq("location.locationId", args.placeId),
			)
			.collect();

		return Promise.all(
			images.map(async (image) => ({
				...image,
				url: await r2.getUrl(image.key),
			})),
		);
	},
});

/**
 * Get all images for a specific city.
 */
export const getByCity = query({
	args: {
		cityId: v.id("city"),
	},
	handler: async (ctx, args) => {
		const images = await ctx.db
			.query("image")
			.withIndex("byImageType_byLocationId", (q) =>
				q
					.eq("location.imageType", "city")
					.eq("location.locationId", args.cityId),
			)
			.collect();

		return Promise.all(
			images.map(async (image) => ({
				...image,
				url: await r2.getUrl(image.key),
			})),
		);
	},
});

/**
 * Get all images for a specific concert.
 */
export const getByConcert = query({
	args: {
		concertId: v.id("concert"),
	},
	handler: async (ctx, args) => {
		const images = await ctx.db
			.query("image")
			.withIndex("byImageType_byLocationId", (q) =>
				q
					.eq("location.imageType", "concert")
					.eq("location.locationId", args.concertId),
			)
			.collect();

		return Promise.all(
			images.map(async (image) => ({
				...image,
				url: await r2.getUrl(image.key),
			})),
		);
	},
});

/**
 * Get a single image by ID with its URL.
 */
export const getOne = query({
	args: {
		id: v.id("image"),
	},
	handler: async (ctx, args) => {
		const image = await ctx.db.get("image", args.id);
		if (!image) {
			return null;
		}
		return {
			...image,
			url: await r2.getUrl(image.key),
		};
	},
});

/**
 * Get all featured images with their URLs.
 */
export const getFeatured = query({
	args: {},
	handler: async (ctx) => {
		const images = await ctx.db
			.query("image")
			.withIndex("byFeatured", (q) => q.eq("featured", true))
			.collect();

		return Promise.all(
			images.map(async (image) => ({
				...image,
				url: await r2.getUrl(image.key),
			})),
		);
	},
});

/**
 * Delete an image by ID.
 */
export const remove = mutation({
	args: {
		id: v.id("image"),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		await requireAuth(ctx);
		const image = await ctx.db.get("image", args.id);
		if (!image) {
			throw new Error("Image not found");
		}
		await ctx.db.delete("image", args.id);
		return null;
	},
});

// Insert an image server side (the insertImage mutation is just an example use
// case, not required). When running the example app, you can run `npx convex run
// example:store` (or run it in the dashboard) to insert an image this way.
export const generateAndStoreRandomImage = action({
	args: {},
	handler: async (ctx) => {
		// Download a random image from picsum.photos
		const url = "https://picsum.photos/200/300";
		const response = await fetch(url);
		const blob = await response.blob();
		// This function call is the only required part, it uploads the blob to R2,
		// syncs the metadata, and returns the key.
		const key = await r2.store(ctx, blob);

		await ctx.runMutation(internal.functions.image.insertImage, { key });
	},
});
