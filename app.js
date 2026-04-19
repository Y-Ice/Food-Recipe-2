let darkmode = localStorage.getItem("darkmode");
const themeSwitch = document.querySelector(".theme-switch");

const enableDarkMode = () => {
    document.body.classList.add("darkmode");
    localStorage.setItem("darkmode", "active");
}
const disableDarkMode = () => {
    document.body.classList.remove("darkmode");
    localStorage.setItem("darkmode", "null");
}

if (darkmode === "active") enableDarkMode();


themeSwitch.addEventListener("click", () => {
    darkmode = localStorage.getItem("darkmode");
    darkmode !== "active" ? enableDarkMode() : disableDarkMode();
})

const menuItems = document.getElementById('menu-items');
const searchInput = document.querySelector('.search input');
const searchButton = document.querySelector('.search button');

async function fetchMeals(query = '') {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.meals || [];
}

function displayMeals(meals) {
    menuItems.innerHTML = '';
    if (meals.length === 0) {
        menuItems.innerHTML = '<p>No meals found. Try a different search.</p>';
        return;
    }
    meals.forEach(meal => {
        const item = document.createElement('div');
        item.className = 'menu-item';
        const description = meal.strInstructions ? meal.strInstructions.substring(0, 100) + '...' : 'No description available.';
        item.innerHTML = `
            <a href="meal-details.html?id=${meal.idMeal}" class="meal-link">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <h3>${meal.strMeal}</h3>
                <p>${description}</p>
            </a>
        `;
        menuItems.appendChild(item);
    });
}

async function loadDefaultMeals() {
    const meals = await fetchMeals();
    displayMeals(meals);
}

searchButton.addEventListener('click', async () => {
    const query = searchInput.value.trim();
    const meals = await fetchMeals(query);
    displayMeals(meals);
});

// Load default meals on page load
loadDefaultMeals();


// Meal Details Page

const urlParams = new URLSearchParams(window.location.search);
const id = urlParams.get('id');
if (id) {
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)
        .then(response => response.json())
        .then(data => {
            if (data.meals && data.meals.length > 0) {
                const meal = data.meals[0];
                document.getElementById('meal-title').textContent = meal.strMeal;
                document.getElementById('meal-image').src = meal.strMealThumb;
                // document.getElementById('meal-instructions').textContent = meal.strInstructions;

                // Create ordered list for instructions
                const instructionsDiv = document.getElementById('meal-instructions');
                instructionsDiv.innerHTML = '';
                const instructions = meal.strInstructions.split('.').filter(step => step.trim());
                const ol = document.createElement('ol');
                instructions.forEach(step => {
                    const li = document.createElement('li');
                    li.textContent = step.trim() + (step.trim() ? '.' : '');
                    ol.appendChild(li);
                });
                instructionsDiv.appendChild(ol);

                const ingredientsList = document.getElementById('ingredients');
                ingredientsList.innerHTML = '';
                for (let i = 1; i <= 20; i++) {
                    const ingredient = meal[`strIngredient${i}`];
                    const measure = meal[`strMeasure${i}`];
                    if (ingredient && ingredient.trim()) {
                        const li = document.createElement('li');
                        li.textContent = `${measure} ${ingredient}`;
                        ingredientsList.appendChild(li);
                    }
                }
            } else {
                document.querySelector('.meal-details').innerHTML = '<p>Meal not found.</p>';
            }
        })
        .catch(error => {
            console.error('Error fetching meal details:', error);
            document.querySelector('.meal-details').innerHTML = '<p>Error loading meal details.</p>';
        });
} else {
    document.querySelector('.meal-details').innerHTML = '<p>No meal ID provided.</p>';
}