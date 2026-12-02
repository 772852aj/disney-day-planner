/*
  Food and drinks from Disney's own menu pages (fetched by scripts/build-food.py).
  "free" means that item's name is on the Egg Allergy-Friendly list or the Milk Allergy-Friendly list
  at that restaurant. A price is copied only when the same menu shows one. Otherwise the price is null
  and the allergen stays "unknown". Holiday shows below are still from the family's posts.
*/
(function (K) {
  const dine = K.dine, cdine = K.cdine;
  const CONFIRM = "Confirm this with the cast member at the counter before you order.";

  const FOOD = [
    {
      "id": "f-pym",
      "place": "Pym Test Kitchen",
      "park": "dca",
      "land": "ac",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Recalculated Breakfast",
          "price": "$10.99",
          "desc": "Scrambled Egg served with Bacon, Crispy Potato Bites and Dairy Friendly Bread",
          "egg": "contains",
          "dairy": "free"
        },
        {
          "name": "Impossible™ Quantum Garden Breakfast",
          "price": "$12.49",
          "desc": "served with Crispy Potato Bites and Focaccia Toast",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Nano Eggs-periment 101",
          "price": "$8.99",
          "desc": "Served with a Cuties® Mandarin Orange and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "contains",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Side Bacon",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Side Turkey Bacon",
          "price": "$4.49",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Pepper Particle Pasta",
          "price": "$16.99",
          "desc": "Campanelli Pasta topped with Grilled Chicken, Spicy Tomato Cream Sauce, Chimichurri and Parmesan",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Kid's Buttered Noodles",
          "price": "$9.99",
          "desc": "Campanelli Pasta tossed in Melted Butter, served with a Cuties® Mandarin Orange and choice of Small DASANI® Bottled Water or Small Lowfat Milk",
          "egg": "free",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Plant-based Neutron Nachos",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. Blue and Red Corn Tortilla Chips, Impossible™ Taco Meat, Seasoned Black Beans, Cheese Sauce, Pico De Gallo, Sour Cream and Pickled Jalapenos",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Kids' Bite-sized Grilled Cheese",
          "price": null,
          "desc": "Melted Cheddar on Toasted Sourdough, served with a Cuties® Mandarin, Yogurt and choice of small DASANI Water or small Lowfat Milk",
          "egg": "free",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Side Cuties® Mandarin Orange",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Side Slaw",
          "price": "$2.79",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Side Crispy Potato Bites",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Quantum Pretzel",
          "price": null,
          "desc": "453.8 grams, Bavarian-style Pretzel",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Semi-Formulated French Toast",
          "price": "$8.99",
          "desc": "with Turkey Bacon, Blueberry-flavored Popping Spheres, Berry Jamaica Syrup, Whipped Cream and Sprinkles, served with a Cuties® Mandarin Orange and choice of small DASANI® Bottled Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "PB&J Flavor Lab",
          "price": "$8.99",
          "desc": "assemble your own experiment - smooth Peanut Butter, Strawberry Jelly and Pym Particle Bread, served with a Cuties® Mandarin, Yogurt and choice of Small Lowfat Milk or Small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Formulated French Toast",
          "price": "$11.99",
          "desc": "Bacon, Blueberry-flavored Popping Spheres, Jamaica Syrup, Whipped Cream and Sprinkles",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Verde Variant Chilaquiles",
          "price": "$13.49",
          "desc": "Tortilla Chips tossed in Tomatillo Salsa with Scrambled Eggs, Bacon, Pico de Gallo, Cotija, Pickled Onions and Crema",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "French Dip Grilled Cheese",
          "price": "$17.99",
          "desc": "Sliced Prime Rib and Mozzarella with Onion Mayo, Caramelized Onions and Beef Jus, served with Potato Bites (Experiment No. 1918)",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Not so Little Chicken Sandwich",
          "price": "$16.99",
          "desc": "Fried Chicken Breast, Teriyaki and Red Chili Sauces, and Pickled Cabbage Slaw on Brioche, served with crispy Potato Bites",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Humongous Taco Salad",
          "price": "$15.79",
          "desc": "Taco Shell loaded with Romaine tossed in Chipotle Ranch, topped with Chicken, Corn, Bell Pepper, Cotija and Avocado",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Neutron Nachos",
          "price": "$14.99",
          "desc": "Blue and Red Corn Tortilla Chips, Impossible™ Taco Meat, Seasoned Black Beans, Cheese Sauce, Pico De Gallo, Sour Cream and Pickled Jalapeños",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Subatomic Chicken Sandwich",
          "price": "$10.99",
          "desc": "crispy Breaded Chicken Breast on a Soft Roll, served with a Cuties® Mandarin, Yogurt and choice of Small Lowfat Milk or Small DASANI® Water",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Bite-sized Grilled Cheese",
          "price": "$8.99",
          "desc": "Melted Cheddar on Toasted Sourdough, served with a Cuties® Mandarin, Yogurt and choice of small DASANI Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Coffee",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/pym-test-kitchen/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/pym-test-kitchen/menus/"
    },
    {
      "id": "f-boardwalk",
      "place": "Boardwalk Pizza & Pasta",
      "park": "dca",
      "land": "pp",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Cheese Pizza - Slice",
          "price": "$9.49",
          "desc": "Tomato Sauce with a generous topping of Mozzarella Cheese",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Pepperoni Pizza - Slice",
          "price": "$9.99",
          "desc": "Tomato Sauce topped with Mozzarella Cheese and slices of Pepperoni",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Applesauce",
          "price": "$2.39",
          "desc": "",
          "egg": "free",
          "dairy": "free",
          "snack": true
        },
        {
          "name": "Plant-based Creamy Marinara Primavera",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. Rigatoni with Marinara-Coconut Cream Sauce and Seasonal Vegetables",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Cuties®️ Mandarin Orange",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Kid's Pasta with Pomodoro Sauce",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. served with a Cuties® Mandarin Orange and a Yogurt Smoothie, with choice of small Lowfat Milk or small DASANI® Water",
          "egg": "unknown",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Spaghetti with Turkey Meatballs",
          "price": "$8.99",
          "desc": "served with a Cuties® Mandarin Orange and an Applesauce with choice of small Lowfat Milk or small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Spaghetti with Meatballs",
          "price": "$12.99",
          "desc": "with Pomodoro Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Four-Cheese Roasted Garlic Chicken Pasta",
          "price": "$14.79",
          "desc": "Rigatoni tossed in Cream Sauce with Roasted Garlic, Asiago, Parmesan, Romano and Mozzarella",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Italian Sausage Pesto Pizza-Slice",
          "price": "$10.49",
          "desc": "Tomato Cream Sauce, Mozzarella Cheese, Italian Sausage, Basil Pesto and Bruschetta",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Italian Sausage Pesto Pizza-Whole",
          "price": "$55.99",
          "desc": "Tomato Cream Sauce, Mozzarella Cheese, Italian Sausage, Basil Pesto and Bruschetta",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Cheese Pizza - Whole",
          "price": "$51.99",
          "desc": "Tomato Sauce with a generous topping of Mozzarella Cheese",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Pepperoni Pizza - Whole",
          "price": "$53.99",
          "desc": "Tomato Sauce topped with Mozzarella Cheese and slices of Pepperoni",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Creamy Marinara Primavera",
          "price": "$14.79",
          "desc": "Rigatoni with Marinara-Coconut Cream Sauce and Seasonal Vegetables",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Wedge Salad",
          "price": "$14.79",
          "desc": "Wedged Lettuce, Bacon, Tomato, Ranch Blue Cheese Dressing, Pickled Onion and Crispy Onion",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Side Caesar Salad",
          "price": "$5.79",
          "desc": "Crisp Romaine Lettuce, Caesar Dressing, Croutons and Shaved Parmesan",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Cookie Butter Trifle",
          "price": "$8.49",
          "desc": "Cookie Butter Cheesecake Mousse and Vanilla Chantilly, topped with a Spice Cookie",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Coffee",
          "price": "$5.49",
          "desc": "Regular or Decaffeinated",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/boardwalk-pizza-pasta/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/boardwalk-pizza-pasta/menus/"
    },
    {
      "id": "f-flos",
      "place": "Flo's V8 Cafe",
      "park": "dca",
      "land": "cl",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "\"Big Dipper\" Cheeseburger",
          "price": "$15.99",
          "desc": "Beef Patty, American Cheese, B&B Pickles, and Caramelized Onions on Toasted Bun, with Pepperoncini Cheese Sauce, choice of Cuties® Mandarin Oranges or Fries",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Chicken Fenders",
          "price": "$13.99",
          "desc": "Crispy Chicken Strips with choice of Cuties® Mandarin Oranges or Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Tuned-up Chicken Fenders",
          "price": "$14.99",
          "desc": "Crispy Chicken Strips Tossed in choice of sauce with choice of Cuties® Mandarin Oranges or Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Fast Track Loaded Fries",
          "price": "$12.49",
          "desc": "Fries topped with Hearty Chili, Pepperoncini Cheese Sauce, Sliced Pepperoncini and Diced Onions",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Fillmore Groovy Greens",
          "price": "$11.99",
          "desc": "Romaine and Kale, Bean & Corn Salad, Cucumbers, Tomatoes, Crispy Quinoa, Toasted Sunflower Seeds, and Zesty Dressing",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Micro Burger",
          "price": "$8.99",
          "desc": "with a Cuties® Mandarin Orange and Carrots.",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Mack's Mac & Cheese",
          "price": "$8.49",
          "desc": "with a Cuties® Mandarin Orange and Carrots",
          "egg": "free",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Ka-Cheese Burger",
          "price": null,
          "desc": "Beef Patty, American Cheese, Lettuce, Tomato, and B&B Pickles on a Toasted Bun, with choice of Cuties® Mandarin Oranges or Fries",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Winner's Circle Chicken & Waffles",
          "price": null,
          "desc": "Crispy, Golden-Fried Chicken and Buttermilk Waffle with Whipped Butter and Maple Syrup",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Fillmore Groovy Greens with Crispy Chicken Fenders",
          "price": null,
          "desc": "Romaine and Kale, Bean & Corn Salad, Cucumbers, Tomatoes, Crispy Quinoa, Toasted Sunflower Seeds, Crispy Chicken Fenders and Zesty Dressing",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Side Fries",
          "price": "$4.79",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Flo's Classic Shake",
          "price": "$8.49",
          "desc": "Vanilla, Chocolate, or Strawberry Shake topped with \"Road Gravel\"",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Hamburger",
          "price": null,
          "desc": "Beef Patty, Lettuce, Tomato, B&B Pickles on toasted Bun, with choice of Cuties® Mandarin Oranges or Fries",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Mini Buckwheat Waffles",
          "price": "$8.49",
          "desc": "with a Cuties® Mandarin, Carrots and choice of Small Lowfat Milk or Small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Ka-Cheeseburger",
          "price": "$14.79",
          "desc": "Beef Patty, American Cheese, Lettuce, Tomato and B & B Pickles on a Toasted Bun, with choice of Cuties® Mandarin Oranges or Fries",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Winner's Circle Chicken and Waffle",
          "price": "$17.49",
          "desc": "Crispy, Golden-Fried Chicken and Buttermilk Waffle with Whipped Butter and Maple Syrup",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Fillmore Groovy Greens with Chicken Fenders",
          "price": "$14.79",
          "desc": "Crispy Chicken Strips, Romaine, Kale, Bean & Corn Salad, Cucumbers, Tomatoes, Crispy Quinoa, Toasted Sunflower Seeds and Zesty Dressing",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Cup of Chili",
          "price": "$7.99",
          "desc": "Hearty Chili, Cheddar Cheese, Diced Onions and Cone-shaped Cornbread",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Cold Brew",
          "price": "$6.99",
          "desc": "Joffrey’s Shakin’ Jamaican™ Cold Brew",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/flos-v8-cafe/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/flos-v8-cafe/menus/"
    },
    {
      "id": "f-smoke",
      "place": "Smokejumpers Grill",
      "park": "dca",
      "land": "gp",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Chorizo Burrito",
          "price": "$15.49",
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names egg and milk. Sausage, Chorizo, Egg, Cheese, Hash Browns and Avocado Sauce with Molcajete Salsa, served with a choice of Cuties® Mandarin Oranges or Breakfast Seasoned Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Breakfast Seasoned Fries",
          "price": "$4.79",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Double Impossible™ Cheeseburger",
          "price": "$16.29",
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. two Impossible™ Patties, Dairy-free Cheddar, Lettuce, Tomato, Pickles, Grilled Onion and Plant-based Sauce, served with Cuties® Mandarin Oranges or Fries",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Disney Check Double Base Camp Burger",
          "price": null,
          "desc": "Double Beef Patty Slider served with Cuties® Mandarin, Yogurt Smoothie and choice of small Lowfat Milk or small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Fries",
          "price": "$4.79",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Chocolate Shake",
          "price": "$8.49",
          "desc": "",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Vanilla Shake",
          "price": "$8.49",
          "desc": "",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Spicy Chicken Sandwich",
          "price": "$14.99",
          "desc": "Hand-breaded Chicken, spicy Chipotle Sauce, Lettuce and Pickles served with Cuties® Mandarin Oranges or Crinkle-cut Fries",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "French Toast Sticks",
          "price": "$9.99",
          "desc": "with Powdered Sugar and Maple Syrup",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Kids' Breakfast Sandwich",
          "price": "$8.49",
          "desc": "Turkey Bacon, Egg and Cheddar, served with Cuties® Mandarin Orange and choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions.",
          "egg": "contains",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Double Basecamp Burger",
          "price": "$8.99",
          "desc": "Double Beef Patty Slider served with Cuties® Mandarin Orange, Applesauce and choice of small Lowfat Milk or small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Chicken Tenders",
          "price": "$13.99",
          "desc": "served with Cuties® Mandarin Orange, Applesauce and choice of small Lowfat Milk or small DASANI® Water",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Breakfast Sandwich",
          "price": "$13.99",
          "desc": "Sausage, Egg, Cheddar, Hash Browns, SJG Sauce and Green Chile on a Toasted Bun, served with Cuties® Mandarin Oranges or Breakfast Seasoned Fries",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Classic Breakfast Burrito",
          "price": "$15.99",
          "desc": "Sausage, Bacon, Egg, Cheddar and Hash Browns with Molcajete Salsa, served with Cuties® Mandarin Oranges or Breakfast Seasoned Fries",
          "egg": "contains",
          "dairy": "contains"
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/smokejumpers-grill/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/smokejumpers-grill/menus/"
    },
    {
      "id": "f-redrose",
      "place": "Red Rose Taverne",
      "park": "disneyland",
      "land": "fl",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Little Town Harvest Bowl",
          "price": "$9.99",
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names egg. Mix of Quinoa, Roasted Mushrooms and Cauliflower with Arugula and Marinated Tomatoes over Fries, topped with Spicy Aïoli",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Kids' POWER Pack",
          "price": null,
          "desc": "A Cuties® Mandarin Orange, Applesauce, Carrots and Whole Grain \"Fish\" Crackers with choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "free",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Plant-based Little Town Harvest Bowl",
          "price": null,
          "desc": "Mix of Quinoa, Roasted Mushrooms and Cauliflower with Arugula and Marinated Tomatoes over Fries, topped with Spicy Aïoli",
          "egg": "contains",
          "dairy": "free"
        },
        {
          "name": "Bonjour! Breakfast",
          "price": "$9.49",
          "desc": "Scrambled Eggs served with Hash Brown, Bacon and Sausage",
          "egg": "contains",
          "dairy": "free"
        },
        {
          "name": "Kids' Hamburger",
          "price": null,
          "desc": "with a Cuties® Mandarin Orange, Applesauce and small DASANI® Water",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "POWER Pack",
          "price": "$6.99",
          "desc": "A Cuties® Mandarin Orange, Applesauce, Carrots and Whole Grain \"Fish\" Crackers with choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Hamburger",
          "price": "$8.99",
          "desc": "with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "French Toast Cold Brew",
          "price": "$8.49",
          "desc": "Joffrey’s Coffee™ French Roast Cold Brew with Brown Sugar and Vanilla, topped with Cinnamon Cream and Cinnamon Cereal",
          "egg": "unknown",
          "dairy": "contains",
          "coffee": true
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/red-rose-taverne/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/red-rose-taverne/menus/"
    },
    {
      "id": "f-rancho",
      "place": "Rancho del Zocalo Restaurante",
      "park": "disneyland",
      "land": "fr",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Cheese Enchilada Plate",
          "price": "$14.99",
          "desc": "Cheese-filled Corn Tortillas baked in Red Sauce and Cheese, served with Rice and Beans",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Nachos",
          "price": "$14.99",
          "desc": "Tortilla Chips, Beans, Guajillo Cheese Sauce, House-made & Tomatillo Salsas, Red Jalapeños, Sour Cream and Guacamole",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Duo of Barbacoa Tacos",
          "price": "$16.49",
          "desc": "Shredded Beef, Corn Tortillas and House-made Salsa, served with Rice, Beans and a Lime Wedge",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Duo of Chicken Tacos",
          "price": "$15.49",
          "desc": "Chicken, Corn Tortillas and House-made Salsa, served with Rice, Beans and a Lime Wedge",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Burrito Sonora with Barbacoa",
          "price": "$16.49",
          "desc": "Flour Tortilla filled with Shredded Beef, Rice and Beans, topped with Red Sauce, Sour Cream and Cotija, served with Rice, Beans and a Lime Wedge",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Burrito Sonora with Chicken",
          "price": "$15.49",
          "desc": "Flour Tortilla filled with Chicken, Rice and Beans, topped with Red Sauce, Sour Cream and Cotija, served with Rice, Beans and a Lime Wedge",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Pollo Asado",
          "price": "$19.99",
          "desc": "served with Rice, Beans, Tomatillo Salsa and Corn Tortillas",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Bean and Cheese Burrito",
          "price": "$8.99",
          "desc": "with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "free",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Cheese Quesadilla",
          "price": "$8.99",
          "desc": "Whole Wheat Tortilla filled with Jack and Cheddar, served with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "free",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Beef Taquitos",
          "price": "$8.99",
          "desc": "Two Taquitos filled with shredded Beef with a Cuties® Mandarin Orange, Applesauce",
          "egg": "free",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Plant-based Duo of Al Pastor Cauliflower Tacos",
          "price": null,
          "desc": "Cauliflower Al Pastor, Corn Tortillas and House-made Salsa, served with Rice, Beans and a Lime Wedge",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Tortilla Chips",
          "price": "$4.79",
          "desc": "Corn Tortilla Chips tossed with Salt",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Guacamole",
          "price": "$2.99",
          "desc": "Avocado, Cilantro and Lime Juice",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Fresas Con Crema",
          "price": "$7.99",
          "desc": "Strawberries with Sweet Cream",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Cinnamon Crisps",
          "price": "$4.79",
          "desc": "Fried Flour Tortilla Strips dusted with Cinnamon Sugar",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Pozole",
          "price": "$13.49",
          "desc": "Pork Pozole, Onions, Cabbage, Lime Wedge and Sliced Radishes, served with Corn Tortilla Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Chicken Tostada Salad",
          "price": "$15.49",
          "desc": "Chicken with Pico de Gallo, Sour Cream, Rice, Beans, Cotija, Guacamole and Lime Cilantro-Avocado Dressing",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Duo of Cauliflower Tacos",
          "price": "$15.49",
          "desc": "Cauliflower Al Pastor, Corn Tortillas and House-made Salsa, served with Rice, Beans and a Lime Wedge",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Chocolate Café",
          "price": "$8.49",
          "desc": "A blend of Hot Chocolate, Espresso, Cream and Coconut",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaf",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/rancho-del-zocalo-restaurante/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/rancho-del-zocalo-restaurante/menus/"
    },
    {
      "id": "f-plaza",
      "place": "Plaza Inn",
      "park": "disneyland",
      "land": "ms",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Penne Pasta",
          "price": "$8.49",
          "desc": "Kid's Pasta and Marinara Sauce with Applesauce and Carrots with choice of Small Lowfat Milk or Small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Kids' Chicken Tenders",
          "price": "$8.99",
          "desc": "Chicken Tenders and Mashed Potatoes served with choice of Carrots or Apple Sauce and choice of small Lowfat Milk or small DASANI® Water",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Assorted Cereal",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Made-to-Order Omelets",
          "price": null,
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Scrambled Eggs",
          "price": null,
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Sausage",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Bacon",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Biscuits and Gravy",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Minnie Waffles",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Breakfast Potatoes",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Variety of Muffins, Croissants, Danish, and Fruit",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Chicken",
          "price": "$21.99",
          "desc": "three pieces of Chicken, fried to a golden brown, seasoned with distinctive Herbs and Spices, served with Mashed Potatoes and Gravy, Buttermilk Biscuit and seasonal Vegetables",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "A character breakfast reservation may be a different meal from the menu below. This is table service. Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/plaza-inn/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/plaza-inn/menus/"
    },
    {
      "id": "f-jolly",
      "place": "Jolly Holiday Bakery Cafe",
      "park": "disneyland",
      "land": "ms",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Jolly Holiday Combo",
          "price": "$14.49",
          "desc": "Toasted Cheese Sandwich with Tomato Basil Soup",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Toasted Cheese Sandwich on Sourdough",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Toasted Cheese Sandwich with Tomato Basil Soup",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Tomato Basil Soup",
          "price": null,
          "desc": "served with a fresh Breadstick",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Kids' Turkey Sandwich",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. served with Tomato, Lettuce, Seasonal Fruit and Carrots with Small DASANI® Water or Small Lowfat Milk.",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Turkey on Ciabatta",
          "price": null,
          "desc": "Tomato, Lettuce and Honey-Mustard Aïoli served with House-made Chips",
          "egg": "contains",
          "dairy": "free"
        },
        {
          "name": "Turkey Sandwich",
          "price": "$8.49",
          "desc": "served with Applesauce, Carrots and choice of Small Lowfat Milk or Small DASANI® Water. Meets Disney Nutrition Guidelines for complete Meals without Substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Macaroni and Cheese",
          "price": "$8.49",
          "desc": "served with Applesauce, Carrots and choice of Small Lowfat Milk or Small DASANI® Water",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Jolly Chopped Salad",
          "price": "$14.79",
          "desc": "Mixed Greens, Chopped Deli Meats, Italian Relish, Garbanzos and Olives with Creamy Italian Vinaigrette​ and a fresh Breadstick",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Bacon & Egg Croissant",
          "price": "$9.49",
          "desc": "flaky Croissant filled with Egg, Bacon, Cheese, and Hollandaise Sauce",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Bacon & Egg Croissant with Fruit",
          "price": "$11.49",
          "desc": "Flaky Croissant filled with Egg, Bacon, Cheese and Hollandaise Sauce, served with a Cuties® Mandarin Orange",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Yogurt Parfait",
          "price": "$6.99",
          "desc": "Fruit and Vanilla Yogurt topped with Granola",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "rich Milk Chocolate flavor",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Thanks-mas Sandwich",
          "price": "$15.49",
          "desc": "Oven-roasted Turkey Breast, Stuffing, Gravy and Cranberry Sauce on Sourdough Bread, served with House-made Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Roast Beef and Cheddar on a Hoagie Roll",
          "price": "$11.49",
          "desc": "Tomato, Lettuce, Pickled Red Onion and Whole-Grain Mustard Aïoli, served with House-made Chips",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Toasted Cheese",
          "price": "$9.69",
          "desc": "Melted White Cheddar and Cheddar Cheese on Toasted Sourdough Bread",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Breadstick",
          "price": "$1.99",
          "desc": "warm Garlic & Herb Breadstick",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Espresso - Single",
          "price": "$4.49",
          "desc": "Regular or Decaffeinated",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Espresso - Double",
          "price": "$5.49",
          "desc": "Regular or Decaffeinated",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Cappuccino",
          "price": "$6.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Caffè Latte",
          "price": "$6.99",
          "desc": "Regular or Decaffeinated",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/jolly-holiday-bakery-cafe/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/jolly-holiday-bakery-cafe/menus/"
    },
    {
      "id": "f-bengal",
      "place": "Bengal Barbecue",
      "park": "disneyland",
      "land": "al",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Chicken Teriyaki Skewer",
          "price": "$6.99",
          "desc": "Chicken Skewer in Teriyaki Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Pork & Vegetable Skewer",
          "price": "$7.29",
          "desc": "Grilled Pork Belly and Asparagus in Tamarind Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Banyan Beef Skewer",
          "price": "$7.99",
          "desc": "Hot and Spicy Beef Skewer",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Bengal Beef Skewer",
          "price": "$7.99",
          "desc": "Beef Skewer in Sweet Zulu Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Bengal Rice Plate",
          "price": "$19.99",
          "desc": "Choice of Two Regular Skewers served with Jasmine Rice, Pineapple Slaw",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Garlic Naan",
          "price": "$5.79",
          "desc": "Grilled Bread, basted with Herb Butter",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Bulgogi Bean Salad",
          "price": "$6.49",
          "desc": "Cucumber, Edamame, Chickpeas and Bell Peppers, tossed in Ginger-Scallion Dressing",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/bengal-barbecue/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/bengal-barbecue/menus/"
    },
    {
      "id": "f-harbour",
      "place": "Harbour Galley",
      "park": "disneyland",
      "land": "nos",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Fresh Fruit",
          "price": "$5.49",
          "desc": "",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Soup in a Sourdough Bread Bowl",
          "price": "$13.99",
          "desc": "Fresh-baked Sourdough Bread Bowl with Clam Chowder",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Crab and Shrimp Roll",
          "price": "$18.99",
          "desc": "Jumbo Lump Crab and Shrimp Salad Sandwich, served with a bag of Potato Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Ratatouille Soup",
          "price": "$12.99",
          "desc": "Roasted Tomatoes, Garlic, Zucchini and Eggplant, garnished with Roasted Squash and Eggplant, with Garlic Bread Topper",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Brown Butter Maple Cold Brew",
          "price": "$7.99",
          "desc": "Joffrey's Coffee™ Beignet-flavored Cold Brew with Maple and Brown Butter Syrup, topped with Brown Butter Cold Foam",
          "egg": "unknown",
          "dairy": "contains",
          "coffee": true
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney lists some items without egg, or without milk, and none without both. Ask before you order.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/harbour-galley/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/harbour-galley/menus/"
    },
    {
      "id": "f-hungry",
      "place": "Hungry Bear Barbecue Jamboree",
      "park": "disneyland",
      "land": "cc",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Barbecue Salad",
          "price": "$15.79",
          "desc": "Chopped Brisket, Romaine & Kale Mixed Greens, Cucumber, Carrots, Corn Rib and Chile-Lime Vinaigrette",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Smoked Barbecue Combo Platter",
          "price": "$22.99",
          "desc": "A selection of House-smoked Meats with Baked Beans, House Slaw, White Bread and Pickled Vegetables. Select 2: Pork Spareribs, Sausage Link, Pulled Pork or Beef Brisket",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Smoked Angus Beef Burger with Pulled Pork",
          "price": "$19.49",
          "desc": "Golden Aïoli, Pickled Red Onions, B & B Pickles and Crispy Onions on an Allergy-Friendly Bun, with choice of House Slaw or Beer-battered Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Barbecue Pulled Pork Sandwich",
          "price": "$16.99",
          "desc": "Tangy BBQ Sauce, House Slaw and B & B Pickles, on an Allergy-friendly Bun, with choice of House Slaw or Beer-battered Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Smoked Beef Brisket Sandwich",
          "price": "$18.99",
          "desc": "Tangy BBQ Sauce, Pickled Red Onions and Pickled Jalapeños, on an Allergy-friendly Bun, with choice of House Slaw or Beer-battered Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Plant-based Corn Ribs Plate",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names egg and milk. Chile-Lime Aïoli, Parmesan, Crispy Onions, Cilantro and Scallions, with House Slaw and Beer-battered Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Classic Cheeseburger",
          "price": "$14.79",
          "desc": "American Cheese and Lettuce, with choice of House Slaw or Beer-battered Fries",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Kid's Hamburger",
          "price": null,
          "desc": "served with a Cuties® Mandarin Orange, Applesauce and small DASANI® Bottled Water",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Classic Hamburger",
          "price": null,
          "desc": "Lettuce and 1000 Island on an Allergy-friendly Bun, with choice of House Slaw or Beer-battered Fries",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Hamburger",
          "price": "$8.99",
          "desc": "served with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Chicken Tenders",
          "price": "$8.99",
          "desc": "served with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Corn Ribs Plate",
          "price": "$15.79",
          "desc": "Chile-Lime Aïoli, Parmesan, Crispy Onions, Cilantro and Scallions, with Coleslaw and Beer-battered Fries",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Grizzly Pumpkin Cold Brew Latte",
          "price": "$7.99",
          "desc": "Joffrey's Coffee™ French Roast Cold Brew with Whipped Cream Topper and Pumpkin Spice, topped with a Gingerbread Candy",
          "egg": "unknown",
          "dairy": "contains",
          "coffee": true
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/hungry-bear-barbecue/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/hungry-bear-barbecue/menus/"
    },
    {
      "id": "f-troubadour",
      "place": "Troubadour Tavern",
      "park": "disneyland",
      "land": "fl",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Magic “Asparagus” Pretzel",
          "price": "$3.99",
          "desc": "Pretzel Rod covered in White Chocolate",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Mud Cake Cold Brew",
          "price": "$8.49",
          "desc": "Joffrey’s Coffee™ French Roast Cold Brew with Malted Milk Topper, Fudge Brownie Bits and Sprinkles",
          "egg": "unknown",
          "dairy": "contains",
          "coffee": true
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/troubadour-tavern/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/troubadour-tavern/menus/"
    },
    {
      "id": "f-refresh",
      "place": "Refreshment Corner",
      "park": "disneyland",
      "land": "ms",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Mickey Mouse Pretzel",
          "price": "$6.29",
          "desc": "Warm Mickey-shaped Pretzel served dusted with Coarse Salt",
          "egg": "free",
          "dairy": "free",
          "snack": true
        },
        {
          "name": "Jalapeño Cheese-filled Pretzel",
          "price": "$7.29",
          "desc": "Warm Jalapeño Cheese-filled Pretzel",
          "egg": "free",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Cream Cheese-filled Pretzel",
          "price": "$7.29",
          "desc": "Warm Cream Cheese-filled Pretzel",
          "egg": "free",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Chili Cheese Dog Basket",
          "price": "$10.79",
          "desc": "All-Beef Hot Dog topped with Home-style Chili, Shredded Cheese and Onion, served with a Cuties® Mandarin Orange or a Small Bag of Chips",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Hearty Chili",
          "price": "$13.99",
          "desc": "In a Sourdough Bread Bowl",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "All-Beef Hot Dog",
          "price": null,
          "desc": "Featuring a Premium Hot Dog served on a Bun, includes a Cuties® Mandarin Orange or small bag of Chips",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Kids' POWER Pack",
          "price": null,
          "desc": "A Cuties® Mandarin, Applesauce, Carrots, and Whole-Grain \"Fish\" Crackers with choice of Small Lowfat Milk or Small DASANI® Bottled Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "free",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Chili Dog Basket",
          "price": null,
          "desc": "Featuring a Premium Hot Dog served on a Bun, includes a Cuties® Mandarin Orange or small bag of Chips",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "POWER Pack",
          "price": "$6.99",
          "desc": "Applesauce, a Cuties® Mandarin, Carrots, and Whole-Grain \"Fish\" Crackers with choice of Small Lowfat Milk or Small DASANI® Bottled Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Cheese Cup",
          "price": "$1.39",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Cinnamon Roll Pretzel",
          "price": "$8.29",
          "desc": "Cream Cheese-filled Pretzel topped with Cinnamon Sugar and Cream Cheese Icing",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Philly Cheese Potato",
          "price": "$14.99",
          "desc": "Baked Potato filled with Italian Sausage, Thinly-sliced Steak, Bell Peppers, Pepperoncini, Cheese Sauce and Cherry Pepper Spread",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "All-Beef Hot Dog Basket",
          "price": "$9.79",
          "desc": "includes a Cuties® Mandarin Orange or a Small Bag of Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Mac & Cheese in a Sourdough Bread Bowl",
          "price": "$13.99",
          "desc": "Mac & Cheese served in a Sourdough Bread Bowl with Shredded Cheese",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Mac & Cheese Dog Basket",
          "price": "$11.79",
          "desc": "All-Beef Hot Dog topped with Macaroni and Cheese, Bacon Bits and served with a Cuties® Mandarin Orange or a Small Bag of Chips",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Mac & Cheese Chili in a Sourdough Bread Bowl",
          "price": "$13.99",
          "desc": "Mac & Cheese and Hearty Chili served in a Sourdough Bread Bowl with Shredded Cheese",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/refreshment-corner/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/refreshment-corner/menus/"
    },
    {
      "id": "f-galactic",
      "place": "Galactic Grill",
      "park": "disneyland",
      "land": "tl",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Chicken & Veggie Rice Bowl",
          "price": "$8.49",
          "desc": "Steamed Rice topped with Apricot-marinated Chicken and Roasted Vegetables served with Applesauce, a Cuties® Mandarin and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Seasonal Fresh Fruit",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Plant-based Soy Chorizo Breakfast Burrito",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names egg and milk. Soy Chorizo, Spiced Potatoes, Grilled Peppers, Onions, Egg, Cheddar, Pico de Gallo and Chipotle Sauce in a Spinach Flour Tortilla",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Grilled Chicken Salad",
          "price": "$14.79",
          "desc": "Mixed Lettuce with Grilled Chicken, Cucumber, Tomato, Onion, Red Pepper and Feta, served with Italian Dressing",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Kids' Hamburger",
          "price": "$8.99",
          "desc": "served with a Cuties® Mandarin Orange and Carrots",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Cheeseburger",
          "price": null,
          "desc": "served with Lettuce and Cheese with choice of Greek Yogurt, Fresh Fruit, or Fries",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Plant-based Chopped Salad",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. Mixed Lettuce with Cucumber, Tomato, Onion, Red Pepper, Beans and Parmesan, served with Italian Dressing",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Side of Fries",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Hamburger",
          "price": null,
          "desc": "with Lettuce, served with Fresh Fruit or Fries",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Mini Meteor Pancake Kids Meal",
          "price": "$8.99",
          "desc": "Eggs, Bacon, Mini Pancakes, Seasonal Fruit and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "contains",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Macaroni and Cheese",
          "price": "$8.49",
          "desc": "served with applesauce, a Cuties® Mandarin and choice of Small Lowfat Milk or Small DASANI® Water.",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Chicken Tenders & Waffles",
          "price": "$14.99",
          "desc": "Chicken Tenders and Buttermilk Waffles topped with Fresh Fruit and Powdered Sugar, served with a Maple Cream Sauce and Galactic Tangy Sauce",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "American Breakfast Burrito",
          "price": "$12.99",
          "desc": "Flour Tortilla with Egg, Bacon, Sausage, Hash Browns, and Cheese",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Seasonal Fruit",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Soy Chorizo Country Breakfast Burrito",
          "price": "$12.99",
          "desc": "Soy Chorizo, Spiced Potatoes, Grilled Peppers, Onions, Egg, Cheddar, Pico de Gallo and Chipotle Sauce in a Spinach Flour Tortilla",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Holiday Pomegranate Punch",
          "price": "$7.99",
          "desc": "Sprite® and Pomegranate, Cranberry & Orange Juices, garnished with Cranberries and an Orange Wedge",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Cold Brew Coffee",
          "price": "$6.99",
          "desc": "smooth and rich Cold Brew Coffee served over Ice",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Merry Cranberry Crispy Chicken Sandwich",
          "price": "$14.99",
          "desc": "with Cranberry-Orange Marmalade BBQ Sauce, Provolone, Onion Rings and Arugula, served on a Toasted Bun with your choice of a Cuties® Mandarin Orange or Fries",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Steakhouse Burger",
          "price": "$17.29",
          "desc": "Angus Beef Patty, Brown Sugar Spiced Bacon, Provolone, Crispy Onions and House Steak Sauce, served on a Toasted Bun with your choice of a Cuties® Mandarin Orange or French Fries",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "The Tenderverse",
          "price": "$13.99",
          "desc": "Chicken Tenders served with choice of Cuties® Mandarin Orange or Fries",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/galactic-grill/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/galactic-grill/menus/"
    },
    {
      "id": "f-alien",
      "place": "Alien Pizza Planet",
      "park": "disneyland",
      "land": "tl",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Count Down Chicken Fusilli",
          "price": "$14.79",
          "desc": "Fusilli Pasta topped with Seasoned Grilled Chicken, Parmesan-Pesto Cream Sauce, Sun-dried Tomatoes and Parmesan",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Count Down Shrimp Fusilli",
          "price": "$15.79",
          "desc": "Fusilli Pasta topped with Shrimp, Parmesan Pesto Cream Sauce, Sun-dried Tomatoes and Parmesan",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Mega Pepperoni - Slice",
          "price": "$9.99",
          "desc": "Celestial Tomato Sauce topped with Mozzarella and extra large slices of Pepperoni",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Mozz-114 Cheese Pizza - Slice",
          "price": "$9.49",
          "desc": "Celestial Tomato Sauce topped with a generous topping of Mozzarella",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Spaghetti with Marinara",
          "price": "$12.99",
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. Spaghetti tossed in Marinara Sauce, topped with Parmesan",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Satellite Salad",
          "price": "$5.79",
          "desc": "Mixed Greens topped with Tomatoes, Carrots, and Cucumbers with Italian",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Garlon Bread",
          "price": "$5.79",
          "desc": "served warm with zesty Dipping Sauce",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Kids' Space-ghetti with Meatballs",
          "price": null,
          "desc": "served with a Cuties® Mandarin Orange and Carrot",
          "egg": "free",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Kid-Size Cheese Pizza",
          "price": null,
          "desc": "served with a Cuties® Mandarin Orange, and Carrot",
          "egg": "free",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Pepperoni Pizza",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. Dairy-free Cheese and Pepperoni with Marinara Sauce",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Cheese Pizza",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. Dairy-free Cheese with Marinara Sauce",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Macaroni and Cheese",
          "price": "$8.49",
          "desc": "served with Carrots, a Cuties® Mandarin Orange and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Space-getti with Meatballs",
          "price": "$8.99",
          "desc": "served with Carrots, a Cuties® Mandarin, and choice of Small Lowfat Milk or Small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Spaghetti & Meatballs",
          "price": "$14.79",
          "desc": "Spaghetti tossed in Marinara Sauce, topped with Meatballs and Parmesan",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Whole Pepperoni Pizza Family Combo",
          "price": "$88.49",
          "desc": "Whole 16-inch Pepperoni Pizza served Family-style with Four Breadsticks, Two Side Salads and Four Fountain Beverages",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Whole Cheese Pizza Family Combo",
          "price": "$86.99",
          "desc": "Whole 16-inch Cheese Pizza served Family-style with Four Breadsticks, Two Side Salads and Four Fountain Beverages",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Centurion Chicken Caesar Salad",
          "price": "$14.79",
          "desc": "Grilled Chicken Breast atop crisp Romaine Lettuce tossed in Caesar Dressing, with Croutons and Parmesan Cheese",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/alien-pizza-planet/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/alien-pizza-planet/menus/"
    },
    {
      "id": "f-dock",
      "place": "Docking Bay 7 Food and Cargo",
      "park": "disneyland",
      "land": "ge",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Bounty Bun with Spiced Beef and Pork",
          "price": "$15.99",
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names egg. with Tomato Chutney, Golden Aïoli, Sautéed Blue Onions",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Surabat Valley Greens Chicken Salad",
          "price": "$14.79",
          "desc": "with Roasted Herb-Marinated Chicken, Quinoa-Veggie Mix, Mini Peppers, Olives, Cilantro Dressing",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Plant-based Surabat Valley Greens Salad",
          "price": null,
          "desc": "with Quinoa-Veggie Mix, Mini Peppers, Olives, Cilantro Dressing",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Plant-based Youngling Garden Patty Bun",
          "price": null,
          "desc": "Bao Bun, Impossible® Beef, Broccolini, House Sauce, Cuties® Mandarin Orange, served with choice of small DASANI® Water or small Lowfat Milk",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Youngling Garden Patty Bun",
          "price": "$10.99",
          "desc": "Bao Bun, Impossible™ Patty, Broccolini, House Sauce, Cuties® Mandarin Orange served with choice of small Lowfat Milk or small DASANI® Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions.",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Youngling Cheesy Noodles with Fried Chicken Tip-Yip",
          "price": "$10.99",
          "desc": "served with choice of small Lowfat Milk or small DASANI® Water",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Adelphi Cheesy Noodles with Fried Chicken Tip-Yip",
          "price": "$18.99",
          "desc": "with Pancetta, Toasted Herb Breadcrumbs, Sweet and Spicy Chili Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Fried Chicken Baos",
          "price": "$14.99",
          "desc": "Two Crispy Chicken Baos, Sweet Chili Sauce, Scallion Salad, Cucumber Coins",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Surabat Valley Greens Salad",
          "price": "$11.99",
          "desc": "with Quinoa-Veggie Mix, Mini Peppers, Olives, Cilantro Dressing",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Meiloorun Juice",
          "price": "$7.99",
          "desc": "Pineapple Juice, Minute Maid® Lemonade, Pineapple, Blueberry, Cranberry & Lemon Juices, Desert Pear",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Moof Juice",
          "price": "$7.99",
          "desc": "Simply Fruit Punch®, Simply Orange® with Pineapple, Chipotle-Pineapple",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Cold Brew Black Caf",
          "price": "$8.49",
          "desc": "topped with Sweet Cream Cheese and Chocolate Puffs",
          "egg": "unknown",
          "dairy": "contains",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/docking-bay-7-food-and-cargo/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/docking-bay-7-food-and-cargo/menus/"
    },
    {
      "id": "f-ronto",
      "place": "Ronto Roasters",
      "park": "disneyland",
      "land": "ge",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Ronto-less Garden Wrap",
          "price": "$14.49",
          "desc": "Impossible™ Sausage, spicy Kimchi Slaw, sweet Pickled Cucumber, Gochujang Spread, wrapped in Pita",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Moof Juice",
          "price": "$7.99",
          "desc": "Simply Fruit Punch®, Simply Orange® with Pineapple, Chipotle-Pineapple",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Meiloorun Juice",
          "price": "$7.99",
          "desc": "Pineapple Juice, Minute Maid® Lemonade, with Blueberry, Cranberry Juice, Lemon Juice, and Desert Pear",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cold Brew Black Caf",
          "price": "$8.49",
          "desc": "Cold Brew Coffee topped with Sweet Cream Cheese, Chocolate Puffs",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Fried Falumpaset Cheese Skewer",
          "price": "$8.49",
          "desc": "Crispy Potato, Mustard-Cheese Dipping Sauce",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Ronto Wrap",
          "price": "$14.49",
          "desc": "Roasted Pork, Grilled Pork Sausage, Peppercorn Sauce, tangy Slaw, wrapped in Pita",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/ronto-roasters/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/ronto-roasters/menus/"
    },
    {
      "id": "f-milk",
      "place": "Milk Stand",
      "park": "disneyland",
      "land": "ge",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Wookiee Ookiee",
          "price": "$8.49",
          "desc": "Pecan Chocolate Shortbread, Salted Caramel",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Blue Milk with Golden Lichen Paddy Frog Eggs",
          "price": "$9.49",
          "desc": "Blue Milk with Strawberry Purée, Golden Lychee Popping Spheres",
          "egg": "contains",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Pink Milk",
          "price": "$8.99",
          "desc": "Plant-based Rice Milk blend with sweet and fruity characteristics",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Blue Milk",
          "price": "$8.99",
          "desc": "Plant-based blend of Coconut and Rice Milk with alluring fruity characteristics",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/milk-stand/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/milk-stand/menus/"
    },
    {
      "id": "f-kat",
      "place": "Kat Saka's Kettle",
      "park": "disneyland",
      "land": "ge",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Caramel Apple Popped Grains",
          "price": "$8.49",
          "desc": "with Caramel Apple Seasoning",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Black Caf Slushy",
          "price": "$8.49",
          "desc": "Cold Brew Slushy, Chocolate Cookie Sweet Cream, Crème-filled Chocolate Cookie Crumbles",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Black Spire Waffle with Dipping Sauce",
          "price": "$7.49",
          "desc": "Waffle with Sugar Clusters and Whipped Cream, Crème-filled Chocolate Cookie Crumble Dip",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Crait Butter Popped Grains",
          "price": "$8.49",
          "desc": "with Crait Red Salt",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/kat-sakas-kettle/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/kat-sakas-kettle/menus/"
    },
    {
      "id": "f-stage",
      "place": "Stage Door Café",
      "park": "disneyland",
      "land": "fr",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Chili-Cheese Fries",
          "price": "$13.99",
          "desc": "Fries topped with Hearty Chili, Beef, Shredded Cheese, Sour Cream and Green Onions",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Beer-battered Fish and Chips",
          "price": "$14.99",
          "desc": "Hand-battered Fish served with Fries and House-made Tartar Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Mini Corn Dogs with Fries",
          "price": "$10.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Tossed Tenders",
          "price": "$14.99",
          "desc": "Chicken Tenders tossed with choice of Hot Honey Sauce or Mango-Habanero Sauce, served with Cuties® Mandarin Orange or Fries",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Chicken Tenders",
          "price": "$13.99",
          "desc": "with Cuties® Mandarin Orange or Fries and your choice of Dipping Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Churro Funnel Cake",
          "price": "$9.99",
          "desc": "Funnel Cake tossed in Cinnamon Sugar with Caramel Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Classic Funnel Cake",
          "price": "$9.49",
          "desc": "with Powdered Sugar and Whipped Cream",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Strawberry Funnel Cake",
          "price": "$10.49",
          "desc": "with Strawberry Sauce, Powdered Sugar and Whipped Cream",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/stage-door-cafe/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/stage-door-cafe/menus/"
    },
    {
      "id": "f-edel",
      "place": "Edelweiss Snacks",
      "park": "disneyland",
      "land": "fl",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Matterhorn Puff",
          "price": "$7.49",
          "desc": "filled with Cinnamon Apples and Cream, topped with Chocolate and Snow Sugar",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Turkey Leg",
          "price": "$14.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cheesy Garlic Pretzel Bread",
          "price": "$8.29",
          "desc": "Pretzel Bread stuffed with Cheesy Garlic Spread",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Fantasyland Garlic Cheesy Brat",
          "price": "$13.79",
          "desc": "Bratwurst in a Cheesy Garlic Pretzel Bread",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Marinara Sauce",
          "price": "$1.39",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Ranch Dressing",
          "price": "$1.39",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/edelweiss-snacks/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/edelweiss-snacks/menus/"
    },
    {
      "id": "f-maurice",
      "place": "Maurice's Treats",
      "park": "disneyland",
      "land": "fl",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Sea Salt Vanilla Cream",
          "price": "$2.79",
          "desc": "with Sprinkles",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Chocolate Croissant Cookie",
          "price": "$7.49",
          "desc": "Flat Croissant filled with Chocolate and coated in Sugar",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cheesy Garlic Pretzel Bread with Bratwurst",
          "price": "$13.79",
          "desc": "(served after 11am)",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Breakfast Cheesy Pretzel Bread",
          "price": "$13.49",
          "desc": "(served until 11am or while supplies last) with Scrambled Eggs and Sausage",
          "egg": "contains",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Garlic Cheesy Pretzel Bread",
          "price": "$8.29",
          "desc": "Pretzel Bread stuffed with Cheesy Garlic Spread",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Marinara Sauce",
          "price": "$1.39",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Tiramisù Nitro Cold Brew",
          "price": "$8.49",
          "desc": "Nitro Cold Brew with Dark Chocolate Syrup, topped with Tiramisù Cream",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Nitro Cold Brew",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Coffee",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/maurices-treats/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/maurices-treats/menus/"
    },
    {
      "id": "f-wagon",
      "place": "Little Red Wagon",
      "park": "disneyland",
      "land": "ms",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Spicy Chili-Cheese Corn Dog",
          "price": "$14.79",
          "desc": "Classic Corn Dog topped with Spicy Chili, Jalapeño-Cilantro Crema, Cheddar and Hot Cheese Puff Dust, served with choice of Cuties® Mandarin Oranges or Potato Chips",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hand-dipped Corn Dog",
          "price": "$11.29",
          "desc": "with a Cuties® Mandarin Orange or a Small Bag of Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "CHEETOS® Crunchy Cheese Flavored Snacks",
          "price": "$4.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "DORITOS® Nacho Cheese Flavored Tortilla Chips",
          "price": "$4.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "CHEETOS® Crunchy FLAMIN' HOT® Cheese Flavored Snacks",
          "price": "$4.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Pickle",
          "price": "$4.99",
          "desc": "Whole Dill Pickle",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/little-red-wagon/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/little-red-wagon/menus/"
    },
    {
      "id": "f-gibson",
      "place": "Gibson Girl Ice Cream Parlor",
      "park": "disneyland",
      "land": "ms",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Mickey's Ice Cream Truck",
          "price": "$31.99",
          "desc": "with choice of Two-Scoop Sundae. Limit two (2) per person, per transaction. No discounts apply.",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Chocolate Chip Cookie Sundae",
          "price": "$10.79",
          "desc": "two scoops of Vanilla Ice Cream and two Fresh-baked Chocolate Chip Cookies, with Fudge Topping, Whipped Cream and a Cherry",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Firehouse Dalmatian Mint Sundae",
          "price": "$9.79",
          "desc": "two Scoops of Mint Chocolate Chip Ice Cream served in a Waffle Cup with Fudge Topping, Whipped Cream and a Cherry",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Strawberry Street Car Sundae",
          "price": "$12.79",
          "desc": "Strawberry and Vanilla Ice Cream, served in a Dipped Waffle Cup, with Strawberry Topping, Strawberry Crisp and Whipped Cream",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Ice Cream Float",
          "price": "$8.69",
          "desc": "two Scoops of Vanilla Ice Cream served with choice of Barq's® Root Beer, Fanta® Orange, or Coca-Cola®",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Dipped Waffle Cone - Single Scoop",
          "price": "$8.49",
          "desc": "single scoop of Ice Cream served in a Chocolate Dipped Waffle Cone dipped in Peanuts or Rainbow Sprinkles",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Dipped Waffle Cone - Double Scoop",
          "price": "$9.49",
          "desc": "double scoop of Ice Cream served in a Chocolate Dipped Waffle Cone dipped in Peanuts or Rainbow Sprinkles",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Waffle Cone or Cup - Single Scoop",
          "price": "$7.99",
          "desc": "single scoop of Ice Cream served in a Waffle Cone or Waffle Cup",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Waffle Cone or Cup - Double Scoop",
          "price": "$8.99",
          "desc": "double scoop of Ice Cream served in a Waffle Cone or Waffle Cup",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Regular Cone or Regular Cup - Single Scoop",
          "price": "$7.49",
          "desc": "single scoop of Ice Cream served in a Sugar Cone or cup",
          "egg": "unknown",
          "dairy": "contains"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/gibson-girl-ice-cream-parlor/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/gibson-girl-ice-cream-parlor/menus/"
    },
    {
      "id": "f-market",
      "place": "Market House",
      "park": "disneyland",
      "land": "ms",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Iced Snowcap Marshmallow Hot Chocolate - Grande",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Crispy Grilled Cheese on Sourdough",
          "price": "$7.99",
          "desc": "A blend of White Cheddar and Mozzarella on Sourdough Bread, topped with a Parmesan Butter Spread",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Egg, Pesto and Mozzarella Sandwich",
          "price": "$6.49",
          "desc": "Fluffy, Cage-free Egg Frittata with Kale, Basil Pesto and Mozzarella on a Toasted Cheddar & Onion Bun",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Double Smoked Bacon, Cheddar and Egg Sandwich",
          "price": "$6.49",
          "desc": "",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Sausage, Cheddar and Egg Breakfast Sandwich",
          "price": "$5.29",
          "desc": "",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Ham & Swiss Croissant",
          "price": "$5.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Bacon and Gruyère Sous Vide Egg Bites",
          "price": "$5.49",
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Spinach, Feta & Egg White Wrap",
          "price": "$5.99",
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Bacon, Gouda & Egg Sandwich",
          "price": "$5.99",
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Potato, Cheddar & Chive Bake",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Mocha Frappuccino® Blended Beverage - Grande",
          "price": "$7.69",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee Frappuccino® Blended Beverage - Grande",
          "price": "$7.19",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Mocha Cookie Crumble Frappuccino® Blended Beverage - Grande",
          "price": "$7.69",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Peppermint Mocha - Grande",
          "price": "$8.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/market-house/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/market-house/menus/"
    },
    {
      "id": "f-julep",
      "place": "Mint Julep Bar",
      "park": "disneyland",
      "land": "nos",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Enchanted Holiday Cocoa Dip",
          "price": "$1.39",
          "desc": "Whipped Cocoa Peppermint Dip",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Mickey-shaped Beignets - 3 Pack",
          "price": "$7.49",
          "desc": "topped with Powdered Sugar",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Mickey-shaped Beignets - 6 Pack",
          "price": "$11.49",
          "desc": "topped with Powdered Sugar",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Joffrey's Coffee™ Nitro Cold Brew",
          "price": "$7.99",
          "desc": "Nitro Joffrey’s Coffee™ Cold Brew Beignet-flavored",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Cold Brew",
          "price": "$7.49",
          "desc": "Nitro Joffrey’s Coffee™ Cold Brew Beignet-flavored",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "New Orleans Mint Julep",
          "price": "$7.49",
          "desc": "a refreshing Mint Drink with a hint of Lime flavor",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Tea",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/mint-julep-bar/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/mint-julep-bar/menus/"
    },
    {
      "id": "f-veranda",
      "place": "Royal Street Veranda",
      "park": "disneyland",
      "land": "nos",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Uncrustables Sandwich",
          "price": "$6.99",
          "desc": "Peanut Butter and Strawberry Jelly Sandwich, served with a Cuties® Mandarin Orange and Applesauce, with choice of small Lowfat Milk or small DASANI® Water",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Cajun Caesar Chicken Po'Boy",
          "price": "$12.99",
          "desc": "Kale-Romaine Mix tossed with House-made Caesar Dressing, Cajun Chicken and Croutons on a French Roll",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Soup in Sourdough Bread Bowl",
          "price": "$13.99",
          "desc": "served with Choice of Clam Chowder or Broccoli Cheddar",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Monte Cristo Sandwich",
          "price": "$13.99",
          "desc": "filled with Ham, Turkey and Swiss Cheese, dusted with Powdered Sugar and served with Jam",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/royal-street-veranda/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/royal-street-veranda/menus/"
    },
    {
      "id": "f-tiki",
      "place": "Tiki Juice Bar",
      "park": "disneyland",
      "land": "al",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "DOLE Whip® Pineapple Soft Serve in a Sugar Cone",
          "price": "$7.99",
          "desc": "Pineapple DOLE Whip® in a Sugar Cone, topped with Holiday Sprinkles",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "DOLE Whip® Pineapple Soft Serve",
          "price": "$7.49",
          "desc": "DOLE Whip® Pineapple Soft Serve",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "DOLE Whip® Float",
          "price": "$7.99",
          "desc": "DOLE® Pineapple Juice topped with DOLE Whip® Pineapple Soft Serve",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "DOLE® Pineapple Juice",
          "price": "$4.79",
          "desc": "DOLE® Pineapple Juice",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Chamoy Sauce",
          "price": "$1.39",
          "desc": "Dressing Cup",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/tiki-juice-bar/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/tiki-juice-bar/menus/"
    },
    {
      "id": "f-hideaway",
      "place": "The Tropical Hideaway",
      "park": "disneyland",
      "land": "al",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "DOLE Whip® Float",
          "price": "$7.99",
          "desc": "DOLE® Pineapple Juice topped with DOLE Whip® Pineapple Soft Serve",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "DOLE Whip®",
          "price": "$7.49",
          "desc": "DOLE Whip® Soft Serve with choice of DOLE Whip® flavor: Strawberry, Pineapple or Peach",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "DOLE Whip® Swirl Float",
          "price": "$7.99",
          "desc": "DOLE® Pineapple Juice topped with choice of two different DOLE Whip® flavors: Strawberry, Pineapple or Peach",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "DOLE Whip® Swirl",
          "price": "$7.49",
          "desc": "DOLE Whip® Soft Serve",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Miso Soup",
          "price": "$7.79",
          "desc": "Seaweed, Tofu and Green Onion",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Lumpia",
          "price": "$9.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Shrimp and Chive Potstickers",
          "price": "$9.49",
          "desc": "Crispy Chile-Garlic Sauce, Fresh Herbs and Lime",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Lime Chicken Bao",
          "price": "$6.49",
          "desc": "Butternut Squash, fresh Herbs",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Char Siu Bao",
          "price": "$6.49",
          "desc": "Sweet sticky Roasted Pork, in a sweet BBQ Sauce dusted with Paprika",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Trio of Baos",
          "price": "$17.49",
          "desc": "choice of Lime Chicken or Char Siu, in any combination, includes Bao Sauce",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/tropical-hideaway/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/tropical-hideaway/menus/"
    },
    {
      "id": "f-horse",
      "place": "The Golden Horseshoe",
      "park": "disneyland",
      "land": "fr",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Chicken Tenders",
          "price": "$13.99",
          "desc": "with a Cuties® Mandarin Orange and Applesauce, with choice of Small Lowfat Milk or Small DASANI® Water",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "POWER Pack",
          "price": "$6.99",
          "desc": "A Cuties® Mandarin Orange, Applesauce, Carrots and Whole Grain \"Fish\" Crackers with choice of small DASANI® Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Mini Corn Dogs with Fries",
          "price": "$10.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Beer-battered Fish & Chips",
          "price": "$14.99",
          "desc": "Hand-battered Fish and Fries with House-made Tartar Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Side of Fries",
          "price": "$4.79",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Cookie Butter Churro Sundae",
          "price": "$12.29",
          "desc": "Cookie Dough Ice Cream with Cookie Butter Sauce, garnished with a Cinnamon Sugar Churro and Whipped Topping",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Coffee",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/golden-horseshoe-restaurant/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/golden-horseshoe-restaurant/menus/"
    },
    {
      "id": "f-daisy",
      "place": "Café Daisy",
      "park": "disneyland",
      "land": "tt",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Caesar Salad Garden Wrap",
          "price": "$13.49",
          "desc": "Romaine and Kale Salad with Sun-dried Tomato-Bean Spread, Pepitas and Creamy Caesar Dressing, served with Fries",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Chicken Tenders",
          "price": "$8.99",
          "desc": "Chicken Tenders served with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "POWER Pack",
          "price": "$6.99",
          "desc": "A Cuties® Mandarin Orange, Applesauce, Carrots and Whole Grain \"Fish\" Crackers with choice of small DASANI® Water or small Lowfat Milk",
          "egg": "free",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Side Fries",
          "price": "$4.79",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Mac and Cheesy",
          "price": "$8.49",
          "desc": "Mac and Cheese served with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Peppermint S'mores Hot Chocolate",
          "price": "$8.49",
          "desc": "Hot Chocolate, Peppermint & Toasted Marshmallow Syrups, topped with Whipped Cream, Graham Cracker Crumbs and Chocolate Syrup",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Very Merry Cran-Peary",
          "price": "$7.99",
          "desc": "Minute Maid® Zero Sugar Lemonade and Cranberry & Pear Syrups, garnished with Cranberries",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Picnic Time Watermelon Lemonade",
          "price": "$7.99",
          "desc": "Minute Maid® Zero Sugar Lemonade with Watermelon Premium Syrup and Watermelon Gummies",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Granny Goof's Garden Sweet Tea",
          "price": "$7.99",
          "desc": "Gold Peak® Sweet Iced Tea with Honey-Mango Premium Syrup and Mango flavor-filled Spheres",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaf",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Cold Brew",
          "price": "$6.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Nitro Cold Brew Coffee",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/cafe-daisy/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/cafe-daisy/menus/"
    },
    {
      "id": "f-river",
      "place": "River Belle Terrace",
      "park": "disneyland",
      "land": "fr",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Impossible™ Meatloaf",
          "price": "$24.00",
          "desc": "served with choice of two (2) Selections and choice of small DASANI® Water or small Lowfat Milk. (For Egg, Fish/Shellfish, Milk, Peanut and Sesame Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "kid": true,
          "snack": true
        },
        {
          "name": "Shrimp",
          "price": "$12.00",
          "desc": "served with choice of two (2) Selections and choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without Substitutions. (For Gluten/Wheat, Egg, Fish, Milk, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "kid": true,
          "snack": true
        },
        {
          "name": "Mac & Cheese",
          "price": "$12.00",
          "desc": "served with choice of two (2) Selections and with a choice of Small DASANI® Water or Small Lowfat Milk. (For Egg, Fish/Shellfish, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "kid": true,
          "snack": true
        },
        {
          "name": "Chicken Tenders",
          "price": "$12.00",
          "desc": "served with choice of two (2) Selections and choice of small DASANI® Water or small Lowfat Milk. (For Egg, Fish/Shellfish, Peanut/Tree Nut and Sesame Allergies)",
          "egg": "contains",
          "dairy": "unknown",
          "kid": true,
          "snack": true
        },
        {
          "name": "Mashed Potatoes",
          "price": null,
          "desc": "(For Gluten/Wheat, Egg, Fish/Shellfish, Peanut/Tree Nut, and Sesame Allergies)",
          "egg": "contains",
          "dairy": "unknown",
          "kid": true,
          "snack": true
        },
        {
          "name": "Seasonal Vegetables",
          "price": null,
          "desc": "(For Gluten/Wheat, Egg, Fish/Shellfish, Milk, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "kid": true,
          "snack": true
        },
        {
          "name": "Fresh Fruit",
          "price": null,
          "desc": "(For Gluten/Wheat, Egg, Fish/Shellfish, Milk, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "kid": true,
          "snack": true
        },
        {
          "name": "House Chips",
          "price": null,
          "desc": "(For Egg, Fish/Shellfish, Peanut/Tree Nut, and Sesame Allergies)",
          "egg": "contains",
          "dairy": "unknown",
          "kid": true,
          "snack": true
        },
        {
          "name": "Fried Chicken Plate",
          "price": "$26.00",
          "desc": "served with Mashed Potatoes, Garden Farm Vegetables and Creamy Pork Demi-glace (For Egg, Fish/Shellfish, Peanut/Tree Nut and Sesame Allergies)",
          "egg": "contains",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Shrimp Lemon Caper Pasta",
          "price": "$27.00",
          "desc": "Spinach, Tomatoes, Chives and Fried Capers (For Egg, Fish, Peanut/Tree Nut and Sesame Allergies)",
          "egg": "contains",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Wedge Salad",
          "price": "$18.00",
          "desc": "Thick-cut Bacon, Soft-boiled Egg and Heirloom Tomatoes with a Crouton and Creamy Blue Cheese or Buttermilk Ranch Dressing (For Fish/Shellfish*, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Seasonal Vegetables with Chickpea Spread",
          "price": "$11.00",
          "desc": "Peppers, Olives and Cucumbers, with Herbs and Feta (For Gluten/Wheat, Egg, Fish/Shellfish, Milk, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Créme Brûlée",
          "price": "$10.00",
          "desc": "Soft Cream and Harvested Fruit (For Egg, Fish/Shellfish, Milk, Peanut/Tree Nut, Sesame and Soy Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Plant Based Meat Loaf",
          "price": null,
          "desc": "made with Impossible® Beef and served with Roasted Potatoes, Seasonal Vegetables,Tomato Glaze and Fried Shallots (For Egg, Fish/Shellfish, Milk, Peanut/Tree Nut, and Sesame Allergies)",
          "egg": "contains",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Freshly Brewed Joffrey's Coffee™",
          "price": "$5.50",
          "desc": "Regular",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        }
      ],
      "note": "This is table service. Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disneyland/river-belle-terrace/menus/",
      "link": "https://disneyland.disney.go.com/dining/disneyland/river-belle-terrace/menus/"
    },
    {
      "id": "f-award",
      "place": "Award Wieners",
      "park": "dca",
      "land": "hw",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Power Pack",
          "price": "$6.99",
          "desc": "Applesauce, a Cuties® Mandarin, Carrots, and Whole-Grain \"Fish\" Crackers with choice of Small Lowfat Milk or Small DASANI® Bottled Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Mini All-Beef Hot Dog",
          "price": "$5.99",
          "desc": "served with a Cuties® Mandarin Orange, Applesauce and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Plant-based Philly Dog",
          "price": "$11.99",
          "desc": "Topped with Mushrooms, Grilled Onions & Peppers and Crema, served on a Toasted Bun with Cuties® Mandarin Oranges or Fries",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/award-wieners/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/award-wieners/menus/"
    },
    {
      "id": "f-aunt",
      "place": "Aunt Cass Café",
      "park": "dca",
      "land": "sfs",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "San Fransokyo Clam Chowder",
          "price": "$13.99",
          "desc": "Creamy Clam Chowder with Bacon, Potatoes and a hint of White Miso",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Ginger-Sesame Tofu Salad",
          "price": "$14.79",
          "desc": "Marinated Tofu, Romaine Lettuce and Ginger-Sesame Dressing",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Chicken Ginger-Sesame Tofu Salad",
          "price": null,
          "desc": "Marinated Tofu, Romaine Lettuce and Ginger-Sesame Dressing",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Disney Check Meal - Kids' Turkey Sandwich",
          "price": null,
          "desc": "with Cuties® Mandarin Orange, Applesauce, served with choice of small DASANI® water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Side Cuties® Mandarin",
          "price": null,
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Plant-based Ginger-Sesame Tofu Salad",
          "price": null,
          "desc": "Marinated Tofu, Romaine Lettuce and Ginger-Sesame Dressing",
          "egg": "unknown",
          "dairy": "free"
        },
        {
          "name": "Turkey Sandwich",
          "price": "$8.49",
          "desc": "with Cuties® Mandarin Orange, Applesauce, served with choice of small DASANI® water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Mac & Cheese",
          "price": "$8.49",
          "desc": "with Cuties® Mandarin Orange, Applesauce, served with choice of small DASANI® water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Chicken Pot Pie Soup",
          "price": "$13.99",
          "desc": "Chicken Pot Pie in a Bread Bowl",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Chicken Ginger - Sesame Tofu Salad",
          "price": "$18.79",
          "desc": "Marinated Tofu, Romaine Lettuce and Ginger-Sesame Dressing",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Creamy Mac & Cheese",
          "price": "$13.99",
          "desc": "served in a Sourdough Bread Bowl",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Turkey Pesto Sandwich",
          "price": "$13.99",
          "desc": "Roasted Turkey Breast, Pesto Aïoli, Havarti, Bacon, Arugula and Tomato on Dutch Crunch Bread, served with Potato Chips",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Snowman Sourdough Bread",
          "price": "$12.99",
          "desc": "Boudin® Sourdough Bread",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Christmas Tree Pull-apart Sourdough Bread",
          "price": "$12.99",
          "desc": "Boudin® Sourdough Pull-apart Bread",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Candy Cane Sourdough Bread",
          "price": "$12.99",
          "desc": "Boudin® Sourdough Bread",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Dutch Crunch Baguette",
          "price": "$7.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Baymax Bread",
          "price": "$14.99",
          "desc": "Freshly Baked Sourdough",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Sourdough Mickey",
          "price": "$13.99",
          "desc": "freshly Baked Sourdough Mickey shape",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Pumpkin Spice Sweet Cream Cold Brew",
          "price": "$7.99",
          "desc": "with Pumpkin Cream Cheese Topper",
          "egg": "unknown",
          "dairy": "contains",
          "coffee": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/aunt-cass-cafe/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/aunt-cass-cafe/menus/"
    },
    {
      "id": "f-cocina",
      "place": "Cocina Cucamonga Mexican Grill",
      "park": "dca",
      "land": "sfs",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Tacos Dorados de Papa",
          "price": "$11.49",
          "desc": "crispy Potato Tacos topped with Cabbage Slaw, Dairy-free Crema and Tomatillo Salsa",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "QuesaBirria Street Tacos",
          "price": null,
          "desc": "Braised Beef and Cheese Tacos with Tomatillo Salsa and Consomé. Limit 2 per transaction.",
          "egg": "free",
          "dairy": "contains"
        },
        {
          "name": "Carne Asada Street Tacos",
          "price": null,
          "desc": "Citrus-marinated Grilled Steak Tacos with Crushed Avocados and Fuego Salsa",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Pollo Asado Street Tacos",
          "price": null,
          "desc": "Achiote-marinated Grilled Chicken Tacos with Crushed Avocados and Fuego Salsa",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Kids' Pollo Asado Taco",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. served with a Cuties® Mandarin Orange and Yogurt Smoothie, with choice of small DASANI® water or small lowfat Milk",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Kids' Carne Asada Taco",
          "price": null,
          "desc": "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names milk. served with a Cuties® Mandarin Orange and Yogurt Smoothie, with choice of small DASANI® water or small lowfat Milk",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Lime-Cilantro Rice",
          "price": "$3.99",
          "desc": "",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Frijoles Charros",
          "price": "$4.49",
          "desc": "Chorizo and Bacon stewed Pinto Beans",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Carne Asada Taco",
          "price": "$8.99",
          "desc": "served with a Cuties® Mandarin Orange and Applesauce, with choice of small DASANI® water or small lowfat Milk",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Pollo Asado Taco",
          "price": "$8.99",
          "desc": "served with a Cuties® Mandarin Orange and Applesauce, with choice of small DASANI® water or small lowfat Milk",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/cocina-cucamonga-mexican-grill/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/cocina-cucamonga-mexican-grill/menus/"
    },
    {
      "id": "f-lucky",
      "place": "Lucky Fortune Cookery",
      "park": "dca",
      "land": "sfs",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Teriyaki Chicken",
          "price": "$12.99",
          "desc": "with Sautéed Vegetables and Steamed Rice",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "Karaage-inspired Crispy Chicken Sandwich",
          "price": "$16.49",
          "desc": "with Slaw and Togarashi Mayonnaise on a Potato Bun, served with Garlic Chips",
          "egg": "contains",
          "dairy": "free"
        },
        {
          "name": "Kids Chicken and Rice",
          "price": "$8.49",
          "desc": "with Vegetables, Steamed Rice and choice of small DASANI® water or small Lowfat Milk",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Kids Teriyaki Chicken",
          "price": "$8.49",
          "desc": "with Sautéed Vegetables, Steamed Rice and choice of small DASANI® water",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Plant-based San Fransokyo Noodle Stir-fry",
          "price": null,
          "desc": "Fried Tofu, Broccoli, Mushrooms, Sesame Oil and Soy Sauce",
          "egg": "free",
          "dairy": "unknown"
        },
        {
          "name": "Plant-based Kids San Fransokyo Noodle Stir-Fry",
          "price": null,
          "desc": "Fried Tofu, Broccoli, Mushrooms, Sesame Oil and Soy Sauce and a small Dasani Water",
          "egg": "free",
          "dairy": "free",
          "kid": true
        },
        {
          "name": "Pot Stickers",
          "price": "$8.99",
          "desc": "crispy Vegetable and Chicken Pot Stickers",
          "egg": "free",
          "dairy": "free"
        },
        {
          "name": "San Fransokyo Noodle Stir-fry",
          "price": "$15.79",
          "desc": "Fried Tofu, Broccoli, Mushrooms, Sesame Oil and Soy Sauce and a small DASANI® water",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Orange Chicken Rice Bowl",
          "price": "$15.49",
          "desc": "Sweet Orange-glazed Chicken with Sautéed Vegetables, Mandarin Oranges and Steamed Rice",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "San Fransokyo Noodle Stir-fry with Karaage-inspired Crispy Chicken",
          "price": "$19.99",
          "desc": "Fried Tofu, Broccoli, Mushrooms, Sesame Oil and Soy Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Beef Birria Ramen",
          "price": "$15.99",
          "desc": "with Consomé, served with House-made Birria, Soft-boiled Egg, Monterey Jack, Cilantro, Roasted Corn, Onions and Radish",
          "egg": "contains",
          "dairy": "unknown"
        }
      ],
      "note": "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/lucky-fortune-cookery/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/lucky-fortune-cookery/menus/"
    },
    {
      "id": "f-corndog",
      "place": "Corn Dog Castle",
      "park": "dca",
      "land": "pg",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Original Corn Dog",
          "price": "$11.29",
          "desc": "dipped in Corn Batter and fried to a golden Brown served with Cuties® Mandarin or Small Bag of Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot-Link Corn Dog",
          "price": "$11.49",
          "desc": "dipped in Corn Batter and fried to a golden brown served with Cuties® Mandarin or Small Bag of Chips",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Cheddar Cheese Stick",
          "price": "$10.49",
          "desc": "dipped in Corn Batter and fried to a golden Brown served with Cuties® Mandarin or Small Bag of Chips",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/corn-dog-castle/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/corn-dog-castle/menus/"
    },
    {
      "id": "f-jackjack",
      "place": "Jack-Jack Cookie Num Nums",
      "park": "dca",
      "land": "pp",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Jack-Jack Cookie Num Num",
          "price": "$9.50",
          "desc": "warm Chocolate Chip Cookie",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "The IncrediCookie",
          "price": "$8.00",
          "desc": "Gluten-friendly Jam-filled Cookie",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Dunkin Donuts Grab n Go Coffee",
          "price": "$7.00",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/jack-jack-cookie-num-nums/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/jack-jack-cookie-num-nums/menus/"
    },
    {
      "id": "f-churro",
      "place": "Señor Buzz Churros",
      "park": "dca",
      "land": "pp",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Cinnamon Super Galaxy Churro",
          "price": "$7.00",
          "desc": "Cinnamon-Sugar Churro",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/senor-buzz-churros/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/senor-buzz-churros/menus/"
    },
    {
      "id": "f-snowman",
      "place": "Adorable Snowman Frosted Treats",
      "park": "dca",
      "land": "pp",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "It's Lemon!",
          "price": "$7.49",
          "desc": "Choice of Non-Dairy Lemon, Mango or Raspberry Soft-serve in choice of Cup or Cone",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Mango!",
          "price": "$7.49",
          "desc": "Nondairy Mango Soft-serve in choice of Cup or Cone",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Raspberry!",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's a Flight!",
          "price": "$9.19",
          "desc": "Non-Dairy Lemon, Raspberry and Mango Soft Serve Flight",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Pixar Pier Frosty Parfait",
          "price": "$9.19",
          "desc": "with choice of Non-Dairy Lemon, Mango or Raspberry Soft Serve with Blue Raspberry Swirl",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Lemon and Mango Swirl!",
          "price": "$7.49",
          "desc": "Nondairy Lemon and Mango Soft-serve in choice of Cup or Cone",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Raspberry and Lemon Swirl!",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Raspberry and Mango Swirl!",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Chile-Lime Lemon!",
          "price": "$9.19",
          "desc": "Non-Dairy Lemon Soft Serve with Chamoy, Chile Lime Seasoning and Diced Mango",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "It's Chile-Lime Raspberry!",
          "price": "$8.49",
          "desc": "Non-Dairy Raspberry Soft Serve with Chamoy, Chile Lime Seasoning and Diced Mango",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/adorable-snowman-frosted-treats/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/adorable-snowman-frosted-treats/menus/"
    },
    {
      "id": "f-angry",
      "place": "Angry Dogs",
      "park": "dca",
      "land": "pp",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Angry Dog",
          "price": "$10.79",
          "desc": "spicy All-Beef Hot Dog with a small bag of Hot \"Fries\"",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Slightly Annoyed Dog",
          "price": "$9.79",
          "desc": "not-so-spicy Hot Dog served with Potato Chips",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/angry-dogs/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/angry-dogs/menus/"
    },
    {
      "id": "f-poultry",
      "place": "Poultry Palace",
      "park": "dca",
      "land": "pp",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Chicken Drumstick Box",
          "price": "$12.49",
          "desc": "served with Slaw",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Chimichanga",
          "price": "$8.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Jumbo Smoked Turkey Leg",
          "price": "$14.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Buttered Corn on the Cob",
          "price": "$5.59",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Chili-Lime Corn on the Cob",
          "price": "$5.59",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Large Bag of Chips",
          "price": "$4.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/poultry-palace/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/poultry-palace/menus/"
    },
    {
      "id": "f-cozy",
      "place": "Cozy Cone Motel",
      "park": "dca",
      "land": "cl",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Churro",
          "price": "$7.49",
          "desc": "with Dipping Sauce",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Jerry's Junk Truck Cone",
          "price": "$14.99",
          "desc": "Chopped Fried Chicken, Garlic Mashed Potatoes, Chicken Gravy and Cheese, topped with Green Onions",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Chili Cone Queso",
          "price": "$12.99",
          "desc": "Beef Chili, Cheddar Cheese and Corn Chips served in a Bread Cone",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Bacon Mac 'n' Cheese",
          "price": "$12.99",
          "desc": "creamy Mac 'n' Cheese mixed with Roasted Bacon served in a Bread Cone",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Chimichanga",
          "price": "$8.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Popcorn Scoop",
          "price": "$7.49",
          "desc": "with choice of Popcorn flavor",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/cozy-cone-motel/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/cozy-cone-motel/menus/"
    },
    {
      "id": "f-fillmore",
      "place": "Fillmore's Taste-In",
      "park": "dca",
      "land": "cl",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Pineapple with Chamoy",
          "price": "$4.49",
          "desc": "Pineapple Spear, Chamoy and Chile-Lime Seasoning",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Assorted Whole Fruits",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Assorted Chips",
          "price": "$4.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Pickles",
          "price": "$4.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Mini Babybel® snack cheese - 3-pack",
          "price": "$3.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Cuties® Mandarin 3-pack",
          "price": "$5.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/fillmores-taste-in/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/fillmores-taste-in/menus/"
    },
    {
      "id": "f-rita",
      "place": "Rita's Turbine Blenders",
      "park": "dca",
      "land": "sfs",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Japanese Peanuts",
          "price": "$7.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Hot Blueberry Cider",
          "price": "$7.99",
          "desc": "Hot Blueberry Apple Cider",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Turbine Twirler - Wild Cherry",
          "price": "$7.79",
          "desc": "with Peach Gummy Ring",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Turbine Twirler - Lemon-Lime",
          "price": "$7.79",
          "desc": "with Peach Gummy Ring",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Turbine Twirler - Strawberry",
          "price": "$7.79",
          "desc": "with Peach Gummy Ring",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Turbine Twirler - Blue Raspberry",
          "price": "$7.79",
          "desc": "with Peach Gummy Ring",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/ritas-turbine-blenders/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/ritas-turbine-blenders/menus/"
    },
    {
      "id": "f-clara",
      "place": "Clarabelle's Hand-Scooped Ice Cream",
      "park": "dca",
      "land": "bvs",
      "kinds": [
        "food"
      ],
      "rain": false,
      "items": [
        {
          "name": "Mickey's Ice Cream Truck",
          "price": "$31.99",
          "desc": "served with Oswald Sundae. Limit ten (10) per person, per transaction. No discounts apply.",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Dipped Waffle Cone or Cup - Single Scoop",
          "price": "$8.49",
          "desc": "single scoop in a dipped Waffle Cone or Cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Dipped Waffle Cone or Cup - Double Scoop",
          "price": "$9.49",
          "desc": "double scoop in a dipped Waffle Cone or Cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Dipped Waffle Cone or Cup - Triple Scoop",
          "price": "$10.49",
          "desc": "Triple Scoop in a Dipped Waffle Cone or Waffle Cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Waffle Cone or Cup - Single Scoop",
          "price": "$7.99",
          "desc": "single scoop in a Waffle Cone or Waffle Cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Waffle Cone or Cup - Double Scoop",
          "price": "$8.99",
          "desc": "double scoop in a Waffle Cone or Waffle Cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Waffle Cone or Cup - Triple Scoop",
          "price": "$9.99",
          "desc": "Triple Scoop in a Waffle Cone or Waffle Cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Regular Cone or Regular Cup - Single Scoop",
          "price": "$7.49",
          "desc": "single scoop in a regular Sugar Cone or regular cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Regular Cone or Regular Cup - Double Scoop",
          "price": "$8.49",
          "desc": "double scoop in a regular Sugar Cone or regular cup",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Regular Cone or Regular Cup - Triple Scoop",
          "price": "$9.49",
          "desc": "Triple scoop in a Cup or Cone",
          "egg": "unknown",
          "dairy": "unknown"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/clarabelles-hand-scooped-ice-cream/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/clarabelles-hand-scooped-ice-cream/menus/"
    },
    {
      "id": "f-fiddler",
      "place": "Fiddler, Fifer & Practical Cafe",
      "park": "dca",
      "land": "bvs",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Iced Snowcap Marshmallow Hot Chocolate",
          "price": "$7.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Bacon, Gouda and Egg Breakfast Sandwich",
          "price": "$5.99",
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Sausage, Cheddar and Egg Breakfast Sandwich",
          "price": "$5.29",
          "desc": "",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Double Smoked Bacon, Cheddar and Egg Sandwich",
          "price": "$6.49",
          "desc": "",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Bacon and Gruyère Sous Vide Egg Bites",
          "price": "$5.49",
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Ham & Swiss Croissant",
          "price": "$5.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Potato, Cheddar & Chive Bake",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Spinach, Feta & Egg White Wrap",
          "price": "$5.99",
          "desc": "",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Egg, Pesto & Mozzarella Sandwich",
          "price": "$6.49",
          "desc": "",
          "egg": "contains",
          "dairy": "contains"
        },
        {
          "name": "Mickey Gingerbread",
          "price": "$8.99",
          "desc": "Soft Gingerbread Mickey Cookie. Limit five (5) per person, per transaction",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cinnamon Coffee Cake",
          "price": "$5.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Mocha Frappuccino® Blended Beverage - Grande",
          "price": "$7.69",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee Frappuccino® Blended Beverage - Grande",
          "price": "$7.19",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Mocha Cookie Crumble Frappuccino® Blended Beverage - Grande",
          "price": "$7.69",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/fiddler-fifer-and-practical-cafe/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/fiddler-fifer-and-practical-cafe/menus/"
    },
    {
      "id": "f-schmooz",
      "place": "Schmoozies!",
      "park": "dca",
      "land": "hw",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Espresso - Single",
          "price": "$4.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Espresso - Double",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Iced Cold Brew Coffee",
          "price": "$6.99",
          "desc": "Cold Brew Coffee served over Ice",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Whole Milk",
          "price": "$4.49",
          "desc": "16 oz",
          "egg": "unknown",
          "dairy": "contains"
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/schmoozies-smoothies/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/schmoozies-smoothies/menus/"
    },
    {
      "id": "f-fairfax",
      "place": "Fairfax Market",
      "park": "dca",
      "land": "hw",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Assorted Whole Fruits",
          "price": null,
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Pickles",
          "price": "$4.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cuties® Mandarin 3-pack",
          "price": "$5.99",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Assorted Chips",
          "price": "$4.29",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Chicharrones",
          "price": "$5.49",
          "desc": "with side of Hot Sauce of Lime",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Mini Babybel® snack cheese - 3-pack",
          "price": "$3.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/fairfax-fruit-market/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/fairfax-fruit-market/menus/"
    },
    {
      "id": "f-studio",
      "place": "Studio Catering Co.",
      "park": "dca",
      "land": "hw",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Southern Holiday Brisket Tacos",
          "price": "$12.99",
          "desc": "Chipotle BBQ Brisket, Corn Salsa, Cotija, Crema and Lime Wedge",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Holiday Leftover Burrito",
          "price": "$14.99",
          "desc": "Turkey, Stuffing, Sweet Potato Bites, Cranberry Sauce with a side of Gravy",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Mickey Mouse Pretzel",
          "price": "$6.29",
          "desc": "Warm Mickey-shaped Pretzel served dusted with Coarse Salt",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cheese Cup",
          "price": "$1.39",
          "desc": "",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "Magic Key Ursula Straw Clip",
          "price": "$9.49",
          "desc": "with purchase of beverage at time of purchase. Limit one (1) per person, per Magic Key Pass, per transaction. No discounts apply.",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/studio-catering-co/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/studio-catering-co/menus/"
    },
    {
      "id": "f-paradise",
      "place": "Paradise Garden Grill",
      "park": "dca",
      "land": "pg",
      "kinds": [
        "food",
        "coffee"
      ],
      "rain": false,
      "items": [
        {
          "name": "Cheese Quesadilla",
          "price": "$8.99",
          "desc": "Whole Wheat Tortilla filled with Jack and Cheddar, served with a Cuties® Mandarin Orange and Applesauce, with choice of small DASANI® Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          "egg": "unknown",
          "dairy": "contains",
          "kid": true
        },
        {
          "name": "Street-style Taco",
          "price": "$8.99",
          "desc": "Al Pastor Taco in a Corn Tortilla, served with Spanish Rice and Refried Beans and choice of small DASANI® Water or small Lowfat Milk",
          "egg": "unknown",
          "dairy": "unknown",
          "kid": true
        },
        {
          "name": "Chilaquiles Carnitas Torta",
          "price": "$14.99",
          "desc": "Red Chilaquiles, Refried Beans, Avocado Spread, Queso Fresco, Pickled Red Onions and a Fried Egg, served with Chips",
          "egg": "contains",
          "dairy": "unknown"
        },
        {
          "name": "Loaded Chicken Quesadilla",
          "price": "$15.49",
          "desc": "with Achiote Chicken mixed with Roasted Peppers & Onions, topped with Chipotle Crema, Guacamole and Pico de Gallo",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Al Pastor Tacos",
          "price": "$14.99",
          "desc": "Pineapple-Achiote-marinated Pork with Avocado Spread and Tomatillo Salsa, served with Spanish Rice, Refried Beans and Queso Fresco",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Tacos Dorados de Camarón",
          "price": "$15.49",
          "desc": "Shrimp Tacos fried to a Golden Brown, topped with Zesty Slaw, Salsa Roja, Salsa Macha, and Cheese, served with Spanish Rice and Refried Beans",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Esquites Loaded Chips",
          "price": "$10.99",
          "desc": "Chile-Lime Chips topped with Corn Kernels, Cotija Cheese, Chile-Lime Seasoning and Chile-Lime Crema",
          "egg": "unknown",
          "dairy": "contains"
        },
        {
          "name": "Carne Asada Wet Burrito",
          "price": "$14.99",
          "desc": "Marinated Steak Tips, Spanish Rice, Refried Beans and Avocado Crema, topped with Salsa Verde and Crema",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown"
        },
        {
          "name": "Coffee - Regular",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        },
        {
          "name": "Coffee - Decaffeinated",
          "price": "$5.49",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "coffee": true
        }
      ],
      "note": "Disney's page has an allergy heading here and no dishes under it. Nothing is marked free. Ask a cast member.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/paradise-garden-grill/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/paradise-garden-grill/menus/"
    },
    {
      "id": "f-shawarma",
      "place": "Shawarma Palace",
      "park": "dca",
      "land": "ac",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Breakfast Shawarma",
          "price": "$14.49",
          "desc": "Bacon, Sausage, Egg, Cheddar Cheese, and Potato Bites served in a Pita Wrap, with Spicy Harissa Sauce",
          "egg": "contains",
          "dairy": "contains",
          "snack": true
        },
        {
          "name": "New York's Tastiest",
          "price": "$14.49",
          "desc": "Chicken Shawarma Wrap with Garlic Hummus, Cucumber, Tomato, and Pickled Onion, served with Cucumber Tzatziki Sauce",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/shawarma-palace/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/shawarma-palace/menus/"
    },
    {
      "id": "f-terran",
      "place": "Terran Treats",
      "park": "dca",
      "land": "ac",
      "kinds": [
        "food",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Salted Caramel Chocolate Cake",
          "price": "$8.00",
          "desc": "Chocolate Lava Cake topped with Salted Caramel, Fleur de Sel, Whipped Topping and Fruity Cereal",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cygnus X-1 Churro",
          "price": "$6.25",
          "desc": "Classic Churro rolled in Cinnamon Sugar",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/terran-treats/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/terran-treats/menus/"
    },
    {
      "id": "f-capp",
      "place": "Cappuccino Cart",
      "park": "dca",
      "land": "sfs",
      "kinds": [
        "food",
        "coffee",
        "snack"
      ],
      "rain": false,
      "items": [
        {
          "name": "Gingerbread Hot Chocolate",
          "price": "$6.50",
          "desc": "Gingerbread Hot Chocolate",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Mickey-shaped Waffle Macaron",
          "price": "$9.50",
          "desc": "Mickey-shaped Macaron filled with Salted Maple Buttercream, Maple Syrup and Chocolate-coated Waffle Pieces",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Sugar Cookie",
          "price": "$6.00",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Chocolate Chip Cookie",
          "price": "$6.00",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Croissant",
          "price": "$6.00",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Chocolate Croissant",
          "price": "$6.00",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Cold Brew Coffee",
          "price": "$7.50",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Hot Cocoa",
          "price": "$5.75",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true
        },
        {
          "name": "Espresso - Single",
          "price": "$4.50",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Espresso - Double",
          "price": "$5.50",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Iced Coffee",
          "price": "$5.75",
          "desc": "",
          "egg": "unknown",
          "dairy": "unknown",
          "snack": true,
          "coffee": true
        },
        {
          "name": "Vietnamese Iced Coffee",
          "price": "$8.50",
          "desc": "Vietnamese Coffee with Condensed Milk",
          "egg": "unknown",
          "dairy": "contains",
          "snack": true,
          "coffee": true
        }
      ],
      "note": "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free.",
      "source": "https://disneyland.disney.go.com/dining/disney-california-adventure/cappuccino-cart/menus/",
      "link": "https://disneyland.disney.go.com/dining/disney-california-adventure/cappuccino-cart/menus/"
    }
  ];

  const ENT_DL = K.DL + "/entertainment/disneyland/";
  const ENT_DCA = K.DL + "/entertainment/disney-california-adventure/";
  const SEASON = { from: "2026-11-13", to: "2027-01-06" };
  const run = (days, times) => [Object.assign({ days: days, times: times }, SEASON)];

  const SEASON_SHOWS = [
    { id: "h-toydrum", title: "Holiday Toy Drummers", park: "dca", land: "bvs", spot: "",
      planDur: 15, arriveEarly: 10, icon: "🥁",
      runs: run("daily", ["10:00 AM", "10:55 AM", "11:55 AM", "1:40 PM", "2:40 PM", "3:40 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 37 and 29",
      note: "The posts did not name the spot. The pin is Buena Vista Street so the plan has a place to start. Ask a cast member where to stand.",
      link: ENT_DCA },
    { id: "h-cavalcade", title: "Mickey's Happy Holidays Cavalcade", park: "dca", land: "bvs", spot: "Buena Vista Street",
      planDur: 20, arriveEarly: 15, icon: "🎄",
      runs: run("daily", ["11:15 AM", "12:50 PM", "3:00 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 38 and 29",
      note: "The post places it on Buena Vista Street and Hollywood Land. The summary slide calls it Mickey's Happy Holidays.",
      link: ENT_DCA },
    { id: "h-mirabel", title: "Mirabel's Gifts of the Season", park: "dca", land: "bvs", spot: "",
      planDur: 15, arriveEarly: 10, icon: "🎁",
      runs: run("mon-fri", ["10:30 AM", "11:40 AM", "1:20 PM", "2:30 PM", "3:40 PM"]),
      source: "@themeparkmomlife, screenshot 39",
      note: "Monday through Friday only. The post did not name the spot. The pin is Buena Vista Street. Ask a cast member where to stand.",
      link: ENT_DCA },
    { id: "h-viva", title: "Disney ¡Viva Navidad! Street Party", park: "dca", land: "bvs", spot: "",
      planDur: 25, arriveEarly: 15, icon: "🎊",
      runs: run("sat-sun", ["2:30 PM", "3:35 PM", "5:20 PM", "6:30 PM", "7:35 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 40 and 29",
      note: "Saturday and Sunday only. The summary says select weekends. It stays off the plan until you add it. The post did not name the spot. The pin is Buena Vista Street.",
      link: ENT_DCA },
    { id: "h-bvstree", title: "Buena Vista Street Tree Lighting", park: "dca", land: "bvs", spot: "Buena Vista Street",
      planDur: 15, arriveEarly: 15, icon: "✨",
      runs: run("daily", ["4:50 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 41 and 29",
      note: "One lighting in the late afternoon.",
      link: ENT_DCA },
    { id: "h-mariachi", title: "A Musical Christmas with Mariachi Alegria de Disneyland & Miguel", park: "dca", land: "bvs", spot: "",
      planDur: 20, arriveEarly: 10, icon: "🎺",
      runs: run("mon-fri", ["5:15 PM", "6:45 PM", "7:45 PM", "8:45 PM"]),
      source: "@themeparkmomlife, screenshot 42",
      note: "Monday through Friday. The same post also shows 4:15 PM and 9:45 PM in parentheses and does not say what that means, so those two times are left off. The post did not name the spot. The pin is Buena Vista Street.",
      link: ENT_DCA },
    { id: "h-woc", title: "World of Color: Season of Light", park: "dca", land: "pg", spot: "Paradise Gardens",
      planDur: 30, arriveEarly: 30, icon: "🌈",
      runs: run("daily", ["9:00 PM", "10:15 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 43 and 29",
      note: "Evening show at Paradise Gardens. The summary post says times are subject to change.",
      link: ENT_DCA },
    { id: "h-parade", title: "A Christmas Fantasy Parade", park: "disneyland", land: "ms", spot: "Main Street",
      planDur: 30, arriveEarly: 20, icon: "🎅",
      runs: run("daily", ["3:15 PM", "5:30 PM"]).concat([
        { days: "daily", times: ["12:45 PM", "3:00 PM"], from: "2026-12-05", to: "2026-12-05",
          source: "Theme Park IQ daily calendar for 2026-12-05, fetched 2026-12-02. The official calendar page showed December 2 when asked for a later date, so this day is not copied from disneyland.com." },
      ]),
      source: "@themeparkmomlife and @getawaytoday and @happilyeverafterhardcastles, screenshots 30, 16, and 29",
      note: "December 4 keeps the 3:15 and 5:30 times from the season posts. December 5 uses a different pair from Theme Park IQ. Confirm in the Disneyland app that morning.",
      link: ENT_DL },
    { id: "h-mstree", title: "Main Street USA Holiday Tree Lighting", park: "disneyland", land: "ms", spot: "Main Street",
      planDur: 15, arriveEarly: 15, icon: "🌟",
      runs: run("daily", ["5:00 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 31 and 12",
      note: "The post says the time moves as the season goes on, and that it is before full sunset. Confirm it that afternoon.",
      link: ENT_DL },
    { id: "h-smlight", title: "it's a small world Holiday Lighting", park: "disneyland", land: "fl", spot: "Fantasyland",
      planDur: 15, arriveEarly: 10, icon: "💡",
      runs: run("daily", ["5:00 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 33 and 13",
      note: "The post says the time fluctuates. Confirm it that afternoon.",
      link: ENT_DL },
    { id: "h-dance", title: "Disney Holiday Dance Party", park: "disneyland", land: "ms", spot: "",
      planDur: 30, arriveEarly: 10, icon: "💃",
      runs: run("daily", ["5:30 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 32 and 29",
      note: "The posts list one block from 5:30 PM to 9:30 PM, not separate start times. Adding it uses 5:30 PM. The post did not name the spot. The pin is Main Street.",
      link: ENT_DL },
    { id: "h-smproj", title: "\"it's a small world\" Holiday Clock Parade and Projection Show", park: "disneyland", land: "fl", spot: "Fantasyland",
      planDur: 15, arriveEarly: 10, icon: "🕰️",
      runs: run("daily", ["6:15 PM", "7:00 PM", "8:00 PM", "10:00 PM", "10:45 PM"]).concat([
        { days: "daily", times: ["6:30 PM", "7:00 PM", "8:00 PM", "10:00 PM", "11:00 PM", "11:45 PM"], from: "2026-12-04", to: "2026-12-04",
          source: "Theme Park IQ daily calendar for 2026-12-04, fetched 2026-12-02" },
        { days: "daily", times: ["6:00 PM", "7:00 PM", "8:00 PM", "10:00 PM", "11:00 PM", "11:45 PM"], from: "2026-12-05", to: "2026-12-05",
          source: "Theme Park IQ daily calendar for 2026-12-05, fetched 2026-12-02" },
      ]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 35, 11, and 29",
      note: "The season list is from fan posts. December 4 and December 5 use Theme Park IQ instead, because those days differ. The official calendar on December 2, 2026 listed 6:30, 7:00, 8:00, 10:00 and 10:45. Confirm the day of.",
      link: ENT_DL },
    { id: "h-fantasmic", title: "Fantasmic!", park: "disneyland", land: "fr", spot: "Rivers of America",
      planDur: 30, arriveEarly: 30, icon: "🐉",
      runs: [{ days: "daily", times: ["9:00 PM", "10:30 PM"], from: "2026-12-04", to: "2026-12-05",
        source: "Theme Park IQ daily calendars for 2026-12-04 and 2026-12-05, fetched 2026-12-02. Not copied from the official calendar, which did not return those dates." }],
      source: "Theme Park IQ",
      note: "Listed for December 4 and December 5 only. Other dates are not filled in here. Confirm in the Disneyland app. The pin is Frontierland, by the river.",
      link: ENT_DL + "fantasmic/" },
    { id: "h-snow", title: "Wintertime Enchantment of Sleeping Beauty Castle", park: "disneyland", land: "hub", spot: "Castle Hub",
      planDur: 15, arriveEarly: 15, icon: "❄️",
      runs: run("daily", ["7:30 PM", "8:30 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles and @chelseaunpacked, screenshots 34, 14, and 23",
      note: "Castle lights and snowfall along Main Street. A separate Downtown Disney snowfall was described as last year's pattern, so it is not listed here.",
      link: ENT_DL },
    { id: "h-fireworks", title: "\"Believe... In Holiday Magic\" Fireworks Spectacular", park: "disneyland", land: "hub", spot: "Castle Hub",
      planDur: 20, arriveEarly: 25, icon: "🎆",
      runs: run("daily", ["9:30 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 36, 15, and 29",
      note: "One fireworks time in the evening. The posts also write the name as Believe in Holiday Magic.",
      link: ENT_DL },
  ];

  function parseClock(s) {
    const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(s).trim());
    if (!m) return null;
    let h = +m[1] % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    return h * 60 + +m[2];
  }
  function daysOk(days, dow) {
    if (days === "daily") return true;
    if (days === "mon-fri") return dow >= 1 && dow <= 5;
    if (days === "sat-sun") return dow === 0 || dow === 6;
    return false;
  }
  function spanDays(r) {
    const a = Date.parse(r.from + "T00:00:00Z"), b = Date.parse(r.to + "T00:00:00Z");
    return isFinite(a) && isFinite(b) ? (b - a) / 86400000 : 9999;
  }

  /* Shows that run on a calendar date, with times converted to minutes from midnight. Never inserts them into a plan.
     When two runs cover the same date, the shorter range wins, so a one-day list beats the season list. */
  K.showsOn = function (dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || "")) return [];
    const dow = new Date(dateStr + "T12:00:00").getDay();
    const out = [];
    SEASON_SHOWS.forEach(show => {
      const matches = (show.runs || []).filter(r => dateStr >= r.from && dateStr <= r.to && daysOk(r.days, dow));
      matches.sort((a, b) => spanDays(a) - spanDays(b));
      const found = matches[0];
      if (!found) return;
      const note = found.note ? ((show.note ? show.note + " " : "") + found.note) : show.note;
      out.push(Object.assign({}, show, { times: (found.times || []).map(parseClock).filter(t => t != null), days: found.days, source: found.source || show.source, note }));
    });
    return out;
  };

  const WORD = { egg: "Egg", dairy: "Dairy" };
  K.allergenLine = function (item) {
    return ["egg", "dairy"].map(k => {
      const v = item[k];
      if (v === "contains") return WORD[k] + " is named in the menu text.";
      if (v === "likely") return WORD[k] + " is likely, and the post does not confirm it.";
      if (v === "free") return WORD[k] + " is listed as free on an official Disney page.";
      return WORD[k] + " is not stated.";
    }).join(" ");
  };

  /* Both flags come from Disney's allergy lists. A usual-recipe warning can still sit in the description. */
  K.safeForCalvin = function (item) {
    return !!(item && item.egg === "free" && item.dairy === "free");
  };

  K.FOOD_CONFIRM = CONFIRM;
  K.FOOD = FOOD;
  K.SEASON_SHOWS = SEASON_SHOWS;
  K.FOOD_BY_ID = Object.create(null);
  FOOD.forEach(f => { K.FOOD_BY_ID[f.id] = f; });
})(window.DDK);
