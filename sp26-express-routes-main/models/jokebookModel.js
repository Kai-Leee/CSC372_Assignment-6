"use strict";
const pool = require("./dbConnection");

async function getAllCategories() {
    const queryText = ' SELECT DISTINCT category FROM jokes';
    const result = await pool.query(queryText);
    return result.rows;
}

async function getJokesByCategory(category, limit) {
    let queryText = ' SELECT id, setup, delivery FROM jokes WHERE category=$1';
    let values = [category];

    if (limit) {
        queryText += " LIMIT $2";
        values.push(limit);
    }

    const result = await pool.query(queryText, values);
    return result.rows;
}

async function getRandomJoke() {
    const queryText = 'SELECT id, category, setup, delivery FROM jokes ORDER BY RANDOM() LIMIT 1';
    const result = await pool.query(queryText);
    return result.rows[0];
}

async function addJoke(category, setup, delivery) {
    const queryText = 'INSERT INTO jokes (category, setup, delivery) VALUES ($1, $2, $3) RETURNING *';
    const values = [category, setup, delivery];
    const result = await pool.query(queryText, values);
    return result.rows[0];
}

module.exports = {
    getAllCategories,
    getJokesByCategory,
    getRandomJoke,
    addJoke
};