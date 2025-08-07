const { nanoid } = require("nanoid");


function getUUID(length = 32) {
    return nanoid(length);
}

function getShortId(length = 10) {
    return getUUID(length);
}

module.exports = { getShortId, getUUID }