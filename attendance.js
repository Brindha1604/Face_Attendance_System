console.log("Attendance JS Loaded");

const video = document.getElementById("video");
const table = document.getElementById("attendanceTable");

let labeledDescriptors = [];
let attendanceMarked = [];

// Load Models
async function loadModels() {
    await faceapi.nets.tinyFaceDetector.loadFromUri('./models');
    await faceapi.nets.faceLandmark68Net.loadFromUri('./models');
    await faceapi.nets.faceRecognitionNet.loadFromUri('./models');

    console.log("Models Loaded Successfully");
}

// Start Camera
async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: true
    });

    video.srcObject = stream;
}

// Load Registered Students
function loadStudents() {

    for (let i = 0; i < localStorage.length; i++) {

        let key = localStorage.key(i);

        if (key === "attendance") continue;

        let student = JSON.parse(localStorage.getItem(key));

        if (!student.descriptor) continue;

        const descriptor =
            new Float32Array(student.descriptor);

        labeledDescriptors.push(
            new faceapi.LabeledFaceDescriptors(
                student.regNo + " - " + student.name,
                [descriptor]
            )
        );
    }

    console.log("Students Loaded:", labeledDescriptors.length);
}

// Face Recognition
async function recognizeFaces() {

    if (labeledDescriptors.length === 0) {
        alert("No registered faces found!");
        return;
    }

    const faceMatcher =
        new faceapi.FaceMatcher(
            labeledDescriptors,
            0.6
        );

    setInterval(async () => {

        const detection =
            await faceapi
                .detectSingleFace(
                    video,
                    new faceapi.TinyFaceDetectorOptions()
                )
                .withFaceLandmarks()
                .withFaceDescriptor();

        if (!detection) return;

        const result =
            faceMatcher.findBestMatch(
                detection.descriptor
            );

        if (result.label !== "unknown") {

            if (
                !attendanceMarked.includes(
                    result.label
                )
            ) {

                attendanceMarked.push(
                    result.label
                );

                markAttendance(
                    result.label
                );
            }
        }

    }, 2000);
}

// Mark Attendance
function markAttendance(label) {

    const parts = label.split(" - ");

    const regNo = parts[0];
    const name = parts[1];

    let row = table.insertRow();

    row.insertCell(0).innerHTML = regNo;
    row.insertCell(1).innerHTML = name;
    row.insertCell(2).innerHTML = "Present";

    let attendance =
        JSON.parse(
            localStorage.getItem("attendance")
        ) || [];

    attendance.push({
        regNo: regNo,
        name: name,
        time: new Date().toLocaleString()
    });

    localStorage.setItem(
        "attendance",
        JSON.stringify(attendance)
    );

    console.log(
        name + " Attendance Marked"
    );
}

// Start Everything
async function init() {

    await loadModels();

    loadStudents();

    await startCamera();

    recognizeFaces();
}

init();