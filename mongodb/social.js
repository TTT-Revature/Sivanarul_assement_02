// MDB-320 Task 1: Create collections, insert sample data, create text index, and run queries
db.createCollection("users");
db.createCollection("posts");

db.users.insertMany([
    {
        _id: "u1",
        handle: "@asha",
        city: "Chennai",
        follows: ["u2", "u3"]
    },
    {
        _id: "u2",
        handle: "@bala",
        city: "Madurai",
        follows: ["u3", "u4"]
    },
    {
        _id: "u3",
        handle: "@chen",
        city: "Chennai",
        follows: ["u1"]
    },
    {
        _id: "u4",
        handle: "@dev",
        city: "Coimbatore",
        follows: ["u5"]
    },
    {
        _id: "u5",
        handle: "@esha",
        city: "Chennai",
        follows: []
    },
    {
        _id: "u6",
        handle: "@farah",
        city: "Madurai"
    }
]);

db.posts.insertMany([
    {
        _id: 1,
        author: "u1",
        text: "Learning MongoDB aggregation today #mongodb #learning",
        hashtags: ["mongodb", "learning"],
        likes: ["u2", "u3"],
        created: ISODate("2026-12-14T09:00:00Z")
    },
    {
        _id: 2,
        author: "u2",
        text: "Sunset at Marina #chennai #travel",
        hashtags: ["chennai", "travel"],
        likes: ["u1", "u3", "u5"],
        created: ISODate("2026-12-14T18:30:00Z")
    },
    {
        _id: 3,
        author: "u3",
        text: "Graph queries are fun #mongodb",
        hashtags: ["mongodb"],
        likes: [],
        created: ISODate("2026-12-15T07:15:00Z")
    },
    {
        _id: 4,
        author: "u4",
        text: "Filter coffee beats everything #chennai #food",
        hashtags: ["chennai", "food"],
        likes: ["u1"],
        created: ISODate("2026-12-15T08:00:00Z")
    },
    {
        _id: 5,
        author: "u1",
        text: "Weekend trek plans #travel",
        hashtags: ["travel"],
        likes: ["u2", "u4", "u5", "u3"],
        created: ISODate("2026-12-16T06:45:00Z")
    },
    {
        _id: 6,
        author: "u5",
        text: "First post!",
        likes: ["u1"],
        created: ISODate("2026-12-16T10:00:00Z")
    }
]);

db.posts.createIndex({ text: "text" });

// MDB-320 Task 1a: Search posts for 'mongodb'
db.posts.find(
    { $text: { $search: "mongodb" } },
    { score: { $meta: "textScore" } }
).sort({ score: { $meta: "textScore" }, _id: 1 });
// Output:
// [
//   {
//     _id: 1,
//     author: 'u1',
//     text: 'Learning MongoDB aggregation today #mongodb #learning',
//     hashtags: [ 'mongodb', 'learning' ],
//     likes: [ 'u2', 'u3' ],
//     created: ISODate('2026-12-14T09:00:00.000Z'),
//     score: 1
//   },
//   {
//     _id: 3,
//     author: 'u3',
//     text: 'Graph queries are fun #mongodb',
//     hashtags: [ 'mongodb' ],
//     likes: [],
//     created: ISODate('2026-12-15T07:15:00.000Z'),
//     score: 0.625
//   }
// ]

// MDB-320 Task 1b: Find posts liked by u3
db.posts.find({ likes: "u3" }).sort({ _id: 1 });
// Output:
// [
//   {
//     _id: 1,
//     author: 'u1',
//     text: 'Learning MongoDB aggregation today #mongodb #learning',
//     hashtags: [ 'mongodb', 'learning' ],
//     likes: [ 'u2', 'u3' ],
//     created: ISODate('2026-12-14T09:00:00.000Z')
//   },
//   {
//     _id: 2,
//     author: 'u2',
//     text: 'Sunset at Marina #chennai #travel',
//     hashtags: [ 'chennai', 'travel' ],
//     likes: [ 'u1', 'u3', 'u5' ],
//     created: ISODate('2026-12-14T18:30:00.000Z')
//   },
//   {
//     _id: 5,
//     author: 'u1',
//     text: 'Weekend trek plans #travel',
//     hashtags: [ 'travel' ],
//     likes: [ 'u2', 'u4', 'u5', 'u3' ],
//     created: ISODate('2026-12-16T06:45:00.000Z')
//   }
// ]

// MDB-320 Task 1c: Find posts that have no hashtags field
db.posts.find({ hashtags: { $exists: false } }).sort({ _id: 1 });
// Output:
// [
//   {
//     _id: 6,
//     author: 'u5',
//     text: 'First post!',
//     likes: [ 'u1' ],
//     created: ISODate('2026-12-16T10:00:00.000Z')
//   }
// ]


// MDB-320 Task 2: Idempotent like/unlike ($addToSet, $pull) and u6 following u1
db.posts.updateOne(
    { _id: 3 },
    { $addToSet: { likes: "u4" } }
);
// Output: { acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }
// Repeat to verify idempotency
db.posts.updateOne(
    { _id: 3 },
    { $addToSet: { likes: "u4" } }
);
// Output: { acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 0, upsertedCount: 0 }

