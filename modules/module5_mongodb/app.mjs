// Experiment 2: Mongoose Connection, Schema, Model and Create
// Aim: To connect MongoDB using Mongoose and insert a student document.

import mongoose from "mongoose";

// Connect to MongoDB
await mongoose.connect("mongodb://127.0.0.1:27017/collegeDB");
console.log("MongoDB connected");

// Create Student Schema
const studentSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    marks: {
        type: Number,
        min: 0,
        max: 100
    }
});

// Create Model
const Student = mongoose.model("Student", studentSchema);

// Insert Student Record
const student = await Student.create({
    studentId: "S105",
    name: "Divya",
    marks: 89
});

// Display the inserted document
console.log("Student Record Created:");
console.log(student);

// Disconnect MongoDB
await mongoose.disconnect();
