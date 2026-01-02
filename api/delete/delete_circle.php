<?php
require "../auth_check.php";  // ✅ session + CORS + blocks unauthorized
require "../config.php";

$data = json_decode(file_get_contents("php://input"), true);
$id   = (int)($data["id"] ?? 0);

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "Missing id"]);
    exit;
}

$stmt = $conn->prepare("UPDATE circles SET isdeleted = '1' WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Deleted"]);
} else {
    echo json_encode(["success" => false, "message" => "Delete failed"]);
}
