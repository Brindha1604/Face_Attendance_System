alert("register.js loaded");
async function loadModels() {
    await faceapi.nets.tinyFaceDetector.loadFromUri('./models');
    await faceapi.nets.faceLandmark68Net.loadFromUri('./models');
    await faceapi.nets.faceRecognitionNet.loadFromUri('./models');
}

loadModels();

document.getElementById("studentForm").addEventListener("submit", async function(e) {

    e.preventDefault();

    const regNo = document.getElementById("regNo").value;
    const name = document.getElementById("studentName").value;
    const photo = document.getElementById("photo").files[0];

    if (!photo) {
        alert("Please select a photo");
        return;
    }

    const img = await faceapi.bufferToImage(photo);

    const detection = await faceapi
        .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

    if (!detection) {
        alert("No face detected in image!");
        return;
    }

    const descriptor = Array.from(detection.descriptor);

    const student = {
        regNo,
        name,
        descriptor
    };

    localStorage.setItem(regNo, JSON.stringify(student));

    document.getElementById("message").innerText =
        "Face Registered Successfully!";

    document.getElementById("studentForm").reset();
});