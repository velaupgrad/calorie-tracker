// Curated built-in food database for instant search & offline demo analysis
export const FOOD_DATABASE = [
  // Breakfast
  { name: 'Scrambled Eggs', serving: '1 large egg', calories: 91, protein: 6.1, carbs: 1.0, fat: 6.7, aliases: ['egg', 'eggs', 'fried egg', 'boiled egg', 'poached egg', 'omelette', 'omelet'] },
  { name: 'Oatmeal with Berries', serving: '1 bowl (250g)', calories: 220, protein: 7.5, carbs: 40, fat: 3.8, aliases: ['oatmeal', 'oats', 'porridge'] },
  { name: 'Sourdough Toast', serving: '1 slice (45g)', calories: 120, protein: 4.5, carbs: 23, fat: 0.8, aliases: ['toast', 'bread', 'sourdough', 'whole wheat bread'] },
  { name: 'Avocado Toast', serving: '1 slice', calories: 245, protein: 6.5, carbs: 25, fat: 14, aliases: ['avo toast'] },
  { name: 'Greek Yogurt Parfait', serving: '1 cup (200g)', calories: 210, protein: 18, carbs: 24, fat: 4.5, aliases: ['greek yogurt', 'yogurt', 'parfait'] },
  { name: 'Pancakes with Maple Syrup', serving: '2 medium pancakes', calories: 350, protein: 8, carbs: 58, fat: 10, aliases: ['pancake', 'pancakes', 'waffle', 'waffles'] },
  { name: 'Bacon Strips', serving: '2 strips', calories: 86, protein: 6, carbs: 0.2, fat: 6.6, aliases: ['bacon'] },
  { name: 'Bagel with Cream Cheese', serving: '1 bagel', calories: 380, protein: 12, carbs: 56, fat: 12, aliases: ['bagel', 'cream cheese bagel'] },
  { name: 'Protein Smoothie', serving: '16 oz (475ml)', calories: 290, protein: 28, carbs: 32, fat: 6, aliases: ['smoothie', 'protein shake', 'shake'] },
  { name: 'Butter', serving: '1 tbsp (14g)', calories: 102, protein: 0.1, carbs: 0, fat: 11.5, aliases: ['pat of butter'] },
  { name: 'Peanut Butter', serving: '1 tbsp (16g)', calories: 94, protein: 4, carbs: 3.1, fat: 8, aliases: ['almond butter', 'pb'] },

  // Proteins & Mains
  { name: 'Grilled Chicken Breast', serving: '150g (5.3 oz)', calories: 248, protein: 46, carbs: 0, fat: 5.4, aliases: ['chicken', 'chicken breast', 'grilled chicken', 'roast chicken'] },
  { name: 'Baked Salmon Fillet', serving: '150g (5.3 oz)', calories: 312, protein: 34, carbs: 0, fat: 19, aliases: ['salmon', 'grilled salmon', 'fish'] },
  { name: 'Grilled Steak (Sirloin)', serving: '170g (6 oz)', calories: 340, protein: 46, carbs: 0, fat: 16, aliases: ['steak', 'beef', 'sirloin', 'ribeye'] },
  { name: 'Tofu Stir-Fry', serving: '1 bowl (300g)', calories: 320, protein: 19, carbs: 28, fat: 15, aliases: ['tofu', 'stir fry', 'stir-fry'] },
  { name: 'Turkey Sandwich', serving: '1 sandwich', calories: 390, protein: 28, carbs: 42, fat: 11, aliases: ['sandwich', 'club sandwich', 'turkey sub', 'panini'] },
  { name: 'Cheeseburger', serving: '1 burger', calories: 540, protein: 29, carbs: 41, fat: 29, aliases: ['burger', 'hamburger', 'veggie burger'] },
  { name: 'Chicken Caesar Salad', serving: '1 large bowl', calories: 470, protein: 38, carbs: 18, fat: 28, aliases: ['caesar salad', 'chicken salad', 'salad', 'cobb salad', 'greek salad'] },
  { name: 'Margherita Pizza', serving: '1 slice', calories: 270, protein: 11, carbs: 34, fat: 10, aliases: ['pizza', 'pepperoni pizza', 'cheese pizza'] },
  { name: 'Spaghetti Bolognese', serving: '1 plate (350g)', calories: 520, protein: 26, carbs: 64, fat: 17, aliases: ['pasta', 'spaghetti', 'lasagna', 'penne', 'fettuccine'] },
  { name: 'Chicken Burrito Bowl', serving: '1 bowl', calories: 640, protein: 44, carbs: 68, fat: 21, aliases: ['burrito', 'burrito bowl', 'chipotle', 'taco bowl', 'rice bowl'] },
  { name: 'Street Tacos', serving: '2 tacos', calories: 340, protein: 20, carbs: 34, fat: 14, aliases: ['taco', 'tacos', 'fish tacos', 'chicken tacos'] },
  { name: 'Sushi Roll (Salmon Avocado)', serving: '8 pieces', calories: 350, protein: 15, carbs: 46, fat: 12, aliases: ['sushi', 'california roll', 'maki', 'poke bowl', 'poke'] },
  { name: 'Chicken Tikka Masala with Rice', serving: '1 plate', calories: 620, protein: 36, carbs: 64, fat: 24, aliases: ['curry', 'tikka masala', 'butter chicken', 'indian', 'biryani'] },
  { name: 'Pad Thai', serving: '1 plate', calories: 580, protein: 22, carbs: 74, fat: 22, aliases: ['noodles', 'ramen', 'pho', 'lo mein'] },
  { name: 'Lentil Soup', serving: '1 bowl (350ml)', calories: 230, protein: 14, carbs: 38, fat: 3, aliases: ['soup', 'tomato soup', 'chicken soup', 'chili'] },
  { name: 'Grilled Cheese Sandwich', serving: '1 sandwich', calories: 410, protein: 15, carbs: 36, fat: 23, aliases: ['grilled cheese', 'quesadilla'] },

  // Sides & Carbs
  { name: 'Steamed Jasmine Rice', serving: '1 cup cooked (160g)', calories: 205, protein: 4.3, carbs: 45, fat: 0.4, aliases: ['rice', 'white rice', 'brown rice', 'fried rice'] },
  { name: 'Cooked Quinoa', serving: '1 cup (185g)', calories: 222, protein: 8.1, carbs: 39, fat: 3.6, aliases: ['quinoa'] },
  { name: 'Roasted Sweet Potato', serving: '1 medium (150g)', calories: 135, protein: 3, carbs: 31, fat: 0.2, aliases: ['sweet potato', 'potato', 'baked potato', 'mashed potatoes'] },
  { name: 'French Fries', serving: '1 medium order', calories: 340, protein: 4, carbs: 44, fat: 16, aliases: ['fries', 'chips', 'onion rings'] },
  { name: 'Steamed Broccoli', serving: '1 cup (150g)', calories: 55, protein: 3.7, carbs: 11, fat: 0.6, aliases: ['broccoli', 'vegetables', 'veggies', 'asparagus', 'green beans', 'spinach'] },
  { name: 'Side Garden Salad', serving: '1 bowl', calories: 110, protein: 3, carbs: 10, fat: 7, aliases: ['side salad', 'green salad'] },
  { name: 'Hummus & Pita', serving: '4 tbsp + 1 pita', calories: 270, protein: 9, carbs: 40, fat: 9, aliases: ['hummus', 'pita', 'naan'] },
  { name: 'Avocado', serving: '1/2 medium', calories: 120, protein: 1.5, carbs: 6, fat: 11, aliases: ['guacamole'] },

  // Fruits & Snacks
  { name: 'Banana', serving: '1 medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, aliases: ['bananas'] },
  { name: 'Apple', serving: '1 medium', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, aliases: ['apples'] },
  { name: 'Mixed Berries', serving: '1 cup (150g)', calories: 70, protein: 1, carbs: 17, fat: 0.4, aliases: ['berries', 'strawberries', 'blueberries', 'raspberries', 'fruit'] },
  { name: 'Roasted Almonds', serving: '1 oz (28g / ~23 nuts)', calories: 164, protein: 6, carbs: 6, fat: 14, aliases: ['almonds', 'nuts', 'walnuts', 'cashews', 'peanuts', 'trail mix'] },
  { name: 'Protein Bar', serving: '1 bar (60g)', calories: 210, protein: 20, carbs: 22, fat: 7, aliases: ['granola bar', 'energy bar', 'cliff bar'] },
  { name: 'Dark Chocolate', serving: '30g (3 squares)', calories: 170, protein: 2.2, carbs: 13, fat: 12, aliases: ['chocolate', 'brownie', 'cookie', 'cookies', 'cake'] },
  { name: 'Cottage Cheese', serving: '1/2 cup (115g)', calories: 110, protein: 14, carbs: 4, fat: 4.5, aliases: ['cheese', 'cheddar', 'mozzarella'] },
  { name: 'Popcorn (Air-Popped)', serving: '3 cups', calories: 95, protein: 3, carbs: 19, fat: 1.1, aliases: ['popcorn', 'pretzels', 'crackers'] },

  // Drinks
  { name: 'Oat Milk Latte', serving: '12 oz (medium)', calories: 150, protein: 4, carbs: 22, fat: 5, aliases: ['latte', 'cappuccino', 'iced latte', 'coffee with milk', 'flat white', 'mocha'] },
  { name: 'Black Coffee', serving: '12 oz', calories: 5, protein: 0.3, carbs: 0, fat: 0, aliases: ['coffee', 'espresso', 'americano', 'cold brew', 'tea', 'green tea'] },
  { name: 'Matcha Latte', serving: '12 oz', calories: 165, protein: 5, carbs: 24, fat: 5, aliases: ['matcha'] },
  { name: 'Orange Juice', serving: '8 oz (240ml)', calories: 112, protein: 1.7, carbs: 26, fat: 0.5, aliases: ['juice', 'apple juice', 'lemonade'] },
  { name: 'Sparkling Water', serving: '12 oz can', calories: 0, protein: 0, carbs: 0, fat: 0, aliases: ['water', 'diet coke', 'diet soda', 'seltzer'] },
  { name: 'Soda / Cola', serving: '12 oz can', calories: 140, protein: 0, carbs: 39, fat: 0, aliases: ['coke', 'soda', 'cola', 'sprite', 'pepsi'] },
  { name: 'Craft Beer / Wine', serving: '1 glass', calories: 155, protein: 1, carbs: 12, fat: 0, aliases: ['beer', 'wine', 'red wine', 'white wine', 'cocktail'] },
];

export function searchFoodDatabase(query) {
  const q = query.trim().toLowerCase();
  if (!q) return FOOD_DATABASE.slice(0, 12);

  return FOOD_DATABASE.filter((item) => {
    if (item.name.toLowerCase().includes(q)) return true;
    return item.aliases.some((alias) => alias.toLowerCase().includes(q));
  }).slice(0, 12);
}
