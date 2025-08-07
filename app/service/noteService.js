const Note = require("../models/note");

async function upsertNote(id, content, title, userId) {
    const note = await Note.findOne({ shortId: id, userId });

    if (!note) {
        return Note.create({
            content,
            title,
            userId,
        });
    }

    note.content = content;
    note.title = title;
    note.updatedAt = Date.now();
    await note.save();
    return note;
}

function getNotesByNotesId(notesId = [], userId) {
    if (!notesId.length) return Promise.resolve([]);
    return Note.find({ shortId: { $in: notesId }, userId: userId });
}

function getById(id, userId) {
    return Note.findOne({ shortId: id, userId: userId });
}

function getList(userId) {
    return Note.find({ userId: userId }).sort({ createdAt: -1 }).limit(10);
}

module.exports = { getNotesByNotesId, getById, getList, upsertNote };