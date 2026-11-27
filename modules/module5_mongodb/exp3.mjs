// Question 3: Mongoose Schema Validation
// Aim: To validate student data using Mongoose.

import mongoose from "mongoose";

// Connect to MongoDB
await mongoose.connect("mongodb://127.0.0.1:27017/collegeDB");
console.log("MongoDB connected");

// Create Student Schema with validation
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    marks: {
        type: Number,
        min: 0,
        max: 100
    },
    email: {
        type: String,
        required: true
    }
});

// Create Model
const Student = mongoose.model("ValidationStudent", studentSchema);

// Try inserting invalid student data
try {
    await Student.create({
        name: "Rahul",
        marks: 150,
        email: "rahul@example.com"
    });
    console.log("Student Record Created Successfully");
} catch (error) {
    if (error.name === "ValidationError") {
        console.log("Validation Error:");
        console.log(error.message);
    } else {
        console.log("Error:", error.message);
    }
}

// Disconnect MongoDB
await mongoose.disconnect();
