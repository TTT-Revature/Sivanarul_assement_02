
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


db.posts.find(
    { $text: { $search: "mongodb" } },
    { score: { $meta: "textScore" } }
).sort({ score: { $meta: "textScore" } });


//output
// {
//   _id: 1,
//   author: 'u1',
//   text: 'Learning MongoDB aggregation today #mongodb #learning',
//   hashtags: [
//     'mongodb',
//     'learning'
//   ],
//   likes: [
//     'u2',
//     'u3'
//   ],
//   created: ISODate('2026-12-14T09:00:00.000Z'),
//   score: 1
// }


db.posts.find({
    likes: "u3"
});

//output
//  {
//   _id: 1,
//   author: 'u1',
//   text: 'Learning MongoDB aggregation today #mongodb #learning',
//   hashtags: [
//     'mongodb',
//     'learning'
//   ],
//   likes: [
//     'u2',
//     'u3'
//   ],
//   created: ISODate('2026-12-14T09:00:00.000Z')
// }
// {
//   _id: 2,
//   author: 'u2',
//   text: 'Sunset at Marina #chennai #travel',
//   hashtags: [
//     'chennai',
//     'travel'
//   ],
//   likes: [
//     'u1',
//     'u3',
//     'u5'
//   ],
//   created: ISODate('2026-12-14T18:30:00.000Z')
// }
// {
//   _id: 5,
//   author: 'u1',
//   text: 'Weekend trek plans #travel',
//   hashtags: [
//     'travel'
//   ],
//   likes: [
//     'u2',
//     'u4',
//     'u5',
//     'u3'
//   ],
//   created: ISODate('2026-12-16T06:45:00.000Z')
// }



db.posts.find({
    hashtags: { $exists: false }
});


//output
// {
//   _id: 6,
//   author: 'u5',
//   text: 'First post!',
//   likes: [
//     'u1'
//   ],
//   created: ISODate('2026-12-16T10:00:00.000Z')
// }


db.posts.updateOne(
    { _id: 3 },
    { $addToSet: { likes: "u4" } }
);

//output
// {
//   acknowledged: true,
//   insertedId: null,
//   matchedCount: 1,
//   modifiedCount: 1,
//   upsertedCount: 0
// }

db.posts.updateOne(
    { _id: 2 },
    { $pull: { likes: "u2" } }
);


//output
// {
//   acknowledged: true,
//   insertedId: null,
//   matchedCount: 1,
//   modifiedCount: 0,
//   upsertedCount: 0
// }


db.users.updateOne(
    { _id: "u6" },
    { $addToSet: { follows: "u1" } }
);

//output
// {
//   acknowledged: true,
//   insertedId: null,
//   matchedCount: 1,
//   modifiedCount: 1,
//   upsertedCount: 0
// }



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


//OUTPUT
// {
//   user_id: 'u2',
//   handle: '@bala',
//   depth: Long('0')
// }
// {
//   user_id: 'u3',
//   handle: '@chen',
//   depth: Long('0')
// }
// {
//   user_id: 'u1',
//   handle: '@asha',
//   depth: Long('1')
// }
// {
//   user_id: 'u4',
//   handle: '@dev',
//   depth: Long('1')
// }