db.posts.updateOne(
    { _id: 2 },
    { $pull: { likes: "u2" } }
);
// Output: { acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 0, upsertedCount: 0 }
// Repeat to verify idempotency
db.posts.updateOne(
    { _id: 2 },
    { $pull: { likes: "u2" } }
);
// Output: { acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 0, upsertedCount: 0 }

db.users.updateOne(
    { _id: "u6" },
    { $addToSet: { follows: "u1" } }
);
// Output: { acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }


// MDB-320 Task 3a: Everyone u1 can reach within 2 hops with depth
db.users.aggregate([
    { $match: { _id: "u1" } },
    {
        $graphLookup: {
            from: "users",
            startWith: "$follows",
            connectFromField: "follows",
            connectToField: "_id",
            as: "reachable",
            maxDepth: 1,
            depthField: "depth"
        }
    },
    { $unwind: "$reachable" },
    {
        $project: {
            _id: 0,
            user_id: "$reachable._id",
            handle: "$reachable.handle",
            depth: "$reachable.depth"
        }
    },
    { $sort: { depth: 1, user_id: 1 } }
]);
// Output:
// [
//   { user_id: 'u2', handle: '@bala', depth: Long('0') },
//   { user_id: 'u3', handle: '@chen', depth: Long('0') },
//   { user_id: 'u1', handle: '@asha', depth: Long('1') },
//   { user_id: 'u4', handle: '@dev', depth: Long('1') }
// ]

// MDB-320 Task 3b: Friend suggestions at depth 1 not already followed by u1, excluding u1
db.users.aggregate([
    { $match: { _id: "u1" } },
    {
        $graphLookup: {
            from: "users",
            startWith: "$follows",
            connectFromField: "follows",
            connectToField: "_id",
            as: "reachable",
            maxDepth: 1,
            depthField: "depth"
        }
    },
    { $unwind: "$reachable" },
    {
        $match: {
            "reachable.depth": 1,
            $expr: {
                $and: [
                    { $ne: ["$reachable._id", "$_id"] },
                    { $not: { $in: ["$reachable._id", { $ifNull: ["$follows", []] }] } }
                ]
            }
        }
    },
    {
        $project: {
            _id: 0,
            user_id: "$reachable._id",
            handle: "$reachable.handle",
            city: "$reachable.city",
            depth: "$reachable.depth"
        }
    },
    { $sort: { user_id: 1 } }
]);
// Output:
// [
//   { user_id: 'u4', handle: '@dev', city: 'Coimbatore', depth: Long('1') }
// ]


// MDB-320 Task 4: Trending hashtags in the 48 hours before 2026-12-16T12:00:00Z (top 3)
db.posts.aggregate([
    {
        $match: {
            created: {
                $gte: ISODate("2026-12-14T12:00:00Z"),
                $lte: ISODate("2026-12-16T12:00:00Z")
            },
            hashtags: { $exists: true, $ne: [] }
        }
    },
    { $unwind: "$hashtags" },
    {
        $group: {
            _id: "$hashtags",
            post_count: { $sum: 1 },
            total_likes: { $sum: { $size: { $ifNull: ["$likes", []] } } }
        }
    },
    {
        $project: {
            _id: 0,
            hashtag: "$_id",
            post_count: 1,
            total_likes: 1
        }
    },
    { $sort: { post_count: -1, total_likes: -1, hashtag: 1 } },
    { $limit: 3 }
]);
// Output:
// [
//   { post_count: 2, total_likes: 7, hashtag: 'travel' },
//   { post_count: 2, total_likes: 4, hashtag: 'chennai' },
//   { post_count: 1, total_likes: 1, hashtag: 'food' }
// ]


// MDB-320 Task 5: Personalised feed for u1 using $lookup with let and pipeline (reading u1's follows dynamically)
db.users.aggregate([
    { $match: { _id: "u1" } },
    {
        $lookup: {
            from: "posts",
            let: {
                followedUsers: { $ifNull: ["$follows", []] },
                me: "$_id"
            },
            pipeline: [
                {
                    $match: {
                        $expr: { $in: ["$author", "$$followedUsers"] }
                    }
                },
                {
                    $addFields: {
                        like_count: { $size: { $ifNull: ["$likes", []] } },
                        liked_by_me: { $in: ["$$me", { $ifNull: ["$likes", []] }] }
                    }
                },
                { $sort: { created: -1 } },
                {
                    $project: {
                        _id: 1,
                        author: 1,
                        text: 1,
                        hashtags: 1,
                        created: 1,
                        like_count: 1,
                        liked_by_me: 1
                    }
                }
            ],
            as: "feed"
        }
    },
    { $unwind: "$feed" },
    { $replaceRoot: { newRoot: "$feed" } }
]);
// Output:
// [
//   {
//     _id: 3,
//     author: 'u3',
//     text: 'Graph queries are fun #mongodb',
//     hashtags: [ 'mongodb' ],
//     created: ISODate('2026-12-15T07:15:00.000Z'),
//     like_count: 1,
//     liked_by_me: false
//   },
//   {
//     _id: 2,
//     author: 'u2',
//     text: 'Sunset at Marina #chennai #travel',
//     hashtags: [ 'chennai', 'travel' ],
//     created: ISODate('2026-12-14T18:30:00.000Z'),
//     like_count: 3,
//     liked_by_me: true
//   }
// ]
