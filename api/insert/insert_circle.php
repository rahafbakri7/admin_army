<?php
require "../auth_check.php";  // ✅ blocks if not logged in + sets CORS
require "../config.php";

$data = json_decode(file_get_contents("php://input"), true);

$circle = trim($data["circle"] ?? "");
$judiciary = trim($data["Judiciary"] ?? "");

if ($circle === "" || $judiciary === "") {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO circles (circle, Judiciary, isdeleted)
    VALUES (?, ?, '0')
");
$stmt->bind_param("ss", $circle, $judiciary);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Inserted"]);
} else {
    echo json_encode(["success" => false, "message" => "Insert failed"]);
}
