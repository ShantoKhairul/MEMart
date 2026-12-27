require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./dist/models/User");
const Product = require("./dist/models/Product");

const sampleProducts = [];

// ২৫টি Ruhani Kani Hijab যোগ করা হচ্ছে
for (let i = 1; i <= 25; i++) {
  sampleProducts.push({
    name: `Ruhani Kani Hijab - Edition ${i}`,
    description: "সফট এবং আরামদায়ক প্রিমিয়াম রুহানি কানি হিজাব। সারাদিন পরার জন্য অত্যন্ত উপযোগী ও বাতাস চলাচলক্ষম।",
    price: 550,
    discountPrice: 450,
    category: "Ruhani Kani Hijab",
    stock: 25,
    rating: 4.8,
    isFlashSale: i <= 4,
    image: `/products/Ruhani-Kani-Hijab-${i}.jpg`
  });
}

// ৮টি Zafran Kuci Hijab যোগ করা হচ্ছে
for (let i = 1; i <= 8; i++) {
  sampleProducts.push({
    name: `Zafran Kuci Hijab - Edition ${i}`,
    description: "আকর্ষণীয় কুচি ডিজাইনের জাফরান হিজাব। যেকোনো অনুষ্ঠান বা দাওয়াতে পরার জন্য দারুণ মানানসই।",
    price: 680,
    discountPrice: 580,
    category: "Zafran Kuci Hijab",
    stock: 20,
    rating: 4.9,
    isFlashSale: i <= 4,
    image: `/products/Zafran-Kuci-Hijab-${i}.jpg`
  });
}

async function seedDatabase() {
  await mongoose.connect(process.env.MONGO_URI);
  const hashedPassword = await bcrypt.hash("password123", 10);
  await User.findOneAndUpdate(
    { email: "admin@test.com" },
    { name: "Admin User", email: "admin@test.com", password: hashedPassword, role: "admin" },
    { upsert: true, new: true }
  );
  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  console.log(`Seeded ${sampleProducts.length} ME Mart Hijab products successfully!`);
  process.exit(0);
}

seedDatabase();
