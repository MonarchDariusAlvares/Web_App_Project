const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Element = require("./models/element");
const ElementNote = require("./models/elementNote");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error);
    });

// EJS
app.set("view engine", "ejs");

// Static files
app.use(express.static("public"));

// Read form data
app.use(express.urlencoded({ extended: true }));

app.use("/vendor/chart.js",
     express.static("node_modules/chart.js/dist"));

// Home route
app.get("/", (req, res) => {
    res.render("index", {
        title: "Periodic Table"
    });
});

// Elements route
app.get("/elements", async (req, res) => {
    try {
        const search = req.query.search || "";
        const category = req.query.category || "";

        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { symbol: { $regex: search, $options: "i" } }
            ];

            if (!isNaN(search)) {
                query.$or.push({
                    atomicNumber: Number(search)
                });
            }
        }

        if (category) {
            query.category = category;
        }

        const elements = await Element.find(query);

        res.render("elements", {
            title: "Elements",
            elements: elements,
            search: search,
            category: category
        });

    } catch (error) {
        console.log(error);
        res.status(500).send("Error retrieving elements");
    }
});

app.get("/compare", async (req, res) => {
    try {

        const elements = await Element.find().sort({
            atomicNumber: 1
        });

        const selected1 = req.query.element1;
        const selected2 = req.query.element2;

        let element1 = null;
        let element2 = null;

        if (selected1) {
            element1 = await Element.findOne({
                atomicNumber: Number(selected1)
            });
        }

        if (selected2) {
            element2 = await Element.findOne({
                atomicNumber: Number(selected2)
            });
        }

        res.render("compare", {
            title: "Compare Elements",
            elements: elements,
            element1: element1,
            element2: element2,
            selected1: selected1,
            selected2: selected2
        });

    } catch (error) {

        console.log(error);

        res.status(500).send(
            "Error comparing elements"
        );
    }
});

app.get("/elements/:atomicNumber", async (req, res) => {
    try {
        const atomicNumber = Number(req.params.atomicNumber);

        const element = await Element.findOne({
            atomicNumber: atomicNumber
        });

        if (!element) {
            return res.status(404).send("Element not found");
        }

        const notes = await ElementNote.find({
            elementAtomicNumber: atomicNumber
        });

        res.render("element", {
            title: element.name,
            element: element,
            notes: notes
        });

    } catch (error) {
        console.log(error);
        res.status(500).send("Error retrieving element");
    }
});

app.post("/elements/:atomicNumber/notes", async (req, res) => {
    try {
        const atomicNumber = Number(req.params.atomicNumber);

        const element = await Element.findOne({
            atomicNumber: atomicNumber
        });

        if (!element) {
            return res.status(404).send("Element not found");
        }

        const newNote = new ElementNote({
            elementAtomicNumber: atomicNumber,
            note: req.body.note
        });

        await newNote.save();

        res.redirect(`/elements/${atomicNumber}`);

    } catch (error) {
        console.log(error);
        res.status(500).send("Error adding note");
    }
});

app.post("/elements", async (req, res) => {

    try {

        const newElement = new Element({
            atomicNumber: req.body.atomicNumber,
            symbol: req.body.symbol,
            name: req.body.name,
            atomicMass: req.body.atomicMass,
            category: req.body.category,
            state: req.body.state
        });

        await newElement.save();

        res.redirect("/elements");

    } catch (error) {

        console.log(error);
        res.status(500).send("Error adding element");

    }

});

app.get("/notes/:id/edit", async (req, res) => {
    try {
        const note = await ElementNote.findById(req.params.id);

        if (!note) {
            return res.status(404).send("Note not found");
        }

        res.render("edit-note", {
            title: "Edit Note",
            note: note
        });

    } catch (error) {
        console.log(error);
        res.status(500).send("Error loading note");
    }
});

app.post("/notes/:id/edit", async (req, res) => {
    try {
        const updatedNote = await ElementNote.findByIdAndUpdate(
            req.params.id,
            {
                note: req.body.note
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedNote) {
            return res.status(404).send("Note not found");
        }

        res.redirect(`/elements/${updatedNote.elementAtomicNumber}`);

    } catch (error) {
        console.log(error);
        res.status(500).send("Error updating note");
    }
});

app.post("/notes/:id/delete", async (req, res) => {
    try {
        const deletedNote = await ElementNote.findByIdAndDelete(
            req.params.id
        );

        if (!deletedNote) {
            return res.status(404).send("Note not found");
        }

        res.redirect(`/elements/${deletedNote.elementAtomicNumber}`);

    } catch (error) {
        console.log(error);
        res.status(500).send("Error deleting note");
    }
});

app.get("/statistics", async (req, res) => {
    try {

        const categoryStats = await Element.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: {
                        $sum: 1
                    }
                }
            },
            {
                $sort: {
                    count: -1
                }
            }
        ]);

		const discoveryStats = await Element.aggregate([
			{
				$group: {
					_id: "$discoveryYear",
					count: {
						$sum: 1
					}
				}
			},
			{
				$sort: {
					_id: 1
				}
			}
		]);
		
		const stateStats = await Element.aggregate([
            {
                $group: {
                    _id: "$state",
                    count: {
                        $sum: 1
                    }
                }
            },
            {
                $sort: {
                    count: -1
                }
            }
        ]);

		const massStats = await Element.find(
			{},
			{
				atomicNumber: 1,
				symbol: 1,
				atomicMass: 1
			}
		).sort({
			atomicNumber: 1
		});
		
        

        res.render("statistics", {
		title: "Element Statistics",
		categoryStats: categoryStats,
		stateStats: stateStats,
		discoveryStats: discoveryStats,
		massStats: massStats
	});

    } catch (error) {

        console.log(error);

        res.status(500).send(
            "Error retrieving statistics"
        );
    }
});

// 404 route
app.use((req, res) => {
    res.status(404).send("Page not found");
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});