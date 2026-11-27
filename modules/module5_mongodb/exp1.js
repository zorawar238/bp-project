// Question 1: Perform CRUD operations on the "students" collection of
// collegeDB: insert 3 students, find marks >= 80, update marks, delete one.

db.students.deleteMany({}); // clean start so the output is the same every run

print("--- CREATE: insertMany ---");
printjson(db.students.insertMany([
    { studentId: "S101", name: "Anu", course: "CSE", marks: 88 },
    { studentId: "S102", name: "Ravi", course: "CSE", marks: 76 },
    { studentId: "S103", name: "Meera", course: "CSE", marks: 91 }
]));

print("--- READ: marks >= 80 ---");
printjson(db.students.find({ marks: { $gte: 80 } }).toArray());

print("--- UPDATE: S101 marks to 92 ---");
printjson(db.students.updateOne({ studentId: "S101" }, { $set: { marks: 92 } }));

print("--- DELETE: S103 ---");
printjson(db.students.deleteOne({ studentId: "S103" }));

print("--- FINAL DATA ---");
printjson(db.students.find().toArray());
