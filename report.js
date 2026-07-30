const reportBody = document.getElementById("reportBody");

let attendance =
JSON.parse(localStorage.getItem("attendance")) || [];

attendance.forEach(student => {

    let row = document.createElement("tr");

    row.innerHTML = `
        <td>${student.regNo}</td>
        <td>${student.name}</td>
        <td>${student.time}</td>
    `;

    reportBody.appendChild(row);

});