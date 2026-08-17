export const demoShops = [
  {
    _id: "demo-sharma-grocery",
    name: "Sharma Kirana Store",
    category: "Grocery",
    phone: "9876543210",
    address: { line1: "Naugarh Main Market, Siddhartha Nagar" },
    isDemo: true
  },
  {
    _id: "demo-life-care",
    name: "Life Care Medical",
    category: "Medical",
    phone: "9876501234",
    address: { line1: "Bansi Road, Siddhartha Nagar" },
    isDemo: true
  },
  {
    _id: "demo-apna-general",
    name: "Apna General Store",
    category: "General",
    phone: "9876512345",
    address: { line1: "Uska Bazar, Siddhartha Nagar" },
    isDemo: true
  }
];

export const demoProducts = [
  {
    _id: "demo-atta",
    name: "Aashirvaad Atta 5kg",
    category: "Grocery",
    price: 235,
    stock: 30,
    description: "Fresh packaged wheat flour for daily home use.",
    avgRating: 4.6,
    totalReviews: 28,
    shop: demoShops[0],
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80"
  },
  {
    _id: "demo-rice",
    name: "Basmati Rice 1kg",
    category: "Grocery",
    price: 110,
    stock: 45,
    description: "Long grain rice from a nearby grocery seller.",
    avgRating: 4.4,
    totalReviews: 19,
    shop: demoShops[0],
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80"
  },
  {
    _id: "demo-salt",
    name: "Tata Salt 1kg",
    category: "Grocery",
    price: 28,
    stock: 90,
    description: "Everyday grocery essential available from a nearby kirana store.",
    avgRating: 4.5,
    totalReviews: 17,
    shop: demoShops[0],
    image: "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=80"
  },
  {
    _id: "demo-paracetamol",
    name: "Paracetamol 500mg",
    category: "Medical",
    price: 25,
    stock: 100,
    description: "Common fever medicine. Buy only as advised by a doctor.",
    avgRating: 4.8,
    totalReviews: 12,
    shop: demoShops[1],
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"
  },
  {
    _id: "demo-soap",
    name: "Bath Soap Pack of 4",
    category: "General",
    price: 92,
    stock: 60,
    description: "Daily-use bathing soap combo from a local general store.",
    avgRating: 4.2,
    totalReviews: 15,
    shop: demoShops[2],
    image: "https://images.unsplash.com/photo-1607006483224-75ee69302a95?auto=format&fit=crop&w=900&q=80"
  },
  {
    _id: "demo-toothpaste",
    name: "Family Toothpaste 200g",
    category: "General",
    price: 88,
    stock: 35,
    description: "Monthly household care item available for fast local delivery.",
    avgRating: 4.3,
    totalReviews: 21,
    shop: demoShops[2],
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80"
  },
  {
    _id: "demo-notebook",
    name: "Classmate Notebook",
    category: "Stationery",
    price: 55,
    stock: 80,
    description: "School and college notebook supplied by nearby shops.",
    avgRating: 4.7,
    totalReviews: 34,
    shop: { ...demoShops[2], category: "Stationery" },
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80"
  }
];

export const demoReviews = [
  { _id: "demo-review-1", rating: 5, reviewText: "Fast local delivery and product quality was good.", customer: { name: "Aman" } },
  { _id: "demo-review-2", rating: 4, reviewText: "Useful for small-town shopping. COD option is important.", customer: { name: "Priya" } }
];
