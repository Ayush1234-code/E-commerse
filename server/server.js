const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Connect DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Seed Data
app.get('/api/seed', async (req, res) => {
  const Product = require('./models/Product');
 const products = [
    // Electronics (10 products)
    { name: "Wireless Headphones", price: 59.99, description: "Noise cancelling over-ear headphones.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500", category: "Electronics" },
    { name: "Smart Watch", price: 129.99, description: "Fitness tracker and notifications.", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500", category: "Electronics" },
    { name: "Bluetooth Speaker", price: 79.99, description: "Portable waterproof speaker.", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500", category: "Electronics" },
    { name: "Wireless Earbuds", price: 89.99, description: "True wireless earbuds with charging case.", image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500", category: "Electronics" },
    { name: "Gaming Mouse", price: 49.99, description: "RGB gaming mouse with programmable buttons.", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500", category: "Electronics" },
    { name: "Mechanical Keyboard", price: 119.99, description: "RGB mechanical keyboard with blue switches.", image: "https://images.unsplash.com/photo-1587829741301-dc798b91a603?w=500", category: "Electronics" },
    { name: "Tablet 10 inch", price: 299.99, description: "High resolution tablet with stylus support.", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500", category: "Electronics" },
    { name: "Laptop Stand", price: 39.99, description: "Adjustable aluminum laptop stand.", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500", category: "Electronics" },
    { name: "USB-C Hub", price: 45.99, description: "7-in-1 USB-C hub with HDMI and SD card reader.", image: "https://images.unsplash.com/photo-1616423664033-63518d2e7d6e?w=500", category: "Electronics" },
    { name: "Webcam 1080p", price: 69.99, description: "HD webcam with built-in microphone.", image: "https://images.unsplash.com/photo-1599582424808-548604224812?w=500", category: "Electronics" },
    
    // Fashion (10 products)
    { name: "Running Shoes", price: 89.99, description: "Lightweight and breathable running shoes.", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500", category: "Fashion" },
    { name: "Designer Sunglasses", price: 150.00, description: "UV protection with style.", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500", category: "Fashion" },
    { name: "Leather Wallet", price: 45.00, description: "Genuine leather bifold wallet.", image: "https://images.unsplash.com/photo-1627123424574-18bd0c745e61?w=500", category: "Fashion" },
    { name: "Denim Jacket", price: 79.99, description: "Classic denim jacket with vintage wash.", image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500", category: "Fashion" },
    { name: "Cotton T-Shirt", price: 24.99, description: "Premium cotton t-shirt in multiple colors.", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500", category: "Fashion" },
    { name: "Wrist Watch", price: 199.99, description: "Classic analog watch with leather strap.", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500", category: "Fashion" },
    { name: "Backpack", price: 59.99, description: "Water-resistant travel backpack.", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500", category: "Fashion" },
    { name: "Baseball Cap", price: 29.99, description: "Adjustable cotton baseball cap.", image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500", category: "Fashion" },
    { name: "Sneakers", price: 109.99, description: "Classic white sneakers for everyday wear.", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500", category: "Fashion" },
    { name: "Leather Belt", price: 39.99, description: "Genuine leather belt with metal buckle.", image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=500", category: "Fashion" },
    
    // Home & Kitchen (10 products)
    { name: "Coffee Maker", price: 89.99, description: "Programmable drip coffee maker.", image: "https://images.unsplash.com/photo-1517080315860-198f5a19304c?w=500", category: "Home & Kitchen" },
    { name: "Blender", price: 69.99, description: "High-speed blender for smoothies.", image: "https://images.unsplash.com/photo-1570222094114-28a9d88a27e6?w=500", category: "Home & Kitchen" },
    { name: "Air Fryer", price: 129.99, description: "Digital air fryer with 8 presets.", image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=500", category: "Home & Kitchen" },
    { name: "Toaster", price: 49.99, description: "4-slice toaster with bagel setting.", image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=500", category: "Home & Kitchen" },
    { name: "Vacuum Cleaner", price: 199.99, description: "Cordless stick vacuum cleaner.", image: "https://images.unsplash.com/photo-1558317374-a354d5f6d4a4?w=500", category: "Home & Kitchen" },
    { name: "Desk Lamp", price: 34.99, description: "LED desk lamp with adjustable brightness.", image: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=500", category: "Home & Kitchen" },
    { name: "Throw Pillow", price: 19.99, description: "Decorative throw pillow with cover.", image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e6?w=500", category: "Home & Kitchen" },
    { name: "Wall Clock", price: 29.99, description: "Modern minimalist wall clock.", image: "https://images.unsplash.com/photo-1563861826100-9cb868c62174?w=500", category: "Home & Kitchen" },
    { name: "Candle Set", price: 24.99, description: "Scented candle set of 3.", image: "https://images.unsplash.com/photo-1602826347632-fc4908c5a90b?w=500", category: "Home & Kitchen" },
    { name: "Picture Frame", price: 14.99, description: "Wooden picture frame 8x10 inches.", image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500", category: "Home & Kitchen" },
    
    // Sports & Outdoors (10 products)
    { name: "Yoga Mat", price: 34.99, description: "Non-slip yoga mat with carrying strap.", image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500", category: "Sports & Outdoors" },
    { name: "Dumbbells Set", price: 79.99, description: "Adjustable dumbbells 5-50 lbs.", image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=500", category: "Sports & Outdoors" },
    { name: "Water Bottle", price: 24.99, description: "Stainless steel insulated water bottle.", image: "https://images.unsplash.com/photo-1602143407151-01114192003f?w=500", category: "Sports & Outdoors" },
    { name: "Tennis Racket", price: 89.99, description: "Professional tennis racket with cover.", image: "https://images.unsplash.com/photo-1612196808214-b7e239e5f6b7?w=500", category: "Sports & Outdoors" },
    { name: "Basketball", price: 29.99, description: "Official size basketball.", image: "https://images.unsplash.com/photo-1519861531473-920026393112?w=500", category: "Sports & Outdoors" },
    { name: "Camping Tent", price: 149.99, description: "4-person waterproof camping tent.", image: "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=500", category: "Sports & Outdoors" },
    { name: "Hiking Boots", price: 119.99, description: "Waterproof hiking boots.", image: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=500", category: "Sports & Outdoors" },
    { name: "Bicycle Helmet", price: 54.99, description: "Lightweight cycling helmet with ventilation.", image: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=500", category: "Sports & Outdoors" },
    { name: "Jump Rope", price: 14.99, description: "Speed jump rope for cardio workouts.", image: "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?w=500", category: "Sports & Outdoors" },
    { name: "Resistance Bands", price: 19.99, description: "Set of 5 resistance bands with handles.", image: "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=500", category: "Sports & Outdoors" }
  ];
  try {
    await Product.deleteMany({});
    await Product.insertMany(products);
    res.send(`Database Seeded! ${products.length} products added.`);
  } catch (err) {
    res.status(500).json({ msg: 'Error seeding database', error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));