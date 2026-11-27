// Question 2: Display a list of students with marks using map() and key.
// Show "Pass" if marks >= 40, otherwise "Fail" (conditional rendering).

const students = [
  { id: 1, name: 'Anu', marks: 88 },
  { id: 2, name: 'Ravi', marks: 35 },
  { id: 3, name: 'Meera', marks: 62 },
  { id: 4, name: 'Vivek', marks: 40 },
];

export default function App() {
  return (
    <div>
      <h1>Result List</h1>
      <ul>
        {students.map((student) => (
          <li key={student.id}>
            {student.name} - {student.marks} - {student.marks >= 40 ? 'Pass' : 'Fail'}
          </li>
        ))}
      </ul>
    </div>
  );
}
