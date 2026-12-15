const mongoose = require("mongoose");

const elementNoteSchema = new mongoose.Schema({
    elementAtomicNumber: {
        type: Number,
        required: true,
        min: 1,
        max: 118
    },

    note: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 500
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const ElementNote = mongoose.model("ElementNote", elementNoteSchema);

module.exports = ElementNote;