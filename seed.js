const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Element = require("./models/element");
const elements = require("./data/elements");

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log("Connected to MongoDB");

        await Element.deleteMany();

        await Element.insertMany(elements);

        console.log(`${elements.length} elements added successfully`);

        mongoose.connection.close();
    })
    .catch((error) => {
        console.log("Error:", error);
    });