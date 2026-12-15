const mongoose = require("mongoose");

const elementSchema = new mongoose.Schema({

    atomicNumber: {
        type: Number,
        required: true,
        unique: true,
        min: 1,
        max: 118
    },

    symbol: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 3
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    atomicMass: {
        type: Number,
        required: true,
        min: 0
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    state: {
        type: String,
        required: true,
        enum: ["Solid", "Liquid", "Gas"]
    },

    period: {
        type: Number,
        required: true,
        min: 1,
        max: 7
    },

    group: {
        type: Number,
        required: true,
        min: 1,
        max: 18
    },

    density: {
        type: Number,
        min: 0
    },

    meltingPoint: {
        type: Number
    },

    boilingPoint: {
        type: Number
    },

    discoveryYear: {
        type: Number
    },

    discoveredBy: {
        type: String,
        trim: true
    },

    electronConfiguration: {
        type: String,
        trim: true
    }

});

const Element = mongoose.model("Element", elementSchema);

module.exports = Element;