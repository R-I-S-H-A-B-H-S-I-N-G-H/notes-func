const mongoose=  require("mongoose");
const { getShortId } = require("../utils/uuid");

const chatSchema = new mongoose.Schema({
    shortId: {
        type: String,
        unique: true,
        default: () => `note-${getShortId()}`,
    },

    userId: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    title: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
});

const Note = mongoose.model("note", chatSchema);
module.exports = Note;
