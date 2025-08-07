const Note = require("../models/note");
const { upsertText, queryText } = require("./pineconeService");

async function upsertNote(id, content, title, userId) {
    const note = await Note.findOne({ shortId: id, userId });

    if (!note) {
        const note = await Note.create({
            content,
            title,
            userId,
        });
        await upsertText(note.shortId, content, { userId, userId });
        return note;
    }

    await upsertText(id, content, { userId, userId });
    note.content = content;
    note.title = title;
    note.updatedAt = Date.now();
    await note.save();
    return note;
}

async function searchNotes(keyword, userId) {
    const res = await queryText(keyword, 5, { userId: userId });
    const ids = res.matches.map((ele) => ele.id);
    return getNotesByNotesId(ids, userId);
}

function getNotesByNotesId(notesId = [], userId) {
    if (!notesId.length) return Promise.resolve([]);
    return Note.find(
        { shortId: { $in: notesId }, userId: userId },
        { content: 0 }
    );
}

function getById(id, userId) {
    return Note.findOne({ shortId: id, userId: userId });
}

function getList(userId) {
    return Note.find({ userId: userId }, { content: 0 })
        .sort({ createdAt: -1 })
        .limit(10);
}

module.exports = {
    getNotesByNotesId,
    getById,
    getList,
    upsertNote,
    searchNotes,
};