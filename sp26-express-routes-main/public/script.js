/*
  Name: Kai Lee
  Date: 2026.04.02
  CSC 372-01

  This page displays the Jokebook app. It shows a random joke, loads joke
  categories, searches jokes by category, and allows users to add new jokes.
 */
"use strict";

(function () {
    window.addEventListener("load", init);

    function init() {
        id("random-btn").addEventListener("click", loadRandomJoke);
        id("load-categories-btn").addEventListener("click", loadCategories);
        id("search-category-btn").addEventListener("click", searchCategory);
        id("joke-form").addEventListener("submit", function (e) {
            e.preventDefault();
            addJoke();
        });

        loadRandomJoke();
    }

    function loadRandomJoke() {
        fetch("/jokebook/random")
            .then(checkStatus)
            .then(response => response.json())
            .then(joke => {
                id("randomJoke").innerHTML = `
                    <p><strong>${joke.setup}</strong></p>
                    <p>${joke.delivery}</p>
                    <p>${joke.category}</p>
                `;
            })
            .catch(handleError);
    }

    function loadCategories() {
        fetch("/jokebook/categories")
            .then(checkStatus)
            .then(response => response.json())
            .then(categories => {
                const categoryList = id("categoryList");
                categoryList.innerHTML = "";

                categories.forEach(item => {
                    const li = document.createElement("li");
                    li.textContent = item.category;
                    li.addEventListener("click", function () {
                        loadJokesByCategory(item.category);
                    });
                    categoryList.appendChild(li);
                });
            })
            .catch(handleError);
    }

    async function searchCategory() {
        const category = id("categoryInput").value.trim();

        if (!category) {
            alert("Please enter a category.");
            return;
        }

        try {
            await loadJokesByCategory(category);
        } catch (error) {
            try {
                const apiCategory = mapApiCategory(category);
                const extraJokes = await fetchExtraJokes(apiCategory, category);
                await saveExtraJokes(extraJokes);
                displayJokes(extraJokes);
                loadCategories();
            } catch (apiError) {
                handleError(apiError);
            }
        }
    }

    function loadJokesByCategory(category) {
        return fetch(`/jokebook/category/${encodeURIComponent(category)}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Category not found.");
                }
                return response.json();
            })
            .then(jokes => {
                displayJokes(jokes);
                return jokes;
            });
    }

    function addJoke() {
        const category = id("newCategory").value.trim();
        const setup = id("newSetup").value.trim();
        const delivery = id("newDelivery").value.trim();

        if (!category || !setup || !delivery) {
            alert("Please fill out all fields.");
            return;
        }

        const body = JSON.stringify({
            category: category,
            setup: setup,
            delivery: delivery
        });

        fetch("/jokebook/joke/add", {
            method: "POST",
            headers: {
                Accept: "application/json, text/plain, */*",
                "Content-Type": "application/json"
            },
            body: body
        })
            .then(checkStatus)
            .then(response => response.json())
            .then(updatedJokes => {
                id("jokeForm").reset();
                displayJokes(updatedJokes);
                loadCategories();
            })
            .catch(handleError);
    }

    function displayJokes(jokes) {
        const jokesContainer = id("joke-containers");
        jokesContainer.innerHTML = "";

        if (!jokes || jokes.length === 0) {
            jokesContainer.innerHTML = "<p>No jokes found.</p>";
            return;
        }

        jokes.forEach(joke => {
            const jokeDiv = document.createElement("div");
            jokeDiv.innerHTML = `
                <p><strong>${joke.setup}</strong></p>
                <p>${joke.delivery}</p>
                <hr>
            `;
            jokesContainer.appendChild(jokeDiv);
        });
    }

    function checkStatus(response) {
        if (!response.ok) {
            throw new Error("Request failed.");
        }
        return response;
    }

    function handleError(error) {
        console.error(error);
        alert(error.message || "Something went wrong.");
    }

    function id(idName) {
        return document.getElementById(idName);
    }

    function mapApiCategory(category) {
        const lower = category.toLowerCase();

        if (lower === "programming") {
            return "Programming";
        } else if (lower === "misc") {
            return "Misc";
        } else if (lower === "pun") {
            return "Pun";
        } else if (lower === "spooky") {
            return "Spooky";
        } else if (lower === "christmas") {
            return "Christmas";
        }

        return category;
    }

    async function fetchExtraJokes(apiCategory, dbCategory) {
        const url = `https://v2.jokeapi.dev/joke/${encodeURIComponent(apiCategory)}?type=twopart&amount=3&safe-mode&blacklistFlags=nsfw,religious,political,racist,sexist,explicit`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch jokes from JokeAPI.");
        }

        const data = await response.json();
        if (data.error) {
            throw new Error("No jokes available for this category.");
        }
        if (data.jokes) {
            return data.jokes.slice(0, 3).map(joke => ({
                category: dbCategory,
                setup: joke.setup,
                delivery: joke.delivery
            }));
        }

        if (data.type === "twopart") {
            return [{
                category: dbCategory,
                setup: data.setup,
                delivery: data.delivery
            }];
        }

        throw new Error("No valid two-part jokes found.");
    }

    async function saveExtraJokes(jokes) {
        for (const joke of jokes) {
            const response = await fetch("/jokebook/joke/add", {
                method: "POST",
                headers: {
                    Accept: "application/json, text/plain, */*",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(joke)
            });

            if (!response.ok) {
                throw new Error("Failed to save jokes to database.");
            }
        }
    }
})();