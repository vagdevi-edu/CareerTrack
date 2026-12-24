
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        // Check required environment variables
        const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error(
                "MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env"
            );
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error(
                "Admin password must contain at least 12 characters."
            );
        }

        // Connect to MongoDB
        await mongoose.connect(MONGO_URI);
        console.log("MongoDB connected.");

        const email = ADMIN_EMAIL.trim().toLowerCase();

        // Check if account already exists
        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            if (existingAdmin.role === "admin") {
                console.log("Admin account already exists.");
            } else {
                throw new Error(
                    "This email belongs to a student account. Choose a different ADMIN_EMAIL."
                );
            }

            return;
        }

        // Hash admin password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        // Create admin account
        await User.create({
            fullName: "CareerTrack Admin",
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin account created successfully!");
        console.log("Admin email:", email);

    } catch (error) {
        console.error("ADMIN SETUP ERROR:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
