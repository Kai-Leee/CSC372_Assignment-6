"use strict";
const model = require("../models/jokebookModel");

async function getAllCategories(req, res) {
    try {
        const categories = await model.getAllCategories();
        res.json(categories);
    } catch (err) {
        console.error(err);
        res.status(500).send("Server error");
    }
}

async function getJokesByCategory(req, res) {
    const category = req.params.category;
    const limit = req.query.limit;

    if (category) {
        try {
            const jokes = await model.getJokesByCategory(category, limit);
            if (jokes.length > 0) {
                res.json(jokes);
            } else {
                res.status(404).send("Category not found.");
            }
        } catch (err) {
            console.error(err);
            res.status(500).send("Server error");
        }
    } else {
        res.status(400).send("Missing required category param!");
    }
}

async function getRandomJoke(req, res) {
    try {
        const joke = await model.getRandomJoke();
        res.json(joke);
    } catch (err) {
        console.error(err);
        res.status(500).send("Server error");
    }
}

async function addJoke(req, res) {
    const {category, setup, delivery} = req.body;

    if (category && setup && delivery) {
        try {
            await model.addJoke(category, setup, delivery);
            const updatedJokes = await model.getJokesByCategory(category);
            res.status(201).json(updatedJokes);
        } catch (err) {
            console.error(err);
            res.status(500).send("Server error");
        }
    } else {
        res.status(400).send("Missing required joke fields!");
    }
}

module.exports = {
    getAllCategories,
    getJokesByCategory,
    getRandomJoke,
    addJoke
};