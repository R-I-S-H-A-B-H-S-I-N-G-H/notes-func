// // utils/generateFeed.js
// const { Feed } = require("feed");

// function generateFeed({ title, description, link, items }) {
//     const feed = new Feed({
//         title,
//         description,
//         id: link,
//         link,
//         updated: new Date(),
//     });

//     items.forEach((item, i) => {
//         feed.addItem({
//             title: item.title || `Section ${i + 1}`,
//             id: item.link || `${link}#item-${i}`,
//             link: item.link || `${link}#item-${i}`,
//             description: item.content || "",
//             date: new Date(),
//         });
//     });

//     return {
//         rss: feed.rss2(),
//         atom: feed.atom1(),
//         json: feed.json1(),
//     };
// }

// module.exports = { generateFeed };
