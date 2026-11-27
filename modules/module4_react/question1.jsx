// Question 1: Write a reusable StudentProfile component that receives
// name, course and year as props, and display three students using it.

function StudentProfile({ name, course, year }) {
  return (
    <section style={{ border: '1px solid gray', margin: 10, padding: 10 }}>
      <h2>{name}</h2>
      <p>Course: {course}</p>
      <p>Year: {year}</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>Student Profiles</h1>
      <StudentProfile name="Vivek" course="CSE" year={2} />
      <StudentProfile name="Anu" course="CSE" year={3} />
      <StudentProfile name="Ravi" course="ECE" year={1} />
    </>
  );
}
