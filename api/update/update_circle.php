<?php
require "../auth_check.php";  // ✅ session + CORS + blocks unauthorized
require "../config.php";

$data = json_decode(file_get_contents("php://input"), true);

$id        = (int)($data["id"] ?? 0);
$circle    = trim($data["circle"] ?? "");
$judiciary = trim($data["Judiciary"] ?? "");

if ($id <= 0 || $circle === "" || $judiciary === "") {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$stmt = $conn->prepare("UPDATE circles SET circle = ?, Judiciary = ? WHERE id = ?");
$stmt->bind_param("ssi", $circle, $judiciary, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Update failed"]);
}
