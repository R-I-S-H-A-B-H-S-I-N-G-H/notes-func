const Note = require("../models/note");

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


module.exports = { getNotesByNotesId, getById, getList };