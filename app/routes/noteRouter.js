const { Hono } = require("hono");
const Note  = require("../models/note");
const {
    getById,
    getList,
    upsertNote,
    searchNotes,
} = require("../service/noteService");

const noteRoute = new Hono();

noteRoute.post("/", async (c) => {
    const id = c.req.param("id");
    if (!id) {
        return c.json({ msg: "id is required" }, 400);
    }
    const body = await c.req.json();
    const noteId = body.shortId;
    const content = body.content;
    const title = body.title;

    const note = await upsertNote(noteId, content, title, id);
    return c.json({ data: note });
});

noteRoute.get("/list", async (c) => {
    const userId = c.req.param("id");
    if (!userId) {
        return c.json({ msg: "id is required" }, 400);
    }

    const notes = await getList(userId);
    return c.json({ data: notes });
});

noteRoute.get("/query", async (c) => {
    const userId = c.req.param("id");
    if (!userId) {
        return c.json({ msg: "id is required" }, 400);
    }
    const keyword = c.req.query("keyword");
    if (!keyword) {
        return c.json({ msg: "keyword is required" }, 400);
    }
    const notes = await searchNotes(keyword, userId);
    return c.json({ data: notes });
});


noteRoute.get("/:noteId", async (c) => { 
    const userId = c.req.param("id");
    const noteId = c.req.param("noteId");
    if (!noteId) {
        return c.json({ msg: "noteId is required" }, 400);
    }
    const note =await getById(noteId, userId);
    return c.json({ data:note });
});

module.exports = noteRoute;
