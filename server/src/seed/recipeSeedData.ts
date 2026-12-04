
export interface RawRecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  originalText: string;
  optional?: boolean;
  notes?: string;
  group?: string;
}

export interface RawRecipe {
  name: string;
  description?: string;
  servings: number;
  steps: string[];
  ingredients: RawRecipeIngredient[];
  tags: string[];
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
}

export const recipeSeedData: RawRecipe[] = [
  // BREAKFAST
  {
    name: "Overnight Oats",
    description: "Simple overnight steel-cut oats.",
    servings: 4,
    tags: ["Breakfast", "Pasta, Rice, and Grains"],
    ingredients: [
      { name: "Steel cut oats", quantity: 1, unit: "cup", originalText: "1 cup steel cut oats" },
      { name: "Water", quantity: 4, unit: "cup", originalText: "4 cups water" }
    ],
    steps: [
      "Combine oats and water in a saucepan.",
      "Bring to a boil and cook for 1 minute.",
      "Turn off heat, cover, and let stand at room temperature overnight.",
      "When ready to serve, remove lid and bring to a boil.",
      "Reduce heat to simmer, stirring often."
    ]
  },
  {
    name: "Breakfast Tater Tot Casserole",
    servings: 6,
    tags: ["Breakfast", "Meat"],
    ingredients: [
      { name: "Ham", quantity: 4, unit: "cup", originalText: "4 cups ham, chopped" },
      { name: "Eggs", quantity: 4, unit: "each", originalText: "4 eggs" },
      { name: "Milk", quantity: 3, unit: "tbsp", originalText: "3 tbsp milk" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp pepper" },
      { name: "Salt", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp salt" },
      { name: "Garlic powder", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp garlic powder" },
      { name: "Shredded cheese", quantity: 1, unit: "cup", originalText: "1 cup shredded cheese" },
      { name: "Green onion", quantity: 0.5, unit: "cup", originalText: "1/2 cup chopped green onion" },
      { name: "Tater tots", quantity: 16, unit: "oz", originalText: "16 oz tater tots" }
    ],
    steps: [
      "Grease a 9x9 baking dish and spread ham on the bottom.",
      "Whisk together eggs, milk, salt, pepper, and garlic powder. Pour over ham.",
      "Sprinkle two-thirds of the cheese and onions over the ham and eggs.",
      "Layer tater tots on top.",
      "Bake at 400 degrees for 35 minutes.",
      "Sprinkle remaining cheese over casserole and bake for 5 more minutes."
    ]
  },

  // APPETIZERS AND BEVERAGES
  {
    name: "Orange Julius",
    servings: 2,
    tags: ["Appetizers and Beverages"],
    ingredients: [
      { name: "Orange juice concentrate", quantity: 0.5, unit: "can", originalText: "1/2 can orange juice concentrate" },
      { name: "Milk", quantity: 0.5, unit: "cup", originalText: "1/2 cup milk" },
      { name: "Water", quantity: 0.5, unit: "cup", originalText: "1/2 cup water" },
      { name: "Sugar", quantity: 0.25, unit: "cup", originalText: "1/4 cup sugar" },
      { name: "Vanilla extract", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp vanilla" },
      { name: "Ice cubes", quantity: 6, unit: "each", originalText: "5-6 cubes of ice" }
    ],
    steps: [
      "Put all ingredients in a blender.",
      "Blend until ice is crushed.",
      "Other frozen fruit juices can be substituted for orange juice."
    ]
  },
  {
    name: "Mom's Cheese Fondue",
    servings: 6,
    tags: ["Appetizers and Beverages"],
    ingredients: [
      { name: "Condensed cheddar cheese soup", quantity: 1, unit: "can", originalText: "1 can condensed cheddar cheese soup" },
      { name: "Shredded cheese", quantity: 1, unit: "cup", originalText: "1 cup shredded cheese" },
      { name: "Green onion", quantity: 2, unit: "each", originalText: "2 chopped green onions" },
      { name: "Garlic powder", quantity: 0.125, unit: "tsp", originalText: "1/8 tsp garlic powder" },
      { name: "Hot sauce", quantity: 1, unit: "dash", originalText: "Dash of hot sauce" },
      { name: "Apple juice", quantity: 1, unit: "to taste", originalText: "Apple juice, as needed to thin" }
    ],
    steps: [
      "Heat soup and cheese over medium heat.",
      "Stir occasionally until cheese is melted.",
      "Stir in onion, garlic powder, and hot sauce.",
      "If fondue is too thick, thin with apple juice.",
      "Serve hot."
    ]
  },
  {
    name: "Cowboy Salsa",
    servings: 8,
    tags: ["Appetizers and Beverages", "Veggies and Plant Based"],
    ingredients: [
      { name: "Black beans", quantity: 1, unit: "can", originalText: "1 can black beans, rinsed and drained" },
      { name: "Whole kernel corn", quantity: 1, unit: "can", originalText: "1 can whole kernel corn, drained" },
      { name: "Green onions", quantity: 1, unit: "bunch", originalText: "1 bunch green onions, chopped" },
      { name: "Avocado", quantity: 1, unit: "each", originalText: "1 large avocado, diced" },
      { name: "Roma tomatoes", quantity: 4, unit: "each", originalText: "4 large Roma tomatoes, diced" },
      { name: "Green bell pepper", quantity: 1, unit: "each", originalText: "1 large green pepper, diced" },
      { name: "Italian dressing mix", quantity: 1, unit: "packet", originalText: "1 packet Italian dressing mix" }
    ],
    steps: [
      "Chop all ingredients and put them in a large bowl.",
      "Prepare dressing mix according to packet instructions.",
      "Pour dressing over mixture and stir well.",
      "For best flavor, prepare the night before.",
      "Keep avocado separate until ready to serve."
    ]
  },
  {
    name: "Apple Dip",
    servings: 8,
    tags: ["Appetizers and Beverages", "Desserts"],
    ingredients: [
      { name: "Cream cheese", quantity: 16, unit: "oz", originalText: "16 oz cream cheese" },
      { name: "Brown sugar", quantity: 1, unit: "cup", originalText: "1 cup brown sugar" },
      { name: "Caramel dip", quantity: 0.5, unit: "cup", originalText: "1/2 cup caramel dip" }
    ],
    steps: [
      "Mix all ingredients until smooth."
    ]
  },

  // SOUPS AND SALADS
  {
    name: "Chicken Salad",
    servings: 8,
    tags: ["Soups and Salads", "Poultry"],
    ingredients: [
      { name: "Cooked chicken", quantity: 4, unit: "cup", originalText: "4 cups cooked chicken, shredded" },
      { name: "Celery", quantity: 1, unit: "cup", originalText: "1 cup celery, finely minced" },
      { name: "White onion", quantity: 0.5, unit: "cup", originalText: "1/2 cup white or yellow onion, minced" },
      { name: "Pickle relish", quantity: 0.333, unit: "cup", originalText: "1/3 cup pickle relish" },
      { name: "Cashews", quantity: 0.333, unit: "cup", originalText: "1/3 cup chopped cashews" },
      { name: "Grapes", quantity: 1, unit: "cup", originalText: "1 cup seedless grape halves" },
      { name: "Mayonnaise", quantity: 1, unit: "cup", originalText: "1 cup mayonnaise" },
      { name: "Salt", quantity: 1, unit: "tsp", originalText: "1 tsp salt, or to taste" },
      { name: "Black pepper", quantity: 1, unit: "tsp", originalText: "1 tsp pepper, or to taste" }
    ],
    steps: [
      "Combine all ingredients.",
      "Mix well and chill in refrigerator.",
      "Prepare ahead of time for better flavor."
    ]
  },
  {
    name: "Taco Soup",
    servings: 6,
    tags: ["Soups and Salads", "Meat"],
    ingredients: [
      { name: "Kidney beans", quantity: 1, unit: "can", originalText: "1 can kidney beans" },
      { name: "Corn", quantity: 1, unit: "can", originalText: "1 can corn" },
      { name: "Diced tomatoes", quantity: 1, unit: "can", originalText: "1 can diced tomatoes" },
      { name: "Onion", quantity: 1, unit: "each", originalText: "1 onion, diced" },
      { name: "Taco seasoning", quantity: 1, unit: "packet", originalText: "1 package taco seasoning" },
      { name: "Ground beef", quantity: 1, unit: "lb", originalText: "1 lb hamburger" }
    ],
    steps: [
      "Brown hamburger in a pot.",
      "Prepare taco seasoning according to package directions.",
      "Add remaining ingredients and simmer for 20 minutes.",
      "Serve with sour cream, cheese, and chips."
    ]
  },
  {
    name: "Robert's Chili - Original Recipe",
    servings: 8,
    tags: ["Soups and Salads", "Meat"],
    ingredients: [
      { name: "Ground meat", quantity: 1.5, unit: "lb", originalText: "1 1/2 lb ground meat (beef, pork, deer, or a mix)" },
      { name: "Pinto or kidney beans", quantity: 4, unit: "can", originalText: "4 cans pinto or kidney beans" },
      { name: "Tomato sauce", quantity: 1, unit: "can", originalText: "1 can tomato sauce" },
      { name: "Diced tomatoes", quantity: 1, unit: "can", originalText: "1 can diced tomatoes" },
      { name: "Onion", quantity: 1, unit: "each", originalText: "1 onion, minced" },
      { name: "Bell pepper", quantity: 1, unit: "each", originalText: "1 bell pepper, diced" },
      { name: "Garlic", quantity: 1, unit: "heaping spoonful", originalText: "1 heaping spoonful garlic" },
      { name: "Chili powder", quantity: 1, unit: "tbsp", originalText: "1-2 tbsp chili powder" },
      { name: "Chipotle chili powder", quantity: 1, unit: "tsp", originalText: "1 tsp Chipotle chili powder" },
      { name: "Basil", quantity: 1, unit: "tbsp", originalText: "1 tbsp basil" },
      { name: "Parsley", quantity: 1, unit: "tbsp", originalText: "1 tbsp parsley" },
      { name: "Cumin", quantity: 1, unit: "tsp", originalText: "1 tsp cumin" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp black pepper" },
      { name: "Beef broth", quantity: 1, unit: "cup", originalText: "1 cup beef broth" }
    ],
    steps: [
      "Brown meat in a pot and season with salt and pepper.",
      "Drain excess grease, leaving a little to saute the vegetables. Remove meat.",
      "Add onion and peppers and saute for 5-6 minutes or until tender.",
      "Add garlic and cook for 30 seconds.",
      "Add beef broth, deglazing the pan.",
      "Add all remaining ingredients and bring to a boil.",
      "Reduce heat and simmer for 1-4 hours."
    ]
  },
  {
    name: "Robert's Chili - Dragon's Breath Recipe",
    servings: 10,
    tags: ["Soups and Salads", "Meat"],
    ingredients: [
      { name: "Ground beef", quantity: 2, unit: "lb", originalText: "2 lb ground beef" },
      { name: "Ground pork", quantity: 1, unit: "lb", originalText: "1 lb ground pork" },
      { name: "Anaheim peppers", quantity: 2, unit: "each", originalText: "2 Anaheim peppers, roasted, skinned, and diced" },
      { name: "Poblano peppers", quantity: 2, unit: "each", originalText: "2 poblano peppers, roasted, skinned, and diced" },
      { name: "Bell peppers", quantity: 2, unit: "each", originalText: "2 bell peppers, minced" },
      { name: "Onions", quantity: 2, unit: "each", originalText: "2 onions, minced" },
      { name: "Jalapeno pepper", quantity: 1, unit: "each", originalText: "1 jalapeno pepper, optional, roasted and diced", optional: true },
      { name: "Chipotle peppers in adobo", quantity: 1, unit: "can", originalText: "1 can chipotle peppers in adobo, diced", optional: true },
      { name: "Garlic", quantity: 1, unit: "heaping spoonful", originalText: "1 heaping spoonful minced garlic" },
      { name: "Beef or chicken broth", quantity: 2, unit: "cup", originalText: "2 cups beef or chicken broth" },
      { name: "Tomato sauce", quantity: 2, unit: "can", originalText: "2 cans tomato sauce" },
      { name: "Pinto or kidney beans", quantity: 4, unit: "can", originalText: "4 cans pinto or kidney beans" },
      { name: "Chili powder", quantity: 1, unit: "tbsp", originalText: "1-2 tbsp chili powder" },
      { name: "Chipotle chili powder", quantity: 1, unit: "tsp", originalText: "1 tsp chipotle chili powder, if not adding chipotle peppers" },
      { name: "Basil", quantity: 1, unit: "tbsp", originalText: "1 tbsp basil" },
      { name: "Parsley", quantity: 1, unit: "tbsp", originalText: "1 tbsp parsley" },
      { name: "Cumin", quantity: 1, unit: "tsp", originalText: "1 tsp cumin" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp black pepper" },
      { name: "Salt", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp salt, competition only", optional: true }
    ],
    steps: [
      "Brown meat in a pot and season with salt and pepper.",
      "Drain excess grease, leaving a little to saute the vegetables. Remove meat.",
      "Add onion and peppers and saute for 5-6 minutes or until tender.",
      "Add garlic and cook for 30 seconds.",
      "Add broth, deglazing the pan.",
      "Add all remaining ingredients and bring to a boil.",
      "Reduce heat and simmer for 1-4 hours."
    ]
  },

  // FISH AND SEAFOOD
  {
    name: "Jambalaya",
    servings: 6,
    tags: ["Fish and Seafood", "Meat", "Pasta, Rice, and Grains"],
    ingredients: [
      { name: "Shrimp", quantity: 0.5, unit: "lb", originalText: "1/2 lb shrimp" },
      { name: "Andouille sausage", quantity: 0.5, unit: "lb", originalText: "1/2 lb Andouille sausage" },
      { name: "Cooked chicken", quantity: 0.5, unit: "lb", originalText: "1/2 lb cooked chicken" },
      { name: "Onion", quantity: 0.5, unit: "cup", originalText: "1/2 cup chopped onion" },
      { name: "Celery", quantity: 0.5, unit: "cup", originalText: "1/2 cup chopped celery" },
      { name: "Green bell pepper", quantity: 0.25, unit: "cup", originalText: "1/4 cup chopped green bell pepper" },
      { name: "Garlic", quantity: 2, unit: "clove", originalText: "2 cloves garlic, minced" },
      { name: "Cooking oil", quantity: 2, unit: "tbsp", originalText: "2 tbsp cooking oil" },
      { name: "Diced tomatoes", quantity: 14.5, unit: "oz", originalText: "1 14.5 oz can diced tomatoes" },
      { name: "Chicken broth", quantity: 2, unit: "cup", originalText: "2 cups chicken broth" },
      { name: "Rice", quantity: 0.75, unit: "cup", originalText: "3/4 cup uncooked rice" },
      { name: "Chili powder", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp chili powder" },
      { name: "Basil", quantity: 1, unit: "tsp", originalText: "1 tsp basil" },
      { name: "Thyme", quantity: 1.5, unit: "tsp", originalText: "1 1/2 tsp thyme" },
      { name: "Bay leaves", quantity: 2, unit: "each", originalText: "2 bay leaves" },
      { name: "Salt", quantity: 1, unit: "tsp", originalText: "1 tsp salt" },
      { name: "Oregano", quantity: 1, unit: "tsp", originalText: "1 tsp oregano" },
      { name: "Parsley", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp parsley" },
      { name: "Smoked paprika", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp smoked paprika" }
    ],
    steps: [],
    description: "Jambalaya with shrimp, Andouille sausage, chicken, and rice. Original instructions were not provided."
  },

  // BREAD
  {
    name: "Breadsticks",
    servings: 12,
    tags: ["Bread"],
    ingredients: [
      { name: "Yeast", quantity: 1, unit: "tbsp", originalText: "1 tbsp yeast" },
      { name: "Water", quantity: 1.5, unit: "cup", originalText: "1 1/2 cups warm water" },
      { name: "Sugar", quantity: 2, unit: "tbsp", originalText: "2 tbsp sugar" },
      { name: "Salt", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp salt" },
      { name: "Flour", quantity: 3, unit: "cup", originalText: "3 cups flour" },
      { name: "Butter", quantity: 0.25, unit: "cup", originalText: "1/4 cup butter" }
    ],
    steps: [
      "Mix yeast, water, and sugar until frothy.",
      "Add salt and flour until slightly sticky.",
      "Turn onto a floured surface and knead for a few minutes.",
      "Melt butter onto a baking sheet and spread dough over the sheet.",
      "Cut with a pizza cutter.",
      "Let rise for 15 minutes.",
      "Cover with garlic or cheese as desired.",
      "Bake at 350 degrees for 30 minutes."
    ]
  },
  {
    name: "Mom's Dinner Rolls",
    servings: 30,
    tags: ["Bread"],
    ingredients: [
      { name: "Flour", quantity: 3.5, unit: "cup", originalText: "3 1/2 cups flour" },
      { name: "Yeast", quantity: 1, unit: "packet", originalText: "1 package yeast" },
      { name: "Milk", quantity: 1.25, unit: "cup", originalText: "1 1/4 cups milk" },
      { name: "Sugar", quantity: 0.25, unit: "cup", originalText: "1/4 cup sugar" },
      { name: "Shortening", quantity: 0.25, unit: "cup", originalText: "1/4 cup shortening" },
      { name: "Salt", quantity: 1, unit: "tsp", originalText: "1 tsp salt" },
      { name: "Eggs", quantity: 1, unit: "each", originalText: "1 egg" }
    ],
    steps: [
      "Mix dough, knead, and let rise until doubled, approximately 45-60 minutes.",
      "Punch down, knead, divide, and let rest for 10 minutes.",
      "Shape dough, cover, and let rise for 30-45 minutes.",
      "Roll out and bake on a greased sheet at 400 degrees for 10-12 minutes.",
      "Makes approximately 24-36 rolls."
    ]
  },
  {
    name: "Pizza",
    servings: 8,
    tags: ["Bread"],
    ingredients: [
      { name: "Flour", quantity: 3.5, unit: "cup", originalText: "2 cups flour plus 1 1/2 cups additional flour, plus more if needed" },
      { name: "Salt", quantity: 1, unit: "tsp", originalText: "1 tsp salt" },
      { name: "Rapid rise yeast", quantity: 1, unit: "packet", originalText: "1 package rapid rise yeast" },
      { name: "Water", quantity: 1, unit: "cup", originalText: "1 cup warm water" },
      { name: "Sugar", quantity: 2, unit: "tbsp", originalText: "2 tbsp sugar" },
      { name: "Olive oil", quantity: 2, unit: "tbsp", originalText: "2 tbsp olive oil" }
    ],
    steps: [
      "Mix the first ingredients, then add another 1 1/2 cups flour. Mix well. Dough should be slightly sticky.",
      "Knead on a floured surface until smooth and elastic.",
      "Add more flour if needed. Cover and let rest for 10 minutes.",
      "Spray pizza pans with olive oil.",
      "Shape dough into pans and let rise.",
      "Bake at 400 degrees for approximately 7 minutes, until lightly browned.",
      "Add toppings and return to oven until cheese is melted."
    ]
  },

  // VEGGIES AND PLANT BASED
  {
    name: "Baked Cheesy Mashed Potatoes",
    servings: 8,
    tags: ["Veggies and Plant Based"],
    ingredients: [
      { name: "Potatoes", quantity: 8, unit: "each", originalText: "8 medium potatoes" },
      { name: "Cream cheese", quantity: 8, unit: "oz", originalText: "8 oz cream cheese" },
      { name: "Sour cream", quantity: 8, unit: "oz", originalText: "8 oz sour cream" },
      { name: "Butter", quantity: 0.5, unit: "cup", originalText: "1/2 cup butter" },
      { name: "Garlic salt", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp garlic salt" },
      { name: "Cheddar cheese", quantity: 1, unit: "cup", originalText: "1 cup grated cheddar cheese" }
    ],
    steps: [
      "Boil potatoes until fork tender.",
      "Mash potatoes with all ingredients using only half of the grated cheese.",
      "Spoon into a buttered casserole dish.",
      "Bake at 350 degrees for 1 hour, adding remaining cheese during the last 10 minutes."
    ]
  },
  {
    name: "Potatoes Au Gratin",
    servings: 8,
    tags: ["Veggies and Plant Based"],
    ingredients: [
      { name: "Potatoes", quantity: 6, unit: "each", originalText: "6 potatoes, thinly sliced" },
      { name: "Onion", quantity: 1, unit: "each", originalText: "1 onion, diced" },
      { name: "Butter", quantity: 0.5, unit: "cup", originalText: "1/2 cup butter" },
      { name: "Sour cream", quantity: 1, unit: "pint", originalText: "1 pint sour cream" },
      { name: "Cream of chicken soup", quantity: 1, unit: "can", originalText: "1 can cream of chicken soup" },
      { name: "Shredded cheese", quantity: 1, unit: "cup", originalText: "1 cup shredded cheese" },
      { name: "Salt", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp salt" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp pepper" }
    ],
    steps: [
      "Optionally boil potatoes in salted water for 20 minutes.",
      "Line the bottom of an 8x8 baking dish with potatoes.",
      "Melt butter in a saucepan and add onions. Cook for 3-4 minutes.",
      "Add sour cream, cream of chicken soup, cheese, and seasonings.",
      "Mix well and pour over potatoes.",
      "Bake at 375 degrees for 45 minutes."
    ]
  },
  {
    name: "Green Bean Casserole",
    servings: 6,
    tags: ["Veggies and Plant Based"],
    ingredients: [
      { name: "Cream of mushroom soup", quantity: 1, unit: "can", originalText: "1 can cream of mushroom soup" },
      { name: "Milk", quantity: 0.5, unit: "cup", originalText: "1/2 cup milk" },
      { name: "Soy sauce", quantity: 1, unit: "tsp", originalText: "1 tsp soy sauce" },
      { name: "Worcestershire sauce", quantity: 1, unit: "tsp", originalText: "1 tsp Worcestershire sauce" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp black pepper" },
      { name: "Green beans", quantity: 4, unit: "cup", originalText: "4 cups cooked cut green beans" },
      { name: "French fried onions", quantity: 1.333, unit: "cup", originalText: "1 1/3 cups French fried onions" }
    ],
    steps: [
      "Mix all ingredients with two-thirds of the onions in a 1 1/2 quart casserole dish.",
      "Bake at 350 degrees for 25 minutes or until hot and bubbling.",
      "Stir the mixture and sprinkle remaining onions on top.",
      "Bake for 5 minutes or until onions are golden brown."
    ]
  },
  {
    name: "Terry's Texas Pinto Beans",
    servings: 8,
    tags: ["Veggies and Plant Based"],
    ingredients: [
      { name: "Dry pinto beans", quantity: 1, unit: "lb", originalText: "1 lb dry pinto beans" },
      { name: "Chicken broth", quantity: 29, unit: "oz", originalText: "1 29 oz can reduced sodium chicken broth" },
      { name: "Onion", quantity: 1, unit: "each", originalText: "1 large onion, chopped" },
      { name: "Jalapeno pepper", quantity: 1, unit: "each", originalText: "1 fresh jalapeno, chopped" },
      { name: "Garlic", quantity: 2, unit: "clove", originalText: "2 cloves garlic, minced" },
      { name: "Green salsa", quantity: 0.5, unit: "cup", originalText: "1/2 cup green salsa" },
      { name: "Cumin", quantity: 1, unit: "tsp", originalText: "1 tsp cumin" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp ground black pepper" },
      { name: "Water", quantity: 0, unit: "as needed", originalText: "Water, if needed", optional: true }
    ],
    steps: [
      "Place pinto beans in a large pot and pour in chicken broth.",
      "Stir in remaining ingredients.",
      "Bring to a boil, reduce heat to medium-low, and simmer for 2 hours, stirring often, until beans are tender.",
      "Add water as needed to keep beans moist."
    ]
  },

  // PASTA, RICE, AND GRAINS
  {
    name: "Quick Red Beans and Rice",
    servings: 6,
    tags: ["Pasta, Rice, and Grains", "Meat"],
    ingredients: [
      { name: "Smoked sausage or ham", quantity: 1, unit: "lb", originalText: "1 lb smoked sausage or ham" },
      { name: "Onion", quantity: 1, unit: "each", originalText: "1 medium onion, diced" },
      { name: "Red kidney beans", quantity: 2, unit: "can", originalText: "2 cans red kidney beans with juice" },
      { name: "Cajun seasoning", quantity: 1, unit: "to taste", originalText: "Tony Chachere's or other Cajun/Creole seasoning, to taste" },
      { name: "Cooked rice", quantity: 4, unit: "cup", originalText: "4 cups cooked rice" }
    ],
    steps: [
      "Add meat to a hot pan over medium heat and cook for a few minutes.",
      "Add onion and cook until tender, stirring constantly.",
      "Add beans and seasoning. Cook until bubbling.",
      "Serve over rice."
    ]
  },
  {
    name: "Spanish Rice",
    servings: 6,
    tags: ["Pasta, Rice, and Grains"],
    ingredients: [
      { name: "Cooking oil", quantity: 2, unit: "tbsp", originalText: "2 tbsp oil" },
      { name: "Onion", quantity: 0.25, unit: "each", originalText: "1/4 onion, diced" },
      { name: "White rice", quantity: 1.5, unit: "cup", originalText: "1 1/2 cups uncooked white rice" },
      { name: "Chicken broth", quantity: 2.5, unit: "cup", originalText: "2 1/2 cups chicken broth" },
      { name: "Chunky salsa", quantity: 1, unit: "cup", originalText: "1 cup chunky salsa" }
    ],
    steps: [
      "Heat oil over medium-high heat and cook onion until tender.",
      "Add rice and stir until translucent.",
      "Add chicken broth and salsa.",
      "Bring to a boil, then simmer for 20 minutes."
    ]
  },

  // SAUCES AND DRESSINGS
  {
    name: "Country Gravy",
    servings: 6,
    tags: ["Sauces and Dressings", "Meat"],
    ingredients: [
      { name: "Ground sausage", quantity: 1, unit: "lb", originalText: "1 lb ground sausage" },
      { name: "Oil or butter", quantity: 1, unit: "tbsp", originalText: "1 tbsp oil or butter" },
      { name: "Flour", quantity: 3, unit: "tbsp", originalText: "3 tbsp flour" },
      { name: "Milk", quantity: 2, unit: "cup", originalText: "2 cups milk" },
      { name: "Salt", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp salt" },
      { name: "Black pepper", quantity: 1, unit: "tsp", originalText: "1 tsp pepper" }
    ],
    steps: [
      "Cook sausage in an 11-inch pan over medium-high heat.",
      "Remove meat and add oil or butter to the pan.",
      "Stir in flour and cook for 2-3 minutes, stirring constantly.",
      "Stir in milk and seasonings.",
      "Heat over medium heat, stirring constantly, until boiling and thickened."
    ]
  },
  {
    name: "Fajita Seasoning",
    servings: 1,
    tags: ["Sauces and Dressings"],
    ingredients: [
      { name: "Garlic powder", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp garlic powder" },
      { name: "Onion powder", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp onion powder" },
      { name: "Cayenne pepper", quantity: 0.25, unit: "tsp", originalText: "1/4-1/2 tsp cayenne pepper" },
      { name: "Cumin", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp cumin" },
      { name: "Paprika", quantity: 1, unit: "tsp", originalText: "1 tsp paprika" },
      { name: "Salt", quantity: 1, unit: "tsp", originalText: "1 tsp salt" },
      { name: "Chili powder", quantity: 2, unit: "tsp", originalText: "2 tsp chili powder" },
      { name: "Sugar", quantity: 1, unit: "tsp", originalText: "1 tsp sugar" },
      { name: "Chicken bouillon", quantity: 1, unit: "cube", originalText: "1 chicken bouillon cube, crushed" }
    ],
    steps: [
      "Combine all ingredients.",
      "Mix thoroughly and store in an airtight container."
    ]
  },
  {
    name: "Tomatillo Dressing",
    servings: 12,
    tags: ["Sauces and Dressings"],
    ingredients: [
      { name: "Mayonnaise", quantity: 2, unit: "cup", originalText: "2 cups mayonnaise" },
      { name: "Garlic", quantity: 1, unit: "clove", originalText: "1 clove garlic" },
      { name: "Cilantro", quantity: 0.5, unit: "bunch", originalText: "1/2 bunch cilantro, leaves only" },
      { name: "Water", quantity: 2, unit: "tbsp", originalText: "2 tbsp water" },
      { name: "Vinegar", quantity: 1, unit: "tbsp", originalText: "1-2 tbsp vinegar" },
      { name: "Jalapeno pepper", quantity: 1, unit: "each", originalText: "1 jalapeno, roasted and deseeded" },
      { name: "Tomatillo", quantity: 1, unit: "each", originalText: "1 tomatillo, roasted and quartered" },
      { name: "Black pepper", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp pepper" },
      { name: "Salt", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp salt" }
    ],
    steps: [
      "Combine all ingredients in a blender.",
      "Blend until smooth."
    ]
  },
  {
    name: "Salsa",
    servings: 6,
    tags: ["Sauces and Dressings", "Veggies and Plant Based"],
    ingredients: [
      { name: "Green onion", quantity: 0.5, unit: "cup", originalText: "1/2 cup green onion, diced" },
      { name: "Sweet pepper", quantity: 0.5, unit: "cup", originalText: "1/2 cup sweet pepper, diced" },
      { name: "Tomato", quantity: 1, unit: "cup", originalText: "1 cup fresh diced tomato" },
      { name: "Cilantro", quantity: 2, unit: "tbsp", originalText: "2 tbsp fresh minced cilantro" },
      { name: "Garlic", quantity: 1, unit: "tbsp", originalText: "1 tbsp minced garlic" },
      { name: "Lemon or lime juice", quantity: 2, unit: "tbsp", originalText: "2 tbsp lemon or lime juice" },
      { name: "Salt", quantity: 1, unit: "tsp", originalText: "1 tsp salt" },
      { name: "Black pepper", quantity: 0.125, unit: "tsp", originalText: "1/8 tsp black pepper" }
    ],
    steps: [
      "Combine all ingredients.",
      "Mix well."
    ]
  },

  // POULTRY
  {
    name: "Egg Roll in a Bowl",
    servings: 4,
    tags: ["Poultry", "Meat", "Veggies and Plant Based"],
    ingredients: [
      { name: "Ground pork or sausage", quantity: 1, unit: "lb", originalText: "1 lb ground pork or sausage" },
      { name: "Vegetable oil", quantity: 1, unit: "tbsp", originalText: "1 tbsp oil" },
      { name: "Garlic", quantity: 1, unit: "clove", originalText: "1 clove garlic" },
      { name: "Ginger", quantity: 1, unit: "tbsp", originalText: "1 tbsp minced ginger" },
      { name: "Sesame oil", quantity: 1, unit: "tbsp", originalText: "1 tbsp sesame oil" },
      { name: "Onion", quantity: 0.5, unit: "each", originalText: "1/2 onion, thinly sliced" },
      { name: "Carrot", quantity: 1, unit: "cup", originalText: "1 cup shredded carrot" },
      { name: "Green cabbage", quantity: 0.25, unit: "each", originalText: "1/4 green cabbage, thinly sliced" },
      { name: "Soy sauce", quantity: 0.25, unit: "cup", originalText: "1/4 cup soy sauce" },
      { name: "Sriracha", quantity: 1, unit: "tbsp", originalText: "1 tbsp sriracha" },
      { name: "Green onion", quantity: 1, unit: "each", originalText: "1 green onion, sliced" },
      { name: "Sesame seeds", quantity: 1, unit: "tbsp", originalText: "1 tbsp sesame seeds" }
    ],
    steps: [
      "Heat vegetable oil in a large skillet over medium heat.",
      "Add garlic and ginger and cook until fragrant.",
      "Add pork and cook until browned.",
      "Push pork aside and add sesame oil.",
      "Add cabbage, onion, and carrots. Stir to combine.",
      "Add soy sauce and sriracha.",
      "Cook for 5-8 minutes, until cabbage is tender."
    ]
  },
  {
    name: "Pine Straw Ham",
    servings: 6,
    tags: ["Meat"],
    ingredients: [
      { name: "Apple juice", quantity: 2, unit: "cup", originalText: "2 cups apple juice" },
      { name: "Brown sugar", quantity: 0.25, unit: "cup", originalText: "1/4 cup brown sugar" },
      { name: "Ground sage", quantity: 0.25, unit: "tsp", originalText: "1/4-1/2 tsp ground sage" },
      { name: "Dried rosemary sprigs", quantity: 1, unit: "cup", originalText: "1 cup dried rosemary sprigs" },
      { name: "Ham slices", quantity: 2.5, unit: "lb", originalText: "2-3 lbs ham slices" }
    ],
    steps: [
      "Heat apple juice and brown sugar until sugar dissolves.",
      "Add sage and heat for a few minutes.",
      "Place ham slices in a slow cooker with rosemary sprigs between slices.",
      "Pour mixture over ham.",
      "Heat on high for 1-2 hours."
    ]
  },
  {
    name: "Pork Barbacoa",
    servings: 8,
    tags: ["Meat"],
    ingredients: [
      { name: "Pork shoulder", quantity: 3, unit: "lb", originalText: "3 lbs pork shoulder" },
      { name: "Light brown sugar", quantity: 0.75, unit: "cup", originalText: "3/4 cup light brown sugar" },
      { name: "Chili powder", quantity: 2.5, unit: "tsp", originalText: "2 1/2 tsp chili powder" },
      { name: "Paprika", quantity: 1, unit: "tsp", originalText: "1 tsp paprika" },
      { name: "Onion powder", quantity: 1, unit: "tsp", originalText: "1 tsp onion powder" },
      { name: "Garlic powder", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp garlic powder" },
      { name: "Salt", quantity: 0.75, unit: "tsp", originalText: "3/4 tsp salt, or to taste" },
      { name: "Black pepper", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp black pepper" },
      { name: "Chicken broth", quantity: 2, unit: "cup", originalText: "2 cups chicken broth" },
      { name: "Tomato paste", quantity: 1.5, unit: "tbsp", originalText: "1 1/2 tbsp tomato paste" }
    ],
    steps: [
      "Place pork shoulder in a slow cooker.",
      "Mix remaining ingredients until well blended and pour over pork.",
      "Cook on low for 7-8 hours.",
      "Remove pork and trim fat.",
      "Shred pork and return to slow cooker for 1-2 hours.",
      "Skim excess fat from the surface."
    ]
  },

  // COOKIES
  {
    name: "No Bake Cookies",
    servings: 24,
    tags: ["Cookies", "Desserts"],
    ingredients: [
      { name: "Sugar", quantity: 2, unit: "cup", originalText: "2 cups sugar" },
      { name: "Butter", quantity: 1, unit: "stick", originalText: "1 stick butter" },
      { name: "Cocoa powder", quantity: 0.25, unit: "cup", originalText: "1/4 cup cocoa" },
      { name: "Milk", quantity: 0.5, unit: "cup", originalText: "1/2 cup milk" },
      { name: "Vanilla extract", quantity: 1, unit: "tsp", originalText: "1 tsp vanilla" },
      { name: "Oatmeal", quantity: 3, unit: "cup", originalText: "3 cups oatmeal" },
      { name: "Peanut butter", quantity: 0.5, unit: "cup", originalText: "1/2 cup peanut butter" }
    ],
    steps: [
      "Mix sugar, butter, cocoa, and milk in a saucepan and bring to a boil.",
      "Remove from heat and add vanilla, oatmeal, and peanut butter.",
      "Mix well and drop onto a covered cookie sheet.",
      "Cool in the freezer until hard."
    ]
  },
  {
    name: "Chocolate Chip Cookie",
    servings: 12,
    tags: ["Cookies"],
    ingredients: [
      { name: "All-purpose flour", quantity: 1.5, unit: "cup", originalText: "1 1/2 cups all-purpose flour" },
      { name: "Cornstarch", quantity: 1, unit: "tsp", originalText: "1 tsp cornstarch" },
      { name: "Baking soda", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp baking soda" },
      { name: "Salt", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp salt" },
      { name: "Semi-sweet chocolate chips", quantity: 1, unit: "cup", originalText: "1 cup semi-sweet chocolate chips" },
      { name: "Unsalted butter", quantity: 0.5, unit: "cup", originalText: "1/2 cup unsalted butter, room temperature" },
      { name: "Brown sugar", quantity: 0.667, unit: "cup", originalText: "2/3 cup packed brown sugar" },
      { name: "Granulated sugar", quantity: 2, unit: "tbsp", originalText: "2 tbsp granulated sugar" },
      { name: "Eggs", quantity: 1, unit: "each", originalText: "1 large egg" },
      { name: "Vanilla extract", quantity: 1, unit: "tsp", originalText: "1 tsp vanilla extract" }
    ],
    steps: []
  },

  // DESSERTS
  {
    name: "Cream Cheese Frosting",
    servings: 12,
    tags: ["Desserts"],
    ingredients: [
      { name: "Unsalted butter", quantity: 0.5, unit: "cup", originalText: "1/2 cup unsalted butter, softened" },
      { name: "Cream cheese", quantity: 8, unit: "oz", originalText: "1 8 oz package cream cheese, softened" },
      { name: "Vanilla extract", quantity: 1, unit: "tsp", originalText: "1 tsp vanilla" },
      { name: "Powdered sugar", quantity: 3, unit: "cup", originalText: "3 cups powdered sugar, plus more as needed" }
    ],
    steps: [
      "Beat butter and cream cheese in a mixer for 2-3 minutes.",
      "Stir in vanilla.",
      "Add powdered sugar and mix until combined."
    ]
  },
  {
    name: "Easy Fast Brownies",
    servings: 12,
    tags: ["Desserts"],
    ingredients: [
      { name: "All-purpose flour", quantity: 1, unit: "cup", originalText: "1 cup all-purpose flour" },
      { name: "Cocoa powder", quantity: 1, unit: "cup", originalText: "1 cup cocoa powder" },
      { name: "Butter", quantity: 1, unit: "cup", originalText: "1 cup melted butter" },
      { name: "Eggs", quantity: 4, unit: "each", originalText: "4 large eggs" },
      { name: "Sugar", quantity: 2, unit: "cup", originalText: "2 cups sugar" },
      { name: "Salt", quantity: 0.5, unit: "tsp", originalText: "1/2 tsp salt, omit if using salted butter" }
    ],
    steps: [
      "Mix all ingredients.",
      "Bake at 350 degrees for 20-25 minutes."
    ]
  },
  {
    name: "The Best Brownies",
    servings: 9,
    tags: ["Desserts"],
    ingredients: [
      { name: "Vegetable oil", quantity: 0.5, unit: "cup", originalText: "1/2 cup oil; do not double oil when doubling recipe" },
      { name: "Sugar", quantity: 1, unit: "cup", originalText: "1 cup sugar" },
      { name: "Vanilla extract", quantity: 1, unit: "tsp", originalText: "1 tsp vanilla" },
      { name: "Eggs", quantity: 2, unit: "each", originalText: "2 large eggs" },
      { name: "Baking powder", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp baking powder" },
      { name: "Cocoa powder", quantity: 0.333, unit: "cup", originalText: "1/3 cup cocoa" },
      { name: "Salt", quantity: 0.25, unit: "tsp", originalText: "1/4 tsp salt" },
      { name: "Flour", quantity: 0.5, unit: "cup", originalText: "1/2 cup flour" }
    ],
    steps: [
      "Mix oil and sugar until well blended.",
      "Add eggs and vanilla and stir until just combined.",
      "Mix dry ingredients in a separate bowl.",
      "Stir dry ingredients into oil and sugar mixture.",
      "Pour into a greased 9x9 pan.",
      "Bake in a preheated oven at 350 degrees for 20 minutes.",
      "Cool completely before cutting.",
      "When doubling, use a 9x13 pan and cook longer than 20 minutes."
    ]
  },
  {
    name: "Chocolate Frosting",
    servings: 12,
    tags: ["Desserts"],
    ingredients: [
      { name: "Unsalted butter", quantity: 0.5, unit: "cup", originalText: "1/2 cup unsalted butter, room temperature" },
      { name: "Cocoa powder", quantity: 0.333, unit: "cup", originalText: "1/3 cup unsweetened cocoa powder" },
      { name: "Powdered sugar", quantity: 1, unit: "cup", originalText: "1 cup powdered sugar" },
      { name: "Vanilla extract", quantity: 1, unit: "tsp", originalText: "1 tsp vanilla extract" },
      { name: "Salt", quantity: 0.125, unit: "tsp", originalText: "1/8 tsp salt" },
      { name: "Milk or heavy cream", quantity: 1, unit: "dash", originalText: "Dash of milk or heavy cream if needed", optional: true }
    ],
    steps: []
  },

  // INCOMPLETE SOURCE RECIPES
  {
    name: "Tomato Gravy",
    servings: 0,
    tags: ["Sauces and Dressings"],
    ingredients: [],
    steps: [],
    description: "Recipe title provided, but ingredients and instructions were not included."
  }
];
