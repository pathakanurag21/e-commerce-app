const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const sampleProducts = [
    {
        name: 'Wireless Noise Canceling Headphones',
        description: 'High-quality over-ear headphones with premium sound.',
        price: 199.99,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
        stock: 15,
        rating: 4.8
    },
    {
        name: 'Ergonomic Mechanical Keyboard',
        description: 'Tactile mechanical switches with customizable RGB backlighting.',
        price: 89.99,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
        stock: 8,
        rating: 4.6
    }
];

const importData = async () => {
    try {
        await Product.deleteMany();
        await Product.insertMany(sampleProducts);
        console.log('Sample Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

importData